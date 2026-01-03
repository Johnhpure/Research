// Types for AI Conversation Feature

/**
 * 对话消息接口
 */
export interface ConversationMessage {
  id: string;
  role: "breadth" | "depth" | "judge" | "user";
  content: string;
  timestamp: number;
}

/**
 * 评判者评估结果
 */
export interface JudgeEvaluation {
  round: number;
  depthScore: number;      // 深度分数 0-100
  breadthScore: number;    // 广度分数 0-100
  clarityScore: number;    // 清晰度分数 0-100
  overallScore: number;    // 综合分数（平均值）
  reasoning: string;       // 评分理由
  shouldContinue: boolean; // 是否应继续对话
}

/**
 * 搜索策略
 */
export interface SearchStrategy {
  topic: string;
  search_queries: string[];
  data_sources: string[];
  focus_keywords: string[];
}

/**
 * 关键问题
 */
export interface KeyQuestion {
  question: string;
  priority: "high" | "medium" | "low";
  rationale: string;
}

/**
 * 研究假设
 */
export interface Hypothesis {
  hypothesis: string;
  validation_method: string;
  expected_sources: string[];
}

/**
 * 研究方案（对话生成的最终输出）
 */
export interface ResearchPlan {
  topic: string;
  outline: string;         // Markdown 格式的研究大纲
  searchStrategies: SearchStrategy[];
  keyQuestions: KeyQuestion[];
  hypotheses: Hypothesis[];
}

/**
 * 对话上下文（完整对话状态）
 */
export interface ConversationContext {
  topic: string;
  messages: ConversationMessage[];
  evaluations: JudgeEvaluation[];
  currentRound: number;
  status: "idle" | "breadth_thinking" | "depth_thinking" | "judge_evaluating" | "plan_generating" | "complete" | "error";
  finalPlan: ResearchPlan | null;
  startTime: number | null;
  endTime: number | null;
}

/**
 * 对话配置
 */
export interface ConversationSettings {
  // API 配置
  provider: "gemini" | "openai";
  apiKey: string;
  baseUrl?: string;

  // 模型配置
  breadthModel: string;
  depthModel: string;
  judgeModel: string;

  // 对话控制参数
  minRounds: number;        // 最小轮次（默认 5）
  maxRounds: number;        // 最大轮次（默认 10）
  qualityThreshold: number; // 质量阈值（默认 85）

  // 频率控制参数
  requestDelay: number;     // 每次请求后的延迟时间（毫秒，默认 20000 = 20秒）

  // 自定义 Prompt（可选）
  useCustomPrompts: boolean;
  breadthPrompt?: string;
  depthPrompt?: string;
  judgePrompt?: string;
  planGeneratorPrompt?: string;
}

/**
 * 对话历史记录
 */
export interface ConversationHistory {
  id: string;
  topic: string;
  timestamp: string;
  context: ConversationContext;
}
