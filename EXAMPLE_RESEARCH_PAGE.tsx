/**
 * 集成示例：如何在研究页面使用全局配置
 *
 * 这个文件展示了如何将现有的研究页面迁移到全局配置系统
 *
 * 使用步骤：
 * 1. 复制这个文件的内容
 * 2. 替换原有的 app/page.tsx
 * 3. 确保已经安装了所有依赖组件
 */

"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { GlobalSettingsModal } from "@/components/GlobalSettingsModal";
import { useGlobalSettings } from "@/hooks/useGlobalSettings";
import { useResearchSettingsAdapter } from "@/hooks/useSettingsAdapter";
import { HistoryDrawer } from "@/components/HistoryDrawer";
import { ResearchHeader } from "@/components/ResearchHeader";
import { QueryInput } from "@/components/QueryInput";
import { ClarificationDialog } from "@/components/ClarificationDialog";
import { ResearchPanel } from "@/components/ResearchPanel";
import { LogsPanel } from "@/components/LogsPanel";
import { FinalReport } from "@/components/FinalReport";
import { useResearch } from "@/hooks/useResearch";
import { useClarification } from "@/hooks/useClarification";
import { HistoryItem } from "@/types/research";
import { useLanguage } from "@/components/ui/LanguageContext";
import { ResearchPlan } from "@/types/conversation";

export default function Home() {
  const { t } = useLanguage();
  const searchParams = useSearchParams();

  // ✅ 使用全局配置
  const globalSettings = useGlobalSettings();

  // ✅ 使用适配器获取研究功能所需的配置（兼容现有代码）
  const settings = useResearchSettingsAdapter();

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [conversationPlan, setConversationPlan] = useState<ResearchPlan | null>(null);

  // ✅ 研究功能使用适配后的配置
  const research = useResearch({
    activeProvider: settings.activeProvider,
    apiKey: settings.apiKey,
    getNextApiKey: settings.getNextApiKey,
    resetApiKeyRotation: settings.resetApiKeyRotation,
    geminiBaseUrl: settings.geminiBaseUrl,
    openaiApiKey: settings.openaiApiKey,
    openaiApiHost: settings.openaiApiHost,
    managerModel: settings.managerModel,
    workerModel: settings.workerModel,
    verifierModel: settings.verifierModel,
    clarifierModel: settings.clarifierModel,
    researchMode: settings.researchMode,
    minIterations: settings.minIterations,
    maxIterations: settings.maxIterations
  });

  // 从对话页面跳转时，自动加载对话方案和API配置
  useEffect(() => {
    const fromConversation = searchParams?.get("from") === "conversation";
    if (fromConversation && typeof window !== "undefined") {
      // 读取方案
      const storedPlan = localStorage.getItem("conversation_plan");
      if (storedPlan) {
        try {
          const plan: ResearchPlan = JSON.parse(storedPlan);
          setConversationPlan(plan);
          setQuery(plan.topic);

          // 清除localStorage中的方案
          localStorage.removeItem("conversation_plan");

          // 显示提示并启动研究
          setTimeout(() => {
            if (confirm(`检测到对话生成的研究方案！\n\n主题：${plan.topic}\n\n是否立即开始基于此方案的深度研究？`)) {
              handleStartResearchWithPlan(plan);
            }
          }, 500);
        } catch (error) {
          console.error("Failed to load conversation plan:", error);
        }
      }
    }
  }, [searchParams]);

  const handleStartResearchWithPlan = useCallback((plan: ResearchPlan) => {
    // ✅ 直接使用全局配置，无需传递provider配置
    console.log("🔍 启动研究前的配置检查:", {
      provider: globalSettings.settings.provider,
      apiKey: globalSettings.getActiveApiKey().substring(0, 10) + "...",
      baseUrl: globalSettings.getActiveBaseUrl(),
      managerModel: globalSettings.settings.managerModel,
      workerModel: globalSettings.settings.workerModel
    });

    // 使用对话生成的研究方案主题启动研究
    // TODO: 未来可以将 planMarkdown 传递给 startResearch 作为初始上下文
    const sessionId = research.startResearch(plan.topic, false);
    setCurrentSessionId(sessionId);
  }, [research, globalSettings]);

  const handleStartResearch = useCallback(() => {
    const sessionId = research.startResearch(query);
    setCurrentSessionId(sessionId);
  }, [query, research]);

  const clarification = useClarification({
    activeProvider: settings.activeProvider,
    apiKey: settings.apiKey,
    openaiApiKey: settings.openaiApiKey,
    openaiApiHost: settings.openaiApiHost,
    clarifierModel: settings.clarifierModel,
    onClear: () => { },
    onStartResearch: handleStartResearch
  });

  useEffect(() => { research.logsEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [research.logs]);
  useEffect(() => { clarification.endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [clarification.messages]);

  useEffect(() => {
    const storedHistory = localStorage.getItem("kresearch_history");
    if (storedHistory) { try { setHistory(JSON.parse(storedHistory)); } catch { } }
  }, []);
  useEffect(() => { localStorage.setItem("kresearch_history", JSON.stringify(history)); }, [history]);

  useEffect(() => {
    if (!currentSessionId) return;
    setHistory(prev => {
      const index = prev.findIndex(item => item.id === currentSessionId);
      const elapsed = research.startTime && research.endTime ? research.endTime - research.startTime : undefined;
      const newItem: HistoryItem = {
        id: currentSessionId, query, timestamp: new Date().toISOString(),
        status: research.isResearching ? "in_progress" : research.agentState === "complete" ? "complete" : "failed",
        sufficiencyScore: research.sufficiencyScore, logs: research.logs, globalContext: research.globalContext,
        finalReport: research.finalReport, researchMode: settings.researchMode, agentState: research.agentState,
        elapsedTime: elapsed
      };
      if (index >= 0) { const newHistory = [...prev]; newHistory[index] = newItem; return newHistory; }
      return [newItem, ...prev];
    });
  }, [research.logs, research.sufficiencyScore, research.agentState, research.isResearching, research.finalReport, research.globalContext, research.startTime, research.endTime, currentSessionId, query, settings.researchMode]);

  const loadSession = (id: string) => {
    const session = history.find(h => h.id === id);
    if (session) { setQuery(session.query); setCurrentSessionId(session.id); research.loadSession(session); }
  };

  const handleStart = () => {
    // ✅ 使用全局配置获取API Key
    const activeKey = globalSettings.getActiveApiKey();

    if (!activeKey || !query) {
      alert(t('alertApiKeyQuery'));
      setIsSettingsOpen(true);
      return;
    }
    if (research.isResearching) { research.stopResearch(); return; }
    clarification.run(query);
  };

  const canContinue = !research.isResearching && !clarification.isClarifying && research.globalContext
    && research.agentState !== 'complete' && research.agentState !== 'idle' && research.logs.length > 0;

  return (
    <div className="max-w-5xl mx-auto">
      {/* ✅ 使用全局设置模态框 */}
      <GlobalSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />

      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onSelect={loadSession}
        onClear={() => { setHistory([]); localStorage.removeItem("kresearch_history"); }}
      />

      <main className="space-y-8">
        <ResearchHeader
          onOpenHistory={() => setIsHistoryOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />

        <QueryInput
          query={query}
          setQuery={setQuery}
          isResearching={research.isResearching}
          isClarifying={clarification.isClarifying}
          canContinue={!!canContinue}
          onStart={handleStart}
          onContinue={() => { setCurrentSessionId(research.startResearch(query, true)); }}
        />

        {clarification.isClarifying && (
          <ClarificationDialog
            messages={clarification.messages}
            input={clarification.input}
            setInput={clarification.setInput}
            isWaiting={clarification.isWaiting}
            onSend={() => clarification.respond(query)}
            onSkip={clarification.skip}
            endRef={clarification.endRef}
          />
        )}

        {(research.isResearching || research.logs.length > 0) && !clarification.isClarifying && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
            <div className="lg:col-span-1">
              <ResearchPanel
                isResearching={research.isResearching}
                agentState={research.agentState}
                iteration={research.iteration}
                researchMode={settings.researchMode}
                minIterations={settings.minIterations}
                maxIterations={settings.maxIterations}
                startTime={research.startTime}
                endTime={research.endTime}
              />
            </div>
            <div className="lg:col-span-2">
              <LogsPanel logs={research.logs} endRef={research.logsEndRef} />
            </div>
          </div>
        )}

        {research.finalReport && (
          <FinalReport
            report={research.finalReport}
            onRegenerate={research.regenerateReport}
            isRegenerating={research.isRegenerating}
          />
        )}
      </main>
    </div>
  );
}
