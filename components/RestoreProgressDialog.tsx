/**
 * RestoreProgressDialog Component
 * 用于询问用户是否恢复自动保存的研究进度
 */

"use client";

import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface RestoreProgressDialogProps {
  isOpen: boolean;
  progressData: {
    globalContext: any;
    logs: any[];
    sufficiencyScore: number;
    iteration: number;
    agentState: string;
    startTime: number;
    timestamp: number;
  } | null;
  onRestore: () => void;
  onDismiss: () => void;
}

function formatTimeAgo(timestamp: number): string {
  const secondsAgo = Math.floor((Date.now() - timestamp) / 1000);

  if (secondsAgo < 60) {
    return `${secondsAgo}秒前`;
  } else if (secondsAgo < 3600) {
    const minutesAgo = Math.floor(secondsAgo / 60);
    return `${minutesAgo}分钟前`;
  } else {
    const hoursAgo = Math.floor(secondsAgo / 3600);
    return `${hoursAgo}小时前`;
  }
}

export function RestoreProgressDialog({
  isOpen,
  progressData,
  onRestore,
  onDismiss
}: RestoreProgressDialogProps) {
  if (!isOpen || !progressData) return null;

  const timeAgo = formatTimeAgo(progressData.timestamp);
  const query = progressData.globalContext?.original_query || "未知研究主题";

  return (
    <>
      <div
        className="modal-backdrop visible"
        style={{ zIndex: 1000 }}
        onClick={onDismiss}
      />
      <div
        className="modal-dialog visible"
        style={{
          maxWidth: "500px",
          zIndex: 1001,
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)"
        }}
      >
        <Card noHover>
          <div className="text-center mb-6">
            <div className="text-5xl mb-4">💾</div>
            <h2 className="text-xl font-bold mb-2" style={{ color: "var(--text-color)" }}>
              发现未完成的研究
            </h2>
            <p className="text-sm" style={{ color: "var(--text-color-secondary)" }}>
              检测到 {timeAgo} 自动保存的研究进度
            </p>
          </div>

          <div className="space-y-3 mb-6 p-4 rounded-lg" style={{ backgroundColor: "var(--bg-secondary)" }}>
            <div className="flex justify-between text-sm">
              <span style={{ color: "var(--text-color-secondary)" }}>研究主题</span>
              <span className="font-medium max-w-[250px] truncate" style={{ color: "var(--text-color)" }}>
                {query}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span style={{ color: "var(--text-color-secondary)" }}>进度</span>
              <span className="font-medium" style={{ color: "var(--text-color)" }}>
                第 {progressData.iteration} 轮迭代
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span style={{ color: "var(--text-color-secondary)" }}>完成度</span>
              <span className="font-medium" style={{ color: "var(--text-color)" }}>
                {progressData.sufficiencyScore}%
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span style={{ color: "var(--text-color-secondary)" }}>日志条目</span>
              <span className="font-medium" style={{ color: "var(--text-color)" }}>
                {progressData.logs.length} 条
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span style={{ color: "var(--text-color-secondary)" }}>状态</span>
              <span className="font-medium capitalize" style={{ color: "var(--text-color)" }}>
                {progressData.agentState}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <Button
              onClick={onRestore}
              className="w-full !bg-blue-600 hover:!bg-blue-700"
            >
              ✅ 恢复研究进度
            </Button>
            <Button
              variant="secondary"
              onClick={onDismiss}
              className="w-full"
            >
              🗑️ 丢弃并开始新研究
            </Button>
          </div>

          <p className="text-xs text-center mt-4" style={{ color: "var(--text-color-secondary)" }}>
            提示：自动保存的进度会在24小时后自动过期
          </p>
        </Card>
      </div>
    </>
  );
}
