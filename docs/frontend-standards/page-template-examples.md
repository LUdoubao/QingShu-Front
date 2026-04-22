# 页面模板示例

## 1. ContentShell 示例
适合首页、内容流、详情页、搜索页。

```vue
<template>
  <ContentShell>
    <template #header>
      <AppTopNav />
    </template>

    <section class="space-y-6">
      <HeroSection />
      <QuoteFeedSection />
    </section>

    <template #footer>
      <AppBottomNav />
    </template>
  </ContentShell>
</template>
```

## 2. 搜索页模板示例
```vue
<template>
  <ContentShell :wide="true">
    <template #header>
      <AppTopNav />
    </template>

    <section class="space-y-5">
      <SearchResultHeader />
      <SearchFilterBar />
      <SearchResultList />
    </section>
  </ContentShell>
</template>
```

## 3. WorkspaceShell 示例
适合创作者中心、审核、举报、设置页。

```vue
<template>
  <WorkspaceShell>
    <template #sidebar>
      <WorkspaceSidebar />
    </template>

    <template #header>
      <WorkspaceHeader />
    </template>

    <section class="space-y-6">
      <WorkspaceStatsSection />
      <WorkspaceListPanel />
    </section>
  </WorkspaceShell>
</template>
```

## 4. 列表-详情后台页模板
```vue
<template>
  <WorkspaceShell>
    <template #sidebar>
      <WorkspaceSidebar />
    </template>

    <template #header>
      <WorkspaceHeader />
    </template>

    <div class="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      <ReviewListPanel />
      <ReviewDetailPanel />
    </div>
  </WorkspaceShell>
</template>
```

## 5. 设置页模板
```vue
<template>
  <WorkspaceShell>
    <template #header>
      <WorkspaceHeader />
    </template>

    <section class="mx-auto max-w-3xl space-y-6">
      <ProfileSection />
      <PrivacySection />
      <SecuritySection />
    </section>
  </WorkspaceShell>
</template>
```

## 6. 模板选择规则
- 内容消费、品牌展示、阅读体验优先：`ContentShell`
- 数据管理、审核流程、创作者工作区优先：`WorkspaceShell`
- 同一页面不要混用两套模板。
