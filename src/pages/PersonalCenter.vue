<template>
  <div class="min-h-screen bg-gray-50 flex flex-col">
    <!-- 顶部导航栏 -->
    <NavBar />
    
    <!-- 个人资料头部 -->
    <div class="bg-white border-b border-gray-100 mt-16">
      <div class="max-w-6xl mx-auto px-4 py-6">
        <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <!-- 头像和基本信息 -->
          <div class="flex items-center gap-6">
            <div class="avatar-container relative w-24 h-24 md:w-32 md:h-32">
              <img :src="avatarUrl" :alt="displayName" class="w-full h-full rounded-full object-cover border-4 border-white shadow-sm">
              <button class="edit-avatar absolute bottom-0 right-0 w-8 h-8 md:w-10 md:h-10 rounded-full bg-amber-500 text-white flex items-center justify-center cursor-pointer shadow-md hover:bg-amber-600 transition-colors"
              @click="openAvatarModal">
                <i class="iconfont icon-icon_camera text-sm"></i>
              </button>
            </div>
            
            <div class="profile-basic">
              <h1 class="text-2xl md:text-3xl font-bold text-gray-900">{{ displayName }}</h1>
              <p class="text-gray-500 mt-1">{{ user.signature || '暂无个性签名' }}</p>
            </div>
          </div>
          
          <!-- 数据统计卡片 -->
          <div class="grid grid-cols-3 gap-4 w-full md:w-auto text-center">
            <div class="stats-item">
              <div class="stats-value text-xl md:text-2xl font-bold text-gray-900">0</div>
              <div class="stats-label text-gray-500 text-sm mt-1">作品</div>
            </div>
            <div class="stats-item">
              <div class="stats-value text-xl md:text-2xl font-bold text-gray-900 cursor-pointer hover:text-amber-500 transition-colors" @click="activeTab = 'following'">{{ followingCount }}</div>
              <div class="stats-label text-gray-500 text-sm mt-1">关注</div>
            </div>
            <div class="stats-item">
              <div class="stats-value text-xl md:text-2xl font-bold text-gray-900 cursor-pointer hover:text-amber-500 transition-colors" @click="activeTab = 'followers'">{{ followerCount }}</div>
              <div class="stats-label text-gray-500 text-sm mt-1">粉丝</div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 主要内容区 -->
    <div class="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
      <!-- 标签页导航 -->
      <div class="bg-white rounded-t-xl shadow-sm overflow-hidden">
        <div class="flex border-b border-gray-100">
          <button 
            class="tab-button flex-1 py-4 px-6 text-center font-medium transition-colors"
            :class="activeTab === 'info' ? 'text-amber-500 border-b-2 border-amber-500' : 'text-gray-500 hover:text-gray-700'"
            @click="activeTab = 'info'"
          >
            个人信息
          </button>
          <button 
            class="tab-button flex-1 py-4 px-6 text-center font-medium transition-colors"
            :class="activeTab === 'following' ? 'text-amber-500 border-b-2 border-amber-500' : 'text-gray-500 hover:text-gray-700'"
            @click="activeTab = 'following'"
          >
            我的关注
          </button>
          <button 
            class="tab-button flex-1 py-4 px-6 text-center font-medium transition-colors"
            :class="activeTab === 'followers' ? 'text-amber-500 border-b-2 border-amber-500' : 'text-gray-500 hover:text-gray-700'"
            @click="activeTab = 'followers'"
          >
            我的粉丝
          </button>
          <button 
            class="tab-button flex-1 py-4 px-6 text-center font-medium transition-colors"
            :class="activeTab === 'privacy' ? 'text-amber-500 border-b-2 border-amber-500' : 'text-gray-500 hover:text-gray-700'"
            @click="activeTab = 'privacy'"
          >
            隐私设置
          </button>
        </div>
      </div>
      
      <!-- 标签页内容 -->
      <div class="bg-white rounded-b-xl shadow-sm p-6 mt-[-1px] min-h-[500px]">
        <!-- 个人信息标签页 -->
        <div v-if="activeTab === 'info'">
          <!-- 加载状态 -->
          <div v-if="loading" class="flex flex-col items-center justify-center min-h-[400px]">
            <div class="w-12 h-12 border-4 border-gray-100 border-t-amber-500 rounded-full animate-spin mb-4"></div>
            <p class="text-gray-500">加载中，请稍候...</p>
          </div>
          
          <!-- 个人信息内容 -->
          <div v-else class="space-y-6">
            <!-- 基本信息卡片 -->
            <div class="bg-gray-50 rounded-xl p-6">
              <h2 class="text-xl font-semibold text-gray-900 mb-5">基本信息</h2>
              
              <div class="space-y-4">
                <div class="info-row flex flex-col md:flex-row md:items-center py-4 border-b border-gray-100 last:border-0">
                  <span class="info-label text-gray-500 mb-2 md:mb-0 md:w-24">用户名</span>
                  <span class="info-value text-gray-900">{{ user.username }}</span>
                </div>
                
                <div class="info-row flex flex-col md:flex-row md:items-center py-4 border-b border-gray-100 last:border-0">
                  <span class="info-label text-gray-500 mb-2 md:mb-0 md:w-24">昵称</span>
                  <div class="editable-field flex-1 flex items-center gap-3">
                    <span v-if="!editingNickname" class="text-gray-900">{{ user.nickname || '未设置' }}</span>
                    <input 
                      v-else
                      v-model="editedNickname"
                      type="text"
                      placeholder="输入新昵称"
                      class="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-500"
                    >
                    <button 
                      class="edit-btn bg-transparent border-none text-amber-500 cursor-pointer p-1.5 rounded hover:bg-amber-50 transition-colors"
                      @click="toggleEditNickname"
                    >
                      <i :class="['iconfont', editingNickname ? 'icon-icon-check' : 'icon-bianji']"></i>
                    </button>
                  </div>
                </div>
                
                <div class="info-row flex flex-col md:flex-row md:items-center py-4 border-b border-gray-100 last:border-0">
                  <span class="info-label text-gray-500 mb-2 md:mb-0 md:w-24">角色</span>
                  <span class="info-value">
                    <span class="role-badge px-2.5 py-1 rounded text-xs font-medium" 
                          :class="user.role.toLowerCase() === 'admin' ? 'bg-red-100 text-red-800' : 
                                 user.role.toLowerCase() === 'editor' ? 'bg-green-100 text-green-800' : 
                                 'bg-blue-100 text-blue-800'">
                      {{ formatRole(user.role) }}
                    </span>
                  </span>
                </div>
                
                <div class="info-row flex flex-col md:flex-row md:items-center py-4 border-b border-gray-100 last:border-0">
                  <span class="info-label text-gray-500 mb-2 md:mb-0 md:w-24">加入时间</span>
                  <span class="info-value text-gray-900">{{ formatDate(user.createdTime) }}</span>
                </div>
              </div>
            </div>
            
            <!-- 联系信息卡片 -->
            <div class="bg-gray-50 rounded-xl p-6">
              <h2 class="text-xl font-semibold text-gray-900 mb-5">联系信息</h2>
              
              <div class="space-y-4">
                <div class="info-row flex flex-col md:flex-row md:items-center py-4 border-b border-gray-100 last:border-0">
                  <span class="info-label text-gray-500 mb-2 md:mb-0 md:w-24">电子邮箱</span>
                  <div class="editable-field flex-1 flex items-center gap-3">
                    <span class="text-gray-900">{{ user.email }}</span>
                    <button class="edit-btn bg-transparent border-none text-amber-500 cursor-pointer p-1.5 rounded hover:bg-amber-50 transition-colors" @click="showEmailModal = true">
                      <i class="iconfont icon-bianji"></i>
                    </button>
                  </div>
                </div>
                
                <div class="info-row flex flex-col md:flex-row md:items-start py-4 border-b border-gray-100 last:border-0">
                  <span class="info-label text-gray-500 mb-2 md:mb-0 md:w-24">个性签名</span>
                  <div class="editable-field flex-1 flex flex-col sm:flex-row gap-3">
                    <span v-if="!editingSignature" class="text-gray-900">{{ user.signature || '未设置' }}</span>
                    <textarea
                      v-else
                      v-model="editedSignature"
                      placeholder="输入个性签名"
                      rows="3"
                      class="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-500"
                    ></textarea>
                    <button 
                      class="edit-btn bg-transparent border-none text-amber-500 cursor-pointer p-1.5 rounded hover:bg-amber-50 transition-colors self-start"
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
        
        <!-- 关注列表标签页 -->
        <div v-if="activeTab === 'following'">
          <!-- 加载状态 -->
          <div v-if="followingLoading" class="p-12 flex flex-col items-center justify-center">
            <div class="w-10 h-10 border-4 border-gray-100 border-t-amber-500 rounded-full animate-spin mb-4"></div>
            <p class="text-gray-500">加载中...</p>
          </div>
           <!-- 无权限查看 -->
          <div v-if="!followingLoading && followingpermission" class="p-16 flex flex-col items-center justify-center text-center">
            <div class="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <i class="iconfont icon-suo text-gray-400 text-3xl"></i>
            </div>
            <h3 class="text-lg font-medium text-gray-900">无法查看关注列表</h3>
            <p class="text-gray-500 mt-2 max-w-xs">该用户的关注列表未公开</p>
          </div>
          <!-- 空状态 -->
          <div v-if="!followingLoading && followingList.length === 0" class="p-16 flex flex-col items-center justify-center text-center">
            <div class="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <i class="iconfont icon-guanzhu text-gray-400 text-3xl"></i>
            </div>
            <h3 class="text-lg font-medium text-gray-900">还没有关注任何人</h3>
            <p class="text-gray-500 mt-2 max-w-xs">关注感兴趣的人，及时获取他们的最新动态</p>
            <button class="mt-4 px-4 py-2 bg-amber-500 text-white rounded-full text-sm font-medium hover:bg-amber-600 transition-colors">
              去发现
            </button>
          </div>
          
          <!-- 关注列表 -->
          <div v-if="!followingLoading && followingList.length > 0" class="divide-y divide-gray-100">
            <div v-for="user in followingList" :key="user.id" class="p-4 hover:bg-gray-50 transition-colors">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-4">
                  <img :src="user.avatarUrl || '/images/default-avatar.jpg'" :alt="user.nickname" class="w-12 h-12 rounded-full object-cover">
                  <div>
                    <h3 class="font-medium text-gray-900">{{ user.nickname || user.username }}</h3>
                    <p class="text-sm text-gray-500 mt-0.5">{{ user.signature || '暂无签名' }}</p>
                  </div>
                </div>
                
                <button class="px-3 py-1 border border-gray-300 text-gray-700 rounded-full text-sm font-medium hover:bg-gray-100 transition-colors"
                        @click="handleUnfollow(user.id)">
                  已关注
                </button>
              </div>
            </div>
          </div>
          
          <!-- 分页 -->
          <div v-if="!followingLoading && followingTotal > followingPageSize" class="p-4 flex justify-center border-t border-gray-100 mt-4">
            <div class="flex items-center gap-2">
              <button 
                class="w-8 h-8 flex items-center justify-center rounded-full border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
                :disabled="followingCurrentPage === 1"
                @click="changeFollowingPage(followingCurrentPage - 1)"
              >
                <i class="iconfont icon-left"></i>
              </button>
              
              <button 
                v-for="page in followingPageCount" 
                :key="page"
                class="w-8 h-8 flex items-center justify-center rounded-full text-sm"
                :class="followingCurrentPage === page ? 'bg-amber-500 text-white' : 'border border-gray-200 text-gray-600 hover:bg-gray-50'"
                @click="changeFollowingPage(page)"
              >
                {{ page }}
              </button>
              
              <button 
                class="w-8 h-8 flex items-center justify-center rounded-full border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
                :disabled="followingCurrentPage === followingPageCount"
                @click="changeFollowingPage(followingCurrentPage + 1)"
              >
                <i class="iconfont icon-right"></i>
              </button>
            </div>
          </div>
        </div>
        
        <!-- 粉丝列表标签页 -->
        <div v-if="activeTab === 'followers'">
          <!-- 加载状态 -->
          <div v-if="followersLoading" class="p-12 flex flex-col items-center justify-center">
            <div class="w-10 h-10 border-4 border-gray-100 border-t-amber-500 rounded-full animate-spin mb-4"></div>
            <p class="text-gray-500">加载中...</p>
          </div>
          
          <!-- 无权限查看 -->
          <div v-if="!followersLoading && followersNoPermission" class="p-16 flex flex-col items-center justify-center text-center">
            <div class="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <i class="iconfont icon-suo text-gray-400 text-3xl"></i>
            </div>
            <h3 class="text-lg font-medium text-gray-900">无法查看粉丝列表</h3>
            <p class="text-gray-500 mt-2 max-w-xs">该用户的粉丝列表未公开</p>
          </div>
          
          <!-- 空状态 -->
          <div v-if="!followersLoading && !followersNoPermission && followersList.length === 0" class="p-16 flex flex-col items-center justify-center text-center">
            <div class="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <i class="iconfont icon-fensi text-gray-400 text-3xl"></i>
            </div>
            <h3 class="text-lg font-medium text-gray-900">还没有粉丝</h3>
            <p class="text-gray-500 mt-2 max-w-xs">发布优质内容，吸引更多粉丝关注你</p>
            <button class="mt-4 px-4 py-2 bg-amber-500 text-white rounded-full text-sm font-medium hover:bg-amber-600 transition-colors">
              去发布
            </button>
          </div>
          
          <!-- 粉丝列表 -->
          <div v-if="!followersLoading && !followersNoPermission && followersList.length > 0" class="divide-y divide-gray-100">
            <div v-for="user in followersList" :key="user.id" class="p-4 hover:bg-gray-50 transition-colors">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-4">
                  <img :src="user.avatarUrl || '/images/default-avatar.jpg'" :alt="user.nickname" class="w-12 h-12 rounded-full object-cover">
                  <div>
                    <h3 class="font-medium text-gray-900">{{ user.nickname || user.username }}</h3>
                    <p class="text-sm text-gray-500 mt-0.5">{{ user.signature || '暂无签名' }}</p>
                    <div v-if="user.follow" class="mt-1">
                      <span class="inline-block px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full">互相关注</span>
                    </div>
                  </div>
                </div>
                
                <button 
                  class="px-3 py-1"
                  :class="user.follow ? 
                    'border border-gray-300 text-gray-700 rounded-full text-sm font-medium hover:bg-gray-100' : 
                    'bg-amber-500 text-white rounded-full text-sm font-medium hover:bg-amber-600'"
                  @click="user.follow ? handleUnfollow(user.id) : handleFollow(user.id)"
                >
                  {{ user.follow ? '已关注' : '关注' }}
                </button>
              </div>
            </div>
          </div>
          
          <!-- 分页 -->
          <div v-if="!followersLoading && !followersNoPermission && followersTotal > followersPageSize" class="p-4 flex justify-center border-t border-gray-100 mt-4">
            <div class="flex items-center gap-2">
              <button 
                class="w-8 h-8 flex items-center justify-center rounded-full border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
                :disabled="followersCurrentPage === 1"
                @click="changeFollowersPage(followersCurrentPage - 1)"
              >
                <i class="iconfont icon-left"></i>
              </button>
              
              <button 
                v-for="page in followersPageCount" 
                :key="page"
                class="w-8 h-8 flex items-center justify-center rounded-full text-sm"
                :class="followersCurrentPage === page ? 'bg-amber-500 text-white' : 'border border-gray-200 text-gray-600 hover:bg-gray-50'"
                @click="changeFollowersPage(page)"
              >
                {{ page }}
              </button>
              
              <button 
                class="w-8 h-8 flex items-center justify-center rounded-full border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
                :disabled="followersCurrentPage === followersPageCount"
                @click="changeFollowersPage(followersCurrentPage + 1)"
              >
                <i class="iconfont icon-right"></i>
              </button>
            </div>
          </div>
        </div>
        
        <!-- 隐私设置标签页 -->
        <div v-if="activeTab === 'privacy'">
          <div class="space-y-8">
            <!-- 关注列表可见性设置 -->
            <div class="privacy-section">
              <h3 class="text-lg font-medium text-gray-800 mb-4">关注列表可见性</h3>
              <div class="space-y-3">
                <label class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                      >
                  <input type="radio" v-model.number="followingVisibility" value="1" class="w-4 h-4 text-amber-500 focus:ring-amber-500">
                  <div class="ml-3">
                    <div class="font-medium text-gray-900">公开</div>
                    <div class="text-sm text-gray-500 mt-0.5">所有人可以查看你的关注列表</div>
                  </div>
                </label>
                
                <label class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                      >
                  <input type="radio" v-model.number="followingVisibility" value="2" class="w-4 h-4 text-amber-500 focus:ring-amber-500">
                  <div class="ml-3">
                    <div class="font-medium text-gray-900">仅互关可见</div>
                    <div class="text-sm text-gray-500 mt-0.5">只有与你相互关注的人可以查看</div>
                  </div>
                </label>
                
                <label class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                      >
                  <input type="radio" v-model.number="followingVisibility" value="3" class="w-4 h-4 text-amber-500 focus:ring-amber-500">
                  <div class="ml-3">
                    <div class="font-medium text-gray-900">私密</div>
                    <div class="text-sm text-gray-500 mt-0.5">只有你自己可以查看</div>
                  </div>
                </label>
              </div>
            </div>
            
            <!-- 粉丝列表可见性设置 -->
            <div class="privacy-section">
              <h3 class="text-lg font-medium text-gray-800 mb-4">粉丝列表可见性</h3>
              <div class="space-y-3">
                <label class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                     >
                  <input type="radio" v-model.number="followerVisibility" value="1" class="w-4 h-4 text-amber-500 focus:ring-amber-500">
                  <div class="ml-3">
                    <div class="font-medium text-gray-900">公开</div>
                    <div class="text-sm text-gray-500 mt-0.5">所有人可以查看你的粉丝列表</div>
                  </div>
                </label>
                
                <label class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                     >
                  <input type="radio" v-model.number="followerVisibility" value="2" class="w-4 h-4 text-amber-500 focus:ring-amber-500">
                  <div class="ml-3">
                    <div class="font-medium text-gray-900">仅互关可见</div>
                    <div class="text-sm text-gray-500 mt-0.5">只有与你相互关注的人可以查看</div>
                  </div>
                </label>
                
                <label class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                     >
                  <input type="radio" v-model.number="followerVisibility" value="3" class="w-4 h-4 text-amber-500 focus:ring-amber-500">
                  <div class="ml-3">
                    <div class="font-medium text-gray-900">私密</div>
                    <div class="text-sm text-gray-500 mt-0.5">只有你自己可以查看</div>
                  </div>
                </label>
              </div>
            </div>
            
            <!-- 保存按钮 -->
            <button 
              class="w-full bg-amber-500 text-white py-3 px-4 rounded-lg font-medium hover:bg-amber-600 transition-colors mt-4"
              @click="savePrivacySettings"
              :disabled="privacyLoading"
            >
              <span v-if="privacyLoading">保存中...</span>
              <span v-else>保存设置</span>
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 移动端底部导航 -->
    <MobileBottomNav />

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
import MobileBottomNav from '@/components/MobileBottomNav.vue'
import Modal from '@/components/Modal.vue'
import AvatarUploader from '@/components/AvatarUploader.vue'
import EmailForm from '@/components/EmailForm.vue'
import { ref, computed, onMounted, watch } from 'vue'
import { useStore } from 'vuex'
import axios from '@/api'
import { showToast } from '@/utils/toast'

const store = useStore()

// 当前激活的标签页
const activeTab = ref('info')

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

// 关注数和粉丝数
const followingCount = ref(0)
const followerCount = ref(0)

// 加载状态
const loading = ref(true)

// 头像URL计算属性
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

// 关注列表相关
const followingList = ref([])
const followingTotal = ref(0)
const followingLoading = ref(false)
const followingpermission = ref(false)
const followingCurrentPage = ref(1)
const followingPageSize = ref(20)
const followingPageCount = computed(() => Math.ceil(followingTotal.value / followingPageSize.value) || 1)

// 粉丝列表相关
const followersList = ref([])
const followersTotal = ref(0)
const followersLoading = ref(false)
const followersNoPermission = ref(false)
const followersCurrentPage = ref(1)
const followersPageSize = ref(20)
const followersPageCount = computed(() => Math.ceil(followersTotal.value / followersPageSize.value) || 1)

// 隐私设置相关
const followingVisibility = ref(1)
const followerVisibility = ref(1)
const privacyLoading = ref(false)

// 打开头像模态框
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
    
    // 获取用户基本信息
    const userResponse = await axios.get(`/user/get/${userId}`)
    if (userResponse.data.code === 200) {
      user.value = userResponse.data.data
      editedNickname.value = user.value.nickname
      editedSignature.value = user.value.signature
    }
    
    // 获取关注数和粉丝数
    const countsResponse = await axios.get(`/user/relations/counts?userId=${userId}`)
    if (countsResponse.data.code === 200) {
      followingCount.value = countsResponse.data.data.followingCount || 0
      followerCount.value = countsResponse.data.data.followerCount || 0
    }
    
    // 获取隐私设置
    const privacyResponse = await axios.get(`/user/privacy/settings`)
    if (privacyResponse.data.code === 200) {
      const data = privacyResponse.data.data
      followingVisibility.value = data.followingVisibility || 1
      followerVisibility.value = data.followerVisibility || 1
    }
    
    // 如果默认打开的是其他标签，预先加载数据
    if (activeTab.value === 'following') {
      fetchFollowingList()
    } else if (activeTab.value === 'followers') {
      fetchFollowersList()
    }
  } catch (error) {
    console.error('获取用户信息失败:', error)
    showToast('获取用户信息失败，请稍后再试')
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
        showToast('更新昵称成功')
      }
    } catch (error) {
      showToast('更新昵称失败，请稍后再试')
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
        showToast('更新签名成功')
      }
    } catch (error) {
      showToast('更新签名失败，请稍后再试')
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
    'USER': '普通用户'
  }
  return roles[role] || role
}

// 获取关注列表
const fetchFollowingList = async () => {
  followingLoading.value = true
  try {
    const userId = store.state.user?.id
    if (!userId) return
    
    const response = await axios.get(`/user/relations/following`, {
      params: {
        userId,
        page: followingCurrentPage.value,
        size: followingPageSize.value
      }
    })
    
    if (response.data.code === 200) {
      followingList.value = response.data.data.list || []
      followingTotal.value = response.data.data.total || 0
    }
  } catch (error) {
    showToast('加载关注列表失败，请稍后再试')
    console.error('获取关注列表失败:', error)
  } finally {
    followingLoading.value = false
  }
}

// 切换关注列表页码
const changeFollowingPage = (page) => {
  if (page < 1 || page > followingPageCount.value) return
  followingCurrentPage.value = page
  fetchFollowingList()
  // 滚动到顶部
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// 获取粉丝列表
const fetchFollowersList = async () => {
  followersLoading.value = true
  try {
    const userId = store.state.user?.id
    if (!userId) return
    
    const response = await axios.get(`/user/relations/followers`, {
      params: {
        targetUserId: userId,
        page: followersCurrentPage.value,
        size: followersPageSize.value
      }
    })
    
    if (response.data.code === 200) {
      // 检查是否有权限查看（列表为空但total>0表示无权限）
      followersNoPermission.value = response.data.data.list.length === 0 && response.data.data.total > 0
      followersList.value = response.data.data.list || []
      followersTotal.value = response.data.data.total || 0
    }

  } catch (error) {
    showToast('加载粉丝列表失败，请稍后再试')
    console.error('获取粉丝列表失败:', error)
  } finally {
    followersLoading.value = false
  }
}

// 切换粉丝列表页码
const changeFollowersPage = (page) => {
  if (page < 1 || page > followersPageCount.value) return
  followersCurrentPage.value = page
  fetchFollowersList()
  // 滚动到顶部
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// 关注用户
const handleFollow = async (targetUserId) => {
  try {
    const userId = store.state.user?.id
    if (!userId) return
    await axios.post(`/user/relations/follow?targetUserId=${targetUserId}`)

    // 更新列表中用户的关注状态
    const user = followersList.value.find(u => u.id === targetUserId)
    if (user) {
      user.follow = true
    }
    followingList.value.push(user)
    // 更新关注数
    followingCount.value += 1
    showToast('关注成功')
  } catch (error) {
    showToast('关注失败，请稍后再试')
    console.error('关注失败:', error)
  }
}

// 取消关注
const handleUnfollow = async (targetUserId) => {
  try {
    const userId = store.state.user?.id
    if (!userId) return
    
    await axios.post(`/user/relations/unfollow?targetUserId=${targetUserId}`)
    
    // 更新关注列表
    followingList.value = followingList.value.filter(u => u.id !== targetUserId)
    followingTotal.value -= 1
    
    // 更新粉丝列表中用户的状态
    const user = followersList.value.find(u => u.id === targetUserId)
    if (user) {
      user.follow = false
    }
    
    // 更新关注数
    followingCount.value -= 1
    showToast('取消关注成功')
  } catch (error) {
    showToast('取消关注失败，请稍后再试')
    console.error('取消关注失败:', error)
  }
}

// 保存隐私设置
const savePrivacySettings = async () => {
  privacyLoading.value = true
  try {
    const userId = store.state.user?.id
    if (!userId) return
    
    const response = await axios.post('/user/privacy/update', {
      // int类型
      followingVisibility: Number(followingVisibility.value),
      followerVisibility: Number(followerVisibility.value)
    })
    
    if (response.data.code === 200) {
      showToast('隐私设置保存成功')
    } else {
      showToast('隐私设置保存失败')
    }
  } catch (error) {
    console.error('保存隐私设置失败:', error)
    showToast('保存隐私设置失败，请重试')
  } finally {
    privacyLoading.value = false
  }
}

// 监听标签页变化，加载对应数据
watch(activeTab, (newTab) => {
  console.log('标签页变化:', newTab)

  if (newTab === 'following' && followingList.value.length === 0) {
    fetchFollowingList()
  } else if (newTab === 'followers' && followersList.value.length === 0) {
    fetchFollowersList()
  }
})

// 初始化获取数据
onMounted(() => {
  fetchUserProfile()
})
</script>

<style scoped>
@keyframes spin {
  to { transform: rotate(360deg); }
}

.animate-spin {
  animation: spin 1s linear infinite;
}

.stats-value {
  transition: transform 0.2s ease;
}

.stats-value:hover {
  transform: scale(1.05);
}

/* 标签页样式 */
.tab-button {
  position: relative;
}

.tab-button.active {
  color: #f59e0b;
}

/* 隐私设置样式 */
input[type="radio"]:checked + div {
  color: #f59e0b;
}

input[type="radio"]:checked + div .text-gray-900 {
  color: #f59e0b;
}

/* 移动端适配 */
@media (max-width: 768px) {
  .tab-button span {
    font-size: 14px;
  }
  
  .info-row {
    flex-direction: column;
    align-items: flex-start !important;
  }
  
  .info-label {
    font-weight: 500;
  }
}
</style>
