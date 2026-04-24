<template>
  <div class="quote-editor-page">
    <AppTopNav v-if="!isMobile" class="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur" />

    <header v-else class="quote-editor-page__mobile-header">
      <button class="quote-editor-page__ghost-button" type="button" @click="handleCancel">取消</button>
      <div class="quote-editor-page__mobile-title">{{ pageTitle }}</div>
      <DsButton :label="submitLabel" size="sm" :busy="submitting" @click="handleSubmit" />
    </header>

    <main class="quote-editor-page__main" :class="{ 'quote-editor-page__main--mobile': isMobile }">
      <div class="quote-editor-page__container">
        <section class="quote-editor-page__hero">
          <div>
            <p class="quote-editor-page__eyebrow">内容编辑器</p>
            <h1>{{ pageTitle }}</h1>
            <p>{{ pageSubtitle }}</p>
          </div>
          <div class="quote-editor-page__hero-actions">
            <span class="quote-editor-page__status-pill" :class="`quote-editor-page__status-pill--${saveStatus}`">{{ statusLabel }}</span>
            <div v-if="!isMobile" class="quote-editor-page__desktop-actions">
              <DsButton label="取消" variant="secondary" @click="handleCancel" />
              <DsButton :label="submitLabel" :busy="submitting" @click="handleSubmit" />
            </div>
          </div>
        </section>

        <div class="quote-editor-page__layout">
          <section class="quote-editor-page__main-column">
            <template v-if="loading">
              <DsCard>
                <DsSkeleton height="10rem" />
              </DsCard>
              <DsCard>
                <DsSkeleton height="3rem" />
                <DsSkeleton height="3rem" />
                <DsSkeleton height="3rem" />
              </DsCard>
            </template>

            <template v-else>
              <DsCard title="引文内容" description="正文为必填项，发布时至少需要选择一个标签。">
                <div class="quote-editor-page__form-stack">
                  <DsTextarea
                    v-model="form.content"
                    label="正文"
                    placeholder="写下想保存的句子、段落或短文。"
                    :error="!form.content.trim()"
                    rows="8"
                  />

                  <section class="quote-editor-page__selector-block">
                    <div class="quote-editor-page__selector-head">
                      <div>
                        <h3>标签</h3>
                        <p>最多选择 3 个标签，用于搜索与推荐。</p>
                      </div>
                      <DsButton label="选择标签" variant="secondary" size="sm" @click="tagDialogOpen = true" />
                    </div>

                    <div v-if="selectedTags.length" class="quote-editor-page__chips">
                      <button
                        v-for="tag in selectedTags"
                        :key="tag.id"
                        class="quote-editor-page__chip"
                        type="button"
                        @click="removeTag(tag.id)"
                      >
                        # {{ tag.name }}
                      </button>
                    </div>
                    <p v-else class="quote-editor-page__selector-empty">暂未选择标签。</p>
                  </section>

                  <section class="quote-editor-page__selector-block">
                    <div class="quote-editor-page__selector-head">
                      <div>
                        <h3>话题</h3>
                        <p>可选填，最多关联 1 个话题。</p>
                      </div>
                      <DsButton label="选择话题" variant="secondary" size="sm" @click="topicDialogOpen = true" />
                    </div>

                    <div v-if="selectedTopics.length" class="quote-editor-page__chips">
                      <button
                        v-for="topic in selectedTopics"
                        :key="topic.id"
                        class="quote-editor-page__chip quote-editor-page__chip--topic"
                        type="button"
                        @click="removeTopic(topic.id)"
                      >
                        # {{ topic.name }}
                      </button>
                    </div>
                    <p v-else class="quote-editor-page__selector-empty">当前没有关联话题。</p>
                  </section>
                </div>
              </DsCard>

              <DsCard title="补充信息" description="来源信息会帮助后续审核和内容归档。">
                <div class="quote-editor-page__meta-grid">
                  <DsInput v-model="form.author" label="作者" placeholder="例如：鲁迅" />
                  <DsInput v-model="form.source" label="来源" placeholder="例如：朝花夕拾" />
                  <DsInput v-model="form.title" label="标题" placeholder="例如：蜀道难" />

                  <DsSelect v-model="form.dynasty" label="朝代">
                    <option v-for="option in dynastyOptions" :key="option || 'empty'" :value="option">
                      {{ option || "请选择朝代" }}
                    </option>
                  </DsSelect>
                </div>

                <div class="quote-editor-page__original-block">
                  <div>
                    <h3>原创属性</h3>
                    <p>原创内容会保留更完整的分享权限配置。</p>
                  </div>

                  <div class="quote-editor-page__toggle-group">
                    <button
                      class="quote-editor-page__toggle"
                      :class="{ 'quote-editor-page__toggle--active': form.original === '1' }"
                      type="button"
                      @click="form.original = '1'"
                    >
                      原创
                    </button>
                    <button
                      class="quote-editor-page__toggle"
                      :class="{ 'quote-editor-page__toggle--active': form.original === '0' }"
                      type="button"
                      @click="form.original = '0'"
                    >
                      非原创
                    </button>
                  </div>
                </div>
              </DsCard>
            </template>
          </section>

          <aside v-if="!isMobile" class="quote-editor-page__aside">
            <DsCard title="操作提示" description="这批页面已切换到新的内容编辑链路。">
              <div class="quote-editor-page__tips">
                <p>1. 正文与标签是提交审核的必填项。</p>
                <p>2. 页面会优先写入本地缓存，再按节流策略同步草稿。</p>
                <p>3. 兼容 `/tags` 回跳协议仍然保留，但推荐直接使用当前弹层。</p>
              </div>
            </DsCard>

            <DsCard title="当前摘要">
              <div class="quote-editor-page__summary">
                <div>
                  <span>标签</span>
                  <strong>{{ selectedTags.length }}</strong>
                </div>
                <div>
                  <span>话题</span>
                  <strong>{{ selectedTopics.length }}</strong>
                </div>
                <div>
                  <span>字数</span>
                  <strong>{{ form.content.trim().length }}</strong>
                </div>
              </div>
            </DsCard>
          </aside>
        </div>
      </div>
    </main>

    <div v-if="isMobile && !loading" class="quote-editor-page__mobile-actions">
      <DsButton label="取消" variant="secondary" block @click="handleCancel" />
      <DsButton :label="submitLabel" :busy="submitting" block @click="handleSubmit" />
    </div>

    <QuoteOptionSelectorDialog
      :open="tagDialogOpen"
      title="选择标签"
      option-label="标签"
      placeholder="搜索标签"
      :max-select="3"
      :initial-selection="selectedTags"
      :initial-ids="form.tagIds"
      :fetch-options="fetchTagOptions"
      :fetch-by-ids="fetchTagOptionsByIds"
      :create-option="createTagOption"
      @close="tagDialogOpen = false"
      @confirm="syncSelectedTags"
    />

    <QuoteOptionSelectorDialog
      :open="topicDialogOpen"
      title="选择话题"
      option-label="话题"
      placeholder="搜索话题"
      :max-select="1"
      :initial-selection="selectedTopics"
      :initial-ids="form.topicIds"
      :fetch-options="fetchTopicOptions"
      :fetch-by-ids="fetchTopicByIds"
      @close="topicDialogOpen = false"
      @confirm="syncSelectedTopics"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { DsButton, DsCard, DsInput, DsSelect, DsSkeleton, DsTextarea } from "@/design-system";
import { createTagOption, fetchTagOptions, fetchTagOptionsByIds } from "@/entities/tag/api";
import { fetchTopicByIds, fetchTopicOptions } from "@/entities/topic/api";
import { useQuoteEditorState, type QuoteEditorMode } from "@/features/quote-editor/useQuoteEditorState";
import { useResponsiveDevice } from "@/shared/lib/device";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";
import QuoteOptionSelectorDialog from "./QuoteOptionSelectorDialog.vue";

const props = defineProps<{
  mode: QuoteEditorMode;
}>();

const { isMobile } = useResponsiveDevice();
const tagDialogOpen = ref(false);
const topicDialogOpen = ref(false);

const {
  form,
  selectedTags,
  selectedTopics,
  loading,
  submitting,
  saveStatus,
  statusLabel,
  pageTitle,
  pageSubtitle,
  submitLabel,
  dynastyOptions,
  syncSelectedTags,
  syncSelectedTopics,
  removeTag,
  removeTopic,
  handleSubmit,
  handleCancel
} = useQuoteEditorState(props.mode);
</script>

<style scoped>
.quote-editor-page {
  min-height: 100vh;
  background:
    radial-gradient(circle at top right, color-mix(in srgb, var(--ds-color-brand-primary) 16%, transparent), transparent 30%),
    var(--ds-color-bg-app);
}

.quote-editor-page__mobile-header {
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

.quote-editor-page__ghost-button {
  border: none;
  background: transparent;
  color: var(--ds-color-text-secondary);
  cursor: pointer;
}

.quote-editor-page__mobile-title {
  font-weight: 700;
  color: var(--ds-color-text-primary);
}

.quote-editor-page__main {
  padding: var(--ds-space-6) var(--ds-space-4);
}

.quote-editor-page__main--mobile {
  padding-top: var(--ds-space-4);
  padding-bottom: 7rem;
}

.quote-editor-page__container {
  width: min(100%, 78rem);
  margin: 0 auto;
}

.quote-editor-page__hero {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: var(--ds-space-5);
  margin-bottom: var(--ds-space-5);
  padding: clamp(1.5rem, 3vw, 2.5rem);
  border-radius: var(--ds-radius-2xl);
  background: linear-gradient(135deg, #fff3eb 0%, #fdf2f8 52%, #eef2ff 100%);
  border: 1px solid color-mix(in srgb, var(--ds-color-border-default) 75%, white);
}

.quote-editor-page__hero h1 {
  margin: var(--ds-space-2) 0 0;
  font-size: clamp(2rem, 4vw, 3rem);
  line-height: 1.05;
  color: var(--ds-color-text-primary);
}

.quote-editor-page__hero p {
  margin: var(--ds-space-2) 0 0;
  max-width: 40rem;
  line-height: 1.7;
  color: var(--ds-color-text-secondary);
}

.quote-editor-page__eyebrow {
  display: inline-flex;
  align-items: center;
  min-height: 2rem;
  padding: 0 var(--ds-space-3);
  border-radius: var(--ds-radius-pill);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 12%, white);
  color: var(--ds-color-brand-primary);
  font-size: var(--ds-font-size-sm);
}

.quote-editor-page__hero-actions {
  display: grid;
  gap: var(--ds-space-3);
  justify-items: end;
}

.quote-editor-page__desktop-actions,
.quote-editor-page__mobile-actions,
.quote-editor-page__meta-grid,
.quote-editor-page__summary {
  display: grid;
  gap: var(--ds-space-3);
}

.quote-editor-page__desktop-actions {
  grid-template-columns: repeat(2, auto);
}

.quote-editor-page__mobile-actions {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 40;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  padding: var(--ds-space-3);
  border-top: 1px solid var(--ds-color-border-default);
  background: color-mix(in srgb, var(--ds-color-bg-surface) 96%, white);
}

.quote-editor-page__status-pill {
  display: inline-flex;
  align-items: center;
  min-height: 2rem;
  padding: 0 var(--ds-space-3);
  border-radius: var(--ds-radius-pill);
  background: var(--ds-color-bg-muted);
  color: var(--ds-color-text-secondary);
  font-size: var(--ds-font-size-sm);
}

.quote-editor-page__status-pill--saved {
  background: color-mix(in srgb, var(--ds-color-success, #16a34a) 12%, white);
  color: #15803d;
}

.quote-editor-page__status-pill--saving {
  background: color-mix(in srgb, var(--ds-color-info) 12%, white);
  color: var(--ds-color-info);
}

.quote-editor-page__status-pill--error {
  background: color-mix(in srgb, var(--ds-color-danger) 10%, white);
  color: var(--ds-color-danger);
}

.quote-editor-page__layout {
  display: grid;
  gap: var(--ds-space-5);
}

.quote-editor-page__main-column {
  display: grid;
  gap: var(--ds-space-5);
}

.quote-editor-page__form-stack,
.quote-editor-page__tips {
  display: grid;
  gap: var(--ds-space-4);
}

.quote-editor-page__selector-block {
  display: grid;
  gap: var(--ds-space-3);
  padding-top: var(--ds-space-4);
  border-top: 1px solid var(--ds-color-border-default);
}

.quote-editor-page__selector-head,
.quote-editor-page__original-block {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-3);
}

.quote-editor-page__selector-head h3,
.quote-editor-page__original-block h3 {
  margin: 0;
  color: var(--ds-color-text-primary);
}

.quote-editor-page__selector-head p,
.quote-editor-page__original-block p,
.quote-editor-page__selector-empty,
.quote-editor-page__tips p,
.quote-editor-page__summary span {
  margin: 0;
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-sm);
}

.quote-editor-page__chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-2);
}

.quote-editor-page__chip {
  border: 1px solid color-mix(in srgb, var(--ds-color-brand-primary) 24%, white);
  border-radius: var(--ds-radius-pill);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 10%, white);
  color: var(--ds-color-brand-primary);
  padding: var(--ds-space-1) var(--ds-space-3);
  cursor: pointer;
}

.quote-editor-page__chip--topic {
  background: color-mix(in srgb, var(--ds-color-info) 10%, white);
  color: var(--ds-color-info);
}

.quote-editor-page__meta-grid {
  grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
}

.quote-editor-page__toggle-group {
  display: inline-grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--ds-space-2);
}

.quote-editor-page__toggle {
  min-width: 7rem;
  min-height: 2.75rem;
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-pill);
  background: var(--ds-color-bg-surface);
  color: var(--ds-color-text-secondary);
  cursor: pointer;
}

.quote-editor-page__toggle--active {
  border-color: var(--ds-color-brand-primary);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 12%, white);
  color: var(--ds-color-brand-primary);
}

.quote-editor-page__summary {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.quote-editor-page__summary div {
  padding: var(--ds-space-3);
  border-radius: var(--ds-radius-lg);
  background: var(--ds-color-bg-muted);
}

.quote-editor-page__summary strong {
  display: block;
  margin-top: var(--ds-space-1);
  color: var(--ds-color-text-primary);
  font-size: 1.5rem;
}

@media (min-width: 1100px) {
  .quote-editor-page__layout {
    grid-template-columns: minmax(0, 1fr) 18rem;
    align-items: start;
  }

  .quote-editor-page__aside {
    position: sticky;
    top: 5.5rem;
    display: grid;
    gap: var(--ds-space-4);
  }
}

@media (max-width: 767px) {
  .quote-editor-page__hero-actions {
    justify-items: start;
  }
}
</style>
