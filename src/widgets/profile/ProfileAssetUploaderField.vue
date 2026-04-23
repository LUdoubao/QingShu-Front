<template>
  <DsCard class="profile-asset-uploader-field">
    <div class="profile-asset-uploader-field__head">
      <div>
        <h3>{{ title }}</h3>
        <p>{{ description }}</p>
      </div>
      <DsButton label="上传" size="sm" :busy="uploading" :disabled="!selectedFile" @click="$emit('upload')" />
    </div>

    <div class="profile-asset-uploader-field__preview" :class="`profile-asset-uploader-field__preview--${variant}`">
      <img :src="imageUrl" :alt="title" />
    </div>

    <div class="profile-asset-uploader-field__actions">
      <input ref="fileInput" class="hidden" type="file" :accept="accept" @change="handleFileChange" />
      <DsButton label="选择图片" variant="secondary" size="sm" @click="fileInput?.click()" />
      <DsButton v-if="selectedFile" label="清空选择" variant="ghost" size="sm" @click="$emit('clear')" />
      <span class="profile-asset-uploader-field__meta">{{ selectedFile ? selectedFile.name : fallbackText }}</span>
    </div>

    <p v-if="error" class="profile-asset-uploader-field__error">{{ error }}</p>
  </DsCard>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { DsButton, DsCard } from "@/design-system";

const props = withDefaults(
  defineProps<{
    title: string;
    description: string;
    imageUrl: string;
    accept?: string;
    variant?: "avatar" | "background";
    selectedFile?: File | null;
    uploading?: boolean;
    error?: string;
    fallbackText?: string;
  }>(),
  {
    accept: "image/*",
    variant: "avatar",
    selectedFile: null,
    uploading: false,
    error: "",
    fallbackText: "未选择新文件"
  }
);

const emit = defineEmits<{
  (event: "select", file: File | null): void;
  (event: "clear"): void;
  (event: "upload"): void;
}>();

const fileInput = ref<HTMLInputElement | null>(null);

const handleFileChange = (event: Event) => {
  const target = event.target as HTMLInputElement;
  emit("select", target.files?.[0] || null);
  target.value = "";
};
</script>

<style scoped>
.profile-asset-uploader-field {
  display: grid;
  gap: var(--ds-space-4);
}

.profile-asset-uploader-field__head,
.profile-asset-uploader-field__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-3);
}

.profile-asset-uploader-field__head h3,
.profile-asset-uploader-field__head p {
  margin: 0;
}

.profile-asset-uploader-field__head p,
.profile-asset-uploader-field__meta {
  color: var(--ds-color-text-secondary);
  font-size: var(--ds-font-size-sm);
}

.profile-asset-uploader-field__preview {
  overflow: hidden;
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-xl);
  background: var(--ds-color-bg-muted);
}

.profile-asset-uploader-field__preview--avatar {
  width: 7rem;
  aspect-ratio: 1 / 1;
  border-radius: 999px;
}

.profile-asset-uploader-field__preview--background {
  width: 100%;
  aspect-ratio: 16 / 6;
}

.profile-asset-uploader-field__preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.profile-asset-uploader-field__error {
  margin: 0;
  color: var(--ds-color-danger);
  font-size: var(--ds-font-size-sm);
}
</style>
