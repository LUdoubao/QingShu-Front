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
        eyebrow="Workspace Email"
        title="更新邮箱"
        description="更新账户邮箱，用于通知接收与找回账号。"
      />
    </template>

    <EmailUpdateScene @success="router.back()" />
  </WorkspaceFormTemplate>
</template>

<script setup lang="ts">
import { useRouter } from "vue-router";
import WorkspaceFormTemplate from "@/widgets/layout/WorkspaceFormTemplate.vue";
import WorkspaceSidebar from "@/widgets/layout/WorkspaceSidebar.vue";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";
import EmailUpdateScene from "@/widgets/auth/EmailUpdateScene.vue";
import WorkspacePageHeader from "@/widgets/workspace/WorkspacePageHeader.vue";

defineOptions({
  name: "UpdateEmailPage"
});

const router = useRouter();
</script>
