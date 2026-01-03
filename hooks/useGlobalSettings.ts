/**
 * useGlobalSettings Hook
 * 全局统一的API配置管理
 * 所有功能（双AI对话、深度研究等）都从这里读取配置
 */

"use client";

import { useState, useEffect, useCallback } from "react";
import { getAvailableModels, getOpenAIModels } from "@/app/actions";

export type ProviderType = "gemini" | "openai";

export interface ModelOption {
  name: string;
  displayName: string;
}

export interface ApiKeyEntry {
  id: string;
  key: string;
}

export interface GlobalSettings {
  // API 供应商配置
  provider: ProviderType;

  // Gemini 配置
  geminiApiKeys: ApiKeyEntry[];
  geminiBaseUrl: string;

  // OpenAI 配置
  openaiApiKey: string;
  openaiBaseUrl: string;

  // 模型配置（用户自由选择，不限制provider）
  managerModel: string;      // 研究-管理者模型
  workerModel: string;       // 研究-工作者模型
  verifierModel: string;     // 研究-验证者模型
  clarifierModel: string;    // 研究-澄清者模型
  breadthModel: string;      // 对话-广度探索者模型
  depthModel: string;        // 对话-深度挖掘者模型
  judgeModel: string;        // 对话-评判者模型

  // 研究模式配置
  researchMode: "standard" | "deeper";
  minIterations: number;
  maxIterations: number;
  useMultiPhaseReport: boolean; // 是否使用分段生成报告（突破token限制）

  // 对话配置
  conversationMinRounds: number;
  conversationMaxRounds: number;
  conversationQualityThreshold: number;
  conversationRequestDelay: number;
}

const STORAGE_KEY = "kresearch_global_settings";

const DEFAULT_SETTINGS: GlobalSettings = {
  provider: "openai",
  geminiApiKeys: [],
  geminiBaseUrl: "",
  openaiApiKey: "",
  openaiBaseUrl: "",
  managerModel: "",
  workerModel: "",
  verifierModel: "",
  clarifierModel: "",
  breadthModel: "",
  depthModel: "",
  judgeModel: "",
  researchMode: "standard",
  minIterations: 15,
  maxIterations: 999,
  useMultiPhaseReport: true, // 默认启用分段生成
  conversationMinRounds: 5,
  conversationMaxRounds: 10,
  conversationQualityThreshold: 85,
  conversationRequestDelay: 20000,
};

export function useGlobalSettings() {
  const [settings, setSettings] = useState<GlobalSettings>(DEFAULT_SETTINGS);
  const [isLoaded, setIsLoaded] = useState(false);
  const [availableModels, setAvailableModels] = useState<ModelOption[]>([]);
  const [isLoadingModels, setIsLoadingModels] = useState(false);

  // 从 localStorage 加载配置
  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setSettings((prev) => ({
          ...prev,
          ...parsed,
        }));
      }
      setIsLoaded(true);
    } catch (error) {
      console.error("Failed to load global settings:", error);
      setIsLoaded(true);
    }
  }, []);

  // 保存配置到 localStorage
  const saveSettings = useCallback((newSettings: Partial<GlobalSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };

      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        } catch (error) {
          console.error("Failed to save settings:", error);
        }
      }

      return updated;
    });
  }, []);

  // 获取当前激活的API密钥
  const getActiveApiKey = useCallback((): string => {
    let key = "";
    if (settings.provider === "openai") {
      key = settings.openaiApiKey;
    } else {
      // Gemini: 返回第一个有效的key
      const validKeys = settings.geminiApiKeys.filter((k) => k.key.length > 10);
      key = validKeys.length > 0 ? validKeys[0].key : "";
    }
    return key;
  }, [settings.provider, settings.openaiApiKey, settings.geminiApiKeys]);

  // 获取当前激活的Base URL
  const getActiveBaseUrl = useCallback((): string => {
    if (settings.provider === "openai") {
      return settings.openaiBaseUrl || "https://api.openai.com/v1";
    } else {
      return settings.geminiBaseUrl || "https://generativelanguage.googleapis.com";
    }
  }, [settings.provider, settings.openaiBaseUrl, settings.geminiBaseUrl]);

  // 获取轮转的API密钥（用于Gemini多key支持）
  const getNextGeminiKey = useCallback((): { key: string; index: number } => {
    const validKeys = settings.geminiApiKeys.filter((k) => k.key.length > 10);
    if (validKeys.length === 0) {
      return { key: "", index: 0 };
    }

    // 简单轮转：使用时间戳模运算
    const index = Date.now() % validKeys.length;
    return { key: validKeys[index].key, index };
  }, [settings.geminiApiKeys]);

  // 加载可用模型列表
  const loadAvailableModels = useCallback(async () => {
    const apiKey = getActiveApiKey();
    const baseUrl = getActiveBaseUrl();

    if (!apiKey || apiKey.length < 10) {
      setAvailableModels([]);
      return;
    }

    setIsLoadingModels(true);
    try {
      let models: ModelOption[] = [];

      if (settings.provider === "openai") {
        // OpenAI 兼容模式：获取模型列表
        const rawModels = await getOpenAIModels(apiKey, baseUrl);
        models = rawModels || [];
      } else {
        // Gemini 模式：获取模型列表
        const rawModels = await getAvailableModels(apiKey, baseUrl);
        if (rawModels && rawModels.length > 0) {
          models = rawModels
            .filter((m: any) => m.name.includes("gemini"))
            .map((m: any) => ({
              name: m.name,
              displayName: m.name.replace("models/", ""),
            }))
            .sort((a: ModelOption, b: ModelOption) => a.name.localeCompare(b.name));
        }
      }

      setAvailableModels(models);

      // 自动选择第一个模型（如果当前模型为空且有模型列表）
      if (models.length > 0) {
        setSettings((prev) => {
          const updates: Partial<GlobalSettings> = {};
          if (!prev.managerModel) updates.managerModel = models[0].name;
          if (!prev.workerModel) updates.workerModel = models[0].name;
          if (!prev.verifierModel) updates.verifierModel = models[0].name;
          if (!prev.clarifierModel) updates.clarifierModel = models[0].name;
          if (!prev.breadthModel) updates.breadthModel = models[0].name;
          if (!prev.depthModel) updates.depthModel = models[0].name;
          if (!prev.judgeModel) updates.judgeModel = models[0].name;

          if (Object.keys(updates).length > 0) {
            const updated = { ...prev, ...updates };
            // 保存到localStorage
            if (typeof window !== "undefined") {
              try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
              } catch (error) {
                console.error("Failed to save settings:", error);
              }
            }
            return updated;
          }
          return prev;
        });
      }
    } catch (error) {
      console.error("❌ 加载模型失败:", error);
      setAvailableModels([]);
    } finally {
      setIsLoadingModels(false);
    }
  }, [settings.provider, getActiveApiKey, getActiveBaseUrl]);

  // 当provider或API配置变化时，重新加载模型列表
  useEffect(() => {
    if (isLoaded) {
      loadAvailableModels();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    isLoaded,
    settings.provider,
    settings.openaiApiKey,
    settings.openaiBaseUrl,
    settings.geminiApiKeys.length,  // 只关注数组长度变化
    settings.geminiBaseUrl,
  ]);

  // Gemini API Key 管理
  const addGeminiApiKey = useCallback(() => {
    const newKey: ApiKeyEntry = {
      id: Math.random().toString(36).substring(7),
      key: "",
    };
    saveSettings({
      geminiApiKeys: [...settings.geminiApiKeys, newKey],
    });
  }, [settings.geminiApiKeys, saveSettings]);

  const removeGeminiApiKey = useCallback(
    (id: string) => {
      saveSettings({
        geminiApiKeys: settings.geminiApiKeys.filter((k) => k.id !== id),
      });
    },
    [settings.geminiApiKeys, saveSettings]
  );

  const updateGeminiApiKey = useCallback(
    (id: string, key: string) => {
      saveSettings({
        geminiApiKeys: settings.geminiApiKeys.map((k) =>
          k.id === id ? { ...k, key } : k
        ),
      });
    },
    [settings.geminiApiKeys, saveSettings]
  );

  return {
    // 状态
    settings,
    isLoaded,
    availableModels,
    isLoadingModels,

    // 操作
    saveSettings,
    getActiveApiKey,
    getActiveBaseUrl,
    getNextGeminiKey,
    loadAvailableModels,

    // Gemini Key 管理
    addGeminiApiKey,
    removeGeminiApiKey,
    updateGeminiApiKey,
  };
}
