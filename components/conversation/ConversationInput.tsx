/**
 * ConversationInput Component
 * 研究主题输入组件
 */

"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

interface ConversationInputProps {
  onStart: (topic: string) => void;
  isDisabled?: boolean;
}

export default function ConversationInput({
  onStart,
  isDisabled = false,
}: ConversationInputProps) {
  const [topic, setTopic] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim() && !isDisabled) {
      onStart(topic.trim());
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-xl rounded-2xl border border-white/20 shadow-lg p-8">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent mb-3">
            AI 对话式研究方案生成
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            通过双 AI 对话，将您的研究主题细化为完整的深度研究方案
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              研究主题
            </label>
            <Input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="例如：人工智能在医疗诊断中的应用与挑战"
              className="w-full"
              disabled={isDisabled}
              autoFocus
            />
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              输入您想要深入研究的主题，AI 将通过对话帮助您细化研究方向
            </p>
          </div>

          <Button
            type="submit"
            disabled={!topic.trim() || isDisabled}
            className="w-full"
          >
            开始对话
          </Button>
        </form>

        <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-800">
          <h3 className="text-sm font-semibold text-blue-900 dark:text-blue-300 mb-2">
            💡 对话流程说明
          </h3>
          <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
            <li>• 广度探索者：横向扩展研究范围，探索相关领域和视角</li>
            <li>• 深度挖掘者：纵向深挖核心问题，追问本质和机制</li>
            <li>• 评判者：实时评估对话质量，智能决定何时终止</li>
            <li>
              • 对话通常进行 5-10 轮，最终生成结构化的研究方案
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
