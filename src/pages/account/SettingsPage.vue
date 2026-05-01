<template>
  <WorkspaceFormTemplate>
    <template #sidebar>
      <WorkspaceSidebar />
    </template>

    <template #header>
      <AppTopNav />
    </template>

    <template #summary>
      <WorkspacePageHeader
        eyebrow="账号中心"
        title="设置中心"
        description="统一管理账户入口、隐私规则和安全设置，保持账号页与工作台页同一套品牌层级。"
      />
    </template>

    <SettingsScene embedded />
  </WorkspaceFormTemplate>
</template>

<script setup lang="ts">
import WorkspaceFormTemplate from "@/widgets/layout/WorkspaceFormTemplate.vue";
import WorkspaceSidebar from "@/widgets/layout/WorkspaceSidebar.vue";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";
import SettingsScene from "@/widgets/settings/SettingsScene.vue";
import WorkspacePageHeader from "@/widgets/workspace/WorkspacePageHeader.vue";

defineOptions({
  name: "SettingsPage"
});
</script>
