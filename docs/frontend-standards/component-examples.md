# 组件示例与演示清单

## 1. 目标
本页用于说明新组件体系如何被使用。这里是演示清单，不要求立即接入路由演示页，但所有新增组件都应该能对照本页理解其层级、用途和标准接口。

## 2. primitives 示例

### 2.1 Button
```vue
<DsButton label="保存草稿" variant="secondary" />
<DsButton label="发布内容" variant="primary" />
<DsButton label="删除" variant="danger" :disabled="submitting" />
```

### 2.2 Input
```vue
<DsInput
  v-model="keyword"
  label="搜索关键词"
  placeholder="输入标题、作者或标签"
  :invalid="Boolean(errorText)"
  :error-text="errorText"
/>
```

### 2.3 Tag
```vue
<DsTag tone="brand">推荐</DsTag>
<DsTag tone="warning">审核中</DsTag>
<DsTag tone="success">已发布</DsTag>
```

### 2.4 StatusBlock
```vue
<DsStatusBlock
  tone="warning"
  title="暂无搜索结果"
  description="可以尝试更换关键词或清空筛选条件"
>
  <template #action>
    <DsButton label="重置筛选" variant="secondary" />
  </template>
</DsStatusBlock>
```

## 3. patterns 示例

### 3.1 SearchField
```vue
<DsSearchField
  v-model="keyword"
  label="站内搜索"
  placeholder="搜索你感兴趣的内容"
  action-text="搜索"
  @search="performSearch"
/>
```

### 3.2 MetricCard
```vue
<DsMetricCard
  label="近 7 日浏览量"
  :value="12640"
  meta="较上周增长 12%"
/>
```

## 4. 当前项目示例清单

| 当前组件 | 后续归属层级 | 备注 |
| --- | --- | --- |
| `components/common/EmptyState.vue` | `shared/ui` | 统一状态块候选 |
| `components/common/LoadingState.vue` | `shared/ui` | 统一加载块候选 |
| `components/NavBar.vue` | `widgets` | 顶部导航壳层 |
| `components/quote/QuoteCard.vue` | `entities` | 引文实体卡片 |
| `components/quote/FilterSidebar.vue` | `features + widgets` | 筛选模式与侧边栏组合 |
| `components/assistant/ChatWindow.vue` | `widgets` | 助手窗口 |
| `components/FavoritePanel.vue` | `features` | 收藏业务交互组件 |

## 5. 新组件最小接口规范
新公共组件至少要明确：
- 所属层级
- 所属主题
- 支持状态
- 依赖 token
- 用在哪些页面

示例模板：

```md
组件名：QuoteActionBar
层级：patterns
主题：content
状态：default / loading / disabled
依赖 token：color, spacing, radius, motion
使用页面：QuoteDetail, ShareCard, SearchResult card
```
