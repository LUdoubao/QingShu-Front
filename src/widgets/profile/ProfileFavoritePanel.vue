<template>
  <div class="profile-favorite-panel">
    <div class="profile-favorite-panel__header">
      <div>
        <p class="profile-favorite-panel__eyebrow">收藏资产</p>
        <h3>收藏夹</h3>
        <p>在个人主页内切换收藏夹、加载更多内容和重命名收藏夹。</p>
      </div>
      <div class="profile-favorite-panel__header-actions">
        <span class="profile-favorite-panel__count">{{ total }} 条内容</span>
        <DsButton
          :label="folderName || '选择收藏夹'"
          variant="secondary"
          size="sm"
          @click="folderDialogOpen = true"
        />
      </div>
    </div>

    <div v-if="loading && !favorites.length" class="profile-favorite-panel__loading">
      <DsSkeleton height="5rem" />
      <DsSkeleton height="5rem" />
      <DsSkeleton height="5rem" />
    </div>

    <DsEmptyState
      v-else-if="!favoriteFolders.length"
      title="暂无收藏夹"
      description="当前用户还没有可展示的收藏夹。"
    />

    <DsEmptyState
      v-else-if="!favorites.length"
      title="收藏夹为空"
      description="切换其他收藏夹看看，或者稍后再来。"
    />

    <div v-else class="profile-favorite-panel__list">
      <article v-for="favorite in favorites" :key="favorite.id" class="profile-favorite-panel__item">
        <button type="button" class="profile-favorite-panel__item-main" @click="viewQuoteDetail(favorite.quoteId || favorite.quote?.id)">
          <p class="profile-favorite-panel__quote">{{ favorite.quote?.content || "该内容暂不可用" }}</p>
          <p class="profile-favorite-panel__meta">
            <span>{{ favorite.quote?.author || "佚名" }}</span>
            <span v-if="favorite.quote?.source"> · 《{{ favorite.quote.source }}》</span>
          </p>
          <p class="profile-favorite-panel__time">收藏于 {{ formatDateTime(favorite.createdTime || "") }}</p>
        </button>

        <div class="profile-favorite-panel__item-actions">
          <DsButton label="打开详情" variant="secondary" size="sm" @click="viewQuoteDetail(favorite.quoteId || favorite.quote?.id)" />
          <DsButton v-if="isOwner" label="取消收藏" variant="danger" size="sm" @click="removeFavorite(favorite)" />
        </div>
      </article>

      <div v-if="hasMore" class="profile-favorite-panel__load-more">
          <DsButton :label="loadingMore ? '正在加载…' : '加载更多'" variant="secondary" :busy="loadingMore" @click="handleLoadMore" />
      </div>
    </div>

    <DsModal :open="folderDialogOpen" title="选择收藏夹" @close="closeFolderDialog">
      <div class="profile-favorite-panel__folder-list">
        <button
          v-for="folder in favoriteFolders"
          :key="folder.id"
          class="profile-favorite-panel__folder-item"
          :class="{ 'profile-favorite-panel__folder-item--active': String(folderId) === String(folder.id) }"
          type="button"
          @click="handleSelectFolder(folder)"
        >
          <div>
            <strong>{{ folder.name }}</strong>
            <p>{{ folder.isDefault ? "默认收藏夹" : "自定义收藏夹" }}</p>
          </div>
          <div class="profile-favorite-panel__folder-actions">
            <span v-if="folder.isDefault" class="profile-favorite-panel__folder-badge">默认</span>
            <button
              v-else-if="isOwner"
              class="profile-favorite-panel__rename-button"
              type="button"
              @click.stop="openRenameDialog(folder)"
            >
              重命名
            </button>
          </div>
        </button>
      </div>
    </DsModal>

    <DsModal :open="renameDialogOpen" title="重命名收藏夹" @close="closeRenameDialog">
      <div class="profile-favorite-panel__rename-panel">
        <DsInput v-model="renameValue" label="收藏夹名称" placeholder="输入新的收藏夹名称" />
      </div>
      <template #footer>
        <div class="profile-favorite-panel__modal-footer">
          <DsButton label="取消" variant="secondary" @click="closeRenameDialog" />
          <DsButton label="保存" :busy="renaming" @click="handleRenameFolder" />
        </div>
      </template>
    </DsModal>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { DsButton, DsEmptyState, DsInput, DsModal, DsSkeleton } from "@/design-system";
import type { FavoriteFolderModel, FavoriteItemModel } from "@/entities/favorite/model";
import { useFavoriteLibrary } from "@/features/favorite/useFavoriteLibrary";
import { formatDateTime } from "@/shared/lib/time";
import { useAuthSession } from "@/shared/auth/useAuthSession";

const props = defineProps<{
  targetUserId?: string | number | null;
}>();

const route = useRoute();
const router = useRouter();
const { user } = useAuthSession();
const isOwner = computed(() => String(user.value?.id || "") === String(props.targetUserId || route.params.userId || user.value?.id || ""));

const folderDialogOpen = ref(false);
const renameDialogOpen = ref(false);
const renameValue = ref("");
const renaming = ref(false);
const editingFolder = ref<any>(null);

const {
  favorites,
  favoriteFolders,
  folderName,
  folderId,
  loading,
  loadingMore,
  hasMore,
  total,
  selectFolder,
  loadMore,
  renameFolder,
  removeFavoriteItem
} = useFavoriteLibrary(
  () => props.targetUserId || route.params.userId || user.value?.id,
  {
    initialFolderId: route.query.folderId
  }
);

watch(
  () => renameDialogOpen.value,
  (open) => {
    if (!open) {
      renameValue.value = "";
      editingFolder.value = null;
      renaming.value = false;
    }
  }
);

const closeFolderDialog = () => {
  folderDialogOpen.value = false;
};

const handleSelectFolder = async (folder: FavoriteFolderModel) => {
  await selectFolder(folder);
  closeFolderDialog();
};

const openRenameDialog = (folder: any) => {
  editingFolder.value = folder;
  renameValue.value = folder.name || "";
  folderDialogOpen.value = false;
  renameDialogOpen.value = true;
};

const closeRenameDialog = () => {
  renameDialogOpen.value = false;
};

const handleRenameFolder = async () => {
  if (!editingFolder.value) return;

  renaming.value = true;
  editingFolder.value.editName = renameValue.value;

  try {
    const success = await renameFolder(editingFolder.value);
    if (success) {
      closeRenameDialog();
    }
  } finally {
    renaming.value = false;
  }
};

const viewQuoteDetail = (quoteId?: number | string) => {
  if (!quoteId) return;
  router.push(`/quotes/${quoteId}`);
};

const removeFavorite = async (favorite: FavoriteItemModel) => {
  await removeFavoriteItem(favorite);
};

const handleLoadMore = async () => {
  await loadMore();
};
</script>

<style scoped>
.profile-favorite-panel,
.profile-favorite-panel__header,
.profile-favorite-panel__header-actions,
.profile-favorite-panel__loading,
.profile-favorite-panel__list,
.profile-favorite-panel__item-actions,
.profile-favorite-panel__folder-list,
.profile-favorite-panel__rename-panel,
.profile-favorite-panel__modal-footer {
  display: grid;
  gap: var(--ds-space-4);
}

.profile-favorite-panel__header {
  grid-template-columns: minmax(0, 1fr);
  margin-bottom: var(--ds-space-4);
}

.profile-favorite-panel__eyebrow,
.profile-favorite-panel__header h3,
.profile-favorite-panel__header p,
.profile-favorite-panel__item-main p,
.profile-favorite-panel__folder-item p {
  margin: 0;
}

.profile-favorite-panel__eyebrow {
  color: var(--ds-color-brand-secondary);
  font-size: 0.75rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.profile-favorite-panel__header h3 {
  margin-top: 0.45rem;
  color: var(--ds-color-text-primary);
  font-size: var(--ds-font-size-lg);
}

.profile-favorite-panel__header p,
.profile-favorite-panel__meta,
.profile-favorite-panel__time,
.profile-favorite-panel__folder-item p {
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-sm);
}

.profile-favorite-panel__header-actions {
  grid-template-columns: repeat(2, auto);
  align-items: center;
  justify-content: start;
}

.profile-favorite-panel__count,
.profile-favorite-panel__folder-badge {
  display: inline-flex;
  align-items: center;
  min-height: 2rem;
  padding: 0 var(--ds-space-3);
  border-radius: var(--ds-radius-pill);
  background: color-mix(in srgb, var(--ds-color-bg-muted) 74%, white);
  color: var(--ds-color-text-secondary);
  font-size: var(--ds-font-size-sm);
}

.profile-favorite-panel__item {
  display: grid;
  gap: var(--ds-space-3);
  padding: var(--ds-space-4);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-xl);
  background: color-mix(in srgb, var(--ds-color-bg-muted) 66%, white);
}

.profile-favorite-panel__item-main {
  border: none;
  background: transparent;
  text-align: left;
  cursor: pointer;
}

.profile-favorite-panel__quote {
  color: var(--ds-color-text-primary);
  font-size: 1rem;
  line-height: 1.8;
}

.profile-favorite-panel__meta,
.profile-favorite-panel__time {
  margin-top: var(--ds-space-2);
}

.profile-favorite-panel__item-actions {
  grid-template-columns: repeat(2, auto);
  justify-content: end;
}

.profile-favorite-panel__load-more {
  display: flex;
  justify-content: center;
}

.profile-favorite-panel__folder-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-3);
  padding: var(--ds-space-3) var(--ds-space-4);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-xl);
  background: rgba(255, 255, 255, 0.84);
  text-align: left;
  cursor: pointer;
}

.profile-favorite-panel__folder-item--active {
  border-color: var(--ds-color-brand-secondary);
  box-shadow: 0 0 0 1px var(--ds-color-brand-secondary);
}

.profile-favorite-panel__folder-item strong {
  display: block;
  color: var(--ds-color-text-primary);
}

.profile-favorite-panel__folder-actions {
  display: flex;
  align-items: center;
  gap: var(--ds-space-2);
}

.profile-favorite-panel__rename-button {
  border: none;
  background: transparent;
  color: var(--ds-color-brand-secondary);
  cursor: pointer;
}

.profile-favorite-panel__modal-footer {
  grid-template-columns: repeat(2, auto);
  justify-content: end;
  width: 100%;
}

@media (min-width: 768px) {
  .profile-favorite-panel__header {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: start;
  }
}

@media (max-width: 767px) {
  .profile-favorite-panel__header-actions,
  .profile-favorite-panel__item-actions {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
