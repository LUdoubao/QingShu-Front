<template>
  <ContentDetailTemplate :wide="true" :page-state="pageState" :state-title="stateTitle" :state-description="stateDescription">
    <template v-if="viewMode === 'ready' && quote" #hero>
      <DsCard class="public-share-scene__hero" variant="content">
        <div class="public-share-scene__meta">
          <div class="public-share-scene__author">
            <img
              :src="quote.userInfo?.avatarUrl || '/images/default-avatar.jpg'"
              :alt="quote.userInfo?.nickname || '分享作者'"
            />
            <div>
              <p class="public-share-scene__eyebrow">{{ accessLabel }}</p>
              <h1>{{ quote.title || "分享引文" }}</h1>
              <p class="public-share-scene__description">
                由 {{ quote.userInfo?.nickname || "匿名作者" }} 分享
              </p>
            </div>
          </div>

          <span class="public-share-scene__pill">
            {{ quote.createdTime ? formatDateTime(quote.createdTime) : "暂无发布时间" }}
          </span>
        </div>
      </DsCard>
    </template>

    <div class="public-share-scene">
      <div class="public-share-scene__inner">
        <DsCard v-if="viewMode === 'password'" class="public-share-scene__card" variant="content">
          <div class="public-share-scene__stack">
            <div>
              <p class="public-share-scene__eyebrow">{{ accessLabel }}</p>
              <h1>需要输入访问密码</h1>
              <p class="public-share-scene__description">
                这条分享已开启密码保护，请先输入访问密码。
              </p>
            </div>

            <div class="public-share-scene__stack">
              <DsInput
                id="share-password"
                v-model="password"
                label="访问密码"
                type="password"
                placeholder="输入分享密码"
                :error-text="passwordError"
                :invalid="Boolean(passwordError)"
              />
              <p v-if="passwordError" class="public-share-scene__error">{{ passwordError }}</p>
            </div>

            <div class="public-share-scene__actions">
              <DsButton label="验证并查看" :busy="submittingPassword" @click="submitPassword" />
            </div>
          </div>
        </DsCard>

        <DsCard v-else-if="viewMode === 'login'" class="public-share-scene__card" variant="content">
          <div class="public-share-scene__stack">
            <div>
              <p class="public-share-scene__eyebrow">{{ accessLabel }}</p>
              <h1>需要登录后查看</h1>
              <p class="public-share-scene__description">
                这条分享仅对指定用户开放，请先登录后再返回当前链接。
              </p>
            </div>

            <div class="public-share-scene__actions">
              <DsButton label="前往登录" @click="goToLogin" />
            </div>
          </div>
        </DsCard>

        <DsCard v-else-if="viewMode === 'forbidden'" class="public-share-scene__card" variant="content">
          <DsStatusBlock
            title="无权访问这条分享"
            description="当前账号不在这条分享的授权用户范围内。"
            tone="danger"
          />
        </DsCard>

        <template v-else-if="viewMode === 'ready' && quote">
          <DsCard class="public-share-scene__content-card" variant="content">
            <blockquote class="public-share-scene__quote">{{ quote.content }}</blockquote>

            <p class="public-share-scene__source">
              <span v-if="quote.author">{{ quote.author }}</span>
              <span v-if="quote.author && quote.source"> / </span>
              <span v-if="quote.source">{{ quote.source }}</span>
            </p>

            <div v-if="quote.tags.length || quote.topics.length" class="public-share-scene__chips">
              <DsTag v-for="tag in quote.tags" :key="`tag-${tag.id}`" tone="brand" size="sm">
                # {{ tag.name }}
              </DsTag>
              <DsTag v-for="topic in quote.topics" :key="`topic-${topic.id}`" tone="neutral" size="sm">
                # {{ topic.name }}
              </DsTag>
            </div>
          </DsCard>
        </template>
      </div>
    </div>

    <template #stateAction>
      <DsButton label="重试" @click="reload" />
    </template>
  </ContentDetailTemplate>
</template>

<script setup lang="ts">
import { DsButton, DsCard, DsInput, DsStatusBlock, DsTag } from "@/design-system";
import { formatDateTime } from "@/shared/lib/time";
import ContentDetailTemplate from "@/widgets/layout/ContentDetailTemplate.vue";
import { usePublicShareState } from "@/features/share-detail/usePublicShareState";

const {
  quote,
  pageState,
  stateTitle,
  stateDescription,
  viewMode,
  password,
  passwordError,
  submittingPassword,
  accessLabel,
  goToLogin,
  submitPassword,
  reload
} = usePublicShareState();
</script>

<style scoped>
.public-share-scene {
  padding: 2rem 1rem 3rem;
}

.public-share-scene__inner {
  display: grid;
  gap: 1.5rem;
  max-width: 52rem;
  margin: 0 auto;
}

.public-share-scene__card,
.public-share-scene__hero,
.public-share-scene__content-card {
  border-radius: var(--ds-radius-xl);
}

.public-share-scene__stack {
  display: grid;
  gap: 1rem;
}

.public-share-scene__eyebrow {
  margin: 0;
  color: var(--ds-color-brand-primary);
  font-size: var(--ds-font-size-xs);
  letter-spacing: var(--ds-letter-spacing-eyebrow);
  text-transform: uppercase;
}

.public-share-scene__description {
  margin: 0.5rem 0 0;
  color: var(--ds-color-text-secondary);
  line-height: var(--ds-line-height-md);
}

.public-share-scene__error {
  margin: 0;
  color: var(--ds-color-danger);
  font-size: var(--ds-font-size-sm);
}

.public-share-scene__actions {
  display: flex;
  justify-content: flex-start;
}

.public-share-scene__meta {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

.public-share-scene__author {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.public-share-scene__author img {
  width: 3.5rem;
  height: 3.5rem;
  border-radius: 999px;
  object-fit: cover;
}

.public-share-scene__author h1 {
  margin: 0.25rem 0 0;
  font-size: clamp(1.5rem, 3vw, 2.2rem);
  line-height: 1.2;
}

.public-share-scene__pill {
  display: inline-flex;
  align-items: center;
  border-radius: var(--ds-radius-pill);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 10%, white);
  color: var(--ds-color-brand-primary);
  padding: 0.5rem 0.875rem;
  font-size: var(--ds-font-size-sm);
  white-space: nowrap;
}

.public-share-scene__quote {
  margin: 0;
  font-size: clamp(1.4rem, 3vw, 2.2rem);
  line-height: 1.65;
  color: var(--ds-color-text-primary);
  font-family: var(--ds-font-family-display);
}

.public-share-scene__source {
  margin: 1rem 0 0;
  color: var(--ds-color-text-secondary);
  font-size: var(--ds-font-size-md);
}

.public-share-scene__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 1.25rem;
}

@media (max-width: 767px) {
  .public-share-scene {
    padding: 1.25rem 0.75rem 2rem;
  }

  .public-share-scene__meta {
    flex-direction: column;
  }
}
</style>
