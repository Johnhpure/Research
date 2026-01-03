/**
 * Settings Adapter
 * 适配器：将全局配置转换为现有代码需要的格式
 */

import { useGlobalSettings, ProviderType } from "./useGlobalSettings";
import { useRef, useCallback } from "react";

/**
 * 研究设置适配器
 * 将全局配置适配为 useResearch 所需的格式
 */
export function useResearchSettingsAdapter() {
  const global = useGlobalSettings();
  const currentGeminiKeyIndexRef = useRef(0);

  // Gemini API Key 轮转
  const getNextApiKey = useCallback(() => {
    const validKeys = global.settings.geminiApiKeys.filter((k) => k.key.length > 10);
    if (validKeys.length === 0) {
      return { key: "", index: 0 };
    }
    const index = currentGeminiKeyIndexRef.current % validKeys.length;
    currentGeminiKeyIndexRef.current = (currentGeminiKeyIndexRef.current + 1) % validKeys.length;
    return { key: validKeys[index].key, index };
  }, [global.settings.geminiApiKeys]);

  const resetApiKeyRotation = useCallback(() => {
    currentGeminiKeyIndexRef.current = 0;
  }, []);

  return {
    activeProvider: global.settings.provider,
    apiKey: global.getActiveApiKey(), // 单个key（向后兼容）
    getNextApiKey,
    resetApiKeyRotation,
    getActiveApiKey: global.getActiveApiKey,
    geminiApiKeys: global.settings.geminiApiKeys,
    geminiBaseUrl: global.settings.geminiBaseUrl,  // 直接返回gemini的URL
    openaiApiKey: global.settings.openaiApiKey,
    openaiApiHost: global.settings.openaiBaseUrl,  // 直接返回openai的URL
    managerModel: global.settings.managerModel,
    workerModel: global.settings.workerModel,
    verifierModel: global.settings.verifierModel,
    clarifierModel: global.settings.clarifierModel,
    researchMode: global.settings.researchMode,
    minIterations: global.settings.minIterations,
    maxIterations: global.settings.maxIterations,
    isLoaded: global.isLoaded,
  };
}

/**
 * 对话设置适配器
 * 将全局配置适配为 useConversation 所需的格式
 */
export function useConversationSettingsAdapter() {
  const global = useGlobalSettings();

  return {
    settings: {
      provider: global.settings.provider,
      apiKey: global.getActiveApiKey(),
      baseUrl: global.getActiveBaseUrl(),
      breadthModel: global.settings.breadthModel,
      depthModel: global.settings.depthModel,
      judgeModel: global.settings.judgeModel,
      minRounds: global.settings.conversationMinRounds,
      maxRounds: global.settings.conversationMaxRounds,
      qualityThreshold: global.settings.conversationQualityThreshold,
      requestDelay: global.settings.conversationRequestDelay,
      useCustomPrompts: false,
      breadthPrompt: "",
      depthPrompt: "",
      judgePrompt: "",
      planGeneratorPrompt: "",
    },
    isLoaded: global.isLoaded,
    provider: global.settings.provider,
    apiKey: global.getActiveApiKey(),
    baseUrl: global.getActiveBaseUrl(),
    breadthModel: global.settings.breadthModel,
    depthModel: global.settings.depthModel,
    judgeModel: global.settings.judgeModel,
    minRounds: global.settings.conversationMinRounds,
    maxRounds: global.settings.conversationMaxRounds,
    qualityThreshold: global.settings.conversationQualityThreshold,
    validateSettings: () => {
      const errors: string[] = [];
      const apiKey = global.getActiveApiKey();

      if (!apiKey || apiKey.length < 10) {
        errors.push("API Key 无效或未设置");
      }

      if (!global.settings.breadthModel) {
        errors.push("广度探索者模型未设置");
      }

      if (!global.settings.depthModel) {
        errors.push("深度挖掘者模型未设置");
      }

      if (!global.settings.judgeModel) {
        errors.push("评判者模型未设置");
      }

      if (global.settings.conversationMinRounds < 3) {
        errors.push("最小轮次不能小于 3");
      }

      if (global.settings.conversationMaxRounds < global.settings.conversationMinRounds) {
        errors.push("最大轮次不能小于最小轮次");
      }

      if (
        global.settings.conversationQualityThreshold < 50 ||
        global.settings.conversationQualityThreshold > 100
      ) {
        errors.push("质量阈值必须在 50-100 之间");
      }

      return {
        isValid: errors.length === 0,
        errors,
      };
    },
  };
}
