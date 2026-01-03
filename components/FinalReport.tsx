"use client";

import { useState, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { useLanguage } from "@/components/ui/LanguageContext";

interface FinalReportProps {
    report: string;
    onRegenerate?: () => void;
    isRegenerating?: boolean;
}

export function FinalReport({ report, onRegenerate, isRegenerating }: FinalReportProps) {
    const { t } = useLanguage();
    const [copied, setCopied] = useState(false);
    const reportRef = useRef<HTMLDivElement>(null);

    const copyToClipboard = () => {
        navigator.clipboard.writeText(report);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const exportToHTML = () => {
        const htmlContent = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>研究报告 - ${new Date().toLocaleDateString()}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif, "Apple Color Emoji", "Segoe UI Emoji";
            line-height: 1.8;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 40px 20px;
        }

        .container {
            max-width: 900px;
            margin: 0 auto;
            background: white;
            border-radius: 16px;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            overflow: hidden;
        }

        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 60px 40px;
            text-align: center;
        }

        .header h1 {
            font-size: 2.5em;
            margin-bottom: 10px;
            font-weight: 700;
        }

        .header .date {
            opacity: 0.9;
            font-size: 1.1em;
        }

        .content {
            padding: 40px;
        }

        h1 {
            color: #1a202c;
            font-size: 2em;
            margin: 40px 0 20px 0;
            padding-bottom: 15px;
            border-bottom: 3px solid #667eea;
        }

        h2 {
            color: #2d3748;
            font-size: 1.6em;
            margin: 35px 0 15px 0;
            padding-left: 20px;
            border-left: 5px solid #667eea;
        }

        h3 {
            color: #4a5568;
            font-size: 1.3em;
            margin: 25px 0 12px 0;
        }

        p {
            color: #2d3748;
            margin-bottom: 16px;
            text-align: justify;
        }

        ul, ol {
            margin: 16px 0;
            padding-left: 30px;
        }

        li {
            margin: 8px 0;
            line-height: 1.8;
        }

        a {
            color: #667eea;
            text-decoration: none;
            border-bottom: 1px solid #667eea;
            transition: all 0.2s;
        }

        a:hover {
            color: #764ba2;
            border-bottom-color: #764ba2;
        }

        strong {
            color: #1a202c;
            font-weight: 600;
            background: linear-gradient(120deg, #fef3c7 0%, #fef3c7 100%);
            background-repeat: no-repeat;
            background-size: 100% 40%;
            background-position: 0 90%;
            padding: 0 4px;
        }

        code {
            background: #f7fafc;
            padding: 3px 8px;
            border-radius: 4px;
            font-family: "SFMono-Regular", Consolas, "Liberation Mono", Menlo, Courier, monospace;
            font-size: 0.9em;
            color: #e53e3e;
            border: 1px solid #e2e8f0;
        }

        blockquote {
            border-left: 4px solid #667eea;
            padding: 16px 20px;
            margin: 20px 0;
            background: linear-gradient(90deg, #f7fafc 0%, transparent 100%);
            font-style: italic;
            color: #4a5568;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin: 24px 0;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
            border-radius: 8px;
            overflow: hidden;
        }

        th {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 14px;
            text-align: left;
            font-weight: 600;
        }

        td {
            border: 1px solid #e2e8f0;
            padding: 12px 14px;
        }

        tr:nth-child(even) {
            background: #f7fafc;
        }

        tr:hover {
            background: #edf2f7;
        }

        .footer {
            background: #f7fafc;
            padding: 30px 40px;
            text-align: center;
            color: #718096;
            border-top: 1px solid #e2e8f0;
        }

        @media print {
            body {
                background: white;
                padding: 0;
            }

            .container {
                box-shadow: none;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>📊 研究报告</h1>
            <div class="date">生成日期：${new Date().toLocaleString('zh-CN')}</div>
        </div>
        <div class="content">
            ${reportRef.current?.innerHTML || ''}
        </div>
        <div class="footer">
            <p>本报告由 KResearch 自动生成</p>
        </div>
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

    return (
        <Card noHover className="animate-fade-in relative mb-20">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold" style={{ color: 'var(--text-color)' }}>
                    {t('finalReport')}
                </h2>
                <div className="flex gap-2">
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

                    {onRegenerate && (
                        <Button onClick={onRegenerate} variant="secondary" className="text-xs !px-3 !py-1 gap-2" disabled={isRegenerating}>
                            {isRegenerating ? <Spinner /> : (
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                </svg>
                            )}
                            {isRegenerating ? t('regenerating') : t('regenerate')}
                        </Button>
                    )}
                    <Button onClick={copyToClipboard} variant="secondary" className="text-xs !px-3 !py-1">
                        {copied ? t('copied') : t('copyReport')}
                    </Button>
                </div>
            </div>
            <div ref={reportRef} className="prose prose-sm max-w-none leading-relaxed" style={{ color: 'var(--text-color)' }}>
                <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                        h1: ({ children }) => <h1 className="text-xl font-bold mt-6 mb-3" style={{ color: 'var(--text-color)' }}>{children}</h1>,
                        h2: ({ children }) => <h2 className="text-lg font-bold mt-5 mb-2" style={{ color: 'var(--text-color)' }}>{children}</h2>,
                        h3: ({ children }) => <h3 className="text-base font-semibold mt-4 mb-2" style={{ color: 'var(--text-color)' }}>{children}</h3>,
                        p: ({ children }) => <p className="mb-3 leading-relaxed">{children}</p>,
                        ul: ({ children }) => <ul className="list-disc pl-5 mb-3 space-y-1">{children}</ul>,
                        ol: ({ children }) => <ol className="list-decimal pl-5 mb-3 space-y-1">{children}</ol>,
                        li: ({ children }) => <li className="leading-relaxed">{children}</li>,
                        strong: ({ children }) => <strong className="font-semibold" style={{ color: 'var(--text-color)' }}>{children}</strong>,
                        a: ({ href, children }) => (
                            <a href={href} target="_blank" rel="noopener noreferrer" className="underline" style={{ color: 'var(--accent-color)' }}>
                                {children}
                            </a>
                        ),
                        code: ({ children }) => (
                            <code className="px-1 py-0.5 rounded text-sm" style={{ background: 'var(--glass-bg)' }}>{children}</code>
                        ),
                        blockquote: ({ children }) => (
                            <blockquote className="border-l-4 pl-4 my-3 italic" style={{ borderColor: 'var(--accent-color)', color: 'var(--text-color-secondary)' }}>
                                {children}
                            </blockquote>
                        ),
                        table: ({ children }) => (
                            <div className="overflow-x-auto my-4">
                                <table className="min-w-full border-collapse" style={{ border: '1px solid var(--glass-border)' }}>
                                    {children}
                                </table>
                            </div>
                        ),
                        thead: ({ children }) => <thead style={{ background: 'var(--glass-bg)' }}>{children}</thead>,
                        th: ({ children }) => <th className="px-3 py-2 text-left text-sm font-semibold" style={{ border: '1px solid var(--glass-border)', color: 'var(--text-color)' }}>{children}</th>,
                        td: ({ children }) => <td className="px-3 py-2 text-sm" style={{ border: '1px solid var(--glass-border)' }}>{children}</td>,
                        tr: ({ children }) => <tr>{children}</tr>,
                    }}
                >
                    {report}
                </ReactMarkdown>
            </div>
        </Card>
    );
}

