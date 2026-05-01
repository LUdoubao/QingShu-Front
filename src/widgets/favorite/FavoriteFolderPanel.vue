<template>
  <DsModal :open="open" title="收藏管理" @close="$emit('close')">
    <div class="favorite-folder-panel">
      <DsStatusBlock
        title="内容已加入收藏"
        description="你可以继续加入其他收藏夹，或直接前往当前收藏夹查看。"
        tone="success"
      >
        <template #action>
          <DsButton
            v-if="selectedFolderId"
            label="查看收藏夹"
            size="sm"
            @click="$emit('goToFavorites', selectedFolderId)"
          />
        </template>
      </DsStatusBlock>

      <div class="favorite-folder-panel__section">
        <div class="favorite-folder-panel__section-head">
          <h4>选择收藏夹</h4>
          <DsButton label="新建收藏夹" size="sm" variant="secondary" @click="showCreate = !showCreate" />
        </div>

        <DsEmptyState
          v-if="!folders.length"
          title="还没有收藏夹"
          description="先创建一个收藏夹，再把内容加入进去。"
        />

        <div v-else class="favorite-folder-panel__list">
          <button
            v-for="folder in folders"
            :key="folder.id"
            class="favorite-folder-panel__item"
            :class="{ 'favorite-folder-panel__item--active': String(selectedFolderId) === String(folder.id) }"
            type="button"
            @click="selectFolder(folder)"
          >
            <span>{{ folder.name }}</span>
            <span v-if="String(selectedFolderId) === String(folder.id)">已选中</span>
          </button>
        </div>
      </div>

      <div v-if="showCreate" class="favorite-folder-panel__create">
        <DsInput
          :model-value="folderName"
          label="收藏夹名称"
          placeholder="输入收藏夹名称"
          @update:modelValue="folderName = $event"
        />
        <div class="favorite-folder-panel__footer">
          <DsButton label="取消" variant="secondary" @click="cancelCreate" />
          <DsButton label="确认创建" :disabled="!folderName.trim()" @click="createFolder" />
        </div>
      </div>
    </div>
  </DsModal>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";
import { DsButton, DsEmptyState, DsInput, DsModal, DsStatusBlock } from "@/design-system";
import { showToast } from "@/shared/lib/toast";

const props = withDefaults(
  defineProps<{
    open?: boolean;
    folders?: Array<any>;
    selectedFolderId?: number | string | null;
  }>(),
  {
    open: false,
    folders: () => [],
    selectedFolderId: null
  }
);

const emit = defineEmits(["close", "createFolder", "goToFavorites", "selectFolder"]);

const folderName = ref("");
const showCreate = ref(false);
const selectedFolderId = ref<number | string | null>(props.selectedFolderId);

watch(
  () => props.selectedFolderId,
  (value) => {
    selectedFolderId.value = value;
  }
);

watch(
  () => props.open,
  (open) => {
    if (!open) {
      showCreate.value = false;
      folderName.value = "";
    }
  }
);

const selectFolder = (folder: any) => {
  selectedFolderId.value = folder.id;
  emit("selectFolder", folder.id);
};

const cancelCreate = () => {
  showCreate.value = false;
  folderName.value = "";
};

const createFolder = () => {
  if (!folderName.value.trim()) {
    showToast("请输入收藏夹名称");
    return;
  }

  emit("createFolder", folderName.value.trim());
  cancelCreate();
};
</script>

<style scoped>
.favorite-folder-panel {
  display: grid;
  gap: var(--ds-space-4);
}

.favorite-folder-panel__section-head,
.favorite-folder-panel__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-3);
}

.favorite-folder-panel__section-head h4 {
  margin: 0;
  font-size: var(--ds-font-size-md);
  color: var(--ds-color-text-primary);
}

.favorite-folder-panel__list {
  display: grid;
  gap: var(--ds-space-2);
}

.favorite-folder-panel__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-3);
  width: 100%;
  padding: var(--ds-space-3) var(--ds-space-4);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-xl);
  background: rgba(255, 255, 255, 0.8);
  cursor: pointer;
}

.favorite-folder-panel__item--active {
  border-color: var(--ds-color-brand-primary);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 8%, white);
}

.favorite-folder-panel__create {
  display: grid;
  gap: var(--ds-space-3);
  padding-top: var(--ds-space-2);
  border-top: 1px solid var(--ds-color-border-default);
}
</style>
