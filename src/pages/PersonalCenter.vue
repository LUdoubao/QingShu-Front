<template>
  <NavBar />
  <div class="personal-center">
    <div class="profile-header">
      <h1>个人中心</h1>
      <p>管理您的账户信息和设置</p>
    </div>

    <div class="profile-container">
      <!-- 左侧导航菜单 -->
      <div class="profile-sidebar">
        <router-link 
          to="/personalCenter" 
          class="sidebar-item" 
          exact-active-class="active"
        >
          <i class="iconfont icon-iconuser"></i>
          个人信息
        </router-link>
        <router-link 
          to="/profile/security" 
          class="sidebar-item" 
          active-class="active"
        >
          <i class="iconfont icon-icon-lock"></i>
          账户安全
        </router-link>
        <router-link 
          to="/profile/settings" 
          class="sidebar-item" 
          active-class="active"
        >
          <i class="iconfont icon-icon_setting"></i>
          系统设置
        </router-link>
      </div>

      <!-- 右侧内容区域 -->
      <div class="profile-content">
        <router-view></router-view>
        
        <!-- 默认显示个人信息 -->
        <div v-if="$route.matched.length === 1">
          <!-- 加载状态 -->
          <div v-if="loading" class="loading-container">
            <div class="loading-spinner"></div>
            <p>加载中，请稍候...</p>
          </div>
          
          <!-- 个人信息内容 -->
          <div v-else class="profile-info">
            <div class="avatar-section">
              <div class="avatar-container">
                <img :src="avatarUrl" :alt="displayName" class="avatar">
                <button class="edit-avatar" @click="showAvatarModal = true">
                  <i class="iconfont icon-icon_camera"></i>
                </button>
              </div>
              <h2>{{ displayName }}</h2>
              <p class="member-since">加入时间: {{ formatDate(user.createdTime) }}</p>
            </div>

            <div class="info-section">
              <div class="info-card">
                <h3>基本信息</h3>
                <div class="info-row">
                  <span class="info-label">用户名</span>
                  <span class="info-value">{{ user.username }}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">昵称</span>
                  <div class="editable-field">
                    <span v-if="!editingNickname">{{ user.nickname || '未设置' }}</span>
                    <input 
                      v-else
                      v-model="editedNickname"
                      type="text"
                      placeholder="输入新昵称"
                    >
                    <button 
                      class="edit-btn"
                      @click="toggleEditNickname"
                    >
                      <i :class="['iconfont', editingNickname ? 'icon-icon-check' : 'icon-bianji']"></i>
                    </button>
                  </div>
                </div>
                <div class="info-row">
                  <span class="info-label">角色</span>
                  <span class="info-value role-badge" :class="user.role.toLowerCase()">
                    {{ formatRole(user.role) }}
                  </span>
                </div>
              </div>

              <div class="info-card">
                <h3>联系信息</h3>
                <div class="info-row">
                  <span class="info-label">电子邮箱</span>
                  <div class="editable-field">
                    <span>{{ user.email }}</span>
                    <button class="edit-btn" @click="showEmailModal = true">
                      <i class="iconfont icon-bianji"></i>
                    </button>
                  </div>
                </div>
                <div class="info-row">
                  <span class="info-label">个性签名</span>
                  <div class="editable-field">
                    <span v-if="!editingSignature">{{ user.signature || '未设置' }}</span>
                    <textarea
                      v-else
                      v-model="editedSignature"
                      placeholder="输入个性签名"
                      rows="2"
                    ></textarea>
                    <button 
                      class="edit-btn"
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
/* 新增加载样式 */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  padding: 40px;
  text-align: center;
}

.loading-spinner {
  width: 50px;
  height: 50px;
  border: 4px solid #f1f4f9;
  border-top-color: #1e80ff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 20px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* 原有样式保持不变 */
.personal-center {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.profile-header {
  margin-bottom: 30px;
  padding-bottom: 15px;
  border-bottom: 1px solid #eaeaea;
}

.profile-header h1 {
  font-size: 28px;
  margin: 0;
  color: #333;
}

.profile-header p {
  margin: 8px 0 0;
  color: #666;
  font-size: 14px;
}

.profile-container {
  display: flex;
  gap: 30px;
}

.profile-sidebar {
  width: 200px;
  flex-shrink: 0;
}

.sidebar-item {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  color: #333;
  text-decoration: none;
  border-radius: 6px;
  margin-bottom: 8px;
  transition: all 0.2s;
}

.sidebar-item:hover {
  background: #f5f5f5;
}

.sidebar-item.active {
  background: #e6f7ff;
  color: #1e80ff;
}

.sidebar-item i {
  margin-right: 8px;
  font-size: 16px;
}

.profile-content {
  flex: 1;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  padding: 24px;
}

.profile-info {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.avatar-container {
  position: relative;
  width: 120px;
  height: 120px;
}

.avatar {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid #f0f0f0;
}

.edit-avatar {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #1e80ff;
  border: none;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
}

.edit-avatar:hover {
  background: #1171ee;
}

.edit-avatar i {
  font-size: 16px;
}

.member-since {
  color: #888;
  font-size: 14px;
  margin: 0;
}

.info-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.info-card {
  background: #f9f9f9;
  border-radius: 8px;
  padding: 20px;
}

.info-card h3 {
  margin: 0 0 16px;
  font-size: 18px;
  color: #333;
  padding-bottom: 8px;
  border-bottom: 1px solid #eee;
}

.info-row {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.info-label {
  width: 100px;
  color: #666;
  font-size: 14px;
}

.info-value {
  flex: 1;
  color: #333;
}

.editable-field {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
}

.editable-field input,
.editable-field textarea {
  flex: 1;
  padding: 6px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.editable-field textarea {
  resize: vertical;
  min-height: 60px;
}

.edit-btn {
  background: none;
  border: none;
  color: #1e80ff;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
}

.edit-btn:hover {
  background: #e6f7ff;
}

.edit-btn i {
  font-size: 16px;
}

.role-badge {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.role-badge.admin {
  background: #fff0f0;
  color: #f53f3f;
}

.role-badge.user {
  background: #f0f8ff;
  color: #1e80ff;
}

.role-badge.editor {
  background: #f0fff0;
  color: #00b42a;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .profile-container {
    flex-direction: column;
  }
  
  .profile-sidebar {
    width: 100%;
    display: flex;
    overflow-x: auto;
    padding-bottom: 10px;
  }
  
  .sidebar-item {
    white-space: nowrap;
  }
  
  .info-row {
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
  }
  
  .info-label {
    width: auto;
  }
}
</style>