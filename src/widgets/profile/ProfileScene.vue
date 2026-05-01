<template>
  <div class="profile-scene">
    <AppTopNav v-if="desktop" />

    <main class="profile-scene__main">
      <div class="profile-scene__container">
        <ProfileHeader
          :bg-url="bgUrl"
          :avatar-url="avatarUrl"
          :display-name="displayName"
          :username="user.username"
          :signature="user.signature"
          :show-back="!desktop"
          :show-settings="desktop && isCurrentUser"
          @back="goBack"
          @settings="navigateToSettings"
        >
          <template v-if="isCurrentUser">
            <DsButton label="编辑资料" variant="secondary" @click="navigateToEditProfile" />
          </template>
          <template v-else-if="authenticated">
            <DsButton
              v-if="isFollowing"
              label="发消息"
              @click="openChat"
            />
            <DsButton
              :label="isFollowing ? '已关注' : '关注'"
              :variant="isFollowing ? 'secondary' : 'primary'"
              :busy="followLoading"
              @click="toggleFollow"
            />
          </template>
        </ProfileHeader>

        <div class="profile-scene__content">
          <section class="profile-scene__main-panel">
            <div class="profile-scene__panel-head">
              <div>
                <p class="profile-scene__eyebrow">内容资产</p>
                <h2>{{ isCurrentUser ? "我的内容" : "TA 的内容" }}</h2>
              </div>
            </div>

            <ProfileStatsBar
              :work-count="workCount"
              :follower-count="followerCount"
              :following-count="followingCount"
              @followers="goToFollowers"
              @following="goToFollowing"
              @select-tab="setActiveTab"
            />

            <div class="profile-scene__tabs">
              <button
                v-for="tab in tabs"
                :key="tab.value"
                class="profile-scene__tab"
                :class="{ 'profile-scene__tab--active': activeTab === tab.value }"
                type="button"
                @click="setActiveTab(tab.value)"
              >
                {{ tab.label }}
              </button>
            </div>

            <div v-if="loading" class="profile-scene__empty">正在加载主页内容…</div>

            <div v-else-if="activeTab === 'works'" class="profile-scene__grid">
              <div v-if="workLoading" class="profile-scene__empty">加载作品中...</div>
              <div v-else-if="!workPermission" class="profile-scene__empty">该用户的作品未公开</div>
              <button
                v-for="work in works"
                :key="work.id"
                class="profile-scene__card"
                type="button"
                @click="handleWorkClick(work.id)"
              >
                <div class="profile-scene__card-content">{{ work.content || "无内容" }}</div>
                <div class="profile-scene__card-meta">♥ {{ work.likeCount || 0 }}</div>
              </button>
              <div v-if="!workLoading && workPermission && !works.length" class="profile-scene__empty">
                {{ isCurrentUser ? "快去发布你的第一条作品吧" : "该用户尚未发布作品" }}
              </div>
            </div>

            <div v-else-if="activeTab === 'favorite'" class="profile-scene__favorite">
              <ProfileFavoritePanel :target-user-id="user.id" />
            </div>

            <div v-else class="profile-scene__grid">
              <div v-if="likedLoading" class="profile-scene__empty">加载点赞内容中...</div>
              <button
                v-for="item in likedList"
                :key="item.id"
                class="profile-scene__card"
                type="button"
                @click="handleWorkClick(item.quote?.id)"
              >
                <div class="profile-scene__card-content">{{ item.quote?.content || "该内容已失效" }}</div>
                <div class="profile-scene__card-meta">♥ {{ item.likeCount || 0 }}</div>
              </button>
              <div v-if="!likedLoading && !likedList.length" class="profile-scene__empty">
                {{ isCurrentUser ? "去点赞喜欢的内容吧" : "该用户暂无点赞内容" }}
              </div>
            </div>
          </section>

          <aside v-if="desktop" class="profile-scene__aside">
            <DsCard title="创作中心">
              <p class="profile-scene__aside-text">统一入口已迁移到新导航与个人中心共享层。</p>
              <template #footer>
                <div class="profile-scene__aside-actions">
                  <DsButton label="内容数据" variant="secondary" @click="navigateToContentData" />
                  <DsButton v-if="isCurrentUser" label="发布作品" @click="handleGoToPublish" />
                </div>
              </template>
            </DsCard>
          </aside>
        </div>
      </div>
    </main>

    <AppBottomNav v-if="!desktop" />
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { DsButton, DsCard } from "@/design-system";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";
import AppBottomNav from "@/widgets/navigation/AppBottomNav.vue";
import ProfileFavoritePanel from "@/widgets/profile/ProfileFavoritePanel.vue";
import ProfileHeader from "./ProfileHeader.vue";
import ProfileStatsBar from "./ProfileStatsBar.vue";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import { useProfileState } from "@/features/profile/useProfileState";
import { useProfileTabs } from "@/features/profile/useProfileTabs";
import { useProfileRelation } from "@/features/relation/useProfileRelation";
import { useProfileChatEntry } from "@/features/chat-entry/useProfileChatEntry";

const props = defineProps<{
  desktop?: boolean;
}>();

const desktop = Boolean(props.desktop);
const router = useRouter();
const route = useRoute();
const { authenticated } = useAuthSession();
const targetUserId = computed(() => route.params.userId as string);

const {
  loading,
  user,
  works,
  workCount,
  workLoading,
  workPermission,
  likedList,
  likedLoading,
  displayName,
  avatarUrl,
  bgUrl
} = useProfileState(targetUserId);

const { activeTab, setActiveTab } = useProfileTabs("works");
const { followingCount, followerCount, isFollowing, followLoading, isCurrentUser, toggleFollow } = useProfileRelation(targetUserId);
const { openChat } = useProfileChatEntry(targetUserId, user);

const tabs = [
  { value: "works", label: "作品" },
  { value: "favorite", label: "收藏" },
  { value: "liked", label: "赞过" }
];

const goBack = () => router.back();
const handleWorkClick = (workId: number | string) => router.push(`/quotes/${workId}`);
const navigateToSettings = () => router.push("/settings");
const navigateToEditProfile = () => router.push(`/user/edit/${user.value.id}`);
const navigateToContentData = () => router.push("/content/data");
const handleGoToPublish = () => router.push("/quotes/create");
const goToFollowers = () => router.push(`/user/followers/${user.value.id}`);
const goToFollowing = () => router.push(`/user/following/${user.value.id}`);
</script>

<style scoped>
.profile-scene {
  min-height: 100vh;
  background:
    radial-gradient(circle at top left, rgba(47, 103, 246, 0.08), transparent 26rem),
    var(--ds-color-bg-app);
}

.profile-scene__main {
  padding: 1.5rem 1rem 6rem;
}

.profile-scene__container {
  max-width: 1280px;
  margin: 0 auto;
}

.profile-scene__content {
  display: grid;
  gap: 1.5rem;
  margin-top: 1.5rem;
}

.profile-scene__main-panel {
  padding: 1.5rem;
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-3xl);
  background: rgba(255, 255, 255, 0.84);
  box-shadow: var(--ds-shadow-md);
  backdrop-filter: blur(16px);
}

.profile-scene__panel-head {
  margin-bottom: 1rem;
}

.profile-scene__eyebrow {
  margin: 0;
  color: var(--ds-color-brand-secondary);
  font-size: 0.75rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.profile-scene__panel-head h2 {
  margin: 0.4rem 0 0;
  color: var(--ds-color-text-primary);
}

.profile-scene__tabs {
  display: flex;
  gap: 1rem;
  border-bottom: 1px solid var(--ds-color-border-default);
  margin-bottom: 1.5rem;
}

.profile-scene__tab {
  padding: 0.75rem 0;
  border: none;
  background: transparent;
  color: var(--ds-color-text-muted);
}

.profile-scene__tab--active {
  color: var(--ds-color-brand-secondary);
  border-bottom: 2px solid var(--ds-color-brand-secondary);
}

.profile-scene__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
}

.profile-scene__card {
  position: relative;
  aspect-ratio: 1;
  padding: 1rem;
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-2xl);
  background: color-mix(in srgb, var(--ds-color-bg-muted) 68%, white);
  text-align: left;
}

.profile-scene__card-content {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  color: var(--ds-color-text-primary);
  line-height: 1.75;
}

.profile-scene__card-meta {
  position: absolute;
  right: 0.75rem;
  bottom: 0.75rem;
  color: var(--ds-color-brand-primary);
  font-size: 0.75rem;
}

.profile-scene__empty {
  padding: 3rem 0;
  text-align: center;
  color: var(--ds-color-text-muted);
}

.profile-scene__aside-text {
  color: var(--ds-color-text-secondary);
}

.profile-scene__aside-actions {
  display: flex;
  gap: 0.75rem;
}

@media (min-width: 1024px) {
  .profile-scene__content {
    grid-template-columns: minmax(0, 1fr) 320px;
    align-items: start;
  }

  .profile-scene__aside {
    position: sticky;
    top: var(--ds-top-nav-offset);
  }

  .profile-scene__grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
</style>
