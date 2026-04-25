# QingShu UI Engineering Standard

## 1. 文档目标与使用方式
- 本文档是 QingShu 前端 `content / workspace` 双子体系的单一权威 UI 规范。
- 目标不是输出抽象审美描述，而是提供一套能直接指导设计、前端实现、评审与专题优化的工程标准。
- 本文档优先级高于 `ui-optimization-plan.md`；后者只负责实施阶段、页面范围与验收节奏。

适用对象：
- 设计师：定义页面与组件视觉决策
- 前端工程师：将视觉决策映射到 `--ds-*` token、Tailwind 与 Scoped CSS
- 智能体：在实现页面或组件时遵守统一规则
- Reviewer：判断页面是否达标、是否偏离品牌和工程边界

运行时基线：
- 主题：`data-ui-theme="content" | "workspace"`
- 色彩方案预留：`data-ui-color-scheme="light" | "dark"`
- Token 载体：`src/design-system/tokens.css`
- Token 注册表：`src/design-system/tokens.ts`

## 2. 对标边界与设计原则

### 2.1 参考对象只取“精髓”，不取“外观”
借鉴来源：
- 知乎：
  - 内容沉浸感
  - 标题、正文、元信息的层级秩序
  - 搜索结果和详情页的信息组织
- 抖音：
  - 移动端高效触达
  - 关键操作的近拇指区策略
  - 强主次对比与即时反馈

不得照搬：
- 不使用知乎式重问答结构与长评论堆叠作为 QingShu 默认内容骨架
- 不使用抖音式高饱和黑红主基调、视频主舞台、强刺激反馈节奏
- 不引入第三套“娱乐化主题”，一切结论都必须回到 QingShu 的 `content / workspace` 双子体系

### 2.2 双子体系结论
`content`
- 品牌阅读面，关键词是沉浸、留白、书卷感、节奏感
- 借鉴知乎的排版秩序，但视觉更温润、更具品牌气质
- 借鉴抖音的移动效率，但不牺牲阅读氛围，不把卡片做成高冲击 feed

`workspace`
- 创作者与管理台，关键词是密度、扫描、可控、可信赖
- 借鉴知乎的结构清晰和抖音的快速操作路径，但整体更克制、更工具化

### 2.3 核心原则
1. 模板先于页面：页面先选模式，再做视觉变体。
2. Token 先于样式：所有视觉值必须先映射 token，再进入组件或页面。
3. 阅读优先于装饰：`content` 的品牌感来自排版、留白和层级，不来自装饰堆叠。
4. 扫描优先于炫技：`workspace` 的视觉必须优先服务任务完成与误操作控制。
5. 移动端不是缩小版：移动规则单独定义，不允许简单压缩桌面布局。
6. 状态必须完整：加载、空态、错误、禁用、成功/失败反馈必须统一收口。

## 3. 双子体系视觉语言

### 3.1 `content`
视觉目标：
- 深墨蓝 + 暖金为品牌锚点
- 大标题、长行高、柔和背景和轻阴影
- 卡片层级克制，重点放在正文可读性和主题氛围

页面气质：
- 首页与专题区：更高叙事感与展示节奏
- 内容流：中密度，强调浏览效率和阅读兼容
- 详情页：中低密度，强调正文与 action 分组

### 3.2 `workspace`
视觉目标：
- 中性 slate / graphite + 冷静功能蓝
- 数据、状态、工具栏和详情页底部动作保持强秩序
- 阴影与装饰弱于 `content`，边框与分区强于 `content`

页面气质：
- Overview：卡片清晰、摘要先行
- List：工具栏、筛选、表格/列表节奏稳定
- Detail：页头摘要 + 主内容 + 固定操作区
- Form：字段说明明确、成功/失败反馈直接

## 4. Token 总表与基础层规范

### 4.1 主题与色彩方案切换
运行时切换规则：
- `data-ui-theme="content"`：内容消费主题
- `data-ui-theme="workspace"`：工作台主题
- `data-ui-color-scheme="dark"`：深色模式预留维度

实现约束：
- 主题切换使用同一套语义 token 名称，不允许引入 `--content-*` 或 `--workspace-*` 私有命名
- 深色模式使用相同语义 token 在暗色上下文下覆写，不新增业务页面条件分支

### 4.2 核心颜色矩阵

#### `content` light
| 语义 | Token | 值 | 用法 |
| --- | --- | --- | --- |
| 页面底色 | `--ds-color-bg-app` | `#f7f5ef` | 页面背景、阅读区大底 |
| 主卡片 | `--ds-color-bg-surface` | `#ffffff` | 引文卡、详情块、搜索面板 |
| 次级面 | `--ds-color-bg-muted` | `#f2ede3` | tags、pill、次级区块 |
| 主文本 | `--ds-color-text-primary` | `#172033` | 标题、正文 |
| 次文本 | `--ds-color-text-secondary` | `#42506a` | 摘要、元信息 |
| 弱文本 | `--ds-color-text-muted` | `#66758f` | 辅助说明、placeholder |
| 默认边框 | `--ds-color-border-default` | `#dfd7c8` | 卡片边框、输入框边框 |
| 强边框 | `--ds-color-border-strong` | `#baa98d` | hover 边界、强调分隔 |
| 品牌主色 | `--ds-color-brand-primary` | `#234f7d` | 主按钮、阅读进度、主交互 |
| 品牌强调 | `--ds-color-brand-secondary` | `#b07b2d` | 品牌高光、专题标签、关键提醒 |

#### `workspace` light
| 语义 | Token | 值 | 用法 |
| --- | --- | --- | --- |
| 页面底色 | `--ds-color-bg-app` | `#f4f7fb` | 工作台背景 |
| 主卡片 | `--ds-color-bg-surface` | `#ffffff` | 数据卡、列表容器、表单区 |
| 次级面 | `--ds-color-bg-muted` | `#eef3f9` | toolbar、summary strip、filter chips |
| 主文本 | `--ds-color-text-primary` | `#0f172a` | 标题、主数据、表单值 |
| 次文本 | `--ds-color-text-secondary` | `#334155` | 说明、标签、次要字段 |
| 弱文本 | `--ds-color-text-muted` | `#64748b` | hint、placeholder、统计副文案 |
| 默认边框 | `--ds-color-border-default` | `#d9e2ec` | 卡片、输入、分割线 |
| 强边框 | `--ds-color-border-strong` | `#94a3b8` | hover、选中态 |
| 功能主色 | `--ds-color-brand-primary` | `#2563eb` | CTA、选中筛选、分页强调 |
| 辅助主色 | `--ds-color-brand-secondary` | `#0f3d73` | 页头摘要、强提示块 |

#### dark mode 预留
dark 模式继续使用相同语义 token，只通过 `data-ui-color-scheme="dark"` 覆写：
- `content` dark：纸白切为暖浅字、背景切为深墨蓝层级
- `workspace` dark：背景切为 graphite/navy 层级，主色切为高亮功能蓝
- 对比度底线：
  - 正文/背景至少 `4.5:1`
  - 大标题/背景至少 `3:1`
  - 边框必须可感知，不允许只依赖阴影区分层级

### 4.3 状态色矩阵
| 场景 | Token | 用法 |
| --- | --- | --- |
| 成功 | `--ds-color-success` | 保存成功、通过、完成 |
| 警告 | `--ds-color-warning` | 审核中、待处理、轻风险 |
| 危险 | `--ds-color-danger` | 删除、报错、驳回、不可逆 |
| 信息 | `--ds-color-info` | 搜索、筛选、说明型强调 |

规则：
- `content` 中状态色仅用于反馈，不替代品牌色
- `workspace` 中状态色可承担标签与状态块语义，但同屏不超过 4 种高饱和状态色

### 4.4 字体、字重、字距
| 角色 | Token | 值 | 用法 |
| --- | --- | --- | --- |
| 正文字体 | `--ds-font-family-body` | `PingFang SC / Noto Sans SC / Microsoft YaHei` | 表单、正文、导航、列表 |
| 展示字体 | `--ds-font-family-display` | `Source Han Serif SC / Songti SC / STSong` | 首页大标题、专题标题、品牌标题 |
| 等宽字体 | `--ds-font-family-mono` | `JetBrains Mono / Cascadia Code` | 数据编号、统计值、代码 |
| 常规字重 | `--ds-font-weight-regular` | `400` | 正文与元信息 |
| 中字重 | `--ds-font-weight-medium` | `500` | 次级标题、辅助强调 |
| 半粗 | `--ds-font-weight-semibold` | `600` | 按钮、卡片标题、导航当前态 |
| 粗体 | `--ds-font-weight-bold` | `700` | 页面主标题、核心数字 |
| 紧字距 | `--ds-letter-spacing-tight` | `-0.01em` | 大标题 |
| 眉标题字距 | `--ds-letter-spacing-eyebrow` | `0.28em` | Eyebrow、专题标签、摘要头 |

字号与行高矩阵：
| 层级 | Size Token | Line-height Token | 典型用法 |
| --- | --- | --- | --- |
| Eyebrow / Meta | `--ds-font-size-xs` | `--ds-line-height-sm` | 眉标题、时间、标签 |
| Label / Button Small | `--ds-font-size-sm` | `--ds-line-height-sm` | 按钮、表单标签、辅助说明 |
| Body | `--ds-font-size-md` | `--ds-line-height-md` | 默认正文、工具栏文本 |
| Card Title | `--ds-font-size-lg` | `--ds-line-height-md` | 卡片标题、次级区块标题 |
| Page Title | `--ds-font-size-xl` | `--ds-line-height-md` | 搜索标题、详情页副标题 |
| Section Title | `--ds-font-size-2xl` | `--ds-line-height-md` | 首页模块标题、详情主标题 |
| Data Highlight | `--ds-font-size-3xl` | `--ds-line-height-sm` | 统计数字 |
| Hero Title | `--ds-font-size-4xl` | `--ds-line-height-sm` | 首页 Hero、专题 Hero |

### 4.5 间距、布局、栅格
基础 spacing：
- `--ds-space-1` ~ `--ds-space-16` 已定义为 4px 节奏系统

布局 token：
| Token | 值 | 用法 |
| --- | --- | --- |
| `--ds-layout-gutter-mobile` | `1rem` | 手机页左右 gutter |
| `--ds-layout-gutter-tablet` | `1.5rem` | 平板 gutter |
| `--ds-layout-gutter-desktop` | `2rem` | 桌面 gutter |
| `--ds-layout-container-content` | `72rem` | 内容页主容器 |
| `--ds-layout-container-content-wide` | `80rem` | 内容页宽版容器 |
| `--ds-layout-container-workspace` | `90rem` | 工作台容器 |
| `--ds-layout-sidebar-content` | `17.5rem` | 内容侧栏宽度 |
| `--ds-layout-sidebar-workspace` | `16rem` | 工作台侧栏宽度 |
| `--ds-grid-columns-mobile` | `4` | 手机栅格 |
| `--ds-grid-columns-tablet` | `8` | 平板栅格 |
| `--ds-grid-columns-desktop` | `12` | 桌面栅格 |

栅格规则：
- Mobile：4 列，卡片默认单列
- Tablet：8 列，允许 `sidebar 2 / main 6`
- Desktop：12 列
  - `content`：`sidebar 3 / main 9` 或无侧栏单列
  - `workspace`：`sidebar 2 / main 10`，详情页可拆 `8 / 4`

### 4.6 圆角、阴影、动效、层级
| 类别 | Token | 值 | 用法 |
| --- | --- | --- | --- |
| 小圆角 | `--ds-radius-sm` | `8px` | 小标签、小控件 |
| 输入圆角 | `--ds-radius-md` | `12px` | Input / Textarea / Select |
| 卡片圆角 | `--ds-radius-lg` | `16px` | workspace 卡片 |
| 品牌卡片 | `--ds-radius-xl` | `24px` | content 卡片、Hero 区 |
| 品牌容器 | `--ds-radius-2xl` | `32px` | 首页大模块、专题大模块 |
| 胶囊 | `--ds-radius-pill` | `999px` | Button / Tag / Chips |
| 默认阴影 | `--ds-shadow-sm` | `0 4px 12px ...` | 普通卡片 |
| 提升阴影 | `--ds-shadow-md` | `0 10px 30px ...` | hover、搜索面板 |
| 重点阴影 | `--ds-shadow-lg` | `0 24px 56px ...` | dialog、品牌重点模块 |
| 快动效 | `--ds-motion-fast` | `120ms` | hover / active |
| 默认动效 | `--ds-motion-normal` | `180ms` | focus / expand / fade |
| 慢动效 | `--ds-motion-slow` | `280ms` | 面板进入 / 退出 |
| 标准缓动 | `--ds-ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` | 全局交互默认 |

z-index：
- `--ds-z-nav`：40
- `--ds-z-dropdown`：50
- `--ds-z-drawer`：60
- `--ds-z-modal`：70
- `--ds-z-toast`：80

### 4.7 Tailwind 与 Scoped CSS 使用法
Tailwind 负责：
- 栅格、flex、gap、padding、margin、display、responsive
- 少量排版原子类，如 `text-sm`, `font-semibold`, `tracking-[0.28em]`

Scoped CSS 负责：
- 语义色、阴影、圆角、焦点环、动效
- 组件内部状态样式

示例：
```vue
<section class="mx-auto grid max-w-[var(--ds-layout-container-content-wide)] gap-6 px-4 lg:grid-cols-[280px_minmax(0,1fr)]">
  <aside class="hidden lg:block"></aside>
  <main class="min-w-0"></main>
</section>
```

```css
.topic-hero {
  border-radius: var(--ds-radius-2xl);
  background: var(--ds-color-bg-surface);
  border: 1px solid var(--ds-color-border-default);
  box-shadow: var(--ds-shadow-sm);
}
```

## 5. 原子组件规范

### 5.1 `DsButton`
现状：
- 可直接复用
- 已支持 `primary / secondary / ghost / danger`
- 已支持 `sm / md / lg`、`disabled`、`busy`
- 专题实施补齐：busy spinner、`aria-busy`、icon-only size token

变体定义：
| Variant | Default | Hover | Active/Press | 典型场景 |
| --- | --- | --- | --- | --- |
| `primary` | `bg: --ds-color-brand-primary` | `bg: --ds-color-brand-primary-hover` | 亮度降低 4%-6% | 主 CTA |
| `secondary` | `bg: --ds-color-bg-surface` + `border-default` | `bg: --ds-color-bg-muted` + `border-strong` | `translateY(0)` | 次级操作 |
| `ghost` | `bg: transparent` + `text brand` | `bg: --ds-color-bg-muted` | 同 hover，去位移 | 文本型动作 |
| `danger` | `bg: --ds-color-danger` | `filter: brightness(0.95)` | 亮度再降 | 删除/不可逆 |

状态矩阵：
| State | 规则 | Token |
| --- | --- | --- |
| Default | 按变体值渲染 | `--ds-color-*` |
| Hover | 仅允许背景/边框/轻位移变化 | `--ds-motion-fast` |
| Focus | 固定 4px focus ring | `--ds-color-focus-ring` |
| Disabled | `opacity: 0.56`，禁止位移 | `--ds-motion-fast` |
| Loading | 视觉同 disabled，但保留可见 label | `--ds-font-weight-semibold` |

示例：
```vue
<div class="flex flex-wrap gap-3">
  <DsButton label="发布文案" variant="primary" />
  <DsButton label="稍后处理" variant="secondary" />
  <DsButton label="查看更多" variant="ghost" size="sm" />
  <DsButton label="删除" variant="danger" :busy="deleting" />
</div>
```

### 5.2 `DsInput` / `DsTextarea`
现状：
- `DsInput` 可直接复用；已具备 label / hint / errorText / invalid / disabled
- `DsTextarea` 可复用，但专题实施建议补 `errorText` 和 `loading` 的显式视觉

状态矩阵：
| State | 视觉规则 | Token |
| --- | --- | --- |
| Default | `bg-surface + border-default` | `--ds-color-bg-surface`, `--ds-color-border-default` |
| Hover | workspace 可轻提边框强度；content 默认不强调 | `--ds-color-border-strong` |
| Focus | 边框切品牌色 + 4px ring | `--ds-color-brand-primary`, `--ds-color-focus-ring` |
| Error | 边框与说明文字切 danger | `--ds-color-danger` |
| Disabled | `bg-muted + text-muted + cursor not-allowed` | `--ds-color-bg-muted`, `--ds-color-text-muted` |

工程要求：
- 输入框高度：
  - `input`: 44px
  - `textarea`: 最小 128px
- placeholder 一律使用 `--ds-color-text-muted`
- 不允许业务页面直接定义新的 input 阴影或 focus ring

### 5.3 `DsCard`
现状：
- 可直接复用，支持 `interactive`
- 专题实施补齐：`content-card / workspace-card` 密度变体与 header/footer slot 约束

卡片分型：
| 类型 | 场景 | 规则 |
| --- | --- | --- |
| `content-card` | QuoteCard、Hero 子块、Search 结果 | `radius-xl`，正文优先，留白更大 |
| `workspace-card` | MetricCard、列表容器、表单面板 | `radius-lg/xl`，信息分区更强 |

状态矩阵：
| State | 规则 | Token |
| --- | --- | --- |
| Default | `bg-surface + border-default + shadow-sm` | `--ds-color-bg-surface`, `--ds-shadow-sm` |
| Hover Interactive | `translateY(-2px) + shadow-md + border-strong` | `--ds-shadow-md`, `--ds-color-border-strong` |
| Disabled | 不允许 hover 浮动 | `--ds-motion-normal` |

### 5.4 `DsTag`
现状：
- 可直接复用
- 当前 tone：`neutral / brand / success / warning / danger`
- 专题实施补齐：`info` tone 是否需要独立引入，按实施页确认

语义规则：
| 用法 | 推荐 tone | 示例 |
| --- | --- | --- |
| 主题/关键词 | `brand` | 话题标签、专题推荐 |
| 普通信息标签 | `neutral` | meta pill、补充说明 |
| 状态成功 | `success` | 已通过、已完成 |
| 状态警告 | `warning` | 待处理、审核中 |
| 状态危险 | `danger` | 驳回、异常、删除 |

### 5.5 `DsStatusBlock` / `DsSkeleton`
`DsStatusBlock`
- 用于空态、错误态、无权限态、告警态
- 不允许页面重新拼装私有状态块

`DsSkeleton`
- 首屏加载和列表加载 skeleton 分离
- skeleton 高度必须贴近真实内容结构，不允许使用统一一条灰条代替全页

## 6. 页面模式规范

### 6.1 Universal Navigation
适用：
- `GlobalTopNavigation.vue`
- 所有带统一顶栏的 `content / workspace` 页面

桌面结构：
- Brand
- Primary nav
- Search
- Actions：notification / chat / user

移动结构：
- Leading menu button
- Center logo/title
- Search trigger
- Drawer：tab links + profile + logout

规则：
- `content` 顶栏允许 `bg-white/95 + backdrop blur`
- `workspace` 顶栏允许更强边界与更弱装饰
- badge 统一使用 danger 语义，不允许每个入口自定义颜色

### 6.2 Content Feed Card
对应：
- `entities/quote/ui/QuoteCard.vue`

结构：
- Header：作者、时间、follow
- Body：正文、来源、tags/topics
- Actions：like/favorite/detail

规则：
- 正文必须是最大视觉锚点
- 来源行永远弱于正文
- tags/topics 永远是补充层，不抢正文
- 移动端 actions 可折为纵向，不得压缩正文行高

### 6.3 Content Detail + Topic Hero + Feed Continuation
对应：
- `TopicDetailPage.vue`

结构：
- TopNav / mobile compact header
- Topic Hero：cover / badge / title / description / stats / actions
- Feed Continuation：QuoteCard list + loading / empty / error / load-more

规则：
- Hero 用 `radius-2xl` + `shadow-sm`
- 统计 pill 统一用 `bg-muted + radius-pill`
- Hero CTA 最多 2 个，不允许 3 个以上主按钮并列

### 6.4 Search Result + Search Panel + Filterless Feed
对应：
- `SearchPage.vue`

结构：
- Search bar cluster
- Search summary
- Result list
- Load more / empty / error

规则：
- Search input 区必须固定成为首屏第一焦点
- 搜索结果卡密度高于详情页，低于 workspace 列表
- 搜索摘要与分页信息优先于次级标签显示

### 6.5 Workspace Overview
适用：
- `CreatorCenterPage.vue`
- `ContentDataPage.vue`

结构：
- TopNav
- Sidebar
- Page header
- Metric cards
- Recent list / trend / secondary panel

规则：
- 指标卡同页最多 4 列
- 统计数值使用 mono 或更稳定的 sans 数字对齐策略
- summary 区与详细区必须明显分层

### 6.6 Workspace List / Detail / Form
适用：
- 管理列表、举报列表、审核详情、设置与资料编辑

列表页规则：
- Toolbar 在最上方且 sticky 规则统一
- 筛选 chips、统计摘要、批量动作统一收进 toolbar
- 移动端折叠为 filter drawer + summary strip

详情页规则：
- 页头摘要固定在顶部第一屏
- 底部操作区位置固定，不得随页面自定义漂移

表单页规则：
- 字段说明紧随字段出现
- 危险操作单独分组，不与普通保存按钮同层混排

## 7. 响应式与移动效率规范

### 7.1 决策表
| 场景 | Desktop | Mobile |
| --- | --- | --- |
| `GlobalTopNavigation` | 全导航 + 搜索 + actions | 菜单抽屉 + 搜索入口 + 简化 header |
| `content` Feed Card | 中密度双层信息结构 | 单列，正文优先，actions 可换行 |
| `content` Detail | 宽留白 + 补充模块侧后置 | 页头压缩 + 正文优先 + 固定底部导航 |
| `workspace` List | toolbar + filter + list 并列 | summary bar + drawer filter + 单列列表 |
| `workspace` Detail | 主内容 + 固定操作区 | 单列详情 + 底部操作条 |

### 7.2 最小点击面积
- 所有移动端主要操作最小可点击区：44px
- 筛选 chips 可视觉更小，但实际点击区不得低于 36px 高

### 7.3 卡片密度
`content`
- 移动端只减少外边距，不减少正文行高
- 不允许把引文正文压缩成短视频式高冲击 caption

`workspace`
- 可压缩卡片内 padding，但状态标签、工具栏按钮和分页控件保持稳定点击区

## 8. 创新点与实现思路

### 8.1 引用卡片“展开阅读”微交互
适用：
- `QuoteCard`
- 搜索结果卡

交互：
- 默认正文展示 4~6 行摘要
- 点击后卡片内部展开到完整阅读态
- `source line` 与 tags 延迟淡入

token 依赖：
- `--ds-motion-normal`
- `--ds-ease-standard`
- `--ds-shadow-sm / md`
- `--ds-color-border-strong`

实现思路：
- 使用 `max-height + overflow mask + opacity` 组合
- 展开态只改变卡片内部，不触发整页 layout jump
- 不在 `workspace` 场景复用

### 8.2 沉浸式阅读进度指示器
适用：
- `content` 详情页

交互：
- 顶部极细 progress bar，跟随滚动推进
- 颜色从深墨蓝过渡到暖金

token 依赖：
- `--ds-color-brand-primary`
- `--ds-color-brand-secondary`
- `--ds-motion-fast`

实现思路：
- 使用 `position: sticky` 顶部容器 + `scaleX(progress)` 或 width 绑定滚动百分比
- 不影响正文宽度，不引入额外 API

### 8.3 Workspace 高效筛选模式
适用：
- 列表型 workspace 页面

交互：
- toolbar 内固定三层：
  - 主筛选条件
  - summary strip
  - 批量动作
- Mobile 下折叠为 drawer + fixed summary bar

token 依赖：
- `--ds-layout-sidebar-workspace`
- `--ds-color-bg-muted`
- `--ds-radius-pill`

实现边界：
- 不把所有筛选都堆成 chips；复杂筛选仍进 drawer / panel
- 不用于 `content` 页面

## 9. Vue + Tailwind 示例代码

### 9.1 Search Hero / Summary 模式
```vue
<section class="mx-auto max-w-[var(--ds-layout-container-content)] rounded-[var(--ds-radius-2xl)] bg-[var(--ds-color-bg-surface)] p-4 shadow-[var(--ds-shadow-sm)] ring-1 ring-[var(--ds-color-border-default)] md:p-6">
  <p class="text-[var(--ds-font-size-xs)] tracking-[var(--ds-letter-spacing-eyebrow)] text-[var(--ds-color-text-muted)] uppercase">
    Search Result
  </p>
  <h1 class="mt-2 text-[var(--ds-font-size-2xl)] font-[var(--ds-font-weight-bold)] leading-[var(--ds-line-height-md)] text-[var(--ds-color-text-primary)]">
    “清书” 的搜索结果
  </h1>
  <p class="mt-2 text-[var(--ds-font-size-sm)] text-[var(--ds-color-text-secondary)]">
    共找到 128 条相关内容
  </p>
</section>
```

### 9.2 Workspace Toolbar 模式
```vue
<section class="sticky top-0 z-[var(--ds-z-nav)] grid gap-3 rounded-[var(--ds-radius-xl)] bg-[var(--ds-color-bg-surface)] p-4 shadow-[var(--ds-shadow-sm)] ring-1 ring-[var(--ds-color-border-default)]">
  <div class="flex flex-wrap items-center gap-2">
    <DsTag tone="brand" size="sm">待审核 18</DsTag>
    <DsTag tone="warning" size="sm">待处理 6</DsTag>
    <DsTag tone="danger" size="sm">异常 2</DsTag>
  </div>
  <div class="flex flex-wrap items-center gap-3">
    <DsButton label="筛选" variant="secondary" size="sm" />
    <DsButton label="批量通过" variant="primary" size="sm" />
    <DsButton label="导出" variant="ghost" size="sm" />
  </div>
</section>
```

### 9.3 Quote Card 展开态样式片段
```vue
<template>
  <DsCard class="quote-card" :class="{ 'quote-card--expanded': expanded }" interactive>
    <p class="quote-card__text">{{ content }}</p>
    <div class="quote-card__meta">
      <DsTag tone="brand" size="sm"># 情绪</DsTag>
      <DsButton label="展开阅读" variant="ghost" size="sm" @click="expanded = !expanded" />
    </div>
  </DsCard>
</template>

<style scoped>
.quote-card__text {
  max-height: 10.8rem;
  overflow: hidden;
  transition: max-height var(--ds-motion-normal) var(--ds-ease-standard);
}

.quote-card--expanded .quote-card__text {
  max-height: 40rem;
}

.quote-card__meta {
  opacity: 0.72;
  transition: opacity var(--ds-motion-normal) var(--ds-ease-standard);
}

.quote-card--expanded .quote-card__meta {
  opacity: 1;
}
</style>
```

## 10. 页面布局示意描述

### 10.1 `TopicDetailPage` Desktop
- TopNav
- Topic Hero
  - cover
  - badge
  - title + description
  - stats pills
  - primary / secondary actions
- Feed Continuation
  - section header
  - QuoteCard list
  - load more / end hint

### 10.2 `TopicDetailPage` Mobile
- Compact header with back
- Topic Hero 单列压缩
- Stats pills 横向换行
- CTA 保持双按钮换行
- QuoteCard list
- Fixed bottom nav

### 10.3 `SearchPage` Desktop
- TopNav
- Search input cluster
- Search summary + page indicator
- Search result card list
- Load more

### 10.4 `Workspace` List Desktop
- TopNav
- Sidebar
- Page header
- Sticky toolbar
- Summary strip
- List / table container
- Pagination / batch action

### 10.5 `Workspace` List Mobile
- Compact top bar
- Summary strip fixed near top
- Filter drawer trigger
- Single-column list cards
- Bottom action bar only when存在批量操作

## 11. 实施与评审约束
- 新页面和专题优化必须优先引用本规范章节，不允许自行立规则。
- 若需要新增 token，必须先写入 `design-tokens.md` 与 `tokens.css` / `tokens.ts`，再进入页面实现。
- 若组件实现暂时达不到本规范要求，必须在专题实施里明确标注为“待补能力”，而不是在页面内私下绕过。
- 所有 UI 专题实施结果应继续回写 `ui-optimization-plan.md` 的阶段与验收记录。
