<template>
  <DsModal :open="open" title="处理举报" @close="$emit('close')">
    <div class="workspace-report-review-modal">
      <p class="workspace-report-review-modal__text">
        请选择本次举报处理结果。审核意见选填，长度不超过 500 字。
      </p>

      <div class="workspace-report-review-modal__options">
        <button
          class="workspace-report-review-modal__option"
          :class="{ 'workspace-report-review-modal__option--active': reviewResult === 1 }"
          type="button"
          @click="$emit('update:reviewResult', 1)"
        >
          审核通过
        </button>
        <button
          class="workspace-report-review-modal__option"
          :class="{ 'workspace-report-review-modal__option--active': reviewResult === 2 }"
          type="button"
          @click="$emit('update:reviewResult', 2)"
        >
          审核不通过
        </button>
      </div>

      <label class="workspace-report-review-modal__field">
        <span>审核意见</span>
        <textarea
          :value="reviewOpinion"
          maxlength="500"
          placeholder="选填。可补充处理说明。"
          @input="$emit('update:reviewOpinion', $event.target.value)"
        />
      </label>
    </div>

    <template #footer>
      <div class="workspace-report-review-modal__footer">
        <DsButton label="取消" variant="secondary" @click="$emit('close')" />
        <DsButton label="确认处理" :busy="busy" :disabled="!reviewResult" @click="$emit('confirm')" />
      </div>
    </template>
  </DsModal>
</template>

<script setup lang="ts">
import { DsButton, DsModal } from "@/design-system";

withDefaults(
  defineProps<{
    open?: boolean;
    reviewResult?: number | null;
    reviewOpinion?: string;
    busy?: boolean;
  }>(),
  {
    open: false,
    reviewResult: null,
    reviewOpinion: "",
    busy: false
  }
);

defineEmits<{
  (event: "close"): void;
  (event: "confirm"): void;
  (event: "update:reviewResult", value: number): void;
  (event: "update:reviewOpinion", value: string): void;
}>();
</script>

<style scoped>
.workspace-report-review-modal {
  display: grid;
  gap: var(--ds-space-4);
}

.workspace-report-review-modal__text {
  margin: 0;
  color: var(--ds-color-text-secondary);
  line-height: var(--ds-line-height-lg);
}

.workspace-report-review-modal__options {
  display: flex;
  gap: var(--ds-space-2);
}

.workspace-report-review-modal__option {
  flex: 1;
  min-height: 2.5rem;
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-pill);
  background: var(--ds-color-bg-surface);
  color: var(--ds-color-text-secondary);
  cursor: pointer;
}

.workspace-report-review-modal__option--active {
  border-color: color-mix(in srgb, var(--ds-color-brand-primary) 32%, white);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 10%, white);
  color: var(--ds-color-brand-primary);
}

.workspace-report-review-modal__field {
  display: grid;
  gap: var(--ds-space-2);
}

.workspace-report-review-modal__field span {
  color: var(--ds-color-text-secondary);
  font-size: var(--ds-font-size-sm);
}

.workspace-report-review-modal__field textarea {
  min-height: 8rem;
  padding: var(--ds-space-3);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-xl);
  background: var(--ds-color-bg-muted);
  resize: vertical;
}

.workspace-report-review-modal__footer {
  display: flex;
  justify-content: flex-end;
  gap: var(--ds-space-3);
  width: 100%;
}
</style>
