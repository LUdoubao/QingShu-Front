<template>
  <div class="user-relation-page">
    <AppTopNav v-if="!isMobile" class="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur" />

    <header v-else class="user-relation-page__mobile-header">
      <button class="user-relation-page__back" type="button" @click="router.back()">
        <i class="iconfont icon-fanhui1"></i>
        <span>返回</span>
      </button>
      <div class="user-relation-page__mobile-title">{{ pageTitle }}</div>
      <div class="w-10"></div>
    </header>

    <main class="user-relation-page__main" :class="{ 'user-relation-page__main--mobile': isMobile }">
      <div class="user-relation-page__container">
        <section class="user-relation-page__hero">
          <div>
            <p class="user-relation-page__eyebrow">用户关系</p>
            <h1>{{ pageTitle }}</h1>
            <p>{{ pageDescription }}</p>
          </div>
          <div class="user-relation-page__hero-meta">
            <button
              class="user-relation-page__metric"
              :class="{ 'user-relation-page__metric--active': relationType === 'followers' }"
              type="button"
              @click="navigateToTab('followers')"
            >
              <span>粉丝</span>
              <strong>{{ relation.followerCount.value }}</strong>
            </button>
            <button
              class="user-relation-page__metric"
              :class="{ 'user-relation-page__metric--active': relationType === 'following' }"
              type="button"
              @click="navigateToTab('following')"
            >
              <span>关注</span>
              <strong>{{ relation.followingCount.value }}</strong>
            </button>
          </div>
        </section>

        <DsCard :title="pageTitle" :description="listDescription">
          <div v-if="currentLoading" class="user-relation-page__loading">
            <DsSkeleton height="4.5rem" />
            <DsSkeleton height="4.5rem" />
            <DsSkeleton height="4.5rem" />
          </div>

          <DsEmptyState
            v-else-if="!currentPermission"
            :title="permissionTitle"
            :description="permissionDescription"
          />

          <DsEmptyState
            v-else-if="!currentList.length"
            :title="emptyTitle"
            :description="emptyDescription"
          >
            <template v-if="emptyActionLabel" #action>
              <DsButton :label="emptyActionLabel" variant="secondary" @click="handleEmptyAction" />
            </template>
          </DsEmptyState>

          <div v-else class="user-relation-page__list">
            <article v-for="(item, index) in currentList" :key="`${relationType}-${item.id}-${index}`" class="user-relation-page__item">
              <button type="button" class="user-relation-page__item-main" @click="relation.navigateToUserProfile(item.id)">
                <img :src="item.avatarUrl" :alt="item.nickname || item.username" class="user-relation-page__avatar" />
                <div class="user-relation-page__item-copy">
                  <strong>{{ item.nickname || item.username }}</strong>
                  <p>{{ item.signature || "这个人还没有留下签名。" }}</p>
                </div>
              </button>

              <DsButton
                v-if="relation.isCurrentUser.value"
                :label="followButtonLabel(item)"
                :variant="item.follow ? 'secondary' : 'primary'"
                size="sm"
                :busy="relation.followLoadingKey.value === `${relationType}-${index}`"
                @click="relation.toggleFollow(item, `${relationType}-${index}`)"
              />
            </article>

            <div v-if="currentHasMore" class="user-relation-page__load-more">
              <DsButton label="加载更多" variant="secondary" @click="loadMore" />
            </div>
          </div>
        </DsCard>
      </div>
    </main>

    <AppBottomNav v-if="isMobile" class="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white" />
  </div>
</template>

<script setup lang="ts">
import { computed, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { DsButton, DsCard, DsEmptyState, DsSkeleton } from "@/design-system";
import type { RelationUserModel } from "@/entities/relation/model";
import { useUserRelationState, type RelationTab } from "@/features/relation/useUserRelationState";
import { useResponsiveDevice } from "@/shared/lib/device";
import AppBottomNav from "@/widgets/navigation/AppBottomNav.vue";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";

const props = defineProps<{
  relationType: RelationTab;
}>();

const route = useRoute();
const router = useRouter();
const { isMobile } = useResponsiveDevice();

const targetUserId = computed(() => route.params.userId as string);
const relation = useUserRelationState(targetUserId, {
  initialTab: props.relationType
});

watch(
  () => props.relationType,
  async (value) => {
    await relation.switchTab(value);
  },
  { immediate: true }
);

const currentList = computed(() => (props.relationType === "followers" ? relation.followers.value : relation.following.value));
const currentLoading = computed(() => (props.relationType === "followers" ? relation.followersLoading.value : relation.followingLoading.value));
const currentPermission = computed(() => (props.relationType === "followers" ? relation.followersPermission.value : relation.followingPermission.value));
const currentHasMore = computed(() => (props.relationType === "followers" ? relation.followersHasMore.value : relation.followingHasMore.value));

const pageTitle = computed(() => {
  if (props.relationType === "followers") {
    return relation.isCurrentUser.value ? "我的粉丝" : "粉丝列表";
  }

  return relation.isCurrentUser.value ? "我的关注" : "关注列表";
});

const pageDescription = computed(() => {
  if (props.relationType === "followers") {
    return relation.isCurrentUser.value ? "查看正在关注你的用户，并在这里完成回关操作。" : "浏览这个用户的公开粉丝列表。";
  }

  return relation.isCurrentUser.value ? "查看你当前关注的用户，并在这里管理关注关系。" : "浏览这个用户公开展示的关注列表。";
});

const listDescription = computed(() => {
  if (props.relationType === "followers") {
    return "支持分页加载、用户跳转和关注切换。";
  }

  return "独立页面和弹层现在共用同一套 relation 状态。";
});

const permissionTitle = computed(() => (props.relationType === "followers" ? "无法查看粉丝列表" : "无法查看关注列表"));
const permissionDescription = computed(() =>
  props.relationType === "followers" ? "该用户没有公开粉丝列表。" : "该用户没有公开关注列表。"
);

const emptyTitle = computed(() => {
  if (props.relationType === "followers") {
    return relation.isCurrentUser.value ? "还没有粉丝" : "还没有公开粉丝";
  }

  return relation.isCurrentUser.value ? "还没有关注任何人" : "还没有公开关注";
});

const emptyDescription = computed(() => {
  if (props.relationType === "followers") {
    return relation.isCurrentUser.value ? "继续发布内容，粉丝会慢慢出现。" : "这个用户暂时没有公开展示的粉丝。";
  }

  return relation.isCurrentUser.value ? "去内容流发现感兴趣的人，再回来继续查看。" : "这个用户暂时没有公开展示的关注关系。";
});

const emptyActionLabel = computed(() => {
  if (!relation.isCurrentUser.value) return "";
  return props.relationType === "followers" ? "去发布内容" : "去内容流";
});

const handleEmptyAction = () => {
  if (!relation.isCurrentUser.value) return;

  if (props.relationType === "followers") {
    relation.navigateToPublish();
    return;
  }

  relation.navigateToDiscover();
};

const followButtonLabel = (item: RelationUserModel) => {
  if (props.relationType === "following") {
    return "已关注";
  }

  return item.follow ? "已关注" : "关注";
};

const navigateToTab = async (tab: RelationTab) => {
  if (tab === props.relationType) return;
  await router.push(`/user/${tab}/${targetUserId.value}`);
};

const loadMore = async () => {
  if (props.relationType === "followers") {
    await relation.loadFollowers(false);
    return;
  }

  await relation.loadFollowing(false);
};
</script>

<style scoped>
.user-relation-page {
  min-height: 100vh;
  background: var(--ds-color-bg-app);
}

.user-relation-page__mobile-header {
  position: sticky;
  top: 0;
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-3);
  padding: var(--ds-space-3) var(--ds-space-4);
  border-bottom: 1px solid var(--ds-color-border-default);
  background: color-mix(in srgb, var(--ds-color-bg-surface) 95%, white);
}

.user-relation-page__back {
  display: inline-flex;
  align-items: center;
  gap: var(--ds-space-2);
  border: none;
  background: transparent;
  color: var(--ds-color-text-secondary);
  cursor: pointer;
}

.user-relation-page__mobile-title {
  font-weight: 700;
  color: var(--ds-color-text-primary);
}

.user-relation-page__main {
  padding: var(--ds-space-6) var(--ds-space-4);
}

.user-relation-page__main--mobile {
  padding-top: var(--ds-space-4);
  padding-bottom: 5.5rem;
}

.user-relation-page__container {
  width: min(100%, 56rem);
  margin: 0 auto;
}

.user-relation-page__hero {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: var(--ds-space-4);
  margin-bottom: var(--ds-space-5);
  padding: var(--ds-space-5);
  border-radius: var(--ds-radius-2xl);
  background: linear-gradient(135deg, #fff7ed 0%, #fef2f2 52%, #eff6ff 100%);
  border: 1px solid color-mix(in srgb, var(--ds-color-border-default) 78%, white);
}

.user-relation-page__eyebrow {
  display: inline-flex;
  align-items: center;
  min-height: 2rem;
  padding: 0 var(--ds-space-3);
  border-radius: var(--ds-radius-pill);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 10%, white);
  color: var(--ds-color-brand-primary);
  font-size: var(--ds-font-size-sm);
}

.user-relation-page__hero h1 {
  margin: var(--ds-space-2) 0 0;
  color: var(--ds-color-text-primary);
  font-size: clamp(2rem, 4vw, 2.75rem);
}

.user-relation-page__hero p {
  margin: var(--ds-space-2) 0 0;
  max-width: 36rem;
  line-height: 1.7;
  color: var(--ds-color-text-secondary);
}

.user-relation-page__hero-meta {
  display: flex;
  gap: var(--ds-space-3);
}

.user-relation-page__metric {
  min-width: 7rem;
  padding: var(--ds-space-3) var(--ds-space-4);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-xl);
  background: rgba(255, 255, 255, 0.78);
  text-align: left;
  cursor: pointer;
}

.user-relation-page__metric span,
.user-relation-page__item-copy p {
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-sm);
}

.user-relation-page__metric strong {
  display: block;
  margin-top: var(--ds-space-1);
  color: var(--ds-color-text-primary);
  font-size: 1.5rem;
}

.user-relation-page__metric--active {
  border-color: var(--ds-color-brand-primary);
  box-shadow: 0 0 0 1px var(--ds-color-brand-primary);
}

.user-relation-page__loading,
.user-relation-page__list {
  display: grid;
  gap: var(--ds-space-3);
}

.user-relation-page__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-3);
  padding: var(--ds-space-3);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-xl);
  background: var(--ds-color-bg-surface);
}

.user-relation-page__item-main {
  display: flex;
  align-items: center;
  gap: var(--ds-space-3);
  min-width: 0;
  flex: 1;
  border: none;
  background: transparent;
  text-align: left;
  cursor: pointer;
}

.user-relation-page__avatar {
  width: 3rem;
  height: 3rem;
  border-radius: 999px;
  object-fit: cover;
}

.user-relation-page__item-copy {
  min-width: 0;
}

.user-relation-page__item-copy strong {
  display: block;
  color: var(--ds-color-text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-relation-page__item-copy p {
  margin: var(--ds-space-1) 0 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-relation-page__load-more {
  display: flex;
  justify-content: center;
  padding-top: var(--ds-space-2);
}

@media (max-width: 767px) {
  .user-relation-page__hero-meta {
    width: 100%;
  }

  .user-relation-page__metric {
    flex: 1;
  }

  .user-relation-page__item {
    align-items: start;
    flex-direction: column;
  }

  .user-relation-page__item :deep(.ds-button) {
    width: 100%;
  }
}
</style>
