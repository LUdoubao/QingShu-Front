<template>
  <div
    v-if="modal ? modelValue : true"
    class="folder-management-scene"
    :class="{ 'folder-management-scene--modal': modal, 'folder-management-scene--embedded': embedded }"
    @click="modal && handleClose()"
  >
    <div class="folder-management-scene__container" @click.stop>
      <header v-if="!embedded" class="folder-management-scene__header">
        <button type="button" @click="handleBackOrClose">
          <i class="iconfont icon-fanhui1"></i>
          <span>{{ folder.isBatchManage.value ? "Cancel" : modal ? "Close" : "Back" }}</span>
        </button>
        <h1>{{ folder.folderName.value || "Collection" }}</h1>
        <div class="folder-management-scene__header-actions">
          <button v-if="folder.isBatchManage.value" type="button" @click="folder.toggleSelectAll">
            {{ folder.selectedAll.value ? "Clear" : "Select All" }}
          </button>
          <button v-else type="button" @click="showManageMenu = !showManageMenu">Manage</button>
          <div v-if="showManageMenu" class="folder-management-scene__menu">
            <button type="button" @click="enterBatchManage">Batch Manage</button>
            <button type="button" @click="showRenameModal = true">Rename</button>
            <button type="button" class="folder-management-scene__menu-danger" @click="showDeleteConfirm = true">
              Delete Folder
            </button>
          </div>
        </div>
      </header>

      <section class="folder-management-scene__meta">
        <img :src="folder.userAvatarUrl.value" :alt="folder.userName.value || 'creator avatar'" />
        <div>
          <strong>{{ folder.userName.value || "Unknown User" }}</strong>
          <p>{{ formatCreatedAt(folder.createdTime.value) }} · {{ folder.total.value }} items</p>
        </div>
      </section>

      <section class="folder-management-scene__content">
        <div v-if="folder.loading.value" class="folder-management-scene__state">Loading...</div>
        <DsEmptyState
          v-else-if="!folder.items.value.length"
          title="Empty Folder"
          description="Collect more content to fill this folder."
        />
        <div v-else class="folder-management-scene__grid">
          <article v-for="item in folder.items.value" :key="item.id" class="folder-management-scene__card">
            <label v-if="folder.isBatchManage.value" class="folder-management-scene__checkbox">
              <input
                type="checkbox"
                :checked="folder.selectedIds.value.includes(getQuoteId(item))"
                @change="folder.toggleSelectItem(getQuoteId(item))"
              />
            </label>
            <button type="button" class="folder-management-scene__quote" @click="openQuote(getQuoteId(item))">
              {{ item.quote?.content || "This quote is no longer available." }}
            </button>
          </article>
        </div>

        <div v-if="folder.hasMore.value" class="folder-management-scene__load-more">
          <DsButton
            label="Load More"
            variant="secondary"
            :busy="folder.loadingMore.value"
            @click="folder.loadMore"
          />
        </div>
      </section>

      <footer v-if="folder.isBatchManage.value" class="folder-management-scene__footer">
        <DsButton
          :label="`Remove Selected (${folder.selectedIds.value.length})`"
          variant="danger"
          :disabled="folder.selectedIds.value.length === 0"
          @click="handleBatchDelete"
        />
      </footer>
    </div>

    <Modal v-model="showRenameModal" title="Rename Folder" @close="showRenameModal = false">
      <div class="folder-management-scene__modal-body">
        <input
          v-model="folder.newFolderName.value"
          type="text"
          maxlength="20"
          placeholder="Enter a new folder name"
        />
        <div class="folder-management-scene__modal-actions">
          <DsButton label="Cancel" variant="secondary" @click="showRenameModal = false" />
          <DsButton label="Save" @click="handleRename" />
        </div>
      </div>
    </Modal>

    <CustomConfirmDialog
      title="Delete Folder"
      content="Deleting this folder will remove all included items and cannot be undone."
      confirmText="Delete"
      cancelText="Cancel"
      :visible="showDeleteConfirm"
      @confirm="handleDeleteFolder"
      @cancel="showDeleteConfirm = false"
      @close="showDeleteConfirm = false"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { DsButton, DsEmptyState } from "@/design-system";
import Modal from "@/components/Modal.vue";
import CustomConfirmDialog from "@/components/CustomConfirmDialog.vue";
import { useFolderManagement } from "@/features/favorite/useFolderManagement";

const props = withDefaults(
  defineProps<{
    folderId: string | number;
    modelValue?: boolean;
    modal?: boolean;
    embedded?: boolean;
  }>(),
  {
    modelValue: true,
    modal: false,
    embedded: false
  }
);

const emit = defineEmits(["update:modelValue", "close", "folderDeleted"]);

const router = useRouter();
const folder = useFolderManagement(computed(() => props.folderId));

const showManageMenu = ref(false);
const showRenameModal = ref(false);
const showDeleteConfirm = ref(false);

const handleClose = () => {
  emit("update:modelValue", false);
  emit("close");
};

const handleBackOrClose = () => {
  showManageMenu.value = false;
  if (folder.isBatchManage.value) {
    folder.resetSelection();
    return;
  }
  if (props.modal) {
    handleClose();
    return;
  }
  router.back();
};

const enterBatchManage = () => {
  showManageMenu.value = false;
  folder.isBatchManage.value = true;
};

const getQuoteId = (item: any): string | number => item?.quoteId ?? item?.quote?.id;

const openQuote = (quoteId?: string | number) => {
  if (!quoteId) return;
  router.push(`/quotes/${quoteId}`);
};

const formatCreatedAt = (value?: string) => {
  if (!value) return "Unknown time";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown time";
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const handleBatchDelete = async () => {
  const success = await folder.batchDelete();
  if (success) {
    folder.resetSelection();
  }
};

const handleRename = async () => {
  const success = await folder.submitRename();
  if (success) {
    showRenameModal.value = false;
  }
};

const handleDeleteFolder = async () => {
  const success = await folder.submitDeleteFolder();
  if (!success) return;

  emit("folderDeleted");
  showDeleteConfirm.value = false;
  if (props.modal) {
    handleClose();
    return;
  }
  router.back();
};
</script>

<style scoped>
.folder-management-scene {
  min-height: 100vh;
  background: var(--ds-color-bg-app);
}

.folder-management-scene--modal {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: grid;
  place-items: center;
  padding: 1rem;
  background: rgba(15, 23, 42, 0.48);
}

.folder-management-scene__container {
  width: min(100%, 72rem);
  min-height: 100%;
  display: grid;
  grid-template-rows: auto auto minmax(0, 1fr) auto;
  background: white;
}

.folder-management-scene--modal .folder-management-scene__container {
  max-height: 88vh;
  min-height: auto;
  border-radius: var(--ds-radius-2xl);
  overflow: hidden;
}

.folder-management-scene--embedded {
  min-height: auto;
  background: transparent;
}

.folder-management-scene--embedded .folder-management-scene__container {
  width: 100%;
  min-height: auto;
  background: transparent;
}

.folder-management-scene__header,
.folder-management-scene__meta,
.folder-management-scene__header-actions {
  display: flex;
  align-items: center;
}

.folder-management-scene__header {
  position: sticky;
  top: 0;
  z-index: 5;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--ds-color-border-default);
  background: white;
}

.folder-management-scene__header h1,
.folder-management-scene__meta p,
.folder-management-scene__meta strong {
  margin: 0;
}

.folder-management-scene__header button,
.folder-management-scene__quote {
  border: none;
  background: transparent;
}

.folder-management-scene__header button {
  color: var(--ds-color-text-secondary);
}

.folder-management-scene__header-actions {
  position: relative;
  gap: 0.5rem;
}

.folder-management-scene__menu {
  position: absolute;
  right: 0;
  top: calc(100% + 0.25rem);
  display: grid;
  min-width: 9rem;
  padding: 0.25rem;
  border: 1px solid var(--ds-color-border-default);
  border-radius: 0.875rem;
  background: white;
  box-shadow: var(--ds-shadow-md);
}

.folder-management-scene__menu button {
  padding: 0.625rem 0.75rem;
  border-radius: 0.625rem;
  text-align: left;
}

.folder-management-scene__menu-danger {
  color: var(--ds-color-danger) !important;
}

.folder-management-scene__meta {
  gap: 0.75rem;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--ds-color-border-default);
}

.folder-management-scene__meta img {
  width: 3rem;
  height: 3rem;
  border-radius: 999px;
  object-fit: cover;
}

.folder-management-scene__meta p {
  margin-top: 0.25rem;
  color: var(--ds-color-text-muted);
}

.folder-management-scene__content {
  overflow-y: auto;
  padding: 1rem 1.25rem;
}

.folder-management-scene__state,
.folder-management-scene__load-more {
  padding: 1rem 0;
  text-align: center;
  color: var(--ds-color-text-muted);
}

.folder-management-scene__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(11rem, 1fr));
  gap: 0.75rem;
}

.folder-management-scene__card {
  position: relative;
  min-height: 10rem;
  padding: 0.875rem;
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-xl);
  background: var(--ds-color-bg-surface);
}

.folder-management-scene__checkbox {
  position: absolute;
  top: 0.625rem;
  left: 0.625rem;
}

.folder-management-scene__quote {
  width: 100%;
  height: 100%;
  color: var(--ds-color-text-primary);
  text-align: left;
  white-space: normal;
  word-break: break-word;
}

.folder-management-scene__footer {
  padding: 1rem 1.25rem;
  border-top: 1px solid var(--ds-color-border-default);
  background: white;
}

.folder-management-scene__modal-body {
  display: grid;
  gap: 1rem;
}

.folder-management-scene__modal-body input {
  width: 100%;
  min-height: 2.75rem;
  padding: 0 0.875rem;
  border: 1px solid var(--ds-color-border-default);
  border-radius: 0.875rem;
}

.folder-management-scene__modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}
</style>
