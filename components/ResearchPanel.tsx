"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { BrainVisualization } from "@/components/ui/BrainVisualization";
import { AgentState } from "@/types/research";
import { useLanguage } from "@/components/ui/LanguageContext";

interface ResearchPanelProps {
    isResearching: boolean;
    agentState: AgentState;
    iteration: number;
    researchMode: "standard" | "deeper";
    minIterations: number;
    maxIterations: number;
    startTime: number | null;
    endTime: number | null;
    lastSaveTime?: number; // 最后自动保存时间戳
}

function formatTime(ms: number): string {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    if (hours > 0) return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
    if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
    return `${seconds}s`;
}

export function ResearchPanel({
    isResearching, agentState, iteration, researchMode, minIterations, maxIterations, startTime, endTime, lastSaveTime
}: ResearchPanelProps) {
    const { t } = useLanguage();
    const [liveElapsed, setLiveElapsed] = useState(0);
    const [saveTimeAgo, setSaveTimeAgo] = useState<string>("");

    // 更新研究进行时间
    useEffect(() => {
        if (!isResearching || !startTime) {
            setLiveElapsed(0);
            return;
        }
        const interval = setInterval(() => setLiveElapsed(Date.now() - startTime), 1000);
        return () => clearInterval(interval);
    }, [isResearching, startTime]);

    // 更新自动保存时间提示
    useEffect(() => {
        if (!lastSaveTime || !isResearching) {
            setSaveTimeAgo("");
            return;
        }

        const updateSaveTime = () => {
            const secondsAgo = Math.floor((Date.now() - lastSaveTime) / 1000);
            if (secondsAgo < 60) {
                setSaveTimeAgo(`${secondsAgo}秒前`);
            } else {
                const minutesAgo = Math.floor(secondsAgo / 60);
                setSaveTimeAgo(`${minutesAgo}分钟前`);
            }
        };

        updateSaveTime();
        const interval = setInterval(updateSaveTime, 1000);
        return () => clearInterval(interval);
    }, [lastSaveTime, isResearching]);

    const getTimeDisplay = () => {
        if (isResearching && startTime) return formatTime(liveElapsed);
        if (startTime !== null && endTime !== null) return formatTime(endTime - startTime);
        return '--';
    };

    const isComplete = agentState === 'complete';

    return (
        <Card noHover className="h-full flex flex-col items-center justify-center space-y-6 min-h-[300px]">
            <BrainVisualization isActive={isResearching} agentState={agentState} />

            <div className="space-y-2 w-full px-4">
                <div className="flex justify-between text-sm">
                    <span style={{ color: 'var(--text-color-secondary)' }}>{t('iteration')}</span>
                    <span className="font-mono" style={{ color: 'var(--text-color)' }}>{iteration}</span>
                </div>
                <div className="flex justify-between text-sm">
                    <span style={{ color: 'var(--text-color-secondary)' }}>{t('status')}</span>
                    <Badge variant={isComplete ? 'primary' : 'secondary'} className="capitalize">{agentState}</Badge>
                </div>
                <div className="flex justify-between text-sm">
                    <span style={{ color: 'var(--text-color-secondary)' }}>{t('mode')}</span>
                    <Badge variant={researchMode === 'deeper' ? 'primary' : 'secondary'} className="capitalize">
                        {researchMode === 'deeper' ? t('deeper') : t('standard')}
                    </Badge>
                </div>
                {researchMode === 'deeper' && !isComplete && (
                    <div className="flex justify-between text-sm">
                        <span style={{ color: 'var(--text-color-secondary)' }}>{t('target')}</span>
                        <span className="text-xs" style={{ color: 'var(--text-color-secondary)' }}>
                            {minIterations} - {maxIterations === 999 ? '∞' : maxIterations}
                        </span>
                    </div>
                )}
                <div className="flex justify-between text-sm">
                    <span style={{ color: 'var(--text-color-secondary)' }}>{t('timeUsed')}</span>
                    <span className="font-mono text-xs" style={{ color: 'var(--accent-color)' }}>
                        {getTimeDisplay()}
                    </span>
                </div>
                {/* 自动保存状态指示器 */}
                {isResearching && saveTimeAgo && (
                    <div className="flex justify-between text-xs pt-2 border-t border-gray-200 dark:border-gray-700">
                        <span style={{ color: 'var(--text-color-secondary)' }}>
                            💾 自动保存
                        </span>
                        <span className="font-mono" style={{ color: 'var(--accent-color)' }}>
                            {saveTimeAgo}
                        </span>
                    </div>
                )}
            </div>
        </Card>
    );
}

