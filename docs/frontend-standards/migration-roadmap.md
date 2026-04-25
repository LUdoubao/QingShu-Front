# 渐进迁移路线

## 1. 迁移原则
- 不一次性推翻现有页面。
- 优先处理高频公共壳层和高复用区块。
- 每一轮迁移都要能独立交付，不依赖“等整站重构再生效”。

## 2. 迁移阶段

### Phase 0：基线建立
目标：
- 建立规范文档
- 建立 design token
- 建立基础组件骨架
- 建立主题上下文

完成标准：
- 文档齐全
- `src/design-system/` 可被新代码直接消费

### Phase 1：全局壳层统一
目标：
- 顶部导航规范
- 底部导航规范
- 侧栏规范
- 搜索面板容器规范

优先目标文件：
- `components/NavBar.vue`
- `components/MobileBottomNav.vue`
- `components/layout/Sidebar.vue`
- `components/layout/RightSidebar.vue`

### Phase 2：内容消费面统一
目标：
- 引文列表卡片统一
- 引文详情操作区统一
- 搜索输入与结果卡统一
- 通用空态/加载态/错误态统一

优先目标文件：
- `views/QuoteListPage.vue`
- `views/QuoteRecommendPage.vue`
- `components/quote/QuoteCard.vue`
- `pages/SearchPage*.vue`

### Phase 3：设置与表单统一
目标：
- 设置页
- 账户安全
- 隐私
- 资料编辑
- 收藏夹与弹窗体系

优先目标文件：
- `pages/SettingsPage.vue`
- `pages/AccountSecurity.vue`
- `pages/PrivacySettingsPage.vue`
- `pages/EditProfile.vue`

### Phase 4：工作台统一
目标：
- 创作者中心壳层
- 统计卡
- 列表页模板
- 审核 / 举报详情模板

优先目标文件：
- `pages/CreatorCenter.vue`
- `pages/ContentData.vue`
- `pages/AdminReportList.vue`
- `pages/AdminReportDetail.vue`
- `pages/VerifyQuoteDetail*.vue`

## 3. 高优先组件迁移顺序
1. 壳层组件
2. 搜索组件
3. 引文卡片与详情操作组件
4. 状态块组件
5. 工作台统计卡和列表模板

## 4. 现有组件映射

| 当前文件 | 迁移目标 |
| --- | --- |
| `components/NavBar.vue` | `widgets/navigation/AppTopNav.vue` |
| `components/MobileBottomNav.vue` | `widgets/navigation/AppBottomNav.vue` |
| `components/quote/QuoteCard.vue` | `entities/quote/ui/QuoteCard.vue` |
| `components/quote/FilterSidebar.vue` | `features/quote-filter/ui/QuoteFilterPanel.vue` |
| `components/common/EmptyState.vue` | `shared/ui/feedback/EmptyState.vue` |
| `components/common/LoadingState.vue` | `shared/ui/feedback/LoadingState.vue` |
| `components/FavoritePanel.vue` | `features/favorite/ui/FavoritePanel.vue` |
| `components/ShareLink.vue` | `features/share/ui/ShareLinkPanel.vue` |

## 5. 页面模板映射

| 当前页面 | 目标模板 |
| --- | --- |
| `HomePage.vue` | `ContentLandingTemplate` |
| `QuoteListPage.vue` | `ContentFeedTemplate` |
| `QuoteRecommendPage.vue` | `ContentFeedTemplate` |
| `QuoteDetail*.vue` | `ContentDetailTemplate` |
| `SearchPage*.vue` | `SearchResultTemplate` |
| `CreatorCenter.vue` | `WorkspaceOverviewTemplate` |
| `ContentData.vue` | `WorkspaceOverviewTemplate` |
| `AdminReportList.vue` | `WorkspaceListTemplate` |
| `AdminReportDetail.vue` | `WorkspaceDetailTemplate` |
| `SettingsPage.vue` | `WorkspaceFormTemplate` |

## 6. 每轮迁移完成定义
- 至少抽出一个共用模板或组件
- 页面状态块完整
- 移动端表现明确
- 无新增硬编码视觉体系
- 文档同步更新

## 7. 风险控制
- 阶段 1-5 期间 Vuex 不强拆，避免聊天链路受影响；阶段 6 起不再作为默认前提。
- Element Plus 不强替换，优先做包装层。
- 旧 `pages` 和 `components` 目录继续运行，避免大面积回归风险。

## 8. Stage 6 Override
- 上述 “Vuex 不强拆” 仅适用于阶段 1-5 的渐进迁移背景。
- 自阶段 6 起，聊天链路已进入 Pinia 收口阶段，后续实现不再保留 Vuex 默认前提。
- 阶段 6 的完成定义新增：
  - 删除 `src/store/index.js`
  - 删除 `useLegacyChatStore`
  - `package.json`、`package-lock.json`、`yarn.lock` 均无 `vuex` / `vuex-persistedstate`
  - `npm run check:refactor-boundaries` 与 `npm run build` 通过
