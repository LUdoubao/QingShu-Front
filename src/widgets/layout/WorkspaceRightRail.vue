<template>
  <aside class="workspace-right-rail">
    <DsCard title="工作台提示" description="统一展示当前工作台的辅助信息和快捷入口。">
      <div class="workspace-right-rail__content">
        <section class="workspace-right-rail__section">
          <h3>本期重点</h3>
          <p>优先处理举报、审核和内容数据，先看状态，再决定是否深入到具体条目。</p>
        </section>

        <section class="workspace-right-rail__section">
          <h3>快捷入口</h3>
          <div class="workspace-right-rail__actions">
            <button type="button" @click="router.push('/creator/center')">创作者中心</button>
            <button type="button" @click="router.push('/content/data')">内容数据</button>
            <button type="button" @click="router.push('/notifications')">通知中心</button>
          </div>
        </section>
      </div>
    </DsCard>
  </aside>
</template>

<script setup lang="ts">
import { useRouter } from "vue-router";
import { DsCard } from "@/design-system";

const router = useRouter();
</script>

<style scoped>
.workspace-right-rail {
  display: grid;
  gap: var(--ds-space-4);
}

.workspace-right-rail__content,
.workspace-right-rail__section,
.workspace-right-rail__actions {
  display: grid;
  gap: var(--ds-space-3);
}

.workspace-right-rail__section h3,
.workspace-right-rail__section p {
  margin: 0;
}

.workspace-right-rail__section h3 {
  color: var(--ds-color-text-primary);
  font-size: var(--ds-font-size-md);
}

.workspace-right-rail__section p {
  color: var(--ds-color-text-secondary);
  line-height: 1.6;
}

.workspace-right-rail__actions button {
  min-height: 2.5rem;
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-pill);
  background: var(--ds-color-bg-surface);
  color: var(--ds-color-text-primary);
  cursor: pointer;
}

.workspace-right-rail__actions button:hover {
  border-color: var(--ds-color-brand-primary);
  color: var(--ds-color-brand-primary);
}
</style>
