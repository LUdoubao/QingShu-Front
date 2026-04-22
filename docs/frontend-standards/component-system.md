# 组件系统规范

## 1. 组件层级
组件体系固定为四层。

| 层级 | 职责 | 示例 |
| --- | --- | --- |
| `primitives` | 无业务语义，只解决基础视觉和交互 | Button、Input、Tag、Card、StatusBlock |
| `patterns` | 面向场景的复合组件 | SearchField、MetricCard、FilterPanel、NotificationItem |
| `widgets` | 页面大区块和壳层片段 | TopNav、SearchPanel、WorkspaceSidebar、DetailActionBar |
| `pages` | 路由页面，负责拼装和页面级状态 | SearchPage、CreatorCenter、QuoteDetail |

## 2. 当前仓库映射建议

| 现有位置 | 目标去向 |
| --- | --- |
| `components/common/*` | `shared/ui/feedback` 或 `shared/ui/base` |
| `components/layout/*` | `widgets/navigation` / `widgets/layout` |
| `components/quote/*` | `entities/quote/ui` + `features/quote-filter` |
| `components/assistant/*` | `widgets/assistant` + `features/assistant-chat` |
| `components/article/*` | `entities/article/ui` 或 `widgets/workspace-article` |
| `components/card/*` | 内容或分享实体卡片层 |

## 3. primitives 规范
primitives 必须满足：
- 无业务 API 依赖
- 无领域命名
- 支持完整状态：default / hover / focus / active / disabled / loading / error
- 优先使用 token 驱动
- 可以被 `content` 和 `workspace` 两套主题复用

### 必备 primitives
- Button
- Input
- Textarea
- Select Wrapper
- Tag
- Card
- Divider
- StatusBlock
- Skeleton
- EmptyState 基础块

## 4. patterns 规范
patterns 是业务场景抽象，不允许太底层，也不允许直接等于整页。

### 首批标准 patterns
- SearchField
- SearchSuggestionList
- FilterPanel
- QuoteMetaRow
- QuoteActionBar
- NotificationListItem
- WorkspaceMetricCard
- ProfileSummaryCard
- ReportEvidencePanel

patterns 允许：
- 组合多个 primitives
- 接受轻业务化 props
- 内含局部状态

patterns 不允许：
- 直接发请求
- 依赖某个路由页面的上下文才能运行

## 5. widgets 规范
widgets 用于页面区块，不等于通用组件。

### 当前项目推荐 widgets
- AppTopNav
- MobileBottomNav
- GlobalSearchPanel
- ContentHero
- QuoteFeedSection
- WorkspaceHeader
- WorkspaceSidebar
- WorkspaceStatsSection
- ReviewDetailPanel

widgets 允许：
- 持有页面区块级状态
- 消费 feature 组合逻辑
- 依赖特定主题上下文

widgets 不允许：
- 把整个页面逻辑都包进去
- 直接承担跨页面状态仓储职责

## 6. Element Plus 使用边界
Element Plus 继续保留，但角色被重新定义：

| 允许使用 | 不允许直接作为最终标准 |
| --- | --- |
| 表单、弹层、表格、日期选择、复杂选择器 | 用户端内容卡片、品牌按钮、品牌输入框、导航、内容详情主要视觉区 |

规则：
1. `workspace` 页面可优先基于 Element Plus 二次包装。
2. `content` 页面原则上不直接裸用 Element Plus 组件。
3. 如果必须用 Element Plus，必须通过包装组件统一视觉 token。

## 7. Tailwind 使用边界
Tailwind 的定位是布局和原子辅助层，不是长期业务组件替代层。

允许：
- 容器布局
- 响应式栅格
- flex / gap / padding / margin
- 少量排版和可读性修饰

不允许：
- 页面里长期复制一整段按钮、卡片、输入框 class 串形成“隐形组件”
- 同一个视觉块在多个页面重复写一套 class

## 8. 组件命名与文件约束
- design-system 组件统一前缀：`Ds`
- 业务组件使用清晰语义命名：
  - `QuoteCard`
  - `WorkspaceSidebar`
  - `ReportReviewPanel`
- 不使用无语义命名：
  - `1.vue`
  - `2.vue`
  - `NewCard.vue`
  - `TestPanel.vue`

## 9. 组件接口约束
- props 优先表达状态和语义，不表达具体样式值。
- 禁止让业务页面传大量颜色、字号、圆角参数来拼视觉。
- 所有公共组件都应遵循以下接口思路：
  - `variant`
  - `size`
  - `tone`
  - `loading`
  - `disabled`
  - `error`

## 10. 页面必须消费统一状态块
任何页面都不得再自行随意拼装加载、空态、错误、无权限提示。必须统一使用标准状态块或状态模式。
