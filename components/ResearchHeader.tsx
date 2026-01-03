"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { ThemeSwitcher } from "@/components/ui/ThemeSwitcher";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { useLanguage } from "@/components/ui/LanguageContext";

interface ResearchHeaderProps {
    onOpenHistory: () => void;
    onOpenSettings: () => void;
}

export function ResearchHeader({ onOpenHistory, onOpenSettings }: ResearchHeaderProps) {
    const { t } = useLanguage();
    const router = useRouter();

    return (
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-4">
            <div className="space-y-1">
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight" style={{ color: 'var(--text-color)' }}>
                    KResearch
                </h1>
                <p className="text-sm font-light" style={{ color: 'var(--text-color-secondary)' }}>
                    {t('subtitle')}
                </p>
            </div>

            <div className="flex items-center gap-3">
                {/* AI 对话按钮 */}
                <Button
                    variant="secondary"
                    className="!rounded-full !px-4 !py-2 !h-10 hidden sm:flex items-center gap-2"
                    onClick={() => router.push("/conversation")}
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                    </svg>
                    <span className="text-sm font-medium">AI 对话</span>
                </Button>

                {/* 移动端只显示图标 */}
                <Button
                    variant="secondary"
                    className="!rounded-full !p-2 !w-10 !h-10 sm:hidden"
                    onClick={() => router.push("/conversation")}
                    title="AI 对话"
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                    </svg>
                </Button>

                <LanguageSwitcher />
                <ThemeSwitcher />
                <Button variant="secondary" className="!rounded-full !p-2 !w-10 !h-10" onClick={onOpenHistory}>
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </Button>
                <Button variant="secondary" className="!rounded-full !p-2 !w-10 !h-10" onClick={onOpenSettings}>
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                </Button>
            </div>
        </div>
    );
}

