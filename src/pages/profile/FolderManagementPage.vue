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
        eyebrow="Workspace Favorite"
        title="收藏夹管理"
        description="收藏夹业务逻辑保持不变，本页只统一到表单模板壳层并隐藏 scene 内部页头。"
      />
    </template>

    <FolderManagementScene embedded :folder-id="String(route.params.folderId || '')" />
  </WorkspaceFormTemplate>
</template>

<script setup lang="ts">
import { useRoute } from "vue-router";
import WorkspaceFormTemplate from "@/widgets/layout/WorkspaceFormTemplate.vue";
import WorkspaceSidebar from "@/widgets/layout/WorkspaceSidebar.vue";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";
import FolderManagementScene from "@/widgets/favorite/FolderManagementScene.vue";
import WorkspacePageHeader from "@/widgets/workspace/WorkspacePageHeader.vue";

defineOptions({
  name: "FolderManagementPage"
});

const route = useRoute();
</script>
