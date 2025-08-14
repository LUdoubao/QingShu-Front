<template>
  <NavBar />
  <div class="personal-center max-w-6xl mx-auto px-4 py-6 mt-16">
    <div class="profile-header pb-5 border-b border-amber-100 mb-6">
      <h1 class="text-[clamp(1.5rem,3vw,2rem)] font-semibold text-gray-800">​​栖翎阁​</h1>
      <p class="text-gray-600 mt-2">管理您的账户信息和设置</p>
    </div>

    <div class="profile-container flex flex-col md:flex-row gap-6">
      <!-- 左侧导航菜单 -->
      <div class="profile-sidebar w-full md:w-56 flex-shrink-0">
        <router-link 
          to="/personalCenter" 
          class="sidebar-item flex items-center px-4 py-3 rounded-lg text-gray-700 hover:bg-amber-50 transition-colors mb-2" 
          exact-active-class="bg-amber-50 text-amber-600 font-medium"
        >
          <i class="iconfont icon-iconuser mr-3"></i>
          个人信息
        </router-link>
      </div>

      <!-- 右侧内容区域 -->
      <div class="profile-content flex-1 bg-white rounded-xl shadow-sm p-6">
        <router-view></router-view>
        
        <!-- 默认显示个人信息 -->
        <div v-if="$route.matched.length === 1">
          <!-- 加载状态 -->
          <div v-if="loading" class="loading-container flex flex-col items-center justify-center min-h-[400px] p-8 text-center">
            <div class="loading-spinner w-12 h-12 border-4 border-amber-100 border-t-amber-500 rounded-full animate-spin mb-4"></div>
            <p class="text-gray-600">加载中，请稍候...</p>
          </div>
          
          <!-- 个人信息内容 -->
          <div v-else class="profile-info flex flex-col gap-8">
            <div class="avatar-section flex flex-col items-center gap-4">
              <div class="avatar-container relative w-32 h-32">
                <img :src="avatarUrl" :alt="displayName" class="avatar w-full h-full rounded-full object-cover border-4 border-amber-50">
                <button class="edit-avatar absolute bottom-0 right-0 w-9 h-9 rounded-full bg-amber-500 border-none text-white flex items-center justify-center cursor-pointer shadow-sm hover:bg-amber-600 transition-colors"
                @click="openAvatarModal">
                  <i class="iconfont icon-icon_camera"></i>
                </button>
              </div>
              <h2 class="text-xl font-semibold text-gray-800">{{ displayName }}</h2>
              <p class="member-since text-gray-500 text-sm">加入时间: {{ formatDate(user.createdTime) }}</p>
            </div>

            <div class="info-section flex flex-col gap-6">
              <div class="info-card bg-amber-50 rounded-xl p-6">
                <h3 class="text-lg font-medium text-gray-800 mb-4 pb-2 border-b border-amber-100">基本信息</h3>
                <div class="info-row flex items-center py-3 border-b border-amber-100 last:border-0">
                  <span class="info-label w-24 text-gray-600">用户名</span>
                  <span class="info-value flex-1 text-gray-800">{{ user.username }}</span>
                </div>
                <div class="info-row flex items-center py-3 border-b border-amber-100 last:border-0">
                  <span class="info-label w-24 text-gray-600">昵称</span>
                  <div class="editable-field flex-1 flex items-center gap-3">
                    <span v-if="!editingNickname" class="text-gray-800">{{ user.nickname || '未设置' }}</span>
                    <input 
                      v-else
                      v-model="editedNickname"
                      type="text"
                      placeholder="输入新昵称"
                      class="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-500"
                    >
                    <button 
                      class="edit-btn bg-transparent border-none text-amber-500 cursor-pointer p-1.5 rounded hover:bg-amber-100 transition-colors"
                      @click="toggleEditNickname"
                    >
                      <i :class="['iconfont', editingNickname ? 'icon-icon-check' : 'icon-bianji']"></i>
                    </button>
                  </div>
                </div>
                <div class="info-row flex items-center py-3 border-b border-amber-100 last:border-0">
                  <span class="info-label w-24 text-gray-600">角色</span>
                  <span class="info-value flex-1">
                    <span class="role-badge px-2.5 py-1 rounded text-xs font-medium" 
                          :class="user.role.toLowerCase() === 'admin' ? 'bg-red-100 text-red-800' : 
                                 user.role.toLowerCase() === 'editor' ? 'bg-green-100 text-green-800' : 
                                 'bg-blue-100 text-blue-800'">
                      {{ formatRole(user.role) }}
                    </span>
                  </span>
                </div>
              </div>

              <div class="info-card bg-amber-50 rounded-xl p-6">
                <h3 class="text-lg font-medium text-gray-800 mb-4 pb-2 border-b border-amber-100">联系信息</h3>
                <div class="info-row flex items-center py-3 border-b border-amber-100 last:border-0">
                  <span class="info-label w-24 text-gray-600">电子邮箱</span>
                  <div class="editable-field flex-1 flex items-center gap-3">
                    <span class="text-gray-800">{{ user.email }}</span>
                    <button class="edit-btn bg-transparent border-none text-amber-500 cursor-pointer p-1.5 rounded hover:bg-amber-100 transition-colors" @click="showEmailModal = true">
                      <i class="iconfont icon-bianji"></i>
                    </button>
                  </div>
                </div>
                <div class="info-row flex items-start py-3 border-b border-amber-100 last:border-0">
                  <span class="info-label w-24 text-gray-600 pt-1">个性签名</span>
                  <div class="editable-field flex-1 flex items-start gap-3">
                    <span v-if="!editingSignature" class="text-gray-800 pt-1">{{ user.signature || '未设置' }}</span>
                    <textarea
                      v-else
                      v-model="editedSignature"
                      placeholder="输入个性签名"
                      rows="2"
                      class="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-500"
                    ></textarea>
                    <button 
                      class="edit-btn bg-transparent border-none text-amber-500 cursor-pointer p-1.5 rounded hover:bg-amber-100 transition-colors mt-1"
                      @click="toggleEditSignature"
                    >
                      <i :class="['iconfont', editingSignature ? 'icon-icon-check' : 'icon-bianji']"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 修改头像模态框 -->
    <Modal v-model="showAvatarModal" title="修改头像" @close="showAvatarModal = false">
      <AvatarUploader :userId="user.id"
        @upload-success="handleAvatarUpload"
        @close="showAvatarUploader = false"/>
    </Modal>

    <!-- 修改邮箱模态框 -->
    <Modal v-model="showEmailModal" title="修改邮箱" @close="showEmailModal = false">
      <EmailForm :email="user.email" @submit="handleEmailUpdate" />
    </Modal>
  </div>
</template>

<script setup>
import NavBar from '@/components/NavBar.vue'
import { ref, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import axios from '@/api'
import Modal from '@/components/Modal.vue'
import AvatarUploader from '@/components/AvatarUploader.vue'
import EmailForm from '@/components/EmailForm.vue'
import { useRouter } from 'vue-router'

const store = useStore()
const router = useRouter()

// 用户数据
const user = ref({
  id: null,
  username: '',
  nickname: '',
  email: '',
  signature: '',
  avatarUrl: '',
  createdTime: '',
  role: 'USER'
})

// 加载状态
const loading = ref(true)

const avatarUrl = computed(() => {
  return user.value.avatarUrl || '/images/default-avatar.jpg'
})

// 编辑状态
const editingNickname = ref(false)
const editedNickname = ref('')
const editingSignature = ref(false)
const editedSignature = ref('')

// 模态框状态
const showAvatarModal = ref(false)
const showEmailModal = ref(false)

// 显示名称（优先昵称，其次用户名）
const displayName = computed(() => {
  return user.value.nickname || user.value.username || '用户'
})
// 新增打开头像模态框的方法
const openAvatarModal = () => {
  showAvatarModal.value = true
}
// 获取用户信息
const fetchUserProfile = async () => {
  loading.value = true
  try {
    // 从store中获取当前用户ID
    const userId = store.state.user?.id
    
    if (!userId) {
      console.error('用户ID不存在')
      return
    }
    
    // 调用新的API接口
    const response = await axios.get(`/user/get/${userId}`)

    if (response.data.code === 200) {
      user.value = response.data.data
      editedNickname.value = user.value.nickname
      editedSignature.value = user.value.signature
    }
  } catch (error) {
    console.error('获取用户信息失败:', error)
  } finally {
    loading.value = false
  }
}

// 切换昵称编辑状态
const toggleEditNickname = async () => {
  if (editingNickname.value) {
    try {
      const response = await axios.put('/user/updateInfo', {
        userId: store.state.user?.id,
        nickname: editedNickname.value
      })
      if (response.data.code === 200) {
        user.value.nickname = editedNickname.value
        store.commit('updateUser', { nickname: editedNickname.value })
      }
    } catch (error) {
      console.error('更新昵称失败:', error)
    }
  }
  editingNickname.value = !editingNickname.value
}

// 切换签名编辑状态
const toggleEditSignature = async () => {
  if (editingSignature.value) {
    try {
      const response = await axios.put('/user/updateInfo', {
        userId: store.state.user?.id,
        signature: editedSignature.value
      })
      if (response.data.code === 200) {
        user.value.signature = editedSignature.value
        store.commit('updateUser', { signature: editedSignature.value })
      }
    } catch (error) {
      console.error('更新签名失败:', error)
    }
  }
  editingSignature.value = !editingSignature.value
}

// 处理头像上传成功
const handleAvatarUpload = (newAvatarUrl) => {
  user.value.avatarUrl = newAvatarUrl
  store.commit('updateUser', { avatarUrl: newAvatarUrl })
  showAvatarModal.value = false
}

// 处理邮箱更新
const handleEmailUpdate = (newEmail) => {
  user.value.email = newEmail
  store.commit('updateUser', { email: newEmail })
  showEmailModal.value = false
}

// 格式化日期
const formatDate = (dateString) => {
  if (!dateString) return '未知'
  const options = { year: 'numeric', month: 'long', day: 'numeric' }
  return new Date(dateString).toLocaleDateString('zh-CN', options)
}

// 格式化角色显示
const formatRole = (role) => {
  const roles = {
    'ADMIN': '管理员',
    'USER': '普通用户',
    'EDITOR': '编辑'
  }
  return roles[role] || role
}

// 初始化获取数据
onMounted(() => {
  fetchUserProfile()
})
</script>

<style scoped>
/* 仅保留必要的动画样式 */
@keyframes spin {
  to { transform: rotate(360deg); }
}

.animate-spin {
  animation: spin 1s linear infinite;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .info-row {
    flex-direction: column;
    align-items: flex-start !important;
  }
  
  .info-label {
    margin-bottom: 0.5rem;
  }
  
  .editable-field {
    width: 100%;
  }
}
</style>
    