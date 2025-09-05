import { createStore } from 'vuex'
import createPersistedState from 'vuex-persistedstate'
import axios from "@/api";

export default createStore({
  state() { 
    return {
      user: null
    }
  },
  mutations: {
    setUser(state, user) {
      state.user = user
    },
    resetAuth(state) {
      state.user = null
    },
     updateUser(state, payload) {
      if (state.user) {
        state.user = { ...state.user, ...payload }
      }
    }
  },
  actions: {
    login({ commit }, user) {
      commit('setUser', user)
    },
    logout({ commit }) {
      commit('resetAuth')
    },
    async fetchUserProfile({ commit }) {
      const response = await axios.get('/user/profile')
      if (response.data.code === 200) {
        commit('setUser', response.data.data)
      }
    }
  },
  getters: {
    isAdmin: state => {
      console.log(state.user)
      return state.user?.id === 1 && state.user?.username === 'admin'
    },
  },
  plugins: [
    createPersistedState({
      key: 'quote-manager', // 存储的key名
      paths: ['user'] // 只持久化user状态
    })
  ]
})