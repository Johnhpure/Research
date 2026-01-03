/**
 * MessageBubble Component
 * 对话消息气泡组件
 */

"use client";

import { ConversationMessage } from "@/types/conversation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface MessageBubbleProps {
  message: ConversationMessage;
}

const roleConfig = {
  breadth: {
    name: "广度探索者",
    color: "from-blue-500 to-cyan-500",
    bgColor: "bg-blue-50 dark:bg-blue-900/20",
    borderColor: "border-blue-200 dark:border-blue-800",
    icon: "🔍",
    align: "left" as const,
  },
  depth: {
    name: "深度挖掘者",
    color: "from-purple-500 to-pink-500",
    bgColor: "bg-purple-50 dark:bg-purple-900/20",
    borderColor: "border-purple-200 dark:border-purple-800",
    icon: "⚡",
    align: "right" as const,
  },
  judge: {
    name: "评判者",
    color: "from-green-500 to-teal-500",
    bgColor: "bg-green-50 dark:bg-green-900/20",
    borderColor: "border-green-200 dark:border-green-800",
    icon: "⚖️",
    align: "center" as const,
  },
  user: {
    name: "用户",
    color: "from-gray-500 to-gray-600",
    bgColor: "bg-gray-50 dark:bg-gray-900/20",
    borderColor: "border-gray-200 dark:border-gray-800",
    icon: "👤",
    align: "center" as const,
  },
};

export default function MessageBubble({ message }: MessageBubbleProps) {
  const config = roleConfig[message.role];

  const alignmentClass =
    config.align === "right"
      ? "ml-auto"
      : config.align === "center"
        ? "mx-auto"
        : "";

  return (
    <div className={`w-full max-w-4xl ${alignmentClass} mb-6`}>
      {/* Agent Header */}
      <div className="flex items-center gap-2 mb-2">
        <span className="text-2xl">{config.icon}</span>
        <span
          className={`font-semibold bg-gradient-to-r ${config.color} bg-clip-text text-transparent`}
        >
          {config.name}
        </span>
        <span className="text-xs text-gray-400 dark:text-gray-500">
          {new Date(message.timestamp).toLocaleTimeString("zh-CN", {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      </div>

      {/* Message Content */}
      <div
        className={`${config.bgColor} ${config.borderColor} border backdrop-blur-xl rounded-2xl p-6 shadow-lg transition-all duration-300 hover:shadow-xl`}
      >
        <div className="prose prose-sm dark:prose-invert max-w-none">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              p: ({ children }) => (
                <p className="mb-3 last:mb-0 text-gray-700 dark:text-gray-300">
                  {children}
                </p>
              ),
              strong: ({ children }) => (
                <strong className="font-semibold text-gray-900 dark:text-white">
                  {children}
                </strong>
              ),
              ul: ({ children }) => (
                <ul className="list-disc list-inside space-y-1 mb-3">
                  {children}
                </ul>
              ),
              ol: ({ children }) => (
                <ol className="list-decimal list-inside space-y-1 mb-3">
                  {children}
                </ol>
              ),
              li: ({ children }) => (
                <li className="text-gray-700 dark:text-gray-300">{children}</li>
              ),
            }}
          >
            {message.content}
          </ReactMarkdown>
        </div>
      </div>
    </div>
  );
}
