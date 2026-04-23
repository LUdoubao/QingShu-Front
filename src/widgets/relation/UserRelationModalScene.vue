<template>
  <div
    v-if="modelValue"
    class="user-relation-modal-scene"
    @click="$emit('update:modelValue', false)"
  >
    <div class="user-relation-modal-scene__dialog" @click.stop>
      <header class="user-relation-modal-scene__header">
        <button type="button" @click="$emit('update:modelValue', false)">
          <i class="iconfont icon-guanbi"></i>
        </button>
        <h2>Connections</h2>
        <span></span>
      </header>

      <div class="user-relation-modal-scene__tabs">
        <button
          type="button"
          :class="{ 'user-relation-modal-scene__tab--active': relation.currentTab.value === 'followers' }"
          @click="relation.switchTab('followers')"
        >
          Followers ({{ relation.followerCount.value }})
        </button>
        <button
          type="button"
          :class="{ 'user-relation-modal-scene__tab--active': relation.currentTab.value === 'following' }"
          @click="relation.switchTab('following')"
        >
          Following ({{ relation.followingCount.value }})
        </button>
      </div>

      <div class="user-relation-modal-scene__content">
        <template v-if="relation.currentTab.value === 'followers'">
          <div v-if="relation.followersLoading.value" class="user-relation-modal-scene__state">Loading followers...</div>
          <DsEmptyState
            v-else-if="!relation.followersPermission.value"
            title="Followers Hidden"
            description="This list is not publicly available."
          />
          <DsEmptyState
            v-else-if="!relation.followers.value.length"
            :title="relation.isCurrentUser.value ? 'No Followers Yet' : 'No Followers Found'"
            description="More activity will help you build new connections."
          />
          <div v-else class="user-relation-modal-scene__list">
            <article v-for="(item, index) in relation.followers.value" :key="`follower-${item.id}-${index}`">
              <button type="button" class="user-relation-modal-scene__main" @click="relation.navigateToUserProfile(item.id)">
                <img :src="item.avatarUrl" :alt="item.nickname || item.username" />
                <div>
                  <strong>{{ item.nickname || item.username }}</strong>
                  <p>{{ item.signature || "No signature yet." }}</p>
                </div>
              </button>
              <DsButton
                v-if="relation.isCurrentUser.value"
                :label="item.follow ? 'Following' : 'Follow'"
                :variant="item.follow ? 'secondary' : 'primary'"
                size="sm"
                :busy="relation.followLoadingKey.value === `follower-${index}`"
                @click="relation.toggleFollow(item, `follower-${index}`)"
              />
            </article>
            <div v-if="relation.followersHasMore.value" class="user-relation-modal-scene__load-more">
              <DsButton label="Load More" variant="secondary" @click="relation.loadFollowers(false)" />
            </div>
          </div>
        </template>

        <template v-else>
          <div v-if="relation.followingLoading.value" class="user-relation-modal-scene__state">Loading following...</div>
          <DsEmptyState
            v-else-if="!relation.followingPermission.value"
            title="Following Hidden"
            description="This list is not publicly available."
          />
          <DsEmptyState
            v-else-if="!relation.following.value.length"
            :title="relation.isCurrentUser.value ? 'Not Following Anyone' : 'No Following Found'"
            description="People you follow will appear here."
          />
          <div v-else class="user-relation-modal-scene__list">
            <article v-for="(item, index) in relation.following.value" :key="`following-${item.id}-${index}`">
              <button type="button" class="user-relation-modal-scene__main" @click="relation.navigateToUserProfile(item.id)">
                <img :src="item.avatarUrl" :alt="item.nickname || item.username" />
                <div>
                  <strong>{{ item.nickname || item.username }}</strong>
                  <p>{{ item.signature || "No signature yet." }}</p>
                </div>
              </button>
              <DsButton
                v-if="relation.isCurrentUser.value"
                label="Following"
                variant="secondary"
                size="sm"
                :busy="relation.followLoadingKey.value === `following-${index}`"
                @click="relation.toggleFollow(item, `following-${index}`)"
              />
            </article>
            <div v-if="relation.followingHasMore.value" class="user-relation-modal-scene__load-more">
              <DsButton label="Load More" variant="secondary" @click="relation.loadFollowing(false)" />
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, watch } from "vue";
import { DsButton, DsEmptyState } from "@/design-system";
import { useUserRelationModal } from "@/features/relation/useUserRelationModal";

const props = defineProps<{
  modelValue: boolean;
  targetUserId: string | number;
  followerCount?: string | number;
  followingCount?: string | number;
}>();

defineEmits(["update:modelValue"]);

const relation = useUserRelationModal(computed(() => props.targetUserId), {
  initialTab: "followers",
  followerCount: computed(() => props.followerCount),
  followingCount: computed(() => props.followingCount)
});

watch(
  () => props.modelValue,
  async (value) => {
    if (value) {
      await relation.loadCurrentTab(true);
    }
  },
  { immediate: true }
);
</script>

<style scoped>
.user-relation-modal-scene {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: grid;
  place-items: center;
  padding: 1rem;
  background: rgba(15, 23, 42, 0.48);
}

.user-relation-modal-scene__dialog {
  width: min(100%, 40rem);
  max-height: 85vh;
  display: grid;
  grid-template-rows: auto auto minmax(0, 1fr);
  border-radius: var(--ds-radius-2xl);
  background: white;
  box-shadow: var(--ds-shadow-lg);
  overflow: hidden;
}

.user-relation-modal-scene__header,
.user-relation-modal-scene__tabs,
.user-relation-modal-scene__list article,
.user-relation-modal-scene__main {
  display: flex;
  align-items: center;
}

.user-relation-modal-scene__header {
  justify-content: space-between;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--ds-color-border-default);
}

.user-relation-modal-scene__header h2 {
  margin: 0;
  font-size: 1rem;
}

.user-relation-modal-scene__header button {
  border: none;
  background: transparent;
  color: var(--ds-color-text-secondary);
}

.user-relation-modal-scene__tabs {
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--ds-color-border-default);
}

.user-relation-modal-scene__tabs button {
  flex: 1;
  min-height: 2.5rem;
  border: 1px solid var(--ds-color-border-default);
  border-radius: 999px;
  background: var(--ds-color-bg-muted);
  color: var(--ds-color-text-secondary);
}

.user-relation-modal-scene__tab--active {
  border-color: var(--ds-color-brand-primary) !important;
  color: var(--ds-color-brand-primary) !important;
}

.user-relation-modal-scene__content {
  overflow-y: auto;
  padding: 1rem;
}

.user-relation-modal-scene__state {
  padding: 2rem 0;
  text-align: center;
  color: var(--ds-color-text-muted);
}

.user-relation-modal-scene__list {
  display: grid;
  gap: 0.75rem;
}

.user-relation-modal-scene__list article {
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.75rem;
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-xl);
}

.user-relation-modal-scene__main {
  gap: 0.75rem;
  flex: 1;
  min-width: 0;
  border: none;
  background: transparent;
  text-align: left;
}

.user-relation-modal-scene__main img {
  width: 3rem;
  height: 3rem;
  border-radius: 999px;
  object-fit: cover;
}

.user-relation-modal-scene__main strong,
.user-relation-modal-scene__main p {
  display: block;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.user-relation-modal-scene__main p {
  margin-top: 0.25rem;
  color: var(--ds-color-text-muted);
  font-size: 0.875rem;
}

.user-relation-modal-scene__load-more {
  padding-top: 0.5rem;
  text-align: center;
}
</style>
