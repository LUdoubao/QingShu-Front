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
        eyebrow="Workspace Blacklist"
        title="黑名单管理"
        description="查看已拉黑用户并解除拉黑，保持隐私链路在同一套表单模板中。"
      />
    </template>

    <BlacklistScene embedded />
  </WorkspaceFormTemplate>
</template>

<script setup lang="ts">
import WorkspaceFormTemplate from "@/widgets/layout/WorkspaceFormTemplate.vue";
import WorkspaceSidebar from "@/widgets/layout/WorkspaceSidebar.vue";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";
import BlacklistScene from "@/widgets/settings/BlacklistScene.vue";
import WorkspacePageHeader from "@/widgets/workspace/WorkspacePageHeader.vue";

defineOptions({
  name: "BlacklistManagementPage"
});
</script>
