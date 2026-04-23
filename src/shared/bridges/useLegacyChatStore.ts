import { computed } from "vue";
import { useStore } from "vuex";

export const useLegacyChatStore = () => {
  const store = useStore();

  return {
    store,
    currentUser: computed(() => store.state.user || null),
    isAdmin: computed(() => store.getters.isAdmin),
    sessions: computed(() => store.getters.getSessions),
    dispatch: store.dispatch.bind(store),
    commit: store.commit.bind(store)
  };
};
