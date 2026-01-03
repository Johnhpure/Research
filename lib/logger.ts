/**
 * 开发环境日志工具
 * 生产环境下所有日志都会被禁用
 */

const isDev = process.env.NODE_ENV === 'development';

export const logger = {
    log: (...args: any[]) => {
        if (isDev) console.log(...args);
    },
    warn: (...args: any[]) => {
        if (isDev) console.warn(...args);
    },
    error: (...args: any[]) => {
        // 错误始终记录，但可以在生产环境优化
        if (isDev) {
            console.error(...args);
        } else {
            // 生产环境可以发送到错误追踪服务
            console.error(...args);
        }
    },
    info: (...args: any[]) => {
        if (isDev) console.info(...args);
    },
    debug: (...args: any[]) => {
        if (isDev) console.debug(...args);
    }
};
