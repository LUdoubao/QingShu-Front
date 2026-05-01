<template>
  <aside class="workspace-sidebar">
    <div class="workspace-sidebar__brand">
      <div class="workspace-sidebar__brand-mark">Q</div>
      <div>
        <strong>青书工作台</strong>
        <p>内容运营与创作管理</p>
      </div>
    </div>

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
          <span class="workspace-sidebar__item-label">{{ item.label }}</span>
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
    title: "创作与运营",
    items: [
      { label: "创作者中心", to: "/creator/center", description: "总览与近期表现" },
      { label: "文章管理", to: "/creator/articles", description: "稿件与发布记录" },
      { label: "内容数据", to: "/content/data", description: "趋势与核心指标" },
      { label: "引用管理", to: "/quotes/manager", description: "内容池与状态流转" },
      { label: "待审核内容", to: "/quotes/verify", description: "人工审核入口" }
    ]
  },
  {
    title: "风控与处理",
    items: [
      { label: "我的举报", to: "/user/report/list", description: "提交记录" },
      { label: "举报管理", to: "/admin/report/list", description: "管理员处理队列" }
    ]
  },
  {
    title: "账号设置",
    items: [
      { label: "设置中心", to: "/settings", description: "统一设置入口" },
      { label: "隐私设置", to: "/settings/privacy", description: "可见范围与权限" },
      { label: "账号安全", to: currentUserId.value ? `/settings/account-security/${currentUserId.value}` : "", description: "密码与安全信息" },
      { label: "更新邮箱", to: "/user/updateEmail", description: "找回与通知邮箱" },
      { label: "更新密码", to: "/user/changePwd", description: "登录密码管理" },
      { label: "黑名单管理", to: "/privacy/blacklist", description: "屏蔽关系管理" }
    ]
  },
  {
    title: "资料编辑",
    items: [
      { label: "编辑资料", to: currentUserId.value ? `/user/edit/${currentUserId.value}` : "", description: "头像、背景与简介" },
      { label: "编辑昵称", to: currentUserId.value ? `/user/edit/nickname/${currentUserId.value}` : "", description: "公开展示名称" },
      { label: "编辑签名", to: currentUserId.value ? `/user/edit/signature/${currentUserId.value}` : "", description: "个人说明文案" }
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
  display: grid;
  gap: var(--ds-space-6);
  min-height: 100%;
  padding: var(--ds-space-6) var(--ds-space-4);
}

.workspace-sidebar__brand {
  display: flex;
  align-items: center;
  gap: var(--ds-space-3);
  padding: var(--ds-space-2) var(--ds-space-2) var(--ds-space-4);
}

.workspace-sidebar__brand-mark {
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 1rem;
  background: linear-gradient(135deg, var(--ds-color-brand-primary) 0%, var(--ds-color-brand-secondary) 100%);
  color: var(--ds-color-text-inverse);
  font-family: var(--ds-font-family-display);
  font-weight: 800;
}

.workspace-sidebar__brand strong {
  display: block;
  color: var(--ds-color-text-primary);
}

.workspace-sidebar__brand p {
  margin: 0.25rem 0 0;
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-sm);
}

.workspace-sidebar__nav,
.workspace-sidebar__section {
  display: grid;
  gap: var(--ds-space-3);
}

.workspace-sidebar__nav {
  height: 100%;
}

.workspace-sidebar__section h3 {
  margin: 0;
  padding-inline: var(--ds-space-2);
  color: var(--ds-color-text-muted);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.workspace-sidebar__item {
  display: grid;
  gap: 0.2rem;
  width: 100%;
  padding: var(--ds-space-3) var(--ds-space-4);
  border: 1px solid transparent;
  border-radius: var(--ds-radius-xl);
  background: transparent;
  text-align: left;
  cursor: pointer;
  transition:
    background-color var(--ds-motion-fast) var(--ds-ease-standard),
    border-color var(--ds-motion-fast) var(--ds-ease-standard),
    transform var(--ds-motion-fast) var(--ds-ease-standard);
}

.workspace-sidebar__item:hover:not(:disabled) {
  transform: translateY(-1px);
  background: rgba(255, 255, 255, 0.72);
  border-color: var(--ds-color-border-default);
}

.workspace-sidebar__item--active {
  background: linear-gradient(135deg, rgba(47, 103, 246, 0.1) 0%, rgba(255, 255, 255, 0.94) 100%);
  border-color: color-mix(in srgb, var(--ds-color-brand-primary) 20%, white);
  box-shadow: 0 12px 28px rgba(47, 103, 246, 0.1);
}

.workspace-sidebar__item-label {
  color: var(--ds-color-text-primary);
  font-weight: 600;
}

.workspace-sidebar__item small {
  color: var(--ds-color-text-muted);
}

.workspace-sidebar__item--active .workspace-sidebar__item-label {
  color: var(--ds-color-brand-primary);
}

.workspace-sidebar__item:disabled {
  opacity: 0.48;
  cursor: not-allowed;
}
</style>
