# 全局配置系统 - 快速迁移指南

## ✅ 已完成的工作

我已经为您创建了完整的全局配置系统，包括：

### 1. 核心文件

| 文件 | 说明 |
|------|------|
| `hooks/useGlobalSettings.ts` | 全局配置Hook，管理所有API和模型配置 |
| `hooks/useSettingsAdapter.ts` | 适配器，让现有代码无缝迁移 |
| `components/GlobalSettingsModal.tsx` | 统一的全局设置界面 |
| `hooks/usePlanHistory.ts` | 研究方案历史管理（额外功能） |
| `components/conversation/PlanHistoryDrawer.tsx` | 方案历史抽屉界面（额外功能） |

### 2. 文档和示例

| 文件 | 说明 |
|------|------|
| `GLOBAL_SETTINGS_GUIDE.md` | 详细使用文档 |
| `EXAMPLE_RESEARCH_PAGE.tsx` | 研究页面集成示例 |
| `EXAMPLE_CONVERSATION_PAGE.tsx` | 对话页面集成示例 |

## 🎯 核心特性

✅ **统一配置管理** - 一处配置，全局生效
✅ **持久化存储** - 自动保存到浏览器localStorage
✅ **OpenAI兼容模式** - 支持任何模型名称（包括Gemini模型）
✅ **灵活的模型配置** - 用户自由选择模型，不受provider限制
✅ **多密钥支持** - Gemini支持多个API Key轮转
✅ **向后兼容** - 使用适配器，现有代码最小改动

## 📋 迁移步骤

### 方案A：最小改动迁移（推荐新手）

#### 步骤1：替换研究页面

```bash
# 备份原文件
cp app/page.tsx app/page.tsx.backup

# 使用新文件
cp EXAMPLE_RESEARCH_PAGE.tsx app/page.tsx
```

#### 步骤2：替换对话页面

```bash
# 备份原文件
cp app/conversation/page.tsx app/conversation/page.tsx.backup

# 使用新文件
cp EXAMPLE_CONVERSATION_PAGE.tsx app/conversation/page.tsx
```

#### 步骤3：重启开发服务器

```bash
npm run dev
```

#### 步骤4：测试配置

1. 打开浏览器访问 http://localhost:3000
2. 点击"全局设置"按钮
3. 配置您的API供应商和模型
4. 保存后测试双AI对话和深度研究功能

### 方案B：手动集成（推荐高级用户）

如果您对现有代码做了自定义修改，可以参考示例文件手动集成：

#### 1. 在研究页面中集成

```typescript
// app/page.tsx

// 导入
import { useGlobalSettings } from "@/hooks/useGlobalSettings";
import { useResearchSettingsAdapter } from "@/hooks/useSettingsAdapter";
import { GlobalSettingsModal } from "@/components/GlobalSettingsModal";

export default function Home() {
  // 使用全局配置
  const globalSettings = useGlobalSettings();

  // 使用适配器（兼容现有代码）
  const settings = useResearchSettingsAdapter();

  // 添加设置按钮状态
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // 渲染设置模态框
  return (
    <>
      {/* 你的现有内容 */}
      <GlobalSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </>
  );
}
```

#### 2. 在对话页面中集成

```typescript
// app/conversation/page.tsx

// 导入
import { useGlobalSettings } from "@/hooks/useGlobalSettings";
import { useConversationSettingsAdapter } from "@/hooks/useSettingsAdapter";
import { GlobalSettingsModal } from "@/components/GlobalSettingsModal";

export default function ConversationPage() {
  // 使用全局配置
  const globalSettings = useGlobalSettings();

  // 使用适配器
  const { settings, isLoaded, validateSettings } = useConversationSettingsAdapter();

  // 添加设置按钮
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // 渲染设置模态框
  return (
    <>
      {/* 你的现有内容 */}
      <GlobalSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </>
  );
}
```

## 🔧 配置说明

### 全局配置界面功能

打开全局设置后，您可以配置：

1. **API供应商选择**
   - Gemini（官方或代理）
   - OpenAI兼容（支持任何OpenAI格式API）

2. **API密钥配置**
   - Gemini: 支持多个密钥（自动轮转）
   - OpenAI: 单个密钥

3. **Base URL配置**（可选）
   - 使用代理或本地部署时修改

4. **模型配置**（完全自由）
   - 研究功能：Manager、Worker、Verifier模型
   - 对话功能：广度探索者、深度挖掘者、评判者模型
   - **重要**：OpenAI兼容模式下可以填写任何模型名称！

5. **研究模式**
   - 标准模式 / 深度模式
   - 迭代次数配置

### OpenAI兼容模式示例

```typescript
// 配置示例1：使用Gemini代理
provider: "openai"
openaiBaseUrl: "https://your-gemini-proxy.com/v1"
managerModel: "gemini-2.0-flash-exp"  // ✅ 直接填写Gemini模型名

// 配置示例2：使用Deepseek
provider: "openai"
openaiBaseUrl: "https://api.deepseek.com/v1"
managerModel: "deepseek-chat"

// 配置示例3：使用本地LLM
provider: "openai"
openaiBaseUrl: "http://localhost:1234/v1"
managerModel: "llama-3-70b"
```

## 🗑️ 清理旧配置（可选）

如果您想清除旧的配置数据，可以在浏览器控制台（F12）执行：

```javascript
// 清除研究配置
localStorage.removeItem('kresearch_active_provider');
localStorage.removeItem('kresearch_gemini_api_keys');
localStorage.removeItem('kresearch_gemini_base_url');
localStorage.removeItem('kresearch_openai_api_key');
localStorage.removeItem('kresearch_openai_api_host');
localStorage.removeItem('kresearch_manager_model');
localStorage.removeItem('kresearch_worker_model');
localStorage.removeItem('kresearch_verifier_model');
localStorage.removeItem('kresearch_clarifier_model');
localStorage.removeItem('kresearch_min_iterations');
localStorage.removeItem('kresearch_max_iterations');
localStorage.removeItem('kresearch_research_mode');
localStorage.removeItem('gemini_api_key');

// 清除对话配置
localStorage.removeItem('conversationSettings');
```

## 🔍 故障排查

### 问题1：刷新后配置丢失

**原因**：localStorage被禁用或清除
**解决**：
1. 检查浏览器是否启用localStorage
2. 检查是否在隐私/无痕模式下
3. 重新配置并保存

### 问题2：模型列表加载失败

**原因**：API密钥或Base URL错误
**解决**：
1. 打开浏览器控制台（F12）查看错误
2. 检查API密钥是否正确
3. 检查Base URL是否可访问
4. 尝试手动输入模型名称（OpenAI兼容模式）

### 问题3：API调用失败

**原因**：模型名称或配置错误
**解决**：
1. 查看控制台日志，有详细的请求信息
2. 确认模型名称正确
3. 确认API密钥有效
4. 检查网络连接

### 问题4：从对话跳转到研究时配置不一致

**原因**：两个页面没有使用全局配置
**解决**：
1. 确保两个页面都使用了 `useGlobalSettings` 或适配器
2. 不要再使用旧的provider配置传递机制
3. 全局配置会自动在两个页面间共享

## 📊 对比：旧系统 vs 新系统

| 特性 | 旧系统 | 新系统 |
|------|--------|--------|
| 配置位置 | 分散（研究/对话独立） | 统一（全局配置） |
| 配置界面 | 两个独立界面 | 一个全局界面 |
| 模型限制 | provider限制 | 完全自由 |
| 配置传递 | 手动localStorage传递 | 自动共享 |
| OpenAI兼容 | 受限 | 完全兼容 |
| 刷新保留 | 部分支持 | 完全支持 |

## ✨ 新增功能

除了全局配置系统，我还添加了：

### 研究方案保存功能

- 保存对话生成的研究方案
- 查看历史方案
- 快速重用历史方案
- 详见方案卡片上的"💾 保存方案"按钮

## 📚 更多信息

- 详细文档：`GLOBAL_SETTINGS_GUIDE.md`
- 研究页面示例：`EXAMPLE_RESEARCH_PAGE.tsx`
- 对话页面示例：`EXAMPLE_CONVERSATION_PAGE.tsx`

## 💬 技术支持

如果遇到问题：

1. 查看控制台日志（F12）
2. 参考 `GLOBAL_SETTINGS_GUIDE.md`
3. 检查示例文件的实现
4. 确认所有依赖已安装

## 🎉 开始使用

现在您可以：

1. 选择迁移方案（A或B）
2. 按照步骤操作
3. 打开全局设置配置API
4. 开始使用统一配置系统！

所有功能（双AI对话、深度研究）都将使用您在全局设置中配置的API和模型。
