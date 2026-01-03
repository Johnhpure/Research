/**
 * EnhancedReport Component - Canvas 风格的美化报告展示
 * 提供类似 Gemini Canvas 的视觉丰富、交互式报告体验
 */

"use client";

import { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { useLanguage } from "@/components/ui/LanguageContext";

interface EnhancedReportProps {
    report: string;
    onRegenerate?: () => void;
    isRegenerating?: boolean;
}

interface TocItem {
    id: string;
    text: string;
    level: number;
}

export function EnhancedReport({ report, onRegenerate, isRegenerating }: EnhancedReportProps) {
    const { t } = useLanguage();
    const [copied, setCopied] = useState(false);
    const [canvasMode, setCanvasMode] = useState(true); // 默认开启 Canvas 模式
    const [toc, setToc] = useState<TocItem[]>([]);
    const [activeTocId, setActiveTocId] = useState<string>("");
    const reportRef = useRef<HTMLDivElement>(null);

    // 生成目录
    useEffect(() => {
        if (!report) return;

        const headings: TocItem[] = [];
        const lines = report.split('\n');

        lines.forEach((line, index) => {
            const h1Match = line.match(/^#\s+(.+)$/);
            const h2Match = line.match(/^##\s+(.+)$/);
            const h3Match = line.match(/^###\s+(.+)$/);

            if (h1Match) {
                const text = h1Match[1].trim();
                headings.push({ id: `heading-${index}`, text, level: 1 });
            } else if (h2Match) {
                const text = h2Match[1].trim();
                headings.push({ id: `heading-${index}`, text, level: 2 });
            } else if (h3Match) {
                const text = h3Match[1].trim();
                headings.push({ id: `heading-${index}`, text, level: 3 });
            }
        });

        setToc(headings);
    }, [report]);

    // 监听滚动，高亮当前章节
    useEffect(() => {
        const handleScroll = () => {
            const headingElements = reportRef.current?.querySelectorAll('h1, h2, h3');
            if (!headingElements) return;

            let current = "";
            headingElements.forEach((heading) => {
                const rect = heading.getBoundingClientRect();
                if (rect.top <= 150 && rect.top >= -rect.height) {
                    current = heading.id;
                }
            });

            if (current) setActiveTocId(current);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const copyToClipboard = () => {
        navigator.clipboard.writeText(report);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const scrollToHeading = (id: string) => {
        const element = document.getElementById(id);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    const exportToHTML = () => {
        const htmlContent = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>研究报告</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
            line-height: 1.6;
            max-width: 900px;
            margin: 40px auto;
            padding: 20px;
            background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
        }
        .report-container {
            background: white;
            padding: 40px;
            border-radius: 12px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        }
        h1 { color: #1a202c; font-size: 2em; border-bottom: 3px solid #667eea; padding-bottom: 10px; }
        h2 { color: #2d3748; font-size: 1.5em; margin-top: 30px; border-left: 4px solid #667eea; padding-left: 15px; }
        h3 { color: #4a5568; font-size: 1.2em; margin-top: 20px; }
        a { color: #667eea; text-decoration: none; }
        a:hover { text-decoration: underline; }
        blockquote { border-left: 4px solid #667eea; padding-left: 20px; color: #718096; font-style: italic; }
        code { background: #f7fafc; padding: 2px 6px; border-radius: 4px; font-size: 0.9em; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th, td { border: 1px solid #e2e8f0; padding: 10px; text-align: left; }
        th { background: #f7fafc; font-weight: 600; }
    </style>
</head>
<body>
    <div class="report-container">
        ${reportRef.current?.innerHTML || ''}
    </div>
</body>
</html>
        `;

        const blob = new Blob([htmlContent], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `研究报告-${new Date().toLocaleDateString()}.html`;
        a.click();
        URL.revokeObjectURL(url);
    };

    // Canvas 模式的自定义渲染组件
    const canvasComponents = {
        h1: ({ children, ...props }: any) => {
            const text = children?.toString() || '';
            const id = `heading-${text.replace(/\s+/g, '-')}`;
            return (
                <div className="mb-8 animate-fade-in">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-1 h-12 rounded-full bg-gradient-to-b from-blue-500 to-purple-500"></div>
                        <h1 id={id} className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                            {children}
                        </h1>
                    </div>
                    <div className="h-1 w-full bg-gradient-to-r from-blue-500/30 via-purple-500/30 to-transparent rounded-full"></div>
                </div>
            );
        },
        h2: ({ children, ...props }: any) => {
            const text = children?.toString() || '';
            const id = `heading-${text.replace(/\s+/g, '-')}`;
            return (
                <div className="mt-10 mb-6 animate-fade-in">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-lg font-bold shadow-lg">
                            📊
                        </div>
                        <h2 id={id} className="text-2xl font-bold" style={{ color: 'var(--text-color)' }}>
                            {children}
                        </h2>
                    </div>
                    <div className="h-0.5 w-full bg-gradient-to-r from-blue-500/20 to-transparent rounded-full mt-2"></div>
                </div>
            );
        },
        h3: ({ children, ...props }: any) => {
            const text = children?.toString() || '';
            const id = `heading-${text.replace(/\s+/g, '-')}`;
            return (
                <div className="mt-6 mb-4 animate-fade-in">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                        <h3 id={id} className="text-xl font-semibold" style={{ color: 'var(--text-color)' }}>
                            {children}
                        </h3>
                    </div>
                </div>
            );
        },
        p: ({ children }: any) => (
            <p className="mb-4 leading-relaxed text-base" style={{ color: 'var(--text-color)' }}>
                {children}
            </p>
        ),
        ul: ({ children }: any) => (
            <ul className="space-y-2 mb-4 ml-6">
                {children}
            </ul>
        ),
        ol: ({ children }: any) => (
            <ol className="space-y-2 mb-4 ml-6">
                {children}
            </ol>
        ),
        li: ({ children }: any) => (
            <li className="flex items-start gap-2 leading-relaxed">
                <span className="text-blue-500 mt-1.5">•</span>
                <span className="flex-1">{children}</span>
            </li>
        ),
        strong: ({ children }: any) => (
            <strong className="font-semibold px-1 py-0.5 bg-yellow-100 dark:bg-yellow-900/30 rounded" style={{ color: 'var(--text-color)' }}>
                {children}
            </strong>
        ),
        a: ({ href, children }: any) => (
            <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
                style={{ color: 'var(--accent-color)' }}
            >
                {children}
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
            </a>
        ),
        code: ({ children }: any) => (
            <code className="px-2 py-1 rounded-md text-sm font-mono bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                {children}
            </code>
        ),
        blockquote: ({ children }: any) => (
            <blockquote className="my-4 pl-6 pr-4 py-3 border-l-4 rounded-r-lg bg-gradient-to-r from-blue-50/50 to-transparent dark:from-blue-900/20 dark:to-transparent" style={{ borderColor: 'var(--accent-color)' }}>
                <div className="flex items-start gap-3">
                    <div className="text-3xl text-blue-500 opacity-50">"</div>
                    <div className="flex-1 italic" style={{ color: 'var(--text-color-secondary)' }}>
                        {children}
                    </div>
                </div>
            </blockquote>
        ),
        table: ({ children }: any) => (
            <div className="my-6 overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700 shadow-md">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    {children}
                </table>
            </div>
        ),
        thead: ({ children }: any) => (
            <thead className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/30 dark:to-purple-900/30">
                {children}
            </thead>
        ),
        th: ({ children }: any) => (
            <th className="px-4 py-3 text-left text-sm font-semibold" style={{ color: 'var(--text-color)' }}>
                {children}
            </th>
        ),
        td: ({ children }: any) => (
            <td className="px-4 py-3 text-sm border-t border-gray-200 dark:border-gray-700">
                {children}
            </td>
        ),
        tr: ({ children }: any) => (
            <tr className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                {children}
            </tr>
        ),
    };

    // 普通模式的渲染组件（原来的样式）
    const normalComponents = {
        h1: ({ children }: any) => <h1 className="text-xl font-bold mt-6 mb-3" style={{ color: 'var(--text-color)' }}>{children}</h1>,
        h2: ({ children }: any) => <h2 className="text-lg font-bold mt-5 mb-2" style={{ color: 'var(--text-color)' }}>{children}</h2>,
        h3: ({ children }: any) => <h3 className="text-base font-semibold mt-4 mb-2" style={{ color: 'var(--text-color)' }}>{children}</h3>,
        p: ({ children }: any) => <p className="mb-3 leading-relaxed">{children}</p>,
        ul: ({ children }: any) => <ul className="list-disc pl-5 mb-3 space-y-1">{children}</ul>,
        ol: ({ children }: any) => <ol className="list-decimal pl-5 mb-3 space-y-1">{children}</ol>,
        li: ({ children }: any) => <li className="leading-relaxed">{children}</li>,
        strong: ({ children }: any) => <strong className="font-semibold" style={{ color: 'var(--text-color)' }}>{children}</strong>,
        a: ({ href, children }: any) => (
            <a href={href} target="_blank" rel="noopener noreferrer" className="underline" style={{ color: 'var(--accent-color)' }}>
                {children}
            </a>
        ),
        code: ({ children }: any) => (
            <code className="px-1 py-0.5 rounded text-sm" style={{ background: 'var(--glass-bg)' }}>{children}</code>
        ),
        blockquote: ({ children }: any) => (
            <blockquote className="border-l-4 pl-4 my-3 italic" style={{ borderColor: 'var(--accent-color)', color: 'var(--text-color-secondary)' }}>
                {children}
            </blockquote>
        ),
        table: ({ children }: any) => (
            <div className="overflow-x-auto my-4">
                <table className="min-w-full border-collapse" style={{ border: '1px solid var(--glass-border)' }}>
                    {children}
                </table>
            </div>
        ),
        thead: ({ children }: any) => <thead style={{ background: 'var(--glass-bg)' }}>{children}</thead>,
        th: ({ children }: any) => <th className="px-3 py-2 text-left text-sm font-semibold" style={{ border: '1px solid var(--glass-border)', color: 'var(--text-color)' }}>{children}</th>,
        td: ({ children }: any) => <td className="px-3 py-2 text-sm" style={{ border: '1px solid var(--glass-border)' }}>{children}</td>,
        tr: ({ children }: any) => <tr>{children}</tr>,
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 animate-fade-in mb-20">
            {/* 目录侧边栏（仅在 Canvas 模式显示） */}
            {canvasMode && toc.length > 0 && (
                <div className="lg:col-span-1 hidden lg:block">
                    <div className="sticky top-24">
                        <Card noHover className="!p-4">
                            <h3 className="text-sm font-bold mb-3 flex items-center gap-2" style={{ color: 'var(--text-color)' }}>
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                </svg>
                                目录导航
                            </h3>
                            <nav className="space-y-1 max-h-[70vh] overflow-y-auto">
                                {toc.map((item) => (
                                    <button
                                        key={item.id}
                                        onClick={() => scrollToHeading(item.id)}
                                        className={`w-full text-left text-xs py-1.5 px-2 rounded transition-all ${
                                            activeTocId === item.id
                                                ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-medium'
                                                : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                                        }`}
                                        style={{
                                            paddingLeft: `${item.level * 8}px`,
                                            color: activeTocId === item.id ? undefined : 'var(--text-color-secondary)'
                                        }}
                                    >
                                        {item.level === 1 && '📌 '}
                                        {item.level === 2 && '📊 '}
                                        {item.level === 3 && '• '}
                                        {item.text}
                                    </button>
                                ))}
                            </nav>
                        </Card>
                    </div>
                </div>
            )}

            {/* 主报告内容 */}
            <div className={canvasMode && toc.length > 0 ? "lg:col-span-3" : "lg:col-span-4"}>
                <Card noHover className="relative">
                    {/* 工具栏 */}
                    <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200 dark:border-gray-700">
                        <h2 className="text-2xl font-bold flex items-center gap-3" style={{ color: 'var(--text-color)' }}>
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white shadow-lg">
                                📄
                            </div>
                            {t('finalReport')}
                        </h2>
                        <div className="flex gap-2 flex-wrap">
                            {/* Canvas 模式切换 */}
                            <Button
                                onClick={() => setCanvasMode(!canvasMode)}
                                variant={canvasMode ? "primary" : "secondary"}
                                className="text-xs !px-3 !py-1 gap-2"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                                </svg>
                                {canvasMode ? 'Canvas 模式' : '普通模式'}
                            </Button>

                            {/* 导出 HTML */}
                            <Button
                                onClick={exportToHTML}
                                variant="secondary"
                                className="text-xs !px-3 !py-1 gap-2"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                导出网页
                            </Button>

                            {/* 重新生成 */}
                            {onRegenerate && (
                                <Button
                                    onClick={onRegenerate}
                                    variant="secondary"
                                    className="text-xs !px-3 !py-1 gap-2"
                                    disabled={isRegenerating}
                                >
                                    {isRegenerating ? <Spinner /> : (
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                        </svg>
                                    )}
                                    {isRegenerating ? t('regenerating') : t('regenerate')}
                                </Button>
                            )}

                            {/* 复制 */}
                            <Button
                                onClick={copyToClipboard}
                                variant="secondary"
                                className="text-xs !px-3 !py-1 gap-2"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                                {copied ? '✓ 已复制' : '复制'}
                            </Button>
                        </div>
                    </div>

                    {/* 报告内容 */}
                    <div
                        ref={reportRef}
                        className={`prose prose-sm max-w-none leading-relaxed ${canvasMode ? 'canvas-mode' : ''}`}
                        style={{ color: 'var(--text-color)' }}
                    >
                        <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={canvasMode ? canvasComponents : normalComponents}
                        >
                            {report}
                        </ReactMarkdown>
                    </div>

                    {/* Canvas 模式装饰元素 */}
                    {canvasMode && (
                        <>
                            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-blue-500/5 to-purple-500/5 rounded-full blur-3xl -z-10"></div>
                            <div className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-tr from-purple-500/5 to-blue-500/5 rounded-full blur-3xl -z-10"></div>
                        </>
                    )}
                </Card>
            </div>
        </div>
    );
}
