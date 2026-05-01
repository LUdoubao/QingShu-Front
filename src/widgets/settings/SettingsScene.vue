<template>
  <div
    v-if="modal ? modelValue : true"
    class="settings-scene"
    :class="{ 'settings-scene--modal': modal, 'settings-scene--embedded': embedded }"
    @click.self="modal && closeScene()"
  >
    <div class="settings-scene__container" @click.stop>
      <header v-if="!embedded" class="settings-scene__header">
        <button type="button" @click="handleBack">
          <i class="iconfont icon-fanhui1"></i>
          <span>{{ modal ? "关闭" : "返回" }}</span>
        </button>
        <h1>设置</h1>
        <span></span>
      </header>

      <section class="settings-scene__group">
        <h2>账号</h2>
        <button type="button" class="settings-scene__item" @click="openPrivacy">
          <div>
            <strong>隐私设置</strong>
            <p>统一管理公开范围、私信权限与黑名单。</p>
          </div>
          <span>></span>
        </button>
        <button type="button" class="settings-scene__item" @click="openAccountSecurity">
          <div>
            <strong>账号安全</strong>
            <p>在工作台内处理邮箱和密码设置。</p>
          </div>
          <span>></span>
        </button>
      </section>

      <section class="settings-scene__group">
        <h2>其他</h2>
        <button type="button" class="settings-scene__item" @click="developing">
          <div>
            <strong>帮助与反馈</strong>
            <p>预留入口，后续会接入统一反馈能力。</p>
          </div>
          <span>></span>
        </button>
        <button type="button" class="settings-scene__item" @click="developing">
          <div>
            <strong>关于轻书</strong>
            <p>预留入口，后续展示版本信息与产品说明。</p>
          </div>
          <span>></span>
        </button>
      </section>

      <div class="settings-scene__footer">
        <DsButton label="退出登录" variant="danger" :busy="loggingOut" @click="handleLogout" />
      </div>
    </div>

    <PrivacySettingsScene
      v-if="modal"
      modal
      :model-value="showPrivacy"
      @update:modelValue="showPrivacy = $event"
      @close="showPrivacy = false"
    />
    <AccountSecurityDialog v-if="modal" v-model="showAccountSecurity" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { DsButton } from "@/design-system";
import AccountSecurityDialog from "@/widgets/settings/AccountSecurityDialog.vue";
import PrivacySettingsScene from "./PrivacySettingsScene.vue";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import { useLogoutAction } from "@/features/auth/useLogoutAction";
import { showToast } from "@/shared/lib/toast";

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
const { user } = useAuthSession();
const { logout } = useLogoutAction();

const loggingOut = ref(false);
const showPrivacy = ref(false);
const showAccountSecurity = ref(false);
const currentUserId = computed(() => user.value?.id || "");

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

const openPrivacy = () => {
  if (props.modal) {
    showPrivacy.value = true;
    return;
  }
  router.push("/settings/privacy");
};

const openAccountSecurity = () => {
  if (!currentUserId.value) return;
  if (props.modal) {
    showAccountSecurity.value = true;
    return;
  }
  router.push(`/settings/account-security/${currentUserId.value}`);
};

const handleLogout = async () => {
  loggingOut.value = true;
  try {
    await logout();
    if (props.modal) {
      closeScene();
    }
  } finally {
    loggingOut.value = false;
  }
};

const developing = () => {
  showToast("该入口暂未开放。");
};
</script>

<style scoped>
.settings-scene {
  min-height: 100vh;
  background:
    radial-gradient(circle at top left, rgba(47, 103, 246, 0.08), transparent 24rem),
    var(--ds-color-bg-app);
}

.settings-scene--modal {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: grid;
  place-items: center;
  padding: 1rem;
  background: rgba(15, 23, 42, 0.48);
}

.settings-scene__container {
  width: min(100%, 760px);
  min-height: 100%;
  padding: 1rem;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(16px);
}

.settings-scene--modal .settings-scene__container {
  min-height: auto;
  max-height: 88vh;
  overflow-y: auto;
  border-radius: var(--ds-radius-3xl);
  box-shadow: var(--ds-shadow-lg);
}

.settings-scene--embedded {
  min-height: auto;
  background: transparent;
}

.settings-scene--embedded .settings-scene__container {
  width: 100%;
  min-height: auto;
  padding: 0;
  background: transparent;
}

.settings-scene__header,
.settings-scene__item {
  display: flex;
  align-items: center;
}

.settings-scene__header {
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}

.settings-scene__header h1,
.settings-scene__group h2,
.settings-scene__item strong,
.settings-scene__item p {
  margin: 0;
}

.settings-scene__header button {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  border: none;
  background: transparent;
  color: var(--ds-color-text-secondary);
}

.settings-scene__group {
  display: grid;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.settings-scene__group h2 {
  color: var(--ds-color-text-muted);
  font-size: 0.875rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.settings-scene__item {
  width: 100%;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem;
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-2xl);
  background: rgba(255, 255, 255, 0.84);
  text-align: left;
}

.settings-scene__item p {
  margin-top: 0.25rem;
  color: var(--ds-color-text-muted);
  font-size: 0.875rem;
}

.settings-scene__footer {
  margin-top: 2rem;
}
</style>
