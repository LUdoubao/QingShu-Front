import { createStore } from 'vuex'
import createPersistedState from 'vuex-persistedstate'

export default createStore({
  state() { 
    return {
      user: null
    }
  },
  mutations: {
    setUser(state, user) {
      state.user = user
    }
  },
  actions: {
    login({ commit }, user) {
      commit('setUser', user)
    },
    logout({ commit }) {
      commit('setUser', null)
    }
  },
  getters: {
    isAdmin: state => {
      console.log(state.user)
      return state.user?.id === 1 && state.user?.username === 'admin'
    }
  },
  plugins: [
    createPersistedState({
      key: 'quote-manager', // 存储的key名
      paths: ['user'] // 只持久化user状态
    })
  ]
})