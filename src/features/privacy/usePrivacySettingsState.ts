import { computed, ref } from "vue";
import { fetchPrivacySettings, updatePrivacySettings } from "@/entities/privacy/api";
import { fetchBlockedUserCount } from "@/entities/block/api";
import { showToast } from "@/shared/lib/toast";

const COMMON_OPTIONS = [
  { value: 1, label: "Public" },
  { value: 2, label: "Mutuals" },
  { value: 3, label: "Private" }
];

const CHAT_OPTIONS = [
  { value: 1, label: "Everyone" },
  { value: 2, label: "Mutuals" },
  { value: 4, label: "Followers Only" },
  { value: 3, label: "No One" }
];

export const usePrivacySettingsState = () => {
  const loading = ref(false);
  const saving = ref(false);
  const blockCountLoading = ref(false);
  const blockCount = ref(0);
  const settings = ref({
    followingVisibility: 1,
    followerVisibility: 1,
    profileVisibility: 1,
    workVisibility: 1,
    chatVisibility: 1
  });

  const items = computed(() => [
    { key: "profileVisibility", title: "Profile Visibility", value: settings.value.profileVisibility, options: COMMON_OPTIONS },
    { key: "workVisibility", title: "Work Visibility", value: settings.value.workVisibility, options: COMMON_OPTIONS },
    { key: "followingVisibility", title: "Following Visibility", value: settings.value.followingVisibility, options: COMMON_OPTIONS },
    { key: "followerVisibility", title: "Follower Visibility", value: settings.value.followerVisibility, options: COMMON_OPTIONS },
    { key: "chatVisibility", title: "Who Can Message Me", value: settings.value.chatVisibility, options: CHAT_OPTIONS }
  ]);

  const getOptionLabel = (key: string, value: number) => {
    const item = items.value.find((entry) => entry.key === key);
    return item?.options.find((option) => option.value === value)?.label || "Unknown";
  };

  const loadSettings = async () => {
    loading.value = true;
    try {
      settings.value = await fetchPrivacySettings();
      return settings.value;
    } catch (loadError) {
      console.error("loadSettings failed", loadError);
      showToast("Load privacy settings failed");
      return settings.value;
    } finally {
      loading.value = false;
    }
  };

  const loadBlockCount = async () => {
    blockCountLoading.value = true;
    try {
      blockCount.value = await fetchBlockedUserCount();
      return blockCount.value;
    } catch (countError) {
      console.error("loadBlockCount failed", countError);
      showToast("Load block count failed");
      return blockCount.value;
    } finally {
      blockCountLoading.value = false;
    }
  };

  const loadAll = async () => {
    await Promise.all([loadSettings(), loadBlockCount()]);
  };

  const updateSetting = async (key: string, value: number) => {
    const previous = settings.value[key as keyof typeof settings.value];
    settings.value = {
      ...settings.value,
      [key]: value
    };

    saving.value = true;
    try {
      await updatePrivacySettings(settings.value);
      showToast("Privacy settings saved");
      return true;
    } catch (saveError) {
      console.error("updateSetting failed", saveError);
      settings.value = {
        ...settings.value,
        [key]: previous
      };
      showToast("Save privacy settings failed");
      return false;
    } finally {
      saving.value = false;
    }
  };

  return {
    loading,
    saving,
    blockCountLoading,
    blockCount,
    settings,
    items,
    commonOptions: COMMON_OPTIONS,
    chatOptions: CHAT_OPTIONS,
    getOptionLabel,
    loadSettings,
    loadBlockCount,
    loadAll,
    updateSetting
  };
};
