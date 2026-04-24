<template>
  <aside class="workspace-sidebar">
    <nav class="workspace-sidebar__nav">
      <section v-for="section in sections" :key="section.title" class="workspace-sidebar__section">
        <h3>{{ section.title }}</h3>
        <button
          v-for="item in section.items"
          :key="item.to || item.label"
          type="button"
          class="workspace-sidebar__item"
          :class="{ 'workspace-sidebar__item--active': isActive(item.to) }"
          :disabled="!item.to"
          @click="navigate(item.to)"
        >
          <span>{{ item.label }}</span>
          <small v-if="item.description">{{ item.description }}</small>
        </button>
      </section>
    </nav>
  </aside>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuthSession } from "@/shared/auth/useAuthSession";

type SidebarItem = {
  label: string;
  to?: string;
  description?: string;
};

const route = useRoute();
const router = useRouter();
const { user } = useAuthSession();

const currentUserId = computed(() => String(user.value?.id || ""));

const sections = computed<Array<{ title: string; items: SidebarItem[] }>>(() => [
  {
    title: "工作台",
    items: [
      { label: "创作者中心", to: "/creator/center", description: "概览" },
      { label: "文章管理", to: "/creator/articles", description: "文章与草稿" },
      { label: "内容数据", to: "/content/data", description: "趋势与指标" },
      { label: "引文管理", to: "/quotes/manager", description: "内容池" },
      { label: "待审核内容", to: "/quotes/verify", description: "审核列表" }
    ]
  },
  {
    title: "举报与处理",
    items: [
      { label: "我的举报", to: "/user/report/list" },
      { label: "举报管理", to: "/admin/report/list" }
    ]
  },
  {
    title: "账号设置",
    items: [
      { label: "设置", to: "/settings" },
      { label: "隐私设置", to: "/settings/privacy" },
      { label: "账号安全", to: currentUserId.value ? `/settings/account-security/${currentUserId.value}` : "" },
      { label: "更新邮箱", to: "/user/updateEmail" },
      { label: "更新密码", to: "/user/changePwd" },
      { label: "黑名单管理", to: "/privacy/blacklist" }
    ]
  },
  {
    title: "资料编辑",
    items: [
      { label: "编辑主页", to: currentUserId.value ? `/user/edit/${currentUserId.value}` : "" },
      { label: "编辑昵称", to: currentUserId.value ? `/user/edit/nickname/${currentUserId.value}` : "" },
      { label: "编辑签名", to: currentUserId.value ? `/user/edit/signature/${currentUserId.value}` : "" }
    ]
  }
]);

const isActive = (target?: string) => {
  if (!target) return false;
  const escaped = target.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`^${escaped}(/.*)?$`).test(route.path);
};

const navigate = async (target?: string) => {
  if (!target || isActive(target)) return;
  await router.push(target);
};
</script>

<style scoped>
.workspace-sidebar {
  width: 100%;
  max-width: 16rem;
  padding: var(--ds-space-4);
  border-right: 1px solid var(--ds-color-border-default);
  background: var(--ds-color-bg-surface);
}

.workspace-sidebar__nav,
.workspace-sidebar__section {
  display: grid;
  gap: var(--ds-space-3);
}

.workspace-sidebar__nav {
  height: 100%;
}

.workspace-sidebar__section h3,
.workspace-sidebar__item span,
.workspace-sidebar__item small {
  margin: 0;
}

.workspace-sidebar__section h3 {
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-sm);
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.workspace-sidebar__item {
  display: grid;
  gap: 0.125rem;
  width: 100%;
  padding: var(--ds-space-3);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-xl);
  background: transparent;
  text-align: left;
  cursor: pointer;
}

.workspace-sidebar__item span {
  color: var(--ds-color-text-primary);
  font-weight: 600;
}

.workspace-sidebar__item small {
  color: var(--ds-color-text-muted);
}

.workspace-sidebar__item:hover:not(:disabled),
.workspace-sidebar__item--active {
  border-color: var(--ds-color-brand-primary);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 8%, white);
}

.workspace-sidebar__item--active span,
.workspace-sidebar__item:hover:not(:disabled) span {
  color: var(--ds-color-brand-primary);
}

.workspace-sidebar__item:disabled {
  opacity: 0.48;
  cursor: not-allowed;
}
</style>
