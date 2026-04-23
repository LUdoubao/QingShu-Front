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
        eyebrow="Workspace Security"
        title="账户安全"
        description="集中管理邮箱与密码入口，确保安全设置使用统一的表单壳层。"
      />
    </template>

    <AccountSecurityScene @open-email="router.push('/user/updateEmail')" @open-password="router.push('/user/changePwd')" />
  </WorkspaceFormTemplate>
</template>

<script setup lang="ts">
import { useRouter } from "vue-router";
import WorkspaceFormTemplate from "@/widgets/layout/WorkspaceFormTemplate.vue";
import WorkspaceSidebar from "@/widgets/layout/WorkspaceSidebar.vue";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";
import AccountSecurityScene from "@/widgets/auth/AccountSecurityScene.vue";
import WorkspacePageHeader from "@/widgets/workspace/WorkspacePageHeader.vue";

defineOptions({
  name: "AccountSecurityPage"
});

const router = useRouter();
</script>
