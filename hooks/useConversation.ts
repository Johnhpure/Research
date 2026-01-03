/**
 * useConversation Hook
 * 管理双AI对话的核心逻辑和状态
 */

"use client";

import { useState, useCallback, useRef } from "react";
import {
  ConversationContext,
  ConversationMessage,
  JudgeEvaluation,
  ResearchPlan,
  ConversationSettings,
} from "@/types/conversation";
import {
  runBreadthAgentAction,
  runDepthAgentAction,
  runJudgeAgentAction,
  generateResearchPlanAction,
} from "@/app/actions";

const initialContext: ConversationContext = {
  topic: "",
  messages: [],
  evaluations: [],
  currentRound: 0,
  status: "idle",
  finalPlan: null,
  startTime: null,
  endTime: null,
};

export function useConversation(settings: ConversationSettings) {
  const [context, setContext] = useState<ConversationContext>(initialContext);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  /**
   * 开始对话
   */
  const startConversation = useCallback(
    async (topic: string) => {
      // 重置状态
      setContext({
        ...initialContext,
        topic,
        startTime: Date.now(),
        status: "breadth_thinking",
      });
      setError(null);

      // 创建 AbortController 用于取消
      abortControllerRef.current = new AbortController();

      try {
        // 开始对话循环
        await conversationLoop(topic, [], 1);
      } catch (err) {
        console.error("Conversation error:", err);
        setError(err instanceof Error ? err.message : "对话失败");
        setContext((prev) => ({
          ...prev,
          status: "error",
          endTime: Date.now(),
        }));
      }
    },
    [settings]
  );

  /**
   * 延迟函数（可中断）
   */
  const delay = (ms: number): Promise<void> => {
    return new Promise((resolve, reject) => {
      const timeoutId = setTimeout(resolve, ms);

      // 监听中止信号
      if (abortControllerRef.current) {
        abortControllerRef.current.signal.addEventListener('abort', () => {
          clearTimeout(timeoutId);
          reject(new Error('对话已取消'));
        });
      }
    });
  };

  /**
   * 对话循环核心逻辑
   */
  const conversationLoop = async (
    topic: string,
    messages: ConversationMessage[],
    round: number
  ): Promise<void> => {
    // 检查是否被中止
    if (abortControllerRef.current?.signal.aborted) {
      throw new Error("对话已取消");
    }

    // Step 1: Breadth Agent 发言
    setContext((prev) => ({
      ...prev,
      status: "breadth_thinking",
      currentRound: round,
    }));

    const breadthResponse = await runBreadthAgentAction(
      settings.apiKey,
      topic,
      messages,
      settings.breadthModel,
      settings.useCustomPrompts ? settings.breadthPrompt : undefined,
      settings.baseUrl,
      settings.provider
    );

    const breadthMsg: ConversationMessage = {
      id: `breadth-${round}-${Date.now()}`,
      role: "breadth",
      content: breadthResponse,
      timestamp: Date.now(),
    };

    messages = [...messages, breadthMsg];
    setContext((prev) => ({
      ...prev,
      messages,
    }));

    // 延迟：防止API频率限制
    if (settings.requestDelay > 0) {
      await delay(settings.requestDelay);
    }

    // 检查中止
    if (abortControllerRef.current?.signal.aborted) {
      throw new Error("对话已取消");
    }

    // Step 2: Depth Agent 响应
    setContext((prev) => ({
      ...prev,
      status: "depth_thinking",
    }));

    const depthResponse = await runDepthAgentAction(
      settings.apiKey,
      topic,
      messages,
      settings.depthModel,
      settings.useCustomPrompts ? settings.depthPrompt : undefined,
      settings.baseUrl,
      settings.provider
    );

    const depthMsg: ConversationMessage = {
      id: `depth-${round}-${Date.now()}`,
      role: "depth",
      content: depthResponse,
      timestamp: Date.now(),
    };

    messages = [...messages, depthMsg];
    setContext((prev) => ({
      ...prev,
      messages,
    }));

    // 延迟：防止API频率限制
    if (settings.requestDelay > 0) {
      await delay(settings.requestDelay);
    }

    // 检查中止
    if (abortControllerRef.current?.signal.aborted) {
      throw new Error("对话已取消");
    }

    // Step 3: Judge 评估
    setContext((prev) => ({
      ...prev,
      status: "judge_evaluating",
    }));

    const evaluation: JudgeEvaluation = await runJudgeAgentAction(
      settings.apiKey,
      topic,
      messages,
      round,
      settings.minRounds,
      settings.maxRounds,
      settings.qualityThreshold,
      settings.judgeModel,
      settings.useCustomPrompts ? settings.judgePrompt : undefined,
      settings.baseUrl,
      settings.provider
    );

    setContext((prev) => ({
      ...prev,
      evaluations: [...prev.evaluations, evaluation],
    }));

    // 延迟：防止API频率限制
    if (settings.requestDelay > 0) {
      await delay(settings.requestDelay);
    }

    // 检查中止
    if (abortControllerRef.current?.signal.aborted) {
      throw new Error("对话已取消");
    }

    // Step 4: 决定是否继续
    let shouldContinue = false;

    if (round < settings.minRounds) {
      // 未达最小轮次，必须继续
      shouldContinue = true;
    } else if (round >= settings.maxRounds) {
      // 达到最大轮次，必须终止
      shouldContinue = false;
    } else {
      // 在范围内，由 Judge 决定
      shouldContinue = evaluation.shouldContinue;
    }

    if (shouldContinue) {
      // 递归继续下一轮
      await conversationLoop(topic, messages, round + 1);
    } else {
      // 终止对话，生成研究方案
      await finishConversation(topic, messages);
    }
  };

  /**
   * 完成对话，生成研究方案
   */
  const finishConversation = async (
    topic: string,
    messages: ConversationMessage[]
  ): Promise<void> => {
    setContext((prev) => ({
      ...prev,
      status: "plan_generating",
    }));

    try {
      // 延迟：防止API频率限制（生成方案前也需要延迟）
      if (settings.requestDelay > 0) {
        await delay(settings.requestDelay);
      }

      const researchPlan: ResearchPlan = await generateResearchPlanAction(
        settings.apiKey,
        topic,
        messages,
        settings.judgeModel,
        settings.useCustomPrompts ? settings.planGeneratorPrompt : undefined,
        settings.baseUrl,
        settings.provider
      );

      setContext((prev) => ({
        ...prev,
        status: "complete",
        finalPlan: researchPlan,
        endTime: Date.now(),
      }));
    } catch (err) {
      console.error("Plan generation error:", err);
      setError(err instanceof Error ? err.message : "方案生成失败");
      setContext((prev) => ({
        ...prev,
        status: "error",
        endTime: Date.now(),
      }));
    }
  };

  /**
   * 取消对话
   */
  const cancelConversation = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setContext((prev) => ({
      ...prev,
      status: "idle",
      endTime: Date.now(),
    }));
  }, []);

  /**
   * 重新生成研究方案
   */
  const regeneratePlan = useCallback(async () => {
    if (context.messages.length === 0) {
      setError("没有对话历史，无法重新生成方案");
      return;
    }

    setContext((prev) => ({
      ...prev,
      status: "plan_generating",
    }));

    setError(null);

    try {
      const researchPlan: ResearchPlan = await generateResearchPlanAction(
        settings.apiKey,
        context.topic,
        context.messages,
        settings.judgeModel,
        settings.useCustomPrompts ? settings.planGeneratorPrompt : undefined,
        settings.baseUrl,
        settings.provider
      );

      setContext((prev) => ({
        ...prev,
        status: "complete",
        finalPlan: researchPlan,
      }));
    } catch (err) {
      console.error("Plan regeneration error:", err);
      setError(err instanceof Error ? err.message : "方案生成失败");
      setContext((prev) => ({
        ...prev,
        status: "error",
      }));
    }
  }, [context.topic, context.messages, settings]);

  /**
   * 重置对话
   */
  const resetConversation = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setContext(initialContext);
    setError(null);
  }, []);

  /**
   * 保存对话到 localStorage
   */
  const saveConversation = useCallback(() => {
    if (typeof window === "undefined") return;

    const history = {
      id: `conv-${Date.now()}`,
      topic: context.topic,
      timestamp: new Date().toISOString(),
      context,
    };

    try {
      const stored = localStorage.getItem("conversationHistory");
      const historyList = stored ? JSON.parse(stored) : [];
      historyList.unshift(history);

      // 只保留最近20条
      const trimmed = historyList.slice(0, 20);
      localStorage.setItem("conversationHistory", JSON.stringify(trimmed));
    } catch (error) {
      console.error("Failed to save conversation:", error);
    }
  }, [context]);

  /**
   * 加载历史对话
   */
  const loadConversation = useCallback((savedContext: ConversationContext) => {
    setContext(savedContext);
    setError(null);
  }, []);

  // 计算耗时
  const elapsedTime =
    context.startTime && context.endTime
      ? context.endTime - context.startTime
      : context.startTime
        ? Date.now() - context.startTime
        : 0;

  return {
    // 状态
    context,
    error,
    elapsedTime,
    isConversing:
      context.status !== "idle" &&
      context.status !== "complete" &&
      context.status !== "error",

    // 操作
    startConversation,
    cancelConversation,
    regeneratePlan,
    resetConversation,
    saveConversation,
    loadConversation,
  };
}
