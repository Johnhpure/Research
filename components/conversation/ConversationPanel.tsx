/**
 * ConversationPanel Component
 * 对话展示面板组件
 */

"use client";

import { useEffect, useRef } from "react";
import { ConversationContext } from "@/types/conversation";
import MessageBubble from "./MessageBubble";
import JudgeEvaluation from "./JudgeEvaluation";
import { Button } from "@/components/ui/Button";

interface ConversationPanelProps {
  context: ConversationContext;
  minRounds: number;
  maxRounds: number;
  onCancel?: () => void;
}

const statusMessages = {
  breadth_thinking: "🔍 广度探索者思考中...",
  depth_thinking: "⚡ 深度挖掘者分析中...",
  judge_evaluating: "⚖️ 评判者评估中...",
  plan_generating: "📝 生成研究方案中...",
  complete: "✅ 对话完成",
  error: "❌ 发生错误",
  idle: "待机中",
};

export default function ConversationPanel({
  context,
  minRounds,
  maxRounds,
  onCancel,
}: ConversationPanelProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 自动滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [context.messages, context.evaluations]);

  // 将消息和评估交替显示
  const interleavedContent: Array<
    | { type: "message"; data: (typeof context.messages)[0] }
    | { type: "evaluation"; data: (typeof context.evaluations)[0] }
  > = [];

  // 按轮次组织内容
  for (let round = 1; round <= context.currentRound; round++) {
    // 添加该轮的消息
    const roundMessages = context.messages.filter((msg) => {
      const msgRound = parseInt(msg.id.split("-")[1]);
      return msgRound === round;
    });

    roundMessages.forEach((msg) => {
      interleavedContent.push({ type: "message", data: msg });
    });

    // 添加该轮的评估
    const roundEval = context.evaluations.find((evaluation) => evaluation.round === round);
    if (roundEval) {
      interleavedContent.push({ type: "evaluation", data: roundEval });
    }
  }

  return (
    <div className="w-full max-w-6xl mx-auto">
      {/* Header */}
      <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-xl rounded-2xl border border-white/20 shadow-lg p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              {context.topic}
            </h2>
            <div className="flex items-center gap-3 text-sm">
              <span className="text-gray-600 dark:text-gray-400">
                {statusMessages[context.status]}
              </span>
              {context.startTime && (
                <span className="text-gray-500 dark:text-gray-500">
                  •  已用时:{" "}
                  {Math.floor(
                    ((context.endTime || Date.now()) - context.startTime) /
                      1000
                  )}{" "}
                  秒
                </span>
              )}
            </div>
          </div>

          {onCancel &&
            context.status !== "complete" &&
            context.status !== "error" && (
              <Button
                variant="secondary"
                onClick={onCancel}
                className="text-red-600 dark:text-red-400"
              >
                取消对话
              </Button>
            )}
        </div>

        {/* Progress */}
        {context.status !== "idle" && context.status !== "error" && (
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400">
              <span>对话进度</span>
              <span>
                第 {context.currentRound} 轮 / 最多 {maxRounds} 轮
              </span>
            </div>
            <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 transition-all duration-500"
                style={{
                  width: `${Math.min((context.currentRound / maxRounds) * 100, 100)}%`,
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Messages and Evaluations */}
      <div className="space-y-4">
        {interleavedContent.map((item, index) => {
          if (item.type === "message") {
            return <MessageBubble key={item.data.id} message={item.data} />;
          } else {
            return (
              <JudgeEvaluation
                key={`eval-${item.data.round}`}
                evaluation={item.data}
                minRounds={minRounds}
                maxRounds={maxRounds}
              />
            );
          }
        })}

        {/* Loading Indicator */}
        {context.status !== "idle" &&
          context.status !== "complete" &&
          context.status !== "error" && (
            <div className="w-full max-w-4xl mx-auto">
              <div className="bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 backdrop-blur-xl rounded-2xl p-6 text-center">
                <div className="flex items-center justify-center gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" />
                  <div
                    className="w-2 h-2 bg-purple-500 rounded-full animate-bounce"
                    style={{ animationDelay: "0.2s" }}
                  />
                  <div
                    className="w-2 h-2 bg-pink-500 rounded-full animate-bounce"
                    style={{ animationDelay: "0.4s" }}
                  />
                </div>
                <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
                  {statusMessages[context.status]}
                </p>
              </div>
            </div>
          )}

        {/* Error Message */}
        {context.status === "error" && (
          <div className="w-full max-w-4xl mx-auto">
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-6">
              <div className="flex items-start gap-3">
                <span className="text-2xl">❌</span>
                <div>
                  <h3 className="font-semibold text-red-900 dark:text-red-300 mb-2">
                    对话过程中发生错误
                  </h3>
                  <p className="text-sm text-red-800 dark:text-red-200">
                    请检查配置或稍后重试
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>
    </div>
  );
}
