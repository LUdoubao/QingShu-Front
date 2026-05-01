<template>
  <div
    v-if="modal ? modelValue : true"
    class="privacy-settings-scene"
    :class="{ 'privacy-settings-scene--modal': modal, 'privacy-settings-scene--embedded': embedded }"
    @click.self="modal && closeScene()"
  >
    <div class="privacy-settings-scene__container" @click.stop>
      <header v-if="!embedded" class="privacy-settings-scene__header">
        <button type="button" @click="handleBack">
          <i class="iconfont icon-fanhui1"></i>
          <span>{{ modal ? "关闭" : "返回" }}</span>
        </button>
        <h1>隐私设置</h1>
        <span></span>
      </header>

      <div v-if="privacy.loading.value" class="privacy-settings-scene__state">正在加载隐私设置…</div>

      <div v-else class="privacy-settings-scene__list">
        <article v-for="item in privacy.items.value" :key="item.key" class="privacy-settings-scene__item">
          <button type="button" class="privacy-settings-scene__item-button" @click="openPicker(item.key)">
            <div>
              <strong>{{ item.title }}</strong>
              <p>{{ privacy.getOptionLabel(item.key, item.value) }}</p>
            </div>
            <span>></span>
          </button>
        </article>

        <article class="privacy-settings-scene__item">
          <button
            type="button"
            class="privacy-settings-scene__item-button"
            @click="openBlocklist"
          >
            <div>
              <strong>黑名单</strong>
              <p>已屏蔽 {{ privacy.blockCount.value }} 位用户</p>
            </div>
            <span>></span>
          </button>
        </article>
      </div>
    </div>

    <DsModal :open="pickerOpen" :title="pickerTitle" @close="closePicker">
      <div class="privacy-settings-scene__picker">
        <button
          v-for="option in activeOptions"
          :key="option.value"
          type="button"
          class="privacy-settings-scene__picker-item"
          :class="{ 'privacy-settings-scene__picker-item--active': activeValue === option.value }"
          @click="selectOption(option.value)"
        >
          <span>{{ option.label }}</span>
          <strong v-if="activeValue === option.value">当前</strong>
        </button>
      </div>
    </DsModal>

    <BlacklistScene
      v-if="modal"
      modal
      :model-value="showBlocklist"
      @update:modelValue="showBlocklist = $event"
      @close="showBlocklist = false"
      @updated="privacy.loadBlockCount"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { DsModal } from "@/design-system";
import BlacklistScene from "./BlacklistScene.vue";
import { usePrivacySettingsState } from "@/features/privacy/usePrivacySettingsState";

const props = withDefaults(
  defineProps<{
    modal?: boolean;
    modelValue?: boolean;
    embedded?: boolean;
  }>(),
  {
    modal: false,
    modelValue: true,
    embedded: false
  }
);

const emit = defineEmits(["update:modelValue", "close"]);

const router = useRouter();
const privacy = usePrivacySettingsState();
const pickerKey = ref("");
const pickerOpen = ref(false);
const showBlocklist = ref(false);

const activeItem = computed(() => privacy.items.value.find((item) => item.key === pickerKey.value) || null);
const activeOptions = computed(() => activeItem.value?.options || []);
const activeValue = computed(() => activeItem.value?.value || 0);
const pickerTitle = computed(() => activeItem.value?.title || "选择选项");

const closeScene = () => {
  emit("update:modelValue", false);
  emit("close");
};

const handleBack = () => {
  if (props.modal) {
    closeScene();
    return;
  }
  router.back();
};

const openPicker = (key: string) => {
  pickerKey.value = key;
  pickerOpen.value = true;
};

const closePicker = () => {
  pickerOpen.value = false;
  pickerKey.value = "";
};

const selectOption = async (value: number) => {
  if (!pickerKey.value) return;
  const success = await privacy.updateSetting(pickerKey.value, value);
  if (success) {
    closePicker();
  }
};

const openBlocklist = () => {
  if (props.modal) {
    showBlocklist.value = true;
    return;
  }
  router.push("/privacy/blacklist");
};

watch(
  () => (props.modal ? props.modelValue : true),
  async (value) => {
    if (value) {
      await privacy.loadAll();
    }
  },
  { immediate: true }
);
</script>

<style scoped>
.privacy-settings-scene {
  min-height: 100vh;
  background:
    radial-gradient(circle at top left, rgba(47, 103, 246, 0.08), transparent 24rem),
    var(--ds-color-bg-app);
}

.privacy-settings-scene--modal {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: grid;
  place-items: center;
  padding: 1rem;
  background: rgba(15, 23, 42, 0.48);
}

.privacy-settings-scene__container {
  width: min(100%, 760px);
  min-height: 100%;
  padding: 1rem;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(16px);
}

.privacy-settings-scene--modal .privacy-settings-scene__container {
  min-height: auto;
  max-height: 88vh;
  overflow-y: auto;
  border-radius: var(--ds-radius-3xl);
  box-shadow: var(--ds-shadow-lg);
}

.privacy-settings-scene--embedded {
  min-height: auto;
  background: transparent;
}

.privacy-settings-scene--embedded .privacy-settings-scene__container {
  width: 100%;
  min-height: auto;
  padding: 0;
  background: transparent;
}

.privacy-settings-scene__header,
.privacy-settings-scene__item-button {
  display: flex;
  align-items: center;
}

.privacy-settings-scene__header {
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}

.privacy-settings-scene__header h1 {
  margin: 0;
}

.privacy-settings-scene__header button {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  border: none;
  background: transparent;
  color: var(--ds-color-text-secondary);
}

.privacy-settings-scene__state {
  padding: 1rem 0;
  text-align: center;
  color: var(--ds-color-text-muted);
}

.privacy-settings-scene__list {
  display: grid;
  gap: 0.75rem;
}

.privacy-settings-scene__item {
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-2xl);
  background: rgba(255, 255, 255, 0.84);
}

.privacy-settings-scene__item-button {
  width: 100%;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem;
  border: none;
  background: transparent;
  text-align: left;
}

.privacy-settings-scene__item-button strong,
.privacy-settings-scene__item-button p {
  margin: 0;
}

.privacy-settings-scene__item-button p {
  margin-top: 0.25rem;
  color: var(--ds-color-text-muted);
  font-size: 0.875rem;
}

.privacy-settings-scene__picker {
  display: grid;
  gap: 0.75rem;
}

.privacy-settings-scene__picker-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.875rem 1rem;
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-2xl);
  background: rgba(255, 255, 255, 0.84);
  color: var(--ds-color-text-secondary);
}

.privacy-settings-scene__picker-item--active {
  border-color: var(--ds-color-brand-secondary);
  color: var(--ds-color-brand-secondary);
}
</style>
