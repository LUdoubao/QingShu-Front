<template>
  <div
    class="assistant-floating-button"
    :style="{ bottom: `${position.bottom}px`, right: `${position.right}px` }"
    @mousedown="startDrag"
    @touchstart="startTouchDrag"
  >
    <button type="button" class="assistant-floating-button__trigger" @click="handleClick">
      <i class="iconfont icon-zhinengzhushou text-2xl"></i>
      <span v-if="unreadCount > 0" class="assistant-floating-button__badge">
        {{ unreadCount > 99 ? "99+" : unreadCount }}
      </span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { useAssistantChatStore } from "@/features/assistant-chat/useAssistantChatStore";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import { getPosition, savePosition } from "@/shared/lib/assistant-position";
import { showToast } from "@/shared/lib/toast";

const router = useRouter();
const assistantStore = useAssistantChatStore();
const { authenticated } = useAuthSession();

const position = ref(getPosition() || { bottom: 30, right: 30 });
const unreadCount = computed(() => assistantStore.unreadCount);
const dragging = ref(false);
const offset = ref({ x: 0, y: 0 });

const stopDrag = () => {
  if (!dragging.value) return;
  dragging.value = false;
  savePosition(position.value);
  window.removeEventListener("mousemove", handleDrag);
  window.removeEventListener("mouseup", stopDrag);
  window.removeEventListener("touchmove", handleTouchDrag);
  window.removeEventListener("touchend", stopDrag);
};

const handleDrag = (event: MouseEvent) => {
  if (!dragging.value) return;
  position.value = {
    bottom: Math.max(16, window.innerHeight - event.clientY - offset.value.y),
    right: Math.max(16, window.innerWidth - event.clientX - offset.value.x)
  };
};

const handleTouchDrag = (event: TouchEvent) => {
  if (!dragging.value || !event.touches.length) return;
  const touch = event.touches[0];
  position.value = {
    bottom: Math.max(16, window.innerHeight - touch.clientY - offset.value.y),
    right: Math.max(16, window.innerWidth - touch.clientX - offset.value.x)
  };
};

const startDrag = (event: MouseEvent) => {
  dragging.value = true;
  offset.value = { x: 28, y: 28 };
  window.addEventListener("mousemove", handleDrag);
  window.addEventListener("mouseup", stopDrag);
  event.preventDefault();
};

const startTouchDrag = (event: TouchEvent) => {
  if (!event.touches.length) return;
  dragging.value = true;
  offset.value = { x: 28, y: 28 };
  window.addEventListener("touchmove", handleTouchDrag, { passive: false });
  window.addEventListener("touchend", stopDrag);
};

const handleClick = () => {
  if (!authenticated.value) {
    showToast("Please sign in first.");
    router.push("/login");
    return;
  }

  assistantStore.toggleChatWindow();
};
</script>

<style scoped>
.assistant-floating-button {
  position: fixed;
  z-index: 70;
}

.assistant-floating-button__trigger {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 3.5rem;
  height: 3.5rem;
  border: none;
  border-radius: 999px;
  background: linear-gradient(135deg, var(--ds-color-brand-primary), var(--ds-color-brand-secondary));
  color: var(--ds-color-text-inverse);
  box-shadow: var(--ds-shadow-lg);
}

.assistant-floating-button__badge {
  position: absolute;
  top: -0.25rem;
  right: -0.25rem;
  min-width: 1.25rem;
  height: 1.25rem;
  padding: 0 0.25rem;
  border-radius: 999px;
  background: var(--ds-color-danger);
  color: var(--ds-color-text-inverse);
  font-size: 0.75rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
</style>
