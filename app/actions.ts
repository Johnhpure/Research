"use server";

import { ResearchAgent, GlobalContext, WorkerFinding, ProviderType } from "@/lib/agents";
import { GeminiClient } from "@/lib/gemini";
import { ConversationAgent } from "@/lib/conversation-agents";
import type { ConversationMessage, JudgeEvaluation, ResearchPlan } from "@/types/conversation";

export async function runManagerAction(
    apiKey: string,
    query: string,
    context: GlobalContext,
    model: string,
    baseUrl?: string,
    provider: ProviderType = "gemini"
) {
    const agent = new ResearchAgent(apiKey, model, undefined, baseUrl, provider);
    return await agent.runManager(query, context);
}

export async function runWorkerAction(
    apiKey: string,
    task: any,
    model: string,
    baseUrl?: string,
    provider: ProviderType = "gemini"
) {
    const agent = new ResearchAgent(apiKey, undefined, model, baseUrl, provider);
    return await agent.runWorker(task);
}

export async function runVerifierAction(
    apiKey: string,
    findings: WorkerFinding[],
    context: GlobalContext,
    model: string,
    baseUrl?: string,
    provider: ProviderType = "gemini"
) {
    const agent = new ResearchAgent(apiKey, model, undefined, baseUrl, provider);
    return await agent.runVerifier(findings, context);
}

export async function runWriterAction(
    apiKey: string,
    context: GlobalContext,
    model: string,
    baseUrl?: string,
    provider: ProviderType = "gemini"
) {
    const agent = new ResearchAgent(apiKey, model, undefined, baseUrl, provider);
    return await agent.runWriter(context);
}

export async function getAvailableModels(apiKey: string, baseUrl?: string) {
    const client = new GeminiClient(apiKey, baseUrl);
    return await client.listModels();
}

export async function runClarifierAction(
    apiKey: string,
    query: string,
    model: string,
    conversationContext?: string,
    baseUrl?: string,
    provider: ProviderType = "gemini"
) {
    const agent = new ResearchAgent(apiKey, undefined, model, baseUrl, provider);
    return await agent.runClarifier(query, conversationContext);
}

export async function getOpenAIModels(apiKey: string, host?: string) {
    const baseUrl = host || "https://api.openai.com/v1";
    try {
        const response = await fetch(`${baseUrl}/models`, {
            headers: {
                "Authorization": `Bearer ${apiKey}`,
                "Content-Type": "application/json"
            }
        });
        if (!response.ok) {
            throw new Error(`Failed to fetch OpenAI models: ${response.statusText}`);
        }
        const data = await response.json();
        return data.data
            .map((m: any) => ({
                name: m.id,
                displayName: m.id
            }))
            .sort((a: any, b: any) => a.name.localeCompare(b.name));
    } catch (error) {
        console.error("Failed to fetch OpenAI models", error);
        return [];
    }
}

export async function runBreadthAgentAction(
    apiKey: string,
    topic: string,
    conversationHistory: ConversationMessage[],
    model: string,
    customPrompt?: string,
    baseUrl?: string,
    provider: ProviderType = "gemini"
) {
    const agent = new ConversationAgent(apiKey, baseUrl, provider);
    return await agent.runBreadthAgent(topic, conversationHistory, model, customPrompt);
}

export async function runDepthAgentAction(
    apiKey: string,
    topic: string,
    conversationHistory: ConversationMessage[],
    model: string,
    customPrompt?: string,
    baseUrl?: string,
    provider: ProviderType = "gemini"
) {
    const agent = new ConversationAgent(apiKey, baseUrl, provider);
    return await agent.runDepthAgent(topic, conversationHistory, model, customPrompt);
}

export async function runJudgeAgentAction(
    apiKey: string,
    topic: string,
    conversationHistory: ConversationMessage[],
    round: number,
    minRounds: number,
    maxRounds: number,
    qualityThreshold: number,
    model: string,
    customPrompt?: string,
    baseUrl?: string,
    provider: ProviderType = "gemini"
): Promise<JudgeEvaluation> {
    const agent = new ConversationAgent(apiKey, baseUrl, provider);
    return await agent.runJudgeAgent(
        topic,
        conversationHistory,
        round,
        minRounds,
        maxRounds,
        qualityThreshold,
        model,
        customPrompt
    );
}

export async function generateResearchPlanAction(
    apiKey: string,
    topic: string,
    conversationHistory: ConversationMessage[],
    model: string,
    customPrompt?: string,
    baseUrl?: string,
    provider: ProviderType = "gemini"
): Promise<ResearchPlan> {
    const agent = new ConversationAgent(apiKey, baseUrl, provider);
    return await agent.generateResearchPlan(topic, conversationHistory, model, customPrompt);
}
