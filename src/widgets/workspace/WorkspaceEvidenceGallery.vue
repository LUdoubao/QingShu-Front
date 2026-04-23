<template>
  <section class="workspace-evidence-gallery">
    <div class="workspace-evidence-gallery__header">
      <h3>{{ title }}</h3>
      <p v-if="description">{{ description }}</p>
    </div>

    <DsEmptyState
      v-if="!urls.length"
      title="暂无证据"
      description="当前记录没有上传额外证据。"
    />

    <div v-else class="workspace-evidence-gallery__grid">
      <button
        v-for="(url, index) in urls"
        :key="`${url}-${index}`"
        class="workspace-evidence-gallery__item"
        type="button"
        @click="previewUrl = url"
      >
        <img :src="url" alt="举报证据" />
      </button>
    </div>

    <teleport to="body">
      <div v-if="previewUrl" class="workspace-evidence-gallery__preview" @click="previewUrl = ''">
        <img :src="previewUrl" alt="举报证据预览" @click.stop />
      </div>
    </teleport>
  </section>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { DsEmptyState } from "@/design-system";

withDefaults(
  defineProps<{
    urls: string[];
    title?: string;
    description?: string;
  }>(),
  {
    title: "证据",
    description: ""
  }
);

const previewUrl = ref("");
</script>

<style scoped>
.workspace-evidence-gallery {
  display: grid;
  gap: var(--ds-space-4);
}

.workspace-evidence-gallery__header h3,
.workspace-evidence-gallery__header p {
  margin: 0;
}

.workspace-evidence-gallery__header p {
  margin-top: var(--ds-space-1);
  color: var(--ds-color-text-secondary);
}

.workspace-evidence-gallery__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(7rem, 1fr));
  gap: var(--ds-space-3);
}

.workspace-evidence-gallery__item {
  padding: 0;
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-xl);
  overflow: hidden;
  cursor: zoom-in;
  background: var(--ds-color-bg-surface);
}

.workspace-evidence-gallery__item img {
  display: block;
  width: 100%;
  aspect-ratio: 1 / 1;
  object-fit: cover;
}

.workspace-evidence-gallery__preview {
  position: fixed;
  inset: 0;
  z-index: 1600;
  display: grid;
  place-items: center;
  padding: var(--ds-space-4);
  background: rgba(15, 23, 42, 0.84);
}

.workspace-evidence-gallery__preview img {
  max-width: 100%;
  max-height: 82vh;
  object-fit: contain;
}
</style>
