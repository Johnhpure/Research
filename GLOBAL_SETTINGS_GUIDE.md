# 全局配置系统使用指南

## 概述

新的全局配置系统提供了统一的API配置管理，所有功能（双AI对话、深度研究等）都使用同一套配置。

## 核心特性

✅ **统一配置** - 一次配置，全局生效
✅ **持久化存储** - 自动保存到浏览器缓存，刷新页面后仍然保留
✅ **OpenAI兼容模式** - 可以使用任何模型名称（包括Gemini模型）
✅ **灵活的模型配置** - 不限制provider，用户自由配置模型名称
✅ **多密钥支持** - Gemini支持多个API Key自动轮转

## 快速开始

### 1. 导入全局设置Hook

```typescript
import { useGlobalSettings } from "@/hooks/useGlobalSettings";
```

### 2. 在组件中使用

```typescript
export default function YourPage() {
  const globalSettings = useGlobalSettings();
  const { settings, saveSettings, getActiveApiKey, getActiveBaseUrl } = globalSettings;

  // 获取当前激活的API配置
  const apiKey = getActiveApiKey();
  const baseUrl = getActiveBaseUrl();
  const provider = settings.provider;
  const model = settings.managerModel; // 或其他模型

  // 调用API时使用这些配置
  await someApiCall(apiKey, model, baseUrl, provider);
}
```

### 3. 显示全局设置界面

```typescript
import { GlobalSettingsModal } from "@/components/GlobalSettingsModal";
import { useState } from "react";

export default function YourPage() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  return (
    <>
      <button onClick={() => setIsSettingsOpen(true)}>
        打开设置
      </button>

      <GlobalSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </>
  );
}
```

## 迁移现有代码

### 方案A：使用适配器（推荐，最小改动）

如果你现有代码使用 `useResearchSettings` 或 `useConversationSettings`：

```typescript
// 旧代码
import { useResearchSettings } from "@/hooks/useResearchSettings";

// 新代码（使用适配器）
import { useResearchSettingsAdapter } from "@/hooks/useSettingsAdapter";

// 用法完全相同，无需修改其他代码
const settings = useResearchSettingsAdapter();
```

### 方案B：直接使用全局配置（推荐，长期方案）

```typescript
import { useGlobalSettings } from "@/hooks/useGlobalSettings";

export default function ResearchPage() {
  const { settings, getActiveApiKey, getActiveBaseUrl } = useGlobalSettings();

  const research = useResearch({
    activeProvider: settings.provider,
    apiKey: getActiveApiKey(),
    baseUrl: getActiveBaseUrl(),
    managerModel: settings.managerModel,
    workerModel: settings.workerModel,
    verifierModel: settings.verifierModel,
    // ... 其他配置
  });
}
```

## 配置项说明

### API配置

| 配置项 | 说明 | 示例 |
|--------|------|------|
| `provider` | API供应商 | `"gemini"` 或 `"openai"` |
| `geminiApiKeys` | Gemini API密钥列表 | `[{id: "1", key: "xxx"}]` |
| `geminiBaseUrl` | Gemini基础URL | `"https://generativelanguage.googleapis.com"` |
| `openaiApiKey` | OpenAI API密钥 | `"sk-xxx"` |
| `openaiBaseUrl` | OpenAI基础URL | `"https://api.openai.com/v1"` |

### 模型配置

| 配置项 | 用途 | 示例 |
|--------|------|------|
| `managerModel` | 研究-管理者模型 | `"gpt-4"` 或 `"gemini-2.0-flash-exp"` |
| `workerModel` | 研究-工作者模型 | `"gpt-3.5-turbo"` |
| `verifierModel` | 研究-验证者模型 | `"gpt-4"` |
| `breadthModel` | 对话-广度探索者模型 | `"gemini-pro"` |
| `depthModel` | 对话-深度挖掘者模型 | `"gpt-4"` |
| `judgeModel` | 对话-评判者模型 | `"gpt-4"` |

**重要提示**：OpenAI兼容模式下，模型名称完全自由，可以是任何字符串（包括Gemini模型名称）！

### 研究模式配置

| 配置项 | 说明 | 默认值 |
|--------|------|--------|
| `researchMode` | 研究模式 | `"standard"` |
| `minIterations` | 最小迭代次数 | `15` |
| `maxIterations` | 最大迭代次数 | `999` |

### 对话配置

| 配置项 | 说明 | 默认值 |
|--------|------|--------|
| `conversationMinRounds` | 最小对话轮次 | `5` |
| `conversationMaxRounds` | 最大对话轮次 | `10` |
| `conversationQualityThreshold` | 质量阈值 | `85` |
| `conversationRequestDelay` | 请求延迟(ms) | `20000` |

## OpenAI兼容模式示例

OpenAI兼容模式允许你使用**任何**模型名称，包括：

### 使用Gemini模型

```typescript
// 配置
provider: "openai"
openaiApiKey: "your-api-key"
openaiBaseUrl: "https://your-gemini-proxy.com/v1"
managerModel: "gemini-2.0-flash-exp"  // 直接使用Gemini模型名
workerModel: "gemini-pro"
```

### 使用第三方模型

```typescript
// 配置
provider: "openai"
openaiApiKey: "your-api-key"
openaiBaseUrl: "https://api.deepseek.com/v1"
managerModel: "deepseek-chat"
workerModel: "deepseek-coder"
```

### 使用本地部署模型

```typescript
// 配置
provider: "openai"
openaiApiKey: "local-key"
openaiBaseUrl: "http://localhost:1234/v1"
managerModel: "llama-3-70b"
workerModel: "llama-3-8b"
```

## 常见问题

### Q: 配置会保存在哪里？

A: 所有配置自动保存在浏览器的 localStorage 中，键名为 `kresearch_global_settings`。刷新页面后配置会自动加载。

### Q: 如何清除配置？

A: 打开浏览器开发者工具（F12），在Console中执行：
```javascript
localStorage.removeItem('kresearch_global_settings')
```

### Q: OpenAI兼容模式可以调用Gemini API吗？

A: 可以！只需将 `provider` 设置为 `"openai"`，然后：
- `openaiBaseUrl` 设置为你的Gemini代理地址
- 模型名称填写 Gemini 模型名称（如 `gemini-2.0-flash-exp`）

### Q: 为什么模型列表加载失败？

A: 请检查：
1. API密钥是否正确
2. Base URL是否可访问
3. 网络连接是否正常
4. 控制台是否有错误信息

### Q: 旧的配置数据怎么办？

A: 旧配置（`kresearch_*` 前缀的localStorage项）不会自动迁移。你需要：
1. 打开全局设置界面
2. 手动重新配置一次
3. 保存后即可使用新系统

## API参考

### useGlobalSettings()

返回全局配置对象及操作方法。

```typescript
const {
  // 状态
  settings,           // GlobalSettings 对象
  isLoaded,          // boolean - 是否已加载
  availableModels,   // ModelOption[] - 可用模型列表
  isLoadingModels,   // boolean - 是否正在加载模型

  // 操作方法
  saveSettings,           // (updates) => void - 保存配置
  getActiveApiKey,        // () => string - 获取当前激活的API Key
  getActiveBaseUrl,       // () => string - 获取当前激活的Base URL
  getNextGeminiKey,       // () => {key, index} - 获取下一个Gemini Key
  loadAvailableModels,    // () => Promise<void> - 加载模型列表

  // Gemini Key 管理
  addGeminiApiKey,        // () => void - 添加Gemini Key
  removeGeminiApiKey,     // (id) => void - 删除Gemini Key
  updateGeminiApiKey,     // (id, key) => void - 更新Gemini Key
} = useGlobalSettings();
```

### GlobalSettings 接口

```typescript
interface GlobalSettings {
  provider: "gemini" | "openai";
  geminiApiKeys: ApiKeyEntry[];
  geminiBaseUrl: string;
  openaiApiKey: string;
  openaiBaseUrl: string;
  managerModel: string;
  workerModel: string;
  verifierModel: string;
  clarifierModel: string;
  breadthModel: string;
  depthModel: string;
  judgeModel: string;
  researchMode: "standard" | "deeper";
  minIterations: number;
  maxIterations: number;
  conversationMinRounds: number;
  conversationMaxRounds: number;
  conversationQualityThreshold: number;
  conversationRequestDelay: number;
}
```

## 最佳实践

1. **统一使用全局配置** - 不要混用旧的配置系统
2. **定期备份配置** - 可以导出localStorage数据备份
3. **测试API连接** - 配置后先测试一下是否能正常调用
4. **合理设置延迟** - 对话功能的请求延迟建议不低于10秒
5. **模型选择** - 根据任务复杂度选择合适的模型
