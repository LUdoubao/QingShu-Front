# UI 专题优化计划

## 1. 文档角色
- 本文档只承接 UI 专题优化的实施顺序、页面范围与验收方式。
- 视觉规则、token 使用、组件状态、模式结构与响应式决策统一以 [ui-engineering-standard.md](./ui-engineering-standard.md) 为准。
- 若本专题与其他规范冲突，优先顺序为：
  1. `ui-engineering-standard.md`
  2. `design-tokens.md`
  3. `page-templates.md`
  4. 本文档

## 2. 专题边界
- 本轮专题只做视觉与信息结构统一，不改后端协议、不重写业务域状态层。
- 所有优化必须复用既有 `design token`、`page template`、`widgets / patterns` 分层。
- 不允许把 UI 专题变成新一轮结构迁移或“页面内重新造组件”。

## 3. `content` 线
优先页面：
- 首页 / 内容流：`/`、`/quotes`、`/quoteRecommend`、`/followFeed`
- 详情与搜索：`/quotes/:id`、`/search`
- 话题与专题区：`/topicList`、`/topic/detail/:id`

实施时必须遵循的标准章节：
- 视觉原则与对标边界：`ui-engineering-standard.md` 第 2-3 章
- 基础 token：第 4 章
- `Content Feed Card` / `TopicDetail` / `Search Result` 模式：第 6 章
- 响应式策略：第 7 章
- 创新点：第 8 章

本线目标：
- 统一 `ContentShell` 下的页头、标题层级、hero 区节奏与列表容器宽度
- 统一内容卡片、元信息区、操作区、空态/错误态和分页/加载反馈
- 统一搜索结果页、话题页和专题区的筛选条、摘要块与卡片密度
- 统一桌面与移动端在留白、字号、卡片层级和 sticky 导航上的切换策略

完成定义：
- 同类页面不再存在多套卡片阴影、圆角、标题字号和 action 区排布
- 首页、列表、详情、搜索、话题页共享同一套视觉决策，不再页面级各自发挥

## 4. `workspace` 线
优先页面：
- 总览与数据：`/creator/center`、`/content/data`
- 列表与审核：`/creator/articles`、`/quotes/manager`、`/quotes/verify`
- 举报与设置：`/user/report/list`、`/admin/report/list`、详情页与账户设置页

实施时必须遵循的标准章节：
- 双子体系差异：`ui-engineering-standard.md` 第 3 章
- 基础 token：第 4 章
- `Workspace Overview / List / Detail / Form` 模式：第 6 章
- 响应式策略：第 7 章
- 高效筛选创新点：第 8 章

本线目标：
- 统一 `WorkspaceShell` 下总览卡、列表工具栏、筛选区、分页区和状态标签体系
- 统一详情页页头、摘要块、底部操作区和处理弹窗层级
- 统一设置/隐私/资料编辑页的表单节奏、说明文案区和状态反馈
- 统一桌面与移动端管理页在密度、导航和空态块上的呈现方式

完成定义：
- 总览、列表、详情、表单四类 workspace 页面分别只保留一套稳定视觉语言
- 状态标签、告警块、操作按钮主次和说明区不再按页面各自定义

## 5. 实施顺序
1. 先按总规范校正文档与页面模式认知，不直接改页面。
2. 先统一 primitives / patterns 的视觉状态，再推进页面专题。
3. `content` 优先处理：导航、QuoteCard、Search、TopicDetail。
4. `workspace` 优先处理：Overview 卡片、List toolbar、Detail summary、Form 说明区。
5. 每轮只做一类模式的跨页统一，不混做多类视觉改造。

## 6. 共享前置项
- 先复用并补齐 `design-system`、`shared/lib`、`page template`，不在专题阶段重新发明工具层。
- 对 `GlobalTopNavigation`、状态块、列表卡、表单说明区做组件级统一，再推进页面级视觉调整。
- 所有专题优化都必须保留当前路由、状态域与 API 封装。

## 7. 验收方式
- 每条线至少选择 3 个代表页面做桌面/移动双视口截图复验。
- 必须验证加载、空态、错误态、禁用态和成功/失败反馈。
- 不允许新增硬编码品牌色、局部阴影体系或新一套无 token 的按钮/卡片样式。
- 每轮实施完成后，应持续回写 `refactor-execution-plan.md` 的阶段进度；本文件只维护专题目标、范围和完成定义。
