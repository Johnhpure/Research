/**
 * GlobalSettingsModal Component - 重构版
 * 全局统一配置界面 - 卡片式布局，独立启停控制
 */

"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { useGlobalSettings, ProviderType, ApiKeyEntry } from "@/hooks/useGlobalSettings";

interface GlobalSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// 临时配置状态（未保存）
interface TempSettings {
  activeProvider: ProviderType;
  geminiApiKeys: ApiKeyEntry[];
  geminiBaseUrl: string;
  openaiApiKey: string;
  openaiBaseUrl: string;
  managerModel: string;
  workerModel: string;
  verifierModel: string;
  breadthModel: string;
  depthModel: string;
  judgeModel: string;
  researchMode: "standard" | "deeper";
  minIterations: number;
  maxIterations: number;
  useMultiPhaseReport: boolean; // 是否使用分段生成报告
}

export function GlobalSettingsModal({ isOpen, onClose }: GlobalSettingsModalProps) {
  const globalSettings = useGlobalSettings();
  const [hasChanges, setHasChanges] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  // 临时配置（编辑中）
  const [tempSettings, setTempSettings] = useState<TempSettings>({
    activeProvider: globalSettings.settings.provider,
    geminiApiKeys: globalSettings.settings.geminiApiKeys,
    geminiBaseUrl: globalSettings.settings.geminiBaseUrl,
    openaiApiKey: globalSettings.settings.openaiApiKey,
    openaiBaseUrl: globalSettings.settings.openaiBaseUrl,
    managerModel: globalSettings.settings.managerModel,
    workerModel: globalSettings.settings.workerModel,
    verifierModel: globalSettings.settings.verifierModel,
    breadthModel: globalSettings.settings.breadthModel,
    depthModel: globalSettings.settings.depthModel,
    judgeModel: globalSettings.settings.judgeModel,
    researchMode: globalSettings.settings.researchMode,
    minIterations: globalSettings.settings.minIterations,
    maxIterations: globalSettings.settings.maxIterations,
    useMultiPhaseReport: globalSettings.settings.useMultiPhaseReport,
  });

  // 当全局设置加载完成时，同步到临时配置
  useEffect(() => {
    if (globalSettings.isLoaded) {
      setTempSettings({
        activeProvider: globalSettings.settings.provider,
        geminiApiKeys: globalSettings.settings.geminiApiKeys,
        geminiBaseUrl: globalSettings.settings.geminiBaseUrl,
        openaiApiKey: globalSettings.settings.openaiApiKey,
        openaiBaseUrl: globalSettings.settings.openaiBaseUrl,
        managerModel: globalSettings.settings.managerModel,
        workerModel: globalSettings.settings.workerModel,
        verifierModel: globalSettings.settings.verifierModel,
        breadthModel: globalSettings.settings.breadthModel,
        depthModel: globalSettings.settings.depthModel,
        judgeModel: globalSettings.settings.judgeModel,
        researchMode: globalSettings.settings.researchMode,
        minIterations: globalSettings.settings.minIterations,
        maxIterations: globalSettings.settings.maxIterations,
        useMultiPhaseReport: globalSettings.settings.useMultiPhaseReport,
      });
    }
  }, [globalSettings.isLoaded, globalSettings.settings]);

  // ESC键关闭
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    if (isOpen) window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen]);

  // 更新临时配置
  const updateTemp = (updates: Partial<TempSettings>) => {
    setTempSettings(prev => ({ ...prev, ...updates }));
    setHasChanges(true);
    setTestResult(null); // 清除测试结果
  };

  // 切换启用的Provider
  const toggleProvider = (provider: ProviderType) => {
    updateTemp({ activeProvider: provider });
  };

  // Gemini Key 管理
  const addGeminiKey = () => {
    const newKey: ApiKeyEntry = { id: Date.now().toString(), key: "" };
    updateTemp({ geminiApiKeys: [...tempSettings.geminiApiKeys, newKey] });
  };

  const updateGeminiKey = (id: string, key: string) => {
    updateTemp({
      geminiApiKeys: tempSettings.geminiApiKeys.map(k => k.id === id ? { ...k, key } : k)
    });
  };

  const removeGeminiKey = (id: string) => {
    updateTemp({
      geminiApiKeys: tempSettings.geminiApiKeys.filter(k => k.id !== id)
    });
  };

  // 保存配置
  const handleSave = () => {
    globalSettings.saveSettings({
      provider: tempSettings.activeProvider,
      geminiApiKeys: tempSettings.geminiApiKeys,
      geminiBaseUrl: tempSettings.geminiBaseUrl,
      openaiApiKey: tempSettings.openaiApiKey,
      openaiBaseUrl: tempSettings.openaiBaseUrl,
      managerModel: tempSettings.managerModel,
      workerModel: tempSettings.workerModel,
      verifierModel: tempSettings.verifierModel,
      breadthModel: tempSettings.breadthModel,
      depthModel: tempSettings.depthModel,
      judgeModel: tempSettings.judgeModel,
      researchMode: tempSettings.researchMode,
      minIterations: tempSettings.minIterations,
      maxIterations: tempSettings.maxIterations,
      useMultiPhaseReport: tempSettings.useMultiPhaseReport,
    });
    setHasChanges(false);
    setTestResult({ success: true, message: "✅ 配置已保存到浏览器缓存" });
  };

  // 刷新模型列表（先保存配置再刷新）
  const handleRefreshModels = async () => {
    // 先保存当前的临时配置到全局设置
// console.log("📝 保存配置以便刷新模型列表:", tempSettings);
    globalSettings.saveSettings({
      provider: tempSettings.activeProvider,
      geminiApiKeys: tempSettings.geminiApiKeys,
      geminiBaseUrl: tempSettings.geminiBaseUrl,
      openaiApiKey: tempSettings.openaiApiKey,
      openaiBaseUrl: tempSettings.openaiBaseUrl,
    });

    // 等待一小段时间让配置生效
    await new Promise(resolve => setTimeout(resolve, 100));

    // 然后加载模型列表
    await globalSettings.loadAvailableModels();
  };

  // 测试连接
  const handleTest = async () => {
    setIsTesting(true);
    setTestResult(null);

    try {
      // 先保存当前配置
// console.log("📝 保存配置以便测试连接:", tempSettings);
      globalSettings.saveSettings({
        provider: tempSettings.activeProvider,
        geminiApiKeys: tempSettings.geminiApiKeys,
        geminiBaseUrl: tempSettings.geminiBaseUrl,
        openaiApiKey: tempSettings.openaiApiKey,
        openaiBaseUrl: tempSettings.openaiBaseUrl,
      });

      // 等待配置生效
      await new Promise(resolve => setTimeout(resolve, 100));

      const provider = tempSettings.activeProvider;
      const apiKey = provider === "gemini"
        ? tempSettings.geminiApiKeys[0]?.key
        : tempSettings.openaiApiKey;
      const baseUrl = provider === "gemini"
        ? tempSettings.geminiBaseUrl
        : tempSettings.openaiBaseUrl;

      if (!apiKey) {
        setTestResult({ success: false, message: "❌ 请先配置 API Key" });
        setIsTesting(false);
        return;
      }

// console.log("🧪 开始测试连接:", { provider, baseUrl: baseUrl || "默认" });

      // 通过获取模型列表来测试连接（一举两得）
      if (provider === "openai") {
        const { getOpenAIModels } = await import("@/app/actions");
        const models = await getOpenAIModels(apiKey, baseUrl || "https://api.openai.com/v1");

        if (models && models.length > 0) {
          setTestResult({
            success: true,
            message: `✅ 连接成功！获取到 ${models.length} 个模型`
          });
          // 同时刷新模型列表
          await globalSettings.loadAvailableModels();
        } else {
          setTestResult({
            success: false,
            message: "⚠️ API响应成功但未获取到模型列表，请检查API配置"
          });
        }
      } else {
        // Gemini 测试
        const { getAvailableModels } = await import("@/app/actions");
        const models = await getAvailableModels(apiKey, baseUrl);

        if (models && models.length > 0) {
          setTestResult({
            success: true,
            message: `✅ 连接成功！获取到 ${models.length} 个Gemini模型`
          });
          // 同时刷新模型列表
          await globalSettings.loadAvailableModels();
        } else {
          setTestResult({
            success: false,
            message: "⚠️ API响应成功但未获取到模型列表，请检查API Key和Base URL"
          });
        }
      }
    } catch (error) {
      console.error("测试连接失败:", error);
      setTestResult({
        success: false,
        message: `❌ 测试失败: ${error instanceof Error ? error.message : "未知错误"}`
      });
    } finally {
      setIsTesting(false);
    }
  };

  // 关闭处理
  const handleClose = () => {
    if (hasChanges) {
      if (confirm("有未保存的更改，确定要关闭吗？")) {
        setHasChanges(false);
        onClose();
      }
    } else {
      onClose();
    }
  };

  const isGeminiActive = tempSettings.activeProvider === "gemini";
  const isOpenAIActive = tempSettings.activeProvider === "openai";

  return (
    <>
      <div
        className={`modal-backdrop ${isOpen ? "visible" : ""}`}
        onClick={handleClose}
      />
      <div
        className={`modal-dialog ${isOpen ? "visible" : ""}`}
        style={{ maxWidth: "900px", maxHeight: "90vh", overflowY: "auto" }}
      >
        <Card noHover>
          <form onSubmit={(e) => e.preventDefault()}>
          {/* 标题栏 */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-xl font-bold" style={{ color: "var(--text-color)" }}>
                全局API配置
              </h2>
              <p className="text-xs mt-1" style={{ color: "var(--text-color-secondary)" }}>
                配置后，项目所有功能（双AI对话、深度研究等）将使用此配置
              </p>
            </div>
            <Button
              variant="secondary"
              onClick={handleClose}
              className="!rounded-full !p-2 !w-8 !h-8"
              type="button"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </Button>
          </div>

          {/* API供应商配置 - 并列卡片 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {/* Gemini 配置卡片 */}
            <div
              className={`border-2 rounded-lg p-4 transition-all ${
                isGeminiActive
                  ? "border-blue-500 bg-blue-50 dark:bg-blue-900/10"
                  : "border-gray-200 dark:border-gray-700 opacity-60"
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-sm">Gemini API</h3>
                  {isGeminiActive && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300">
                      已启用
                    </span>
                  )}
                </div>
                <button
                  onClick={() => toggleProvider("gemini")}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    isGeminiActive ? "bg-blue-600" : "bg-gray-300 dark:bg-gray-600"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      isGeminiActive ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              <div className={`space-y-3 ${!isGeminiActive && "pointer-events-none opacity-50"}`}>
                <div className="form-group">
                  <label className="text-xs font-medium">API Keys</label>
                  {tempSettings.geminiApiKeys.map((entry, index) => (
                    <div key={entry.id} className="flex gap-2 mb-2">
                      <Input
                        type="password"
                        placeholder={`API Key ${index + 1}`}
                        value={entry.key}
                        onChange={(e) => updateGeminiKey(entry.id, e.target.value)}
                        className="flex-1"
                      />
                      <Button
                        variant="secondary"
                        onClick={() => removeGeminiKey(entry.id)}
                        className="!p-2 !w-8 !h-8"
                      >
                        ×
                      </Button>
                    </div>
                  ))}
                  <Button
                    variant="secondary"
                    onClick={addGeminiKey}
                    className="!text-xs !py-1 w-full"
                  >
                    + 添加密钥
                  </Button>
                  {tempSettings.geminiApiKeys.length > 1 && (
                    <p className="text-xs mt-1 text-gray-500">支持多密钥自动轮转</p>
                  )}
                </div>

                <div className="form-group">
                  <label className="text-xs font-medium">Base URL (可选)</label>
                  <Input
                    type="text"
                    placeholder="https://generativelanguage.googleapis.com"
                    value={tempSettings.geminiBaseUrl}
                    onChange={(e) => updateTemp({ geminiBaseUrl: e.target.value })}
                  />
                </div>
              </div>
            </div>

            {/* OpenAI 配置卡片 */}
            <div
              className={`border-2 rounded-lg p-4 transition-all ${
                isOpenAIActive
                  ? "border-green-500 bg-green-50 dark:bg-green-900/10"
                  : "border-gray-200 dark:border-gray-700 opacity-60"
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-sm">OpenAI 兼容 API</h3>
                  {isOpenAIActive && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300">
                      已启用
                    </span>
                  )}
                </div>
                <button
                  onClick={() => toggleProvider("openai")}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    isOpenAIActive ? "bg-green-600" : "bg-gray-300 dark:bg-gray-600"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      isOpenAIActive ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              <div className={`space-y-3 ${!isOpenAIActive && "pointer-events-none opacity-50"}`}>
                <div className="form-group">
                  <label className="text-xs font-medium">API Key</label>
                  <Input
                    type="password"
                    placeholder="sk-..."
                    value={tempSettings.openaiApiKey}
                    onChange={(e) => updateTemp({ openaiApiKey: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="text-xs font-medium">Base URL (可选)</label>
                  <Input
                    type="text"
                    placeholder="https://api.openai.com/v1"
                    value={tempSettings.openaiBaseUrl}
                    onChange={(e) => updateTemp({ openaiBaseUrl: e.target.value })}
                  />
                  <p className="text-xs mt-1 text-gray-500">
                    支持任何OpenAI兼容API（中转、代理、本地部署等）
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="divider" />

          {/* 模型配置 */}
          <div className="space-y-4 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold">模型配置</h3>
                <p className="text-xs mt-1" style={{ color: "var(--text-color-secondary)" }}>
                  {isGeminiActive
                    ? "Gemini模式：从API自动获取模型列表"
                    : "OpenAI兼容模式：从API自动获取模型列表"}
                </p>
              </div>
              <Button
                variant="secondary"
                onClick={handleRefreshModels}
                disabled={globalSettings.isLoadingModels}
                className="!text-xs !py-1 !px-3"
              >
                {globalSettings.isLoadingModels ? (
                  <>
                    <div className="w-3 h-3 border-2 border-gray-400 border-t-transparent rounded-full animate-spin mr-1" />
                    加载中...
                  </>
                ) : (
                  <>
                    <svg className="w-3 h-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    刷新列表
                  </>
                )}
              </Button>
            </div>

            {globalSettings.availableModels.length === 0 && !globalSettings.isLoadingModels && (
              <div className="p-3 rounded-lg bg-yellow-50 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-200 text-xs">
                ⚠️ 未能加载模型列表，请检查API配置或点击"刷新列表"重试
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* 研究功能模型 */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-600 dark:text-gray-400">研究功能</p>

                <div className="form-group">
                  <label className="text-xs">Manager 模型</label>
                  <Select
                    value={tempSettings.managerModel}
                    onChange={(value) => updateTemp({ managerModel: value })}
                    options={globalSettings.availableModels.map(m => ({
                      value: m.name,
                      label: m.displayName
                    }))}
                    placeholder={globalSettings.isLoadingModels ? "加载中..." : "选择模型..."}
                  />
                </div>

                <div className="form-group">
                  <label className="text-xs">Worker 模型</label>
                  <Select
                    value={tempSettings.workerModel}
                    onChange={(value) => updateTemp({ workerModel: value })}
                    options={globalSettings.availableModels.map(m => ({
                      value: m.name,
                      label: m.displayName
                    }))}
                    placeholder={globalSettings.isLoadingModels ? "加载中..." : "选择模型..."}
                  />
                </div>

                <div className="form-group">
                  <label className="text-xs">Verifier 模型</label>
                  <Select
                    value={tempSettings.verifierModel}
                    onChange={(value) => updateTemp({ verifierModel: value })}
                    options={globalSettings.availableModels.map(m => ({
                      value: m.name,
                      label: m.displayName
                    }))}
                    placeholder={globalSettings.isLoadingModels ? "加载中..." : "选择模型..."}
                  />
                </div>
              </div>

              {/* 对话功能模型 */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-600 dark:text-gray-400">双AI对话功能</p>

                <div className="form-group">
                  <label className="text-xs">广度探索者模型</label>
                  <Select
                    value={tempSettings.breadthModel}
                    onChange={(value) => updateTemp({ breadthModel: value })}
                    options={globalSettings.availableModels.map(m => ({
                      value: m.name,
                      label: m.displayName
                    }))}
                    placeholder={globalSettings.isLoadingModels ? "加载中..." : "选择模型..."}
                  />
                </div>

                <div className="form-group">
                  <label className="text-xs">深度挖掘者模型</label>
                  <Select
                    value={tempSettings.depthModel}
                    onChange={(value) => updateTemp({ depthModel: value })}
                    options={globalSettings.availableModels.map(m => ({
                      value: m.name,
                      label: m.displayName
                    }))}
                    placeholder={globalSettings.isLoadingModels ? "加载中..." : "选择模型..."}
                  />
                </div>

                <div className="form-group">
                  <label className="text-xs">评判者模型</label>
                  <Select
                    value={tempSettings.judgeModel}
                    onChange={(value) => updateTemp({ judgeModel: value })}
                    options={globalSettings.availableModels.map(m => ({
                      value: m.name,
                      label: m.displayName
                    }))}
                    placeholder={globalSettings.isLoadingModels ? "加载中..." : "选择模型..."}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="divider" />

          {/* 研究模式 */}
          <div className="space-y-4 mb-6">
            <h3 className="text-sm font-bold">研究模式</h3>
            <div className="flex gap-2">
              <Button
                variant={tempSettings.researchMode === "standard" ? "primary" : "secondary"}
                onClick={() => updateTemp({ researchMode: "standard" })}
                className="flex-1"
              >
                标准模式
              </Button>
              <Button
                variant={tempSettings.researchMode === "deeper" ? "primary" : "secondary"}
                onClick={() => updateTemp({ researchMode: "deeper" })}
                className="flex-1"
              >
                深度模式
              </Button>
            </div>

            {tempSettings.researchMode === "deeper" && (
              <div className="grid grid-cols-2 gap-3">
                <div className="form-group">
                  <label className="text-xs">最小迭代次数</label>
                  <Input
                    type="number"
                    min="1"
                    max="50"
                    value={tempSettings.minIterations}
                    onChange={(e) => updateTemp({ minIterations: parseInt(e.target.value) || 15 })}
                  />
                </div>
                <div className="form-group">
                  <label className="text-xs">最大迭代次数</label>
                  <Input
                    type="number"
                    min="1"
                    max="999"
                    value={tempSettings.maxIterations}
                    onChange={(e) => updateTemp({ maxIterations: parseInt(e.target.value) || 999 })}
                  />
                </div>
              </div>
            )}

            {/* 分段报告生成开关 */}
            <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-sm font-medium">多轮对话生成报告</h4>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300">
                      推荐
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    通过多轮对话分段生成报告,突破单次生成的token限制。启用后可生成更详细、更完整的研究报告（5000+字）
                  </p>
                </div>
                <button
                  onClick={() => updateTemp({ useMultiPhaseReport: !tempSettings.useMultiPhaseReport })}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    tempSettings.useMultiPhaseReport ? "bg-blue-600" : "bg-gray-300 dark:bg-gray-600"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      tempSettings.useMultiPhaseReport ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* 测试结果显示 */}
          {testResult && (
            <div className={`mb-4 p-3 rounded-lg text-sm ${
              testResult.success
                ? "bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300"
                : "bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-300"
            }`}>
              {testResult.message}
            </div>
          )}

          {/* 底部操作按钮 */}
          <div className="flex justify-between items-center pt-4 border-t">
            <Button
              variant="secondary"
              onClick={handleTest}
              disabled={isTesting}
            >
              {isTesting ? (
                <>
                  <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin mr-2" />
                  测试中...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  测试连接
                </>
              )}
            </Button>

            <div className="flex gap-3">
              <Button variant="secondary" onClick={handleClose}>
                取消
              </Button>
              <Button
                onClick={handleSave}
                className={hasChanges ? "!bg-blue-600 hover:!bg-blue-700" : ""}
              >
                {hasChanges && "💾 "}
                保存配置
              </Button>
            </div>
          </div>
          </form>
        </Card>
      </div>
    </>
  );
}
