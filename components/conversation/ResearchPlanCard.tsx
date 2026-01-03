/**
 * ResearchPlanCard Component
 * 研究方案展示卡片组件
 */

"use client";

import { useState } from "react";
import { ResearchPlan } from "@/types/conversation";
import { Button } from "@/components/ui/Button";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface ResearchPlanCardProps {
  plan: ResearchPlan;
  onStartResearch: (plan: ResearchPlan) => void;
  onRegenerate?: () => void;
  isRegenerating?: boolean;
  onSave?: () => void;
}

export default function ResearchPlanCard({
  plan,
  onStartResearch,
  onRegenerate,
  isRegenerating = false,
  onSave,
}: ResearchPlanCardProps) {
  const [activeTab, setActiveTab] = useState<
    "outline" | "search" | "questions" | "hypotheses"
  >("outline");
  const [isSaved, setIsSaved] = useState(false);

  const priorityColors = {
    high: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
    medium:
      "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
    low: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  };

  return (
    <div className="w-full max-w-6xl mx-auto">
      <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-xl rounded-2xl border border-white/20 shadow-lg overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-500 p-6 text-white">
          <h2 className="text-2xl font-bold mb-2">✨ 研究方案已生成</h2>
          <p className="text-blue-100">{plan.topic}</p>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
          {[
            { id: "outline", label: "📝 研究大纲", count: null },
            {
              id: "search",
              label: "🔍 搜索策略",
              count: plan.searchStrategies.length,
            },
            {
              id: "questions",
              label: "❓ 关键问题",
              count: plan.keyQuestions.length,
            },
            {
              id: "hypotheses",
              label: "🧪 研究假设",
              count: plan.hypotheses.length,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() =>
                setActiveTab(
                  tab.id as "outline" | "search" | "questions" | "hypotheses"
                )
              }
              className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? "bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 border-b-2 border-blue-500"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
              }`}
            >
              {tab.label}
              {tab.count !== null && (
                <span className="ml-2 px-2 py-0.5 bg-gray-200 dark:bg-gray-700 rounded-full text-xs">
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-6 max-h-[600px] overflow-y-auto">
          {/* Outline Tab */}
          {activeTab === "outline" && (
            <div className="prose prose-sm dark:prose-invert max-w-none">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {plan.outline}
              </ReactMarkdown>
            </div>
          )}

          {/* Search Strategies Tab */}
          {activeTab === "search" && (
            <div className="space-y-4">
              {plan.searchStrategies.map((strategy, index) => (
                <div
                  key={index}
                  className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4 border border-gray-200 dark:border-gray-700"
                >
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                    {index + 1}. {strategy.topic}
                  </h3>

                  <div className="space-y-3">
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        搜索查询：
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {strategy.search_queries.map((query, qIndex) => (
                          <span
                            key={qIndex}
                            className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-lg text-sm"
                          >
                            {query}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        数据来源：
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {strategy.data_sources.map((source, sIndex) => (
                          <span
                            key={sIndex}
                            className="px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 rounded-lg text-sm"
                          >
                            {source}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        关键词：
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {strategy.focus_keywords.map((keyword, kIndex) => (
                          <span
                            key={kIndex}
                            className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 rounded-lg text-sm"
                          >
                            {keyword}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Key Questions Tab */}
          {activeTab === "questions" && (
            <div className="space-y-4">
              {plan.keyQuestions.map((question, index) => (
                <div
                  key={index}
                  className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4 border border-gray-200 dark:border-gray-700"
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`px-2 py-1 rounded-lg text-xs font-medium ${priorityColors[question.priority]}`}
                    >
                      {question.priority === "high"
                        ? "高"
                        : question.priority === "medium"
                          ? "中"
                          : "低"}
                    </span>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                        {index + 1}. {question.question}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {question.rationale}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Hypotheses Tab */}
          {activeTab === "hypotheses" && (
            <div className="space-y-4">
              {plan.hypotheses.map((hypothesis, index) => (
                <div
                  key={index}
                  className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4 border border-gray-200 dark:border-gray-700"
                >
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                    {index + 1}. {hypothesis.hypothesis}
                  </h3>

                  <div className="space-y-3">
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        验证方法：
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {hypothesis.validation_method}
                      </p>
                    </div>

                    <div>
                      <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        期望数据来源：
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {hypothesis.expected_sources.map((source, sIndex) => (
                          <span
                            key={sIndex}
                            className="px-3 py-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm"
                          >
                            {source}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="bg-gray-50 dark:bg-gray-900/50 p-6 border-t border-gray-200 dark:border-gray-700 flex gap-4">
          {onRegenerate && (
            <Button
              variant="secondary"
              onClick={onRegenerate}
              disabled={isRegenerating}
            >
              {isRegenerating ? "重新生成中..." : "🔄 重新生成方案"}
            </Button>
          )}

          {onSave && (
            <Button
              variant="secondary"
              onClick={() => {
                onSave();
                setIsSaved(true);
                setTimeout(() => setIsSaved(false), 2000);
              }}
              disabled={isRegenerating || isSaved}
              className={isSaved ? "!bg-green-100 !text-green-700 dark:!bg-green-900/30 dark:!text-green-300" : ""}
            >
              {isSaved ? "✓ 已保存" : "💾 保存方案"}
            </Button>
          )}

          <Button
            onClick={() => onStartResearch(plan)}
            className="flex-1"
            disabled={isRegenerating}
          >
            🚀 开始深度研究
          </Button>
        </div>
      </div>
    </div>
  );
}
