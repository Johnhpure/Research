/**
 * JudgeEvaluation Component
 * 评判者评估结果展示组件
 */

"use client";

import { JudgeEvaluation as JudgeEvaluationType } from "@/types/conversation";

interface JudgeEvaluationProps {
  evaluation: JudgeEvaluationType;
  minRounds: number;
  maxRounds: number;
}

export default function JudgeEvaluation({
  evaluation,
  minRounds,
  maxRounds,
}: JudgeEvaluationProps) {
  const getScoreColor = (score: number) => {
    if (score >= 85) return "text-green-600 dark:text-green-400";
    if (score >= 70) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  const getScoreBg = (score: number) => {
    if (score >= 85) return "bg-green-100 dark:bg-green-900/30";
    if (score >= 70) return "bg-yellow-100 dark:bg-yellow-900/30";
    return "bg-red-100 dark:bg-red-900/30";
  };

  return (
    <div className="w-full max-w-4xl mx-auto mb-6">
      <div className="bg-gradient-to-r from-green-50 to-teal-50 dark:from-green-900/20 dark:to-teal-900/20 border border-green-200 dark:border-green-800 backdrop-blur-xl rounded-2xl p-6 shadow-lg">
        {/* Header */}
        <div className="flex items-center gap-2 mb-4">
          <span className="text-2xl">⚖️</span>
          <h3 className="font-semibold text-green-900 dark:text-green-300">
            评判者评估 - 第 {evaluation.round} 轮
          </h3>
        </div>

        {/* Scores Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
          <div
            className={`${getScoreBg(evaluation.depthScore)} rounded-xl p-3 text-center`}
          >
            <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">
              深度
            </div>
            <div
              className={`text-2xl font-bold ${getScoreColor(evaluation.depthScore)}`}
            >
              {evaluation.depthScore}
            </div>
          </div>

          <div
            className={`${getScoreBg(evaluation.breadthScore)} rounded-xl p-3 text-center`}
          >
            <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">
              广度
            </div>
            <div
              className={`text-2xl font-bold ${getScoreColor(evaluation.breadthScore)}`}
            >
              {evaluation.breadthScore}
            </div>
          </div>

          <div
            className={`${getScoreBg(evaluation.clarityScore)} rounded-xl p-3 text-center`}
          >
            <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">
              清晰度
            </div>
            <div
              className={`text-2xl font-bold ${getScoreColor(evaluation.clarityScore)}`}
            >
              {evaluation.clarityScore}
            </div>
          </div>

          <div
            className={`${getScoreBg(evaluation.overallScore)} rounded-xl p-3 text-center`}
          >
            <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">
              综合
            </div>
            <div
              className={`text-2xl font-bold ${getScoreColor(evaluation.overallScore)}`}
            >
              {evaluation.overallScore}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400 mb-2">
            <span>轮次进度</span>
            <span>
              {evaluation.round} / {maxRounds} (最小: {minRounds})
            </span>
          </div>
          <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-green-500 to-teal-500 transition-all duration-500"
              style={{
                width: `${(evaluation.round / maxRounds) * 100}%`,
              }}
            />
          </div>
        </div>

        {/* Reasoning */}
        <div className="bg-white/50 dark:bg-gray-800/50 rounded-xl p-4">
          <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            评估理由：
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
            {evaluation.reasoning}
          </p>
        </div>

        {/* Decision */}
        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {evaluation.shouldContinue ? (
              <>
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                <span className="text-sm text-blue-600 dark:text-blue-400 font-medium">
                  对话继续中...
                </span>
              </>
            ) : (
              <>
                <div className="w-2 h-2 bg-green-500 rounded-full" />
                <span className="text-sm text-green-600 dark:text-green-400 font-medium">
                  对话已达标，准备生成方案
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
