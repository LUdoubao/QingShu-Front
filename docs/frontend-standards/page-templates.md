# 页面模板规范

## 1. 文档角色
- 本文档定义 QingShu 页面模板与通用布局模式。
- 视觉值与组件状态以 `ui-engineering-standard.md` 为准，本文件重点说明“页面如何拼装”。
- 模板职责是保证：
  - 壳层一致
  - 导航一致
  - 状态反馈一致
  - 响应式行为一致
  - 同类页面信息结构一致

## 2. 两套基础壳层

### 2.1 `ContentShell`
适用页面：
- 首页
- 引文列表
- 引文推荐流
- 搜索
- 引文详情
- 公开分享页

壳层目标：
- 更宽留白
- 更强阅读感
- 允许 Hero、专题区和内容卡流
- 支持柔和背景、轻层级阴影和品牌化节奏

### 2.2 `WorkspaceShell`
适用页面：
- 创作者中心
- 内容数据页
- 审核页
- 举报列表与详情
- 设置与隐私
- 后台列表-详情型页面

壳层目标：
- 顶栏 / 侧栏结构稳定
- 信息密度高于 `content`
- 适配表单、列表、数据面板与详情侧栏
- 强调任务流程与可扫描性

## 3. 模板清单
| 模板 | 适用场景 | 当前页面映射 |
| --- | --- | --- |
| `ContentLandingTemplate` | 品牌首页、活动页、专题页 | `HomePageRoute.vue` |
| `ContentFeedTemplate` | 内容列表、推荐流、跟随流 | `QuoteListPage.vue`、`QuoteRecommendPage.vue`、`FollowFeed*.vue` |
| `ContentDetailTemplate` | 内容详情、公开分享详情、话题详情 | `QuoteDetailPage.vue`、`PublicShareScene.vue`、`TopicDetailPage.vue` |
| `SearchResultTemplate` | 搜索结果与筛选结果 | `SearchPage.vue` |
| `WorkspaceOverviewTemplate` | 创作者中心、统计总览 | `CreatorCenterPage.vue`、`ContentDataPage.vue` |
| `WorkspaceListTemplate` | 管理列表、通知列表、举报列表 | `AdminReportListPage.vue`、`UserReportListPage.vue` |
| `WorkspaceDetailTemplate` | 审核详情、举报详情、详情处理页 | `VerifyQuoteDetailPage.vue`、`AdminReportDetailPage.vue`、`UserReportDetailPage.vue` |
| `WorkspaceFormTemplate` | 设置页、隐私页、账户安全、资料编辑 | `SettingsPage.vue`、`PrivacySettingsPage.vue`、`EditProfilePage.vue` |

## 4. Content 模式规格

### 4.1 Hero 模式
适用：
- 首页 Hero
- Topic Hero
- 专题页首屏

标准分区：
- Eyebrow
- 主标题
- 摘要说明
- 统计 / summary pills
- 主次操作区
- 背景视觉层（可选）

结构规则：
- Eyebrow 永远先于标题
- 主 CTA 最多 2 个
- Hero 不承载复杂筛选
- Hero 容器优先使用 `radius-2xl`，不得退化为普通列表卡

### 4.2 Feed 模式
适用：
- `/quotes`
- `/quoteRecommend`
- `/followFeed`

标准分区：
- TopNav / Mobile header
- Feed intro / summary
- Sidebar filter（桌面可选）
- QuoteCard list
- Load-more / end state

结构规则：
- 正文永远大于来源、标签和动作区
- `content` feed 中卡片密度中等，不得压缩成后台列表
- 移动端允许单列堆叠，但不能压缩正文行高

### 4.3 Detail + Continuation 模式
适用：
- `QuoteDetailPage.vue`
- `TopicDetailPage.vue`

标准分区：
- 顶部导航
- 详情主体 / Hero
- 元信息与动作区
- 继续阅读 / 相关内容流

结构规则：
- 详情正文是第一视觉锚点
- 继续阅读区与正文区分层明确
- 所有状态块必须挂在模板统一的 `page-state` / `stateAction`

### 4.4 Search Result 模式
适用：
- `SearchPage.vue`

标准分区：
- 搜索输入区
- 搜索摘要区
- 结果列表区
- 分页 / 加载更多

结构规则：
- 搜索输入区必须位于第一屏最顶部
- 摘要区说明当前关键词、结果总量和页码
- 搜索结果卡密度可高于普通内容流，但仍必须保持阅读型排版

## 5. Workspace 模式规格

### 5.1 Overview 模式
适用：
- `CreatorCenterPage.vue`
- `ContentDataPage.vue`

标准分区：
- TopNav
- Sidebar
- PageHeader
- MetricCard 区
- 次级列表 / 趋势图 / 摘要块

结构规则：
- 指标卡尺寸统一
- 趋势区和摘要区层级清晰
- 不允许 Overview 页面临时拼装新的页头与摘要样式

### 5.2 List 模式
适用：
- 内容管理
- 审核列表
- 举报列表

标准分区：
- PageHeader
- Toolbar
- Summary strip
- 主列表区
- Pagination / Batch action

结构规则：
- Toolbar 固定在列表上方，不允许页面自定义位置
- 筛选 chips 与批量动作必须归入统一工具栏语义
- 状态标签在同一类列表中保持同一套 tone 语义

### 5.3 Detail 模式
适用：
- 审核详情
- 举报详情
- 处理页

标准分区：
- 页头摘要
- 主内容区
- 证据 / 附件区
- 固定底部操作区

结构规则：
- 详情页底部操作区位置统一
- 证据区与摘要区分层清晰
- 错误态与无权限态必须使用标准状态块

### 5.4 Form 模式
适用：
- 设置
- 隐私
- 账户安全
- 编辑资料

标准分区：
- PageHeader
- 表单主体
- 辅助说明
- 主要提交区
- 危险操作区（可选）

结构规则：
- 字段说明跟随字段，不得散落在页面其他区域
- 危险操作与普通保存动作分区
- 成功 / 失败反馈统一，不允许每页自定义提示行为

## 6. 响应式策略

### 6.1 决策表
| 页面类型 | Desktop | Mobile |
| --- | --- | --- |
| `content` Feed | 可带侧栏筛选 + 双区布局 | 单列卡片 + 固定页头 / 底部导航 |
| `content` Detail | 宽留白 + 正文优先 | 紧凑页头 + 正文优先 + 固定底部导航 |
| `SearchResult` | 输入区 + 摘要区 + 结果流 | 输入区置顶 + 单列结果 |
| `workspace` Overview | Sidebar + Header + Metric grid | Header + 单列 metric + 简化导航 |
| `workspace` List | Toolbar + Summary + List | Summary bar + Filter drawer + 单列列表 |
| `workspace` Detail/Form | 主内容 + 固定操作区 | 单列详情 / 表单 + 底部主要动作 |

### 6.2 PC / Mobile 是否拆页
优先级：
1. 先尝试模板级统一
2. 只有信息架构完全不同、交互路径完全不同、或重排成本过高时才拆分独立页

## 7. 状态反馈模板
- 首屏加载：`DsSkeleton` 贴近真实结构
- 局部加载：按钮 busy / 列表 append loading 分离
- 空态：标题 + 描述 + 主动作
- 错误态：错误说明 + retry + 可选回退路径
- 禁用态：视觉抑制 + 原因提示

禁止：
- 页面自己拼私有状态块
- 只写“暂无数据”不提供解释与动作

## 8. 布局示意描述

### 8.1 `TopicDetailPage` Desktop
- `TopNav`
- `Topic Hero`
  - cover
  - badge
  - title / description
  - stats pills
  - actions
- `Feed Continuation`
  - section title
  - QuoteCard list
  - end / load-more state

### 8.2 `SearchPage` Mobile
- `Compact Top Bar`
- `Search Input Cluster`
- `Search Summary`
- `Single-column Result Cards`
- `Load More`
- `Bottom Navigation`

### 8.3 `Workspace` List Desktop
- `TopNav`
- `Sidebar`
- `Page Header`
- `Toolbar`
- `Summary Strip`
- `List Container`
- `Pagination / Batch Action`

### 8.4 `Workspace` Detail Mobile
- `Compact Header`
- `Summary Block`
- `Main Detail`
- `Evidence / Attachment`
- `Bottom Action Bar`

## 9. 模板禁令
- 禁止页面自己决定页头高度、主体最大宽度和卡片层级。
- 禁止同一类页面有多套筛选区和摘要区结构。
- 禁止审核 / 举报 / 通知等后台页面各自维护一套状态反馈样式。
- 禁止在模板层外新增“看起来像模板”的页面私有壳层。
