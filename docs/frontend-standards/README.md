# QingShu Frontend Standards

## 1. 文档定位
这套规范面向 `quote-front` 当前仓库，目标不是输出一份泛化的视觉稿，而是建立一套可直接指导后续 UI 优化、需求开发、组件沉淀和渐进迁移的前端标准。

适用对象：
- 设计师
- 前端工程师
- 智能体
- 代码评审者
- 后续接手维护人员

## 2. 核心结论
- 本项目采用**双子体系**：
  - `content`：用户端内容品牌体系，强调阅读体验、品牌气质、内容表达。
  - `workspace`：创作者中心与管理体系，强调效率、密度、可扫描性与操作稳定性。
- 两个体系共享：
  - design token
  - 基础交互状态
  - 组件层级规则
  - 工程结构与开发规范
- 技术落地方向固定：
  - Tailwind 做布局和间距
  - CSS Variables 作为 token 运行时载体
  - Element Plus 主要服务 workspace 场景
  - 业务页面通过包装组件统一视觉
  - TypeScript 渐进引入，不要求一次性改完

## 3. 当前仓库问题诊断
基于当前代码状态，前端存在以下现实问题：

| 问题 | 现状 |
| --- | --- |
| 视觉碎片化 | `HomePage.vue` 是品牌落地页风格，`QuoteListPage.vue` 是内容流风格，`SearchPage_PC.vue` 又是另一套卡片体系，创作者中心/举报/审核页更偏后台灰阶风。 |
| 样式来源混杂 | Tailwind 工具类、局部 `scss/css`、组件内样式、少量全局变量并存。 |
| 组件层级缺失 | `components/` 目录按功能分类，但没有明确 primitives / patterns / widgets / pages 分层。 |
| 壳层不统一 | 导航、侧栏、移动端底部导航、搜索面板、列表卡片没有统一模板规范。 |
| 状态层并存无标准 | Vuex 和 Pinia 同时存在，但缺少未来边界定义。 |
| API 层未分层治理 | 页面、组件、store、composables 都会直接接触 API client。 |
| PC / 移动分叉成本高 | 多个页面存在独立 `*_PC.vue` 和移动页，缺少统一模板策略。 |

## 4. 规范包目录

| 文档 | 用途 |
| --- | --- |
| [brand-and-principles.md](./brand-and-principles.md) | 品牌定位、双子体系、设计原则、视觉方向 |
| [design-tokens.md](./design-tokens.md) | token 命名、颜色、字体、间距、圆角、阴影、动效、断点、层级 |
| [component-system.md](./component-system.md) | 组件层级、组件目录、Element Plus 边界、Tailwind 边界 |
| [page-templates.md](./page-templates.md) | 页面模板、壳层、状态块、响应式策略 |
| [frontend-architecture.md](./frontend-architecture.md) | 前端分层架构、状态管理、API 分层、TS 迁移、命名规范 |
| [migration-roadmap.md](./migration-roadmap.md) | 渐进迁移路线、优先级、现有组件映射 |
| [component-examples.md](./component-examples.md) | 组件示例和演示清单 |
| [page-template-examples.md](./page-template-examples.md) | 页面模板示例和推荐拼装方式 |
| [review-checklist.md](./review-checklist.md) | 开发完成定义、评审 checklist |
| [ui-optimization-plan.md](./ui-optimization-plan.md) | `content + workspace` UI 专题优化双线方案 |

## 5. 代码资产
本次规范同步配套落地了基础设计层目录：

| 路径 | 用途 |
| --- | --- |
| `src/design-system/tokens.css` | 运行时 design token |
| `src/design-system/tokens.ts` | token 注册表 |
| `src/design-system/contracts.ts` | 主题/状态等公共类型 |
| `src/design-system/themes.ts` | 双主题上下文定义 |
| `src/design-system/primitives/*` | 基础组件骨架 |
| `src/design-system/patterns/*` | 模式组件骨架 |
| `src/design-system/shells/*` | 页面壳层骨架 |

## 6. 立即执行规则
后续新增需求默认遵循以下规则：
1. 新页面必须先判断属于 `content` 还是 `workspace`。
2. 新页面必须从页面模板出发，不允许自由拼装。
3. 新公共组件不得直接放入旧 `components/` 根目录，优先放入目标分层。
4. 新状态模块默认使用 Pinia，不新增 Vuex。
5. 新 API 包装不得直接暴露给页面原始 Axios 响应。
6. 新样式不得继续直接堆叠硬编码色值作为长期方案。
7. 高复用区块必须优先抽为组件或模式，而不是复制 class 串。
8. 所有页面必须定义加载、空态、错误、禁用、移动端表现。

## 7. 阅读顺序
建议阅读顺序：
1. `brand-and-principles.md`
2. `design-tokens.md`
3. `component-system.md`
4. `page-templates.md`
5. `frontend-architecture.md`
6. `migration-roadmap.md`
7. `review-checklist.md`
8. `ui-optimization-plan.md`
