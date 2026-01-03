/**
 * 集成示例：如何在对话页面使用全局配置
 *
 * 这个文件展示了如何将现有的对话页面迁移到全局配置系统
 *
 * 使用步骤：
 * 1. 复制这个文件的内容
 * 2. 替换原有的 app/conversation/page.tsx
 * 3. 确保已经安装了所有依赖组件
 */

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useGlobalSettings } from "@/hooks/useGlobalSettings";
import { useConversationSettingsAdapter } from "@/hooks/useSettingsAdapter";
import { useConversation } from "@/hooks/useConversation";
import { usePlanHistory } from "@/hooks/usePlanHistory";
import { GlobalSettingsModal } from "@/components/GlobalSettingsModal";
import ConversationInput from "@/components/conversation/ConversationInput";
import ConversationPanel from "@/components/conversation/ConversationPanel";
import ResearchPlanCard from "@/components/conversation/ResearchPlanCard";
import { PlanHistoryDrawer } from "@/components/conversation/PlanHistoryDrawer";
import { ResearchPlan } from "@/types/conversation";
import { Button } from "@/components/ui/Button";

export default function ConversationPage() {
  const router = useRouter();

  // ✅ 使用全局配置
  const globalSettings = useGlobalSettings();

  // ✅ 使用适配器获取对话功能所需的配置
  const { settings, isLoaded, validateSettings } = useConversationSettingsAdapter();

  const planHistory = usePlanHistory();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isPlanHistoryOpen, setIsPlanHistoryOpen] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);

  // ✅ 对话功能使用适配后的配置
  const {
    context,
    error,
    elapsedTime,
    isConversing,
    startConversation,
    cancelConversation,
    regeneratePlan,
    resetConversation,
    saveConversation,
  } = useConversation(settings);

  // 检查配置有效性
  const { isValid, errors } = validateSettings();

  const handleStart = async (topic: string) => {
    // 验证配置
    if (!isValid) {
      alert(
        `配置错误：\n${errors.join("\n")}\n\n请先在设置中配置 API Key 和模型。`
      );
      setIsSettingsOpen(true);
      return;
    }

    // 开始对话
    await startConversation(topic);
  };

  const handleStartResearch = (plan: ResearchPlan) => {
    // 保存对话历史
    saveConversation();

    // ✅ 使用全局配置，不需要传递provider配置
    // 因为研究页面也会使用全局配置
    if (typeof window !== "undefined") {
      localStorage.setItem("conversation_plan", JSON.stringify(plan));
    }

    console.log("✅ 跳转到研究页面，全局配置已生效:", {
      provider: globalSettings.settings.provider,
      apiKey: globalSettings.getActiveApiKey().substring(0, 10) + "...",
      models: {
        manager: globalSettings.settings.managerModel,
        worker: globalSettings.settings.workerModel,
      }
    });

    // 跳转到研究页面
    router.push("/?from=conversation");
  };

  const handleSavePlan = () => {
    if (context.finalPlan) {
      planHistory.savePlan(context.finalPlan, elapsedTime);
    }
  };

  const handleSelectPlan = (plan: ResearchPlan) => {
    // 使用选中的历史方案启动研究
    handleStartResearch(plan);
  };

  const handleRegenerate = async () => {
    setIsRegenerating(true);
    try {
      await regeneratePlan();
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleReset = () => {
    if (
      confirm(
        "确定要重置当前对话吗？所有对话内容将被清除（已完成的对话会保存到历史记录）。"
      )
    ) {
      if (context.status === "complete" && context.finalPlan) {
        saveConversation();
      }
      resetConversation();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-8 px-4">
      {/* Loading State */}
      {!isLoaded && (
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">加载配置中...</p>
          </div>
        </div>
      )}

      {/* Main Content */}
      {isLoaded && (
        <>
          {/* Header */}
          <div className="max-w-6xl mx-auto mb-8">
            <div className="flex items-center justify-between">
              <button
                onClick={() => router.push("/")}
                className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 transition-colors"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
                返回首页
              </button>

              <div className="flex items-center gap-3">
                {/* ✅ 全局设置按钮 */}
                <Button
                  variant="secondary"
                  onClick={() => setIsSettingsOpen(true)}
                >
                  <svg
                    className="w-4 h-4 mr-2"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  全局设置
                </Button>

                {/* 方案历史按钮 */}
                <Button
                  variant="secondary"
                  onClick={() => setIsPlanHistoryOpen(true)}
                  className="relative"
                >
                  <svg
                    className="w-4 h-4 mr-2"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                  方案历史
                  {planHistory.history.length > 0 && (
                    <span className="absolute -top-1 -right-1 px-1.5 py-0.5 bg-blue-500 text-white text-xs rounded-full">
                      {planHistory.history.length}
                    </span>
                  )}
                </Button>

                {context.status !== "idle" && context.status !== "complete" && (
                  <button
                    onClick={handleReset}
                    className="px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                  >
                    重置对话
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="max-w-6xl mx-auto mb-8">
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
                <p className="text-red-800 dark:text-red-300 font-medium">
                  {error}
                </p>
              </div>
            </div>
          )}

          {/* Configuration Warning */}
          {!isValid && (
            <div className="max-w-6xl mx-auto mb-8">
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-6">
                <div className="flex items-start gap-4">
                  <svg
                    className="w-6 h-6 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                    />
                  </svg>
                  <div>
                    <h3 className="font-semibold text-yellow-800 dark:text-yellow-300 mb-2">
                      配置问题
                    </h3>
                    <ul className="text-sm text-yellow-800 dark:text-yellow-200 space-y-1">
                      {errors.map((err, idx) => (
                        <li key={idx}>• {err}</li>
                      ))}
                    </ul>
                    <div className="mt-3">
                      <Button
                        onClick={() => setIsSettingsOpen(true)}
                        className="bg-yellow-600 hover:bg-yellow-700 text-white"
                      >
                        打开全局设置
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Content Based on Status */}
          {context.status === "idle" && (
            <ConversationInput
              onStart={handleStart}
              isDisabled={!isValid || isConversing}
            />
          )}

          {context.status !== "idle" && context.status !== "complete" && (
            <ConversationPanel
              context={context}
              minRounds={settings.minRounds}
              maxRounds={settings.maxRounds}
              onCancel={cancelConversation}
            />
          )}

          {context.status === "complete" && context.finalPlan && (
            <>
              <ConversationPanel
                context={context}
                minRounds={settings.minRounds}
                maxRounds={settings.maxRounds}
              />

              <div className="mt-8">
                <ResearchPlanCard
                  plan={context.finalPlan}
                  onStartResearch={handleStartResearch}
                  onRegenerate={handleRegenerate}
                  isRegenerating={isRegenerating}
                  onSave={handleSavePlan}
                />
              </div>
            </>
          )}
        </>
      )}

      {/* ✅ 全局设置模态框 */}
      <GlobalSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />

      {/* 方案历史抽屉 */}
      <PlanHistoryDrawer
        isOpen={isPlanHistoryOpen}
        onClose={() => setIsPlanHistoryOpen(false)}
        history={planHistory.history}
        onSelect={handleSelectPlan}
        onDelete={planHistory.deletePlan}
        onClear={planHistory.clearHistory}
      />
    </div>
  );
}
