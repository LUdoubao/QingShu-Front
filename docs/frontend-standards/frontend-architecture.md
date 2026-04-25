# 前端架构规范

## 1. 总体目标
当前仓库采用“目录平铺 + 组件功能分组”的方式，能支撑小规模开发，但不利于长期增长。后续架构目标是建立一个**渐进式分层前端结构**，保证新需求落点清晰、复用边界清晰、状态归属明确。

## 2. 目标结构

```text
src/
  app/
    providers/
    router/
    styles/
  shared/
    api/
    ui/
    lib/
    hooks/
    constants/
    types/
  entities/
    quote/
    user/
    notification/
    topic/
    report/
  features/
    quote-like/
    quote-favorite/
    user-follow/
    search/
    notification-read/
    session-switch/
  widgets/
    navigation/
    search-panel/
    quote-feed/
    workspace-sidebar/
  pages/
```

## 3. 与现有目录的关系
- 旧目录暂时保留，不做一次性迁移。
- 新代码按目标结构新增。
- 旧高复用代码逐步搬迁。

### 3.1 当前目录迁移指引

| 当前目录 | 未来目标 |
| --- | --- |
| `src/api` | `shared/api` + `entities/*/api` |
| `src/components/common` | `shared/ui` |
| `src/components/layout` | `widgets/navigation` / `widgets/layout` |
| `src/components/quote` | `entities/quote/ui` + `features/quote-filter` |
| `src/components/assistant` | `widgets/assistant` + `features/assistant` |
| `src/composables` | `shared/hooks`、`shared/lib` 或 `features/*/model` |
| `src/utils` | `shared/lib` 或 feature-local utilities |
| `src/router` | `app/router` |
| `src/store` | Pinia 状态目录（当前仅保留 `notification` 等 Pinia store） |

## 4. 页面职责规则
页面只负责：
- 路由参数读取
- 页面模板选型
- 页面级布局编排
- 调用 feature / entity / widget

页面不再承担：
- 大段 API 组装
- 复杂状态合并
- 组件视觉细节定义
- 跨页面复用逻辑

## 5. 状态管理规则

### 5.1 Pinia
默认作为未来主状态层，适合：
- 搜索状态
- 用户偏好
- 过滤条件
- 工作台模块状态
- 轻量业务状态

### 5.2 Vuex（阶段 1-5 历史背景）
Vuex 仅作为阶段 1-5 渐进迁移时的历史背景说明保留，不再作为当前前端实现前提。

当前规则：
- 新模块不新增 Vuex store。
- 新状态默认归属局部状态或 Pinia。
- 聊天会话、线程消息与 WebSocket 生命周期已统一收口到 `features/chat-session/useDialogChatStore.ts`。

## 6. API 分层规则
目标是让页面不再直接依赖底层 Axios。

### 6.1 分层
- `shared/api`：HTTP client、拦截器、错误适配、基础请求工具
- `entities/*/api`：领域接口封装
- `entities/*/model`：接口响应归一化
- `features/*/model`：组合业务动作

### 6.2 禁止事项
- 页面里直接拼 URL
- 页面里处理原始后端响应结构
- 多个页面复制同一段接口调用逻辑

## 7. composables 规则
- 只保留真正可复用的组合逻辑。
- composable 命名统一使用 `useXxx`。
- composable 内不定义视觉样式。
- composable 不直接控制整个页面结构。
- `src/composables` 已不再作为新增代码默认落点；通用逻辑优先进入 `shared/lib` 或 feature 内部状态模块。

## 7.1 shared/lib 规则
- `shared/lib` 是跨领域通用工具的正式落点。
- 可放入：时间、设备、滚动、数据合并、剪贴板、toast、埋点、位置存储等无页面归属能力。
- 不可放入：依赖单一页面上下文、依赖单一业务路由协议、带强业务语义的流程代码。

## 8. TypeScript 路线
当前项目仍是 JS 主体，但新规范要求按 TS 友好方式演进。

### 8.1 新增内容优先 TS
- design-system
- token registry
- 领域模型
- API response 类型
- 新包装组件 props

### 8.2 遗留 JS 处理
- 允许继续存在
- 至少补 JSDoc
- 不再新增“无类型接口 + 无说明”的新工具函数

## 9. 命名与文件规范
- 组件文件：PascalCase
- composable：`useXxx`
- store：`useXxxStore`
- 类型：`XxxDto` / `XxxVo` / `XxxModel` / `XxxState`
- 禁止无语义命名：`1.vue`、`2.vue`、`new.js`、`temp.ts`

## 10. 样式与主题规则
- 样式优先顺序：
  1. design token
  2. 包装组件样式
  3. Tailwind 布局类
  4. 页面局部补充样式
- 不允许页面自己定义新的全局 token。
- 不允许组件私有定义一套和 design token 冲突的颜色体系。

## 11. 新页面开发流程
1. 判断页面属于 `content` 还是 `workspace`
2. 选择页面模板
3. 选择使用哪些 widgets / patterns
4. 确认状态归属
5. 确认 API 归属
6. 补全加载/空态/错误/移动端

## 12. 智能体执行规则
后续智能体在该仓库里新增 UI 或页面时，默认遵循：
- 先选模板，再写页面
- 先用 design-system，再补局部样式
- 新逻辑优先写到 `features` / `entities`
- 不把大型逻辑继续堆进 `pages`

## 13. Stage 6 Override
- 自 `阶段 6：下线聊天 Vuex 遗留` 起，Vuex 不再作为前端运行时状态层保留。
- 聊天会话、线程消息与 WebSocket 状态统一迁入 `features/chat-session/useDialogChatStore.ts`。
- `src/store` 当前仅保留 `notification` Pinia store 的历史目录位，不再承载根默认 store。
- 新状态默认归属局部状态或 Pinia；评审和实现均不再接受“Vuex 遗留层”作为默认落点。
