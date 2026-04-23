import { computed, ref } from "vue";

export const useProfileTabs = (defaultTab = "works") => {
  const activeTab = ref(defaultTab);
  const activeCollectionType = ref("my-collection");

  const setActiveTab = (tab: string) => {
    activeTab.value = tab;
  };

  return {
    activeTab,
    activeCollectionType,
    setActiveTab
  };
};
