/**
 * useConversationSettings Hook
 * 管理对话功能的配置设置
 */

"use client";

import { useState, useEffect, useCallback } from "react";
import { ConversationSettings } from "@/types/conversation";
import type { ProviderType } from "@/types/research";

const DEFAULT_SETTINGS: ConversationSettings = {
  provider: "gemini",
  apiKey: "",
  baseUrl: "",
  breadthModel: "gemini-2.0-flash-exp",
  depthModel: "gemini-2.0-flash-exp",
  judgeModel: "gemini-2.0-flash-exp",
  minRounds: 5,
  maxRounds: 10,
  qualityThreshold: 85,
  requestDelay: 20000, // 20秒延迟
  useCustomPrompts: false,
  breadthPrompt: "",
  depthPrompt: "",
  judgePrompt: "",
  planGeneratorPrompt: "",
};

export function useConversationSettings() {
  const [settings, setSettings] = useState<ConversationSettings>(DEFAULT_SETTINGS);
  const [isLoaded, setIsLoaded] = useState(false);

  // 从 localStorage 加载配置
  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const stored = localStorage.getItem("conversationSettings");
      if (stored) {
        const parsedSettings = JSON.parse(stored);
        setSettings((prev) => ({
          ...prev,
          ...parsedSettings,
        }));
      }
      setIsLoaded(true);
    } catch (error) {
      console.error("Failed to load conversation settings:", error);
      setIsLoaded(true);
    }
  }, []);

  // 保存配置到 localStorage
  const saveSettings = useCallback((newSettings: Partial<ConversationSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      if (typeof window !== "undefined") {
        localStorage.setItem("conversationSettings", JSON.stringify(updated));
      }
      return updated;
    });
  }, []);

  // 更新单个配置项
  const updateSetting = useCallback(
    <K extends keyof ConversationSettings>(
      key: K,
      value: ConversationSettings[K]
    ) => {
      saveSettings({ [key]: value } as Partial<ConversationSettings>);
    },
    [saveSettings]
  );

  // 重置为默认配置
  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    if (typeof window !== "undefined") {
      localStorage.removeItem("conversationSettings");
    }
  }, []);

  // 从研究配置继承 API 配置
  const inheritFromResearchSettings = useCallback(() => {
    if (typeof window === "undefined") return;

    try {
      // 读取研究配置的各个独立 localStorage keys
      const activeProviderStr = localStorage.getItem("kresearch_active_provider");
      const activeProvider: ProviderType = (activeProviderStr === "openai" ? "openai" : "gemini");
      const geminiApiKeysStr = localStorage.getItem("kresearch_gemini_api_keys");
      const geminiBaseUrl = localStorage.getItem("kresearch_gemini_base_url") || "";
      const openaiApiKey = localStorage.getItem("kresearch_openai_api_key") || "";
      const openaiApiHost = localStorage.getItem("kresearch_openai_api_host") || "";

      // 读取模型配置
      const managerModel = localStorage.getItem("kresearch_manager_model") || "";
      const workerModel = localStorage.getItem("kresearch_worker_model") || "";
      const verifierModel = localStorage.getItem("kresearch_verifier_model") || "";

      let apiKey = "";

      if (activeProvider === "gemini") {
        // 尝试从多API key中读取第一个
        if (geminiApiKeysStr) {
          try {
            const geminiApiKeys = JSON.parse(geminiApiKeysStr);
            if (Array.isArray(geminiApiKeys) && geminiApiKeys.length > 0) {
              apiKey = geminiApiKeys[0]?.key || "";
            }
          } catch {
            // 如果解析失败，尝试读取旧的单一key
            apiKey = localStorage.getItem("gemini_api_key") || "";
          }
        } else {
          // 尝试读取旧的单一key
          apiKey = localStorage.getItem("gemini_api_key") || "";
        }
      } else {
        apiKey = openaiApiKey;
      }

      // 只有在成功读取到有效配置时才保存
      if (apiKey && apiKey.length > 10) {
        // 智能选择模型：
        // - breadthModel 使用 workerModel（执行者，适合快速响应）
        // - depthModel 和 judgeModel 使用 managerModel（管理者，适合深度分析）
        // 如果都没有，使用默认值
        const breadthModelToUse = workerModel || managerModel || (activeProvider === "gemini" ? "gemini-2.0-flash-exp" : "gpt-4o-mini");
        const depthModelToUse = managerModel || verifierModel || (activeProvider === "gemini" ? "gemini-2.0-flash-exp" : "gpt-4o-mini");
        const judgeModelToUse = verifierModel || managerModel || (activeProvider === "gemini" ? "gemini-2.0-flash-exp" : "gpt-4o-mini");

        saveSettings({
          provider: activeProvider,
          apiKey: apiKey,
          baseUrl: activeProvider === "gemini" ? geminiBaseUrl : openaiApiHost,
          breadthModel: breadthModelToUse,
          depthModel: depthModelToUse,
          judgeModel: judgeModelToUse,
        });

      } else {
      }
    } catch (error) {
      console.error("Failed to inherit research settings:", error);
    }
  }, [saveSettings]);

  // 验证配置完整性
  const validateSettings = useCallback((): {
    isValid: boolean;
    errors: string[];
  } => {
    const errors: string[] = [];

    if (!settings.apiKey || settings.apiKey.length < 10) {
      errors.push("API Key 无效或未设置");
    }

    if (!settings.breadthModel) {
      errors.push("广度探索者模型未设置");
    }

    if (!settings.depthModel) {
      errors.push("深度挖掘者模型未设置");
    }

    if (!settings.judgeModel) {
      errors.push("评判者模型未设置");
    }

    if (settings.minRounds < 3) {
      errors.push("最小轮次不能小于 3");
    }

    if (settings.maxRounds < settings.minRounds) {
      errors.push("最大轮次不能小于最小轮次");
    }

    if (settings.qualityThreshold < 50 || settings.qualityThreshold > 100) {
      errors.push("质量阈值必须在 50-100 之间");
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }, [settings]);

  return {
    // 配置状态
    settings,
    isLoaded,

    // 配置更新
    saveSettings,
    updateSetting,
    resetSettings,
    inheritFromResearchSettings,

    // 配置验证
    validateSettings,

    // 便捷访问器
    provider: settings.provider,
    apiKey: settings.apiKey,
    baseUrl: settings.baseUrl,
    breadthModel: settings.breadthModel,
    depthModel: settings.depthModel,
    judgeModel: settings.judgeModel,
    minRounds: settings.minRounds,
    maxRounds: settings.maxRounds,
    qualityThreshold: settings.qualityThreshold,
    useCustomPrompts: settings.useCustomPrompts,
    breadthPrompt: settings.breadthPrompt,
    depthPrompt: settings.depthPrompt,
    judgePrompt: settings.judgePrompt,
    planGeneratorPrompt: settings.planGeneratorPrompt,
  };
}
