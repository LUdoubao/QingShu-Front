# Refactor Execution Plan

## Progress Legend
- `[ ]` 未开始
- `[~]` 进行中
- `[x]` 已完成

## 5-Step Roadmap
### 1. [x] 冻结入口与兼容层
- 已建立执行文档，并固定后续进度维护方式。
- 已冻结页面入口规则：`app/router/routes/*.js` 只消费 `pages/content`、`pages/workspace`、`pages/account`、`pages/profile`。
- 已完成第一轮入口归档：
  - `content` 路由不再直接指向 `views` 或根层旧 `pages`
  - `account/profile/workspace` 路由不再直接指向根层旧 `pages`
- 兼容策略已固定：
  - 新增子目录入口页作为 wrapper
  - 根层旧页暂时保留，供 wrapper 复用
- 下一阶段目标：
  - 清理根层未被路由消费的旧内容页
  - 将根层仍承载业务逻辑的页面逐步迁出

### 2. [~] 收口 Content 全链路
- 已完成：
  - `quotes / quoteRecommend / search / hot / topic` 已有 `pages/content/*` 实现
  - 内容卡片已统一落点到 `entities/quote/ui/QuoteCard.vue`
  - 主题双页已进入 `pages/content/*`
- 当前遗留：
  - 根层旧内容页仍存在未清理项：`QuoteDetail.vue`、`QuoteDetail_PC.vue`、`QuoteHot_PC.vue`、`SearchPage.vue`、`SearchPage_PC.vue`、`Quotes.vue`
  - 新内容页仍有英文文案与视觉不一致项待回收
- 下一阶段目标：
  - 删除无引用旧内容页
  - 收口中文文案、卡片按钮、筛选区与 Hero 样式

### 3. [x] 收口 Workspace 主线
- 已完成：
  - `workspace` 路由入口已归档到 `pages/workspace/*`
  - `VerifyQuoteDetailPage.vue` 已在 `pages/workspace` 下
  - `CreatorCenterPage.vue`、`ContentDataPage.vue` 已迁为真实页面实现，不再依赖根层旧 `pages`
  - 已补齐工作台首批 quote 域封装：`fetchCreatorContentOverview`、`fetchCreatorContentTrend`、`fetchCreatorQuotePage`
  - 已新增 `features/workspace-overview/*` 状态层与 `widgets/workspace/*` 复用区块
  - `ArticleManagementPage.vue`、`QuoteManagerPage.vue`、`QuoteVerifyPage.vue` 已迁为真实页面实现，不再依赖根层旧 `pages`
  - 已补齐工作台列表域 quote 封装：状态统计、文章列表、引文管理、待审核列表、分类/标签、删除/上下架、单条内容分析
  - 已新增 `features/workspace-list/*`、`features/workspace-analytics/*` 状态层与列表/抽屉/弹窗复用区块
  - `WorkspaceListTemplate.vue` 已细分为真实列表模板，支持 `toolbar / footer / stateAction`
  - `UserReportListPage.vue`、`UserReportDetailPage.vue`、`AdminReportListPage.vue`、`AdminReportDetailPage.vue` 已迁为真实页面实现
  - 已补齐 `entities/report/*` 与 `features/workspace-report/*`，举报线不再依赖根层旧 `pages`
  - `WorkspaceDetailTemplate.vue` 已细分为真实详情模板
  - `AuditQuoteDetailPage.vue` 已去掉 route wrapper，直接渲染现有 notification detail 实现
- 收尾风险：
  - 工作台侧栏仍通过 `widgets/layout/WorkspaceSidebar.vue` 兼容复用 legacy `Sidebar`
  - 工作台旧层文件仍未进入删除阶段，清理由步骤 5 统一处理

### 4. [~] 收口 Account / Profile / Form
- 已完成：
  - `account/profile` 路由入口已归档到 `pages/account/*` 与 `pages/profile/*`
  - `Settings / Privacy / AccountSecurity` 已具备较新的 scene 化实现
  - `WorkspaceFormTemplate.vue` 已细分为真实表单模板
  - `pages/account/SettingsPage.vue`、`pages/account/PrivacySettingsPage.vue`、`pages/account/BlacklistManagementPage.vue`、`pages/account/AccountSecurityPage.vue`
  - `pages/account/UpdateEmailPage.vue`、`pages/account/ChangePasswordPage.vue` 已接入新表单模板
  - `pages/profile/EditProfilePage.vue`、`pages/profile/NicknamePage.vue`、`pages/profile/SignaturePage.vue`、`pages/profile/FolderManagementPage.vue` 已迁为真实页面实现
  - 已补齐 `entities/user/*` 的资料编辑封装与 `features/profile-edit/*` 状态层
  - `widgets/profile/*` 已补齐资料编辑摘要、只读身份卡、头像/背景上传字段和资料表单区块
- 当前遗留：
  - `ProfilePage / UserFollowing / UserFollowers` 仍保持现有展示结构，尚未进一步模板化
  - 根层旧资料编辑页与旧收藏夹页仍保留待下线：`EditProfile.vue`、`Nickname.vue`、`Signature.vue`、`FolderManagement.vue`
- 下一阶段目标：
  - 评估剩余 profile 展示链路是否需要继续 template 化
  - 为步骤 5 的旧层下线准备资料编辑旧页清理清单

### 5. [ ] 旧层下线与视觉验收
- 待完成：
  - 删除无引用旧页、旧 `components/common/*`、旧 `components/quote/*`、旧 `components/layout/*`
  - 收敛硬编码样式与英文占位文案
  - 做一次内容页与工作台页横向视觉验收

## Change Log
### 2026-04-23
- 步骤 1
  - 新增执行文档 `docs/frontend-standards/refactor-execution-plan.md`
  - 新增 `pages/account/*`、`pages/profile/*`、`pages/workspace/*`、`pages/content/*` 入口 wrapper
  - 更新 `src/app/router/routes/content.js`
  - 更新 `src/app/router/routes/account.js`
  - 更新 `src/app/router/routes/workspace.js`
  - 将路由入口统一收敛到分组目录，停止直接消费根层旧 `pages` 与 `views`
  - 执行 `npm run build`，通过构建验证
- 步骤 3
  - 更新 `src/entities/quote/model.ts`
  - 更新 `src/entities/quote/api.ts`
  - 新增 `src/features/workspace-overview/useCreatorCenterState.ts`
  - 新增 `src/features/workspace-overview/useContentDataState.ts`
  - 新增 `src/widgets/workspace/WorkspacePageHeader.vue`
  - 新增 `src/widgets/workspace/WorkspaceMetricCards.vue`
  - 新增 `src/widgets/workspace/WorkspaceRecentQuoteList.vue`
  - 新增 `src/widgets/workspace/WorkspaceTrendChartPanel.vue`
  - 更新 `src/pages/workspace/CreatorCenterPage.vue`
  - 更新 `src/pages/workspace/ContentDataPage.vue`
  - 将 `CreatorCenter / ContentData` 迁移为真实页面实现，停止在新工作台页直接依赖 legacy `@/api/quote`
  - 执行静态检查：`rg "@/api/quote" src/pages/workspace src/features/workspace-overview src/widgets/workspace`，结果为空
  - 执行 `npm run build`，通过构建验证
  - 更新 `src/widgets/layout/WorkspaceListTemplate.vue`
  - 新增 `src/features/workspace-list/useArticleManagementState.ts`
  - 新增 `src/features/workspace-list/useQuoteManagerState.ts`
  - 新增 `src/features/workspace-list/useQuoteVerifyState.ts`
  - 新增 `src/features/workspace-analytics/useQuoteAnalyticsState.ts`
  - 新增 `src/widgets/workspace/WorkspaceStatusSearchToolbar.vue`
  - 新增 `src/widgets/workspace/WorkspaceQuoteFilterSidebar.vue`
  - 新增 `src/widgets/workspace/WorkspaceFilterDrawer.vue`
  - 新增 `src/widgets/workspace/WorkspaceManagedQuoteList.vue`
  - 新增 `src/widgets/workspace/WorkspaceVerifyQuoteList.vue`
  - 新增 `src/widgets/workspace/WorkspacePagination.vue`
  - 新增 `src/widgets/workspace/WorkspaceConfirmModal.vue`
  - 新增 `src/widgets/workspace/WorkspaceQuoteAnalyticsModal.vue`
  - 更新 `src/pages/workspace/ArticleManagementPage.vue`
  - 更新 `src/pages/workspace/QuoteManagerPage.vue`
  - 更新 `src/pages/workspace/QuoteVerifyPage.vue`
  - 将 `ArticleManagement / QuoteManager / QuoteVerify` 迁移为真实页面实现，停止在新工作台页直接依赖 legacy `@/api/quote` 与 `@/components/article`
  - 执行静态检查：`rg "@/api/quote|@/components/article" src/pages/workspace src/features/workspace-overview src/features/workspace-list src/features/workspace-analytics src/widgets/workspace`，结果为空
  - 执行 `npm run build`，通过构建验证
  - 更新 `src/entities/report/api.ts`
  - 新增 `src/entities/report/model.ts`
  - 新增 `src/features/workspace-report/useUserReportListState.ts`
  - 新增 `src/features/workspace-report/useAdminReportListState.ts`
  - 新增 `src/features/workspace-report/useUserReportDetailState.ts`
  - 新增 `src/features/workspace-report/useAdminReportDetailState.ts`
  - 更新 `src/widgets/layout/WorkspaceDetailTemplate.vue`
  - 新增 `src/widgets/workspace/WorkspaceReportList.vue`
  - 新增 `src/widgets/workspace/WorkspaceReportFilterPanel.vue`
  - 新增 `src/widgets/workspace/WorkspaceEvidenceGallery.vue`
  - 新增 `src/widgets/workspace/WorkspaceReportSummaryBlock.vue`
  - 新增 `src/widgets/workspace/WorkspaceReportReviewModal.vue`
  - 更新 `src/pages/workspace/UserReportListPage.vue`
  - 更新 `src/pages/workspace/UserReportDetailPage.vue`
  - 更新 `src/pages/workspace/AdminReportListPage.vue`
  - 更新 `src/pages/workspace/AdminReportDetailPage.vue`
  - 更新 `src/pages/workspace/AuditQuoteDetailPage.vue`
  - 将举报线四页迁移为真实页面实现，并移除 `AuditQuoteDetailPage` 的 route wrapper
  - 执行静态检查：`rg "@/api|from '@/api'|from \"@/api\"" src/pages/workspace src/features/workspace-report src/widgets/workspace src/entities/report`，结果为空
  - 执行 `npm run build`，通过构建验证
- 步骤 4
  - 更新 `src/widgets/layout/WorkspaceFormTemplate.vue`
  - 更新 `src/widgets/settings/SettingsScene.vue`
  - 更新 `src/widgets/settings/PrivacySettingsScene.vue`
  - 更新 `src/widgets/settings/BlacklistScene.vue`
  - 更新 `src/pages/account/SettingsPage.vue`
  - 更新 `src/pages/account/PrivacySettingsPage.vue`
  - 更新 `src/pages/account/BlacklistManagementPage.vue`
  - 更新 `src/pages/account/AccountSecurityPage.vue`
  - 更新 `src/pages/account/UpdateEmailPage.vue`
  - 更新 `src/pages/account/ChangePasswordPage.vue`
  - 将 settings / privacy / blacklist / account-security / update-email / change-password 接入统一表单模板
  - 执行静态检查：`rg "@/pages/(UserReport|AdminReport|SettingsPage|PrivacySettingsPage|BlacklistManagement|AccountSecurity|EmailForm|ChangePassword)\\.vue" src/pages/workspace src/pages/account`，结果为空
  - 执行 `npm run build`，通过构建验证
  - 新增 `src/entities/user/model.ts`
  - 更新 `src/entities/user/api.ts`
  - 新增 `src/features/profile-edit/useEditableProfileState.ts`
  - 新增 `src/features/profile-edit/useNicknameEditState.ts`
  - 新增 `src/features/profile-edit/useSignatureEditState.ts`
  - 新增 `src/features/profile-edit/useProfileAssetUploadState.ts`
  - 新增 `src/widgets/profile/ProfileAssetUploaderField.vue`
  - 新增 `src/widgets/profile/ProfileEditFormPanel.vue`
  - 新增 `src/widgets/profile/ProfileEditSummaryCard.vue`
  - 新增 `src/widgets/profile/ProfileReadonlyIdentityCard.vue`
  - 更新 `src/widgets/favorite/FolderManagementScene.vue`
  - 更新 `src/pages/profile/EditProfilePage.vue`
  - 更新 `src/pages/profile/NicknamePage.vue`
  - 更新 `src/pages/profile/SignaturePage.vue`
  - 更新 `src/pages/profile/FolderManagementPage.vue`
  - 将 `EditProfile / Nickname / Signature / FolderManagement` 迁移为真实页面实现，并统一接入 `WorkspaceFormTemplate`
  - 执行静态检查：`rg "@/api|from '@/api'|from \"@/api\"" src/pages/profile src/features/profile-edit src/widgets/profile src/entities/user`，结果为空
  - 执行静态检查：`rg "@/pages/(EditProfile|Nickname|Signature|FolderManagement)\\.vue" src/pages/profile`，结果为空
  - 执行 `npm run build`，通过构建验证

## Open Risks
- 根层旧页仍然大量存在，其中一部分仍承载业务逻辑；当前仅完成“路由入口归档”，未完成“实现迁出”。
- `content` 新页面里仍有英文文案，后续需要统一回中文产品语义。
- `workspace` 主线已迁移到新分层，但工作台侧栏仍通过兼容 wrapper 复用 legacy `Sidebar`。
- `WorkspaceFormTemplate` 已覆盖账户页与资料编辑链路，但 `ProfilePage / UserFollowing / UserFollowers` 仍保持现有展示结构。
- 根层旧资料编辑页与旧收藏夹页仍保留，需在步骤 5 统一下线。
- 目前没有自动化静态门禁阻止新代码继续引用旧 `@/api/*` 或旧导航/侧栏组件。

## Acceptance Checklist
- [x] 已存在执行文档并支持持续追加进度
- [x] `app/router/routes/*.js` 仅指向 `pages/content|workspace|account|profile`
- [x] `npm run build` 通过
- [x] `CreatorCenter / ContentData` 已迁移为真实页面实现
- [x] `ArticleManagement / QuoteManager / QuoteVerify` 已迁移为真实页面实现
- [x] `WorkspaceListTemplate` 已细分为真实列表模板
- [x] `Admin/User Report` 已迁移为真实页面实现
- [x] `WorkspaceDetailTemplate` 已细分为真实详情模板
- [x] `WorkspaceFormTemplate` 已落到 settings/privacy/security/email/password
- [x] `EditProfile / Nickname / Signature / FolderManagement` 已迁移为真实页面实现
- [ ] 根层旧内容页已全部清理或降级为 wrapper
- [x] `workspace` 主线已迁移到新分层
- [ ] `account/profile/form` 已统一到新模板
- [ ] 旧 `components/common|quote|layout` 已下线
- [ ] 内容页与工作台页视觉验收完成
