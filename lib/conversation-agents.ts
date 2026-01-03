/**
 * Conversation Agents
 * 双AI对话式研究方案生成 - Agent 实现
 */

import { GeminiClient } from "./gemini";
import { OpenAIClient } from "./openai";
import {
  ConversationMessage,
  JudgeEvaluation,
  ResearchPlan,
} from "@/types/conversation";
import {
  BREADTH_AGENT_PROMPT,
  DEPTH_AGENT_PROMPT,
  JUDGE_AGENT_PROMPT,
  PLAN_GENERATOR_PROMPT,
} from "./conversation-prompts";

export type ProviderType = "gemini" | "openai";

interface LLMClient {
  generateText(
    modelName: string,
    prompt: string,
    systemInstruction?: string,
    jsonMode?: boolean,
    tools?: any[]
  ): Promise<string>;
}

/**
 * 对话 Agent 类
 * 负责管理三个对话 Agent 和方案生成器的调用
 */
export class ConversationAgent {
  private client: LLMClient;
  private provider: ProviderType;

  constructor(
    apiKey: string,
    baseUrl?: string,
    provider: ProviderType = "gemini"
  ) {
    this.provider = provider;

    if (provider === "openai") {
      this.client = new OpenAIClient(apiKey, baseUrl);
    } else {
      this.client = new GeminiClient(apiKey, baseUrl);
    }
  }

  /**
   * 广度探索者 Agent
   * 职责：横向扩展研究范围
   */
  async runBreadthAgent(
    topic: string,
    conversationHistory: ConversationMessage[],
    model: string,
    customPrompt?: string
  ): Promise<string> {
    const systemPrompt = customPrompt || BREADTH_AGENT_PROMPT;
    const userPrompt = this.buildContextPrompt(
      topic,
      conversationHistory,
      "breadth"
    );

    try {
      const response = await this.client.generateText(
        model,
        userPrompt,
        systemPrompt,
        false
      );
      return response;
    } catch (error) {
      console.error("❌ 广度探索者错误详情:", {
        error,
        message: error instanceof Error ? error.message : "未知错误",
        provider: this.provider,
        model
      });
      throw new Error(
        `广度探索者执行失败: ${error instanceof Error ? error.message : "未知错误"}`
      );
    }
  }

  /**
   * 深度挖掘者 Agent
   * 职责：纵向深挖核心问题
   */
  async runDepthAgent(
    topic: string,
    conversationHistory: ConversationMessage[],
    model: string,
    customPrompt?: string
  ): Promise<string> {
    const systemPrompt = customPrompt || DEPTH_AGENT_PROMPT;
    const userPrompt = this.buildContextPrompt(
      topic,
      conversationHistory,
      "depth"
    );

    try {
      const response = await this.client.generateText(
        model,
        userPrompt,
        systemPrompt,
        false
      );
      return response;
    } catch (error) {
      console.error("Depth Agent error:", error);
      throw new Error(
        `深度挖掘者执行失败: ${error instanceof Error ? error.message : "未知错误"}`
      );
    }
  }

  /**
   * 评判者 Agent
   * 职责：评估对话质量，决定是否继续
   */
  async runJudgeAgent(
    topic: string,
    conversationHistory: ConversationMessage[],
    round: number,
    minRounds: number,
    maxRounds: number,
    qualityThreshold: number,
    model: string,
    customPrompt?: string
  ): Promise<JudgeEvaluation> {
    const systemPrompt = customPrompt || JUDGE_AGENT_PROMPT;
    const userPrompt = this.buildJudgePrompt(
      topic,
      conversationHistory,
      round,
      minRounds,
      maxRounds,
      qualityThreshold
    );

    try {
      const response = await this.client.generateText(
        model,
        userPrompt,
        systemPrompt,
        true // JSON 模式
      );

      const evaluation = JSON.parse(response) as JudgeEvaluation;

      // 验证评估结果的有效性
      if (
        typeof evaluation.depthScore !== "number" ||
        typeof evaluation.breadthScore !== "number" ||
        typeof evaluation.clarityScore !== "number"
      ) {
        throw new Error("评估结果格式无效");
      }

      // 计算综合分数（如果没有提供）
      if (!evaluation.overallScore) {
        evaluation.overallScore = Math.round(
          (evaluation.depthScore +
            evaluation.breadthScore +
            evaluation.clarityScore) /
            3
        );
      }

      return evaluation;
    } catch (error) {
      console.error("Judge Agent error:", error);

      // 如果解析失败，返回保守的评估结果
      return {
        round,
        depthScore: 50,
        breadthScore: 50,
        clarityScore: 50,
        overallScore: 50,
        reasoning: `评估失败: ${error instanceof Error ? error.message : "未知错误"}，建议继续对话。`,
        shouldContinue: round < maxRounds,
      };
    }
  }

  /**
   * 研究方案生成器
   * 职责：基于完整对话生成结构化研究方案
   */
  async generateResearchPlan(
    topic: string,
    conversationHistory: ConversationMessage[],
    model: string,
    customPrompt?: string
  ): Promise<ResearchPlan> {
    const systemPrompt = customPrompt || PLAN_GENERATOR_PROMPT;
    const userPrompt = this.buildPlanGeneratorPrompt(
      topic,
      conversationHistory
    );

    try {
      const response = await this.client.generateText(
        model,
        userPrompt,
        systemPrompt,
        true // JSON 模式
      );

      const plan = JSON.parse(response) as ResearchPlan;

      // 验证方案的完整性
      if (
        !plan.topic ||
        !plan.outline ||
        !Array.isArray(plan.searchStrategies) ||
        !Array.isArray(plan.keyQuestions) ||
        !Array.isArray(plan.hypotheses)
      ) {
        throw new Error("研究方案格式不完整");
      }

      return plan;
    } catch (error) {
      console.error("Plan Generator error:", error);
      throw new Error(
        `研究方案生成失败: ${error instanceof Error ? error.message : "未知错误"}`
      );
    }
  }

  /**
   * 构建上下文提示（用于 Breadth 和 Depth Agent）
   */
  private buildContextPrompt(
    topic: string,
    history: ConversationMessage[],
    currentRole: "breadth" | "depth"
  ): string {
    // 获取最近的对话历史（最多8条消息，保持上下文窗口合理）
    const recentHistory = history.slice(-8);

    const roleDescriptions = {
      breadth: "广度探索者",
      depth: "深度挖掘者",
    };

    const roleNames: Record<string, string> = {
      breadth: "广度探索者",
      depth: "深度挖掘者",
      judge: "评判者",
      user: "用户",
    };

    let prompt = `# 研究主题\n${topic}\n\n`;

    if (recentHistory.length > 0) {
      prompt += `# 对话历史\n\n`;
      recentHistory.forEach((msg) => {
        prompt += `**${roleNames[msg.role] || msg.role}**:\n${msg.content}\n\n`;
      });
    }

    prompt += `---\n\n`;
    prompt += `# 你的任务\n`;
    prompt += `作为${roleDescriptions[currentRole]}，请基于以上对话继续推进讨论。\n\n`;

    if (currentRole === "breadth") {
      prompt += `请提出1-2个新的扩展方向，帮助拓宽研究范围。注意与深度挖掘者形成互补，避免重复。\n`;
    } else {
      prompt += `请针对1个核心问题进行深度剖析，追问本质和机制。注意与广度探索者形成互补，避免过度发散。\n`;
    }

    return prompt;
  }

  /**
   * 构建评判者提示
   */
  private buildJudgePrompt(
    topic: string,
    history: ConversationMessage[],
    round: number,
    minRounds: number,
    maxRounds: number,
    qualityThreshold: number
  ): string {
    const roleNames: Record<string, string> = {
      breadth: "广度探索者",
      depth: "深度挖掘者",
      judge: "评判者",
      user: "用户",
    };

    let prompt = `# 评估任务\n\n`;
    prompt += `**研究主题**: ${topic}\n`;
    prompt += `**当前轮次**: ${round}/${maxRounds}\n`;
    prompt += `**最小轮次**: ${minRounds}\n`;
    prompt += `**质量阈值**: ${qualityThreshold}\n\n`;

    prompt += `# 完整对话历史\n\n`;
    history.forEach((msg, index) => {
      prompt += `**第 ${Math.floor(index / 2) + 1} 轮 - ${roleNames[msg.role] || msg.role}**:\n`;
      prompt += `${msg.content}\n\n`;
    });

    prompt += `---\n\n`;
    prompt += `# 评估要求\n\n`;
    prompt += `请基于以上对话，从深度、广度、清晰度三个维度进行评分，并决定是否应该继续对话。\n\n`;
    prompt += `**重要提示**：\n`;
    prompt += `- 如果当前轮次 < ${minRounds}，建议继续（无论分数）\n`;
    prompt += `- 如果当前轮次 >= ${maxRounds}，必须终止\n`;
    prompt += `- 如果在范围内，根据质量评分决定\n\n`;
    prompt += `请严格按照 JSON 格式返回评估结果。`;

    return prompt;
  }

  /**
   * 构建方案生成器提示
   */
  private buildPlanGeneratorPrompt(
    topic: string,
    history: ConversationMessage[]
  ): string {
    const roleNames: Record<string, string> = {
      breadth: "广度探索者",
      depth: "深度挖掘者",
      judge: "评判者",
      user: "用户",
    };

    let prompt = `# 方案生成任务\n\n`;
    prompt += `**研究主题**: ${topic}\n\n`;

    prompt += `# 完整对话记录\n\n`;
    history
      .filter((msg) => msg.role !== "judge") // 排除评判者的评估消息
      .forEach((msg, index) => {
        prompt += `**${roleNames[msg.role] || msg.role}**:\n`;
        prompt += `${msg.content}\n\n`;
      });

    prompt += `---\n\n`;
    prompt += `# 生成要求\n\n`;
    prompt += `请基于以上完整对话，生成一个结构化的研究方案。方案必须包含：\n`;
    prompt += `1. **outline**: Markdown 格式的研究大纲（3-4层结构）\n`;
    prompt += `2. **searchStrategies**: 5-10个具体可执行的搜索策略\n`;
    prompt += `3. **keyQuestions**: 5-8个关键问题（按优先级排序）\n`;
    prompt += `4. **hypotheses**: 3-5个可验证的研究假设\n\n`;
    prompt += `请严格按照 JSON 格式返回研究方案，确保所有字段完整且格式正确。`;

    return prompt;
  }
}
