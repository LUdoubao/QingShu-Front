<template>
  <div class="comment-composer">
    <div class="comment-composer__header">
      <span>{{ isReplyMode ? `回复 @${replyName || "用户"}` : title }}</span>
      <button v-if="isReplyMode" type="button" class="comment-composer__cancel" @click="$emit('cancel-reply')">取消</button>
    </div>
    <DsTextarea
      :model-value="modelValue"
      :placeholder="placeholder"
      @update:modelValue="$emit('update:modelValue', $event)"
    />
    <div class="comment-composer__footer">
      <span>{{ (modelValue || "").length }}/500</span>
      <DsButton :label="submitting ? '提交中...' : submitLabel" :busy="submitting" :disabled="!modelValue?.trim()" @click="$emit('submit')" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { DsButton, DsTextarea } from "@/design-system";

defineEmits(["cancel-reply", "submit", "update:modelValue"]);

withDefaults(
  defineProps<{
    modelValue?: string;
    title?: string;
    placeholder?: string;
    replyName?: string;
    isReplyMode?: boolean;
    submitting?: boolean;
    submitLabel?: string;
  }>(),
  {
    modelValue: "",
    title: "发表评论",
    placeholder: "分享你的看法吧",
    replyName: "",
    isReplyMode: false,
    submitting: false,
    submitLabel: "发送"
  }
);
</script>

<style scoped>
.comment-composer {
  display: grid;
  gap: var(--ds-space-3);
  padding: var(--ds-space-4);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-2xl);
  background: color-mix(in srgb, var(--ds-color-bg-surface) 94%, white);
}

.comment-composer__header,
.comment-composer__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-3);
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-sm);
}

.comment-composer__cancel {
  border: none;
  background: transparent;
  color: var(--ds-color-brand-secondary);
  cursor: pointer;
}
</style>
