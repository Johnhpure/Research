/**
 * usePlanHistory Hook
 * 管理研究方案的历史记录
 */

"use client";

import { useState, useEffect, useCallback } from "react";
import { ResearchPlan } from "@/types/conversation";

export interface SavedPlan {
  id: string;
  plan: ResearchPlan;
  timestamp: string;
  elapsedTime?: number;
}

const STORAGE_KEY = "kresearch_plan_history";
const MAX_HISTORY = 20;

export function usePlanHistory() {
  const [history, setHistory] = useState<SavedPlan[]>([]);

  // 从 localStorage 加载历史
  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setHistory(Array.isArray(parsed) ? parsed : []);
      }
    } catch (error) {
      console.error("Failed to load plan history:", error);
    }
  }, []);

  // 保存方案
  const savePlan = useCallback((plan: ResearchPlan, elapsedTime?: number) => {
    const newSavedPlan: SavedPlan = {
      id: `plan-${Date.now()}`,
      plan,
      timestamp: new Date().toISOString(),
      elapsedTime,
    };

    setHistory((prev) => {
      const updated = [newSavedPlan, ...prev];
      const trimmed = updated.slice(0, MAX_HISTORY);

      // 保存到 localStorage
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
        } catch (error) {
          console.error("Failed to save plan:", error);
        }
      }

      return trimmed;
    });

    return newSavedPlan.id;
  }, []);

  // 删除方案
  const deletePlan = useCallback((id: string) => {
    setHistory((prev) => {
      const updated = prev.filter((item) => item.id !== id);

      // 保存到 localStorage
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        } catch (error) {
          console.error("Failed to delete plan:", error);
        }
      }

      return updated;
    });
  }, []);

  // 清空历史
  const clearHistory = useCallback(() => {
    setHistory([]);

    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (error) {
        console.error("Failed to clear history:", error);
      }
    }
  }, []);

  return {
    history,
    savePlan,
    deletePlan,
    clearHistory,
  };
}
