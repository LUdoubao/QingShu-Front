<template>
    <div class="min-h-screen bg-gray-50 flex flex-col">
        <!-- 1. 顶部背景图容器（包含背景图、设置按钮、头像、用户基础信息） -->
        <div
            ref="bgContainer"
            class="relative w-full overflow-hidden transition-all duration-300 ease-in-out z-0"
            :style="{ height: bgHeight + 'px' }"
        >
            <!-- 返回按钮 -->
            <button
                class="absolute top-4 left-4 z-20 w-8 h-8 rounded-full bg-black/20 flex items-center justify-center text-white backdrop-blur-sm hover:bg-black/30 transition-colors"

                @click="goBack"
                title="返回"
            >
                <i class="iconfont icon-fanhui text-[30px]"></i>
            </button>
            <!-- 背景图（默认图+用户自定义） -->
            <img
                :src="user.bgUrl || 'http://82.157.246.233/api/public/oss/files?fileKey=k2025-26i1q0Ga5wwxHKUkRW23xmb62PZgdFUl57v6O'"
                alt="用户背景图"
                class="w-full h-full object-cover"
            >
            <!-- 顶部设置按钮 -->
            <button
                class="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-black/20 flex items-center justify-center text-white backdrop-blur-sm hover:bg-black/30 transition-colors"
                @click="navigateToSettings"
            >
                <i class="iconfont icon-shezhi text-lg"></i>
            </button>

            <!-- 用户头像（重叠在背景图下方，细白边框） -->
            <div
                ref="avatarContainer"
                class="absolute left-4 z-20 transition-all duration-300 ease-in-out"
                :style="{ top: avatarTop + 'px' }"
            >
                <img
                    :src="avatarUrl"
                    :alt="displayName"
                    class="w-20 h-20 md:w-24 md:h-24 rounded-full object-cover border-2 border-white shadow-md"
                >
                <!-- 自己可见的更换头像按钮 -->
                <button
                    v-if="isCurrentUser"
                    class="absolute bottom-0 right-0 w-6 h-6 md:w-8 md:h-8 rounded-full bg-black/50 text-white flex items-center justify-center cursor-pointer hover:bg-black/70 transition-colors"
                    @click="openAvatarModal"
                >
                    <i class="iconfont icon-icon_camera text-xs"></i>
                </button>
            </div>

            <!-- 用户基础信息（昵称+账号，重叠在背景图上） -->
            <div
                class="absolute left-28 md:left-32 z-20 transition-all duration-300 ease-in-out"
                :style="{ top: avatarTop + 16 + 'px' }"
            >
                <!-- 昵称（白色） -->
                <h1 class="text-xl md:text-2xl font-bold text-white mb-1">{{ displayName }}</h1>
                <!-- 用户账号（灰色小字） -->
                <p class="text-sm text-gray-200">@{{ user.username || 'unknown_user' }}</p>
            </div>
        </div>

        <!-- 2. 白色圆角主内容区（带阴影分层，向上重叠背景图） -->
        <div class="relative flex-1 bg-white rounded-t-3xl shadow-md z-10 mt-[-60px] px-4 md:px-6 py-3">
            <!-- 2.1 统计数据 + 编辑按钮（横向布局）- 减少底部间距 -->
            <div class="flex flex-wrap items-center justify-between mb-4">
                <!-- 左侧：作品/关注/粉丝统计 -->
                <div class="flex gap-6 md:gap-10">
                    <div
                        class="flex flex-col items-center cursor-pointer"
                        @click="handleStatClick('works')"
                    >
                        <span class="text-lg md:text-xl font-bold text-gray-900">{{ workCount }}</span>
                        <span class="text-xs md:text-sm text-gray-500">作品</span>
                    </div>
                    <div
                        class="flex flex-col items-center cursor-pointer"
                        @click="handleStatClick('followers')"
                    >
                        <span class="text-lg md:text-xl font-bold text-gray-900">{{ followerCount }}</span>
                        <span class="text-xs md:text-sm text-gray-500">粉丝</span>
                    </div>
                    <div
                        class="flex flex-col items-center cursor-pointer"
                        @click="handleStatClick('following')"
                    >
                        <span class="text-lg md:text-xl font-bold text-gray-900">{{ followingCount }}</span>
                        <span class="text-xs md:text-sm text-gray-500">关注</span>
                    </div>
                </div>

                <!-- 右侧：编辑资料/关注按钮 -->
                <div class="flex gap-3 mt-4 md:mt-0">
                    <!-- 自己主页：编辑资料 -->
                    <button
                        v-if="isCurrentUser"
                        class="px-4 py-1.5 border border-gray-300 rounded-full text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors"
                        @click="navigateToEditProfile"
                    >
                        编辑资料
                    </button>
                    <!-- 他人主页：关注按钮 -->
                    <button
                        v-else-if="!isCurrentUser && store.state.user"
                        class="px-4 py-1.5 rounded-full text-sm font-medium transition-all"
                        :class="isFollowing
                            ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                            : 'bg-red-500 text-white hover:bg-red-600'"
                        :disabled="followLoading"
                        @click="toggleFollow"
                    >
                        <span v-if="followLoading">
                            <i class="iconfont icon-jiazai animate-spin mr-1"></i>处理中
                        </span>
                        <span v-else>{{ isFollowing ? '已关注' : '关注' }}</span>
                    </button>

                </div>
            </div>

            <!-- 2.2 个性签名区域 - 减少上下间距 -->
            <div class="mb-4">
                <p class="text-sm text-gray-700 max-w-2xl">{{ user.signature || '暂无个性签名' }}</p>
            </div>

            <!-- 2.3 多页签导航（作品/收藏/点赞） -->
            <div class="sticky top-0 z-20 bg-white pb-2">
                <div class="flex justify-around border-b border-gray-100">
                    <button
                        class="tab-button flex-1 py-3 text-center font-medium transition-colors"
                        :class="activeTab === 'works' ? 'text-red-500 border-b-2 border-red-500' : 'text-gray-500'"
                        @click="activeTab = 'works'"
                    >
                       作品
                    </button>
                    <button
                        class="tab-button flex-1 py-3 text-center font-medium transition-colors"
                        :class="activeTab === 'favorite' ? 'text-red-500 border-b-2 border-red-500' : 'text-gray-500'"
                        @click="activeTab = 'favorite'"
                    >
                        收藏
                    </button>
                    <button
                        class="tab-button flex-1 py-3 text-center font-medium transition-colors"
                        :class="activeTab === 'liked' ? 'text-red-500 border-b-2 border-red-500' : 'text-gray-500'"
                        @click="activeTab = 'liked'"
                    >
                        赞过
                    </button>
                </div>
            </div>

            <!-- 2.4 页签内容区 -->
            <div class="pt-0">
                <!-- 加载状态 -->
                <div v-if="loading" class="flex flex-col items-center justify-center min-h-[300px]">
                    <div class="w-8 h-8 border-4 border-gray-200 border-t-red-500 rounded-full animate-spin mb-3"></div>
                    <p class="text-sm text-gray-500">加载中...</p>
                </div>

                <!-- 作品列表 -->
                <div v-else-if="activeTab === 'works'" class="space-y-2">
                    <div v-if="workLoading" class="py-12 flex flex-col items-center justify-center">
                        <div class="w-6 h-6 border-4 border-gray-200 border-t-red-500 rounded-full animate-spin mb-2"></div>
                        <p class="text-xs text-gray-500">加载作品中...</p>
                    </div>

                    <div v-if="!workLoading && !workpermission" class="py-16 flex flex-col items-center justify-center text-center">
                        <div class="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                            <i class="iconfont icon-suo text-gray-400 text-xl"></i>
                        </div>
                        <h3 class="text-sm font-medium text-gray-900">无法查看作品</h3>
                        <p class="text-xs text-gray-500 mt-1 max-w-xs">该用户的作品未公开</p>
                    </div>

                    <!-- 作品网格（抖音风格：2列→3列） -->
                    <div v-if="!workLoading && workpermission" class="grid grid-cols-3 gap-1 md:gap-2">
                        <div
                            v-for="work in works"
                            :key="work.id"
                            class="aspect-square bg-gray-50 relative overflow-hidden rounded-sm"
                            @click="handleWorkClick(work.id)"
                        >
                            <!-- 作品内容 -->
                            <div class="w-full h-full p-4 flex items-center justify-center bg-white">
                                <p class="text-sm text-gray-700 text-center break-words">{{ work.content || '无内容' }}</p>
                            </div>
                            <!-- 作品统计（底部悬浮） -->
                            <div class="absolute bottom-2 right-2 flex flex-col items-end gap-1">
                                <span class="text-xs text-white bg-black/50 px-1 py-0.5 rounded flex items-center gap-0.5">
                                    <i class="iconfont icon-icon"></i>{{ work.likeCount || 0 }}
                                </span>
                                <span class="text-xs text-white bg-black/50 px-1 py-0.5 rounded flex items-center gap-0.5">
                                    <i class="iconfont icon-shoucang1"></i>{{ work.favoriteCount || 0 }}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div v-if="!workLoading && workpermission && works.length === 0" class="py-16 flex flex-col items-center justify-center text-center">
                        <div class="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                            <i class="iconfont icon-wenzhang text-gray-400 text-xl"></i>
                        </div>
                        <h3 class="text-sm font-medium text-gray-900">暂无作品</h3>
                        <p class="text-xs text-gray-500 mt-1 max-w-xs">
                            {{ isCurrentUser ? '快去发布你的第一条作品吧' : '该用户尚未发布作品' }}
                        </p>
                        <button
                            v-if="isCurrentUser"
                            class="mt-3 px-4 py-1.5 bg-red-500 text-white rounded-full text-xs font-medium hover:bg-red-600 transition-colors"
                        >
                            发布作品
                        </button>
                    </div>
                </div>

                <!-- 收藏内容列表 -->
                <div v-else-if="activeTab === 'favorite'" class="space-y-3">
                    <!-- 收藏夹横向滚动栏 -->
                    <div class="flex items-center gap-2 px-2 py-2 overflow-x-auto scrollbar-hide mb-4">
                        <div
                            v-for="folder in favoriteFolders"
                            :key="folder.id"
                            class="whitespace-nowrap px-3 py-1.5 rounded-full text-sm cursor-pointer transition-colors"
                            :class="activeFolderId === folder.id ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-700'"
                            @click="activeFolderId = folder.id"
                        >
                            {{ folder.name }}
                        </div>
                        <!-- 新增收藏夹按钮 -->
                        <button class="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-700 hover:bg-gray-200 transition-colors">
                            <i class="iconfont icon-xinzeng"></i>
                        </button>
                    </div>

                    <!-- 收藏内容列表 -->
                    <div class="space-y-2">
                        <div v-if="favoriteLoading" class="py-12 flex flex-col items-center justify-center">
                            <div class="w-6 h-6 border-4 border-gray-200 border-t-red-500 rounded-full animate-spin mb-2"></div>
                            <p class="text-xs text-gray-500">加载收藏内容中...</p>
                        </div>

                        <div v-if="!favoriteLoading && favoriteList.length === 0" class="py-16 flex flex-col items-center justify-center text-center">
                            <div class="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                                <i class="iconfont icon-shoucang1 text-gray-400 text-xl"></i>
                            </div>
                            <h3 class="text-sm font-medium text-gray-900">暂无收藏内容</h3>
                            <p class="text-xs text-gray-500 mt-1 max-w-xs">
                                {{ isCurrentUser ? '去收藏喜欢的内容吧' : '该用户暂无收藏内容' }}
                            </p>
                        </div>

                        <!-- 收藏内容网格 -->
                        <div v-if="!favoriteLoading && favoriteList.length > 0" class="grid grid-cols-3 gap-1 md:gap-2">
                            <div
                                v-for="item in favoriteList"
                                :key="item.id"
                                class="aspect-square bg-gray-50 relative overflow-hidden rounded-sm"
                            >
                                <div class="w-full h-full p-4 flex items-center justify-center bg-white">
                                    <p class="text-sm text-gray-700 text-center break-words">{{ item.quote.content || '无内容' }}</p>
                                </div>
                                <div class="absolute bottom-2 right-2">
                                    <span class="text-xs text-white bg-black/50 px-1 py-0.5 rounded flex items-center gap-0.5">
                                        <i class="iconfont icon-shoucang1"></i>{{ item.favoriteCount || 0 }}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 点赞内容列表 -->
                <div v-else-if="activeTab === 'liked'" class="space-y-2">
                    <div v-if="likedLoading" class="py-12 flex flex-col items-center justify-center">
                        <div class="w-6 h-6 border-4 border-gray-200 border-t-red-500 rounded-full animate-spin mb-2"></div>
                        <p class="text-xs text-gray-500">加载点赞内容中...</p>
                    </div>

                    <div v-if="!likedLoading && likedList.length === 0" class="py-16 flex flex-col items-center justify-center text-center">
                        <div class="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                            <i class="iconfont icon-icon text-gray-400 text-xl"></i>
                        </div>
                        <h3 class="text-sm font-medium text-gray-900">暂无点赞内容</h3>
                        <p class="text-xs text-gray-500 mt-1 max-w-xs">
                            {{ isCurrentUser ? '去点赞喜欢的内容吧' : '该用户暂无点赞内容' }}
                        </p>
                    </div>

                    <!-- 点赞内容网格 -->
                    <div v-if="!likedLoading && likedList.length > 0" class="grid grid-cols-3 gap-1 md:gap-2">
                        <div
                            v-for="item in likedList"
                            :key="item.id"
                            class="aspect-square bg-gray-50 relative overflow-hidden rounded-sm"
                        >
                            <div class="w-full h-full p-4 flex items-center justify-center bg-white">
                                <p class="text-sm text-gray-700 text-center break-words">{{ item.quote.content || '无内容' }}</p>
                            </div>
                            <div class="absolute bottom-2 right-2 flex flex-col items-end gap-1">
                                <span class="text-xs text-white bg-black/50 px-1 py-0.5 rounded flex items-center gap-0.5">
                                    <i class="iconfont icon-icon"></i>{{ item.likeCount || 0 }}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 关注/粉丝列表 -->
                <div v-else-if="activeTab === 'following' || activeTab === 'followers'" class="space-y-3 px-2">
                    <div v-if="(activeTab === 'following' && followingLoading) || (activeTab === 'followers' && followersLoading)" class="py-12 flex flex-col items-center justify-center">
                        <div class="w-6 h-6 border-4 border-gray-200 border-t-red-500 rounded-full animate-spin mb-2"></div>
                        <p class="text-xs text-gray-500">加载中...</p>
                    </div>

                    <!-- 无权限 -->
                    <div v-if="activeTab === 'following' && !followingLoading && !followingpermission" class="py-16 flex flex-col items-center justify-center text-center">
                        <div class="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                            <i class="iconfont icon-suo text-gray-400 text-xl"></i>
                        </div>
                        <h3 class="text-sm font-medium text-gray-900">无法查看关注列表</h3>
                        <p class="text-xs text-gray-500 mt-1 max-w-xs">该用户的关注列表未公开</p>
                    </div>
                    <div v-if="activeTab === 'followers' && !followersLoading && !followersPermission" class="py-16 flex flex-col items-center justify-center text-center">
                        <div class="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                            <i class="iconfont icon-suo text-gray-400 text-xl"></i>
                        </div>
                        <h3 class="text-sm font-medium text-gray-900">无法查看粉丝列表</h3>
                        <p class="text-xs text-gray-500 mt-1 max-w-xs">该用户的粉丝列表未公开</p>
                    </div>

                    <!-- 空状态 -->
                    <div v-if="activeTab === 'following' && !followingLoading && followingpermission && followingList.length === 0" class="py-16 flex flex-col items-center justify-center text-center">
                        <div class="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                            <i class="iconfont icon-guanzhu text-gray-400 text-xl"></i>
                        </div>
                        <h3 class="text-sm font-medium text-gray-900">
                            {{ isCurrentUser ? '还没有关注任何人' : '该用户未关注任何人' }}
                        </h3>
                        <p class="text-xs text-gray-500 mt-1 max-w-xs">
                            {{ isCurrentUser ? '关注感兴趣的人，获取最新动态' : '该用户暂时没有关注' }}
                        </p>
                        <button
                            v-if="isCurrentUser"
                            class="mt-3 px-4 py-1.5 bg-red-500 text-white rounded-full text-xs font-medium hover:bg-red-600 transition-colors"
                            @click="navigateToDiscover"
                        >
                            去发现
                        </button>
                    </div>
                    <div v-if="activeTab === 'followers' && !followersLoading && followersPermission && followersList.length === 0" class="py-16 flex flex-col items-center justify-center text-center">
                        <div class="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                            <i class="iconfont icon-fensi text-gray-400 text-xl"></i>
                        </div>
                        <h3 class="text-sm font-medium text-gray-900">
                            {{ isCurrentUser ? '还没有粉丝' : '该用户暂无粉丝' }}
                        </h3>
                        <p class="text-xs text-gray-500 mt-1 max-w-xs">
                            {{ isCurrentUser ? '发布优质内容，吸引更多粉丝' : '该用户暂时没有粉丝' }}
                        </p>
                        <button
                            v-if="isCurrentUser"
                            class="mt-3 px-4 py-1.5 bg-red-500 text-white rounded-full text-xs font-medium hover:bg-red-600 transition-colors"
                        >
                            去发布
                        </button>
                    </div>

                    <!-- 列表内容（抖音风格：横向卡片） -->
                    <div v-if="activeTab === 'following' && !followingLoading && followingpermission && followingList.length > 0" class="space-y-2">
                        <div
                            v-for="item in followingList"
                            :key="item.id"
                            class="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors"
                            @click="navigateToUserProfile(item.id)"
                        >
                            <img
                                :src="item.avatarUrl || '/images/default-avatar.jpg'"
                                :alt="item.nickname"
                                class="w-10 h-10 rounded-full object-cover"
                            >
                            <div class="flex-1 min-w-0">
                                <h3 class="text-sm font-medium text-gray-900 truncate">{{ item.nickname || item.username }}</h3>
                                <p class="text-xs text-gray-500 truncate">{{ item.signature || '暂无签名' }}</p>
                            </div>
                            <button
                                v-if="isCurrentUser"
                                class="px-2.5 py-0.5 border border-gray-300 text-gray-700 rounded-full text-xs font-medium hover:bg-gray-100 transition-colors"
                                @click.stop="handleUnfollow(item.id)"
                            >
                                已关注
                            </button>
                        </div>
                    </div>
                    <div v-if="activeTab === 'followers' && !followersLoading && followersPermission && followersList.length > 0" class="space-y-2">
                        <div
                            v-for="item in followersList"
                            :key="item.id"
                            class="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors"
                            @click="navigateToUserProfile(item.id)"
                        >
                            <img
                                :src="item.avatarUrl || '/images/default-avatar.jpg'"
                                :alt="item.nickname"
                                class="w-10 h-10 rounded-full object-cover"
                            >
                            <div class="flex-1 min-w-0">
                                <h3 class="text-sm font-medium text-gray-900 truncate">{{ item.nickname || item.username }}</h3>
                                <p class="text-xs text-gray-500 truncate">{{ item.signature || '暂无签名' }}</p>
                                <div v-if="item.follow && isCurrentUser" class="mt-0.5">
                                    <span class="inline-block px-1.5 py-0.25 bg-red-100 text-red-700 text-[10px] rounded-full">互相关注</span>
                                </div>
                            </div>
                            <button
                                v-if="isCurrentUser"
                                class="px-2.5 py-0.5 rounded-full text-xs font-medium transition-colors"
                                :class="item.follow
                                    ? 'border border-gray-300 text-gray-700 hover:bg-gray-100'
                                    : 'bg-red-500 text-white hover:bg-red-600'"
                                @click.stop="item.follow ? handleUnfollow(item.id) : handleFollow(item.id)"
                            >
                                {{ item.follow ? '已关注' : '关注' }}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- 模态框 -->
        <Modal v-model="showAvatarModal" title="修改头像" @close="showAvatarModal = false">
            <AvatarUploader :userId="user.id"
                            @upload-success="handleAvatarUpload"
                            @close="showAvatarModal = false"/>
        </Modal>
        <Modal v-model="showEmailModal" title="修改邮箱" @close="showEmailModal = false">
            <EmailForm :email="user.email" @submit="handleEmailUpdate" @cancel="showEmailModal = false" />
        </Modal>
    </div>
    <MobileBottomNav/>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useStore } from 'vuex'
import { useRoute, useRouter } from 'vue-router'
import axios from '@/api'
import { showToast } from '@/utils/toast'

// 组件引用
import Modal from '@/components/Modal.vue'
import AvatarUploader from '@/components/AvatarUploader.vue'
import EmailForm from '@/components/EmailForm.vue'
import MobileBottomNav  from "@/components/MobileBottomNav.vue";

const router = useRouter()
const store = useStore()
const route = useRoute()

// 背景图与头像滚动控制（抖音风格：背景图收缩+头像上移）- 调整头像初始位置避免遮挡
const bgContainer = ref(null)
const avatarContainer = ref(null)
const bgHeight = ref(250) // 初始背景高度（抖音风格更高）
const avatarTop = ref(100) // 初始头像顶部位置上移（从200改为180），避免被白色区域遮挡

// 收藏夹相关状态
const favoriteFolders = ref([])
const activeFolderId = ref(0)
const favoriteList = ref([])
const favoriteLoading = ref(false)

// 点赞内容相关状态
const likedList = ref([])
const likedLoading = ref(false)

// 基础状态
const editingNickname = ref(false)
const editedNickname = ref('')
const editingSignature = ref(false)
const editedSignature = ref('')
const showAvatarModal = ref(false)
const showEmailModal = ref(false)
const user = ref({
    id: null,
    username: '',
    nickname: '',
    email: '',
    signature: '',
    avatarUrl: '',
    bgUrl: '',
    createdTime: '',
    role: 'USER'
})
const followingCount = ref(0)
const followerCount = ref(0)
const loading = ref(true)
const isCurrentUser = computed(() => store.state.user?.id == route.params.userId)
const activeTab = ref(isCurrentUser.value ? 'works' : 'works')
const displayName = computed(() => user.value.nickname || user.value.username || '用户')
const avatarUrl = computed(() => user.value.avatarUrl || '/images/default-avatar.jpg')
const isFollowing = ref(false)
const followLoading = ref(false)
const works = ref([])
const workCount = ref(0)
const workLoading = ref(false)
const workCurrentPage = ref(1)
const workPageSize = ref(20)
const workpermission = ref(true)
const followingList = ref([])
const followingTotal = ref(0)
const followingLoading = ref(false)
const followingpermission = ref(true)
const followingCurrentPage = ref(1)
const followingPageSize = ref(20)
const followersList = ref([])
const followersTotal = ref(0)
const followersLoading = ref(false)
const followersPermission = ref(true)
const followersCurrentPage = ref(1)
const followersPageSize = ref(20)
const followingVisibility = ref(1)
const followerVisibility = ref(1)
const profileVisibility = ref(1)
const workVisibility = ref(1)
const privacyLoading = ref(false)
const goBack = () => {
    router.back()
}

const fetchFavoriteFolders = async () => {
    try {
        const userId = store.state.user?.id;
        if (!userId) {
            console.error('用户未登录');
            return [];
        }

        const response = await axios.get('/favorite/folder/list', {
            params: { userId }
        });

        if (response.data.code === 200) {
            // 规范化数据格式，添加编辑状态
            const folders = (response.data.data || []).map(folder => ({
                id: folder.id,
                name: folder.name,
                isDefault: Boolean(folder.isDefault),
                orderNum: folder.orderNum || 0,
                rawData: folder,
                editing: false, // 编辑状态
                editName: folder.name // 编辑中的名称
            }));

            favoriteFolders.value = folders;
            getDefaultFolderId()
            return folders;
        } else {
            console.error('接口返回错误:', response.data.message);
            return [];
        }
    } catch (error) {
        console.error('获取收藏夹列表失败:', error);
        if (error.response) {
            console.error('错误详情:', {
                status: error.response.status,
                data: error.response.data
            });
        }
        return [];
    }
};

// 滚动事件处理（抖音风格：背景图收缩+头像上移）- 同步调整头像滚动计算
const handleScroll = () => {
    const scrollTop = window.scrollY
    // 滚动距离0-200px时：背景图300→150px，头像180→90px（同步初始值调整）
    if (scrollTop <= 200) {
        bgHeight.value = 250 - scrollTop * 0.75 // 背景图缓慢收缩（保持原逻辑）
        avatarTop.value = 100 - scrollTop * 0.5 // 头像缓慢上移（初始值从200改为180）
    } else {
        bgHeight.value = 150 // 最小背景高度（保持原逻辑）
        avatarTop.value = 90 // 头像最终位置（从100改为90，同步初始值调整）
    }
}

// 统计项点击事件
const handleStatClick = (tab) => {
    activeTab.value = tab
    // 触发对应列表加载
    if (tab === 'following') fetchFollowingList()
    if (tab === 'followers') fetchFollowersList()
    if (tab === 'works') fetchWorkList()
    if (tab === 'favorite') fetchFavoriteList()
    if (tab === 'liked') fetchLikedList()
}

// 作品点击事件（预留跳转）
const handleWorkClick = (workId) => {
    router.push(`/quotes/${workId}`)
}

// 页面跳转方法
const navigateToSettings = () => {
    router.push('/settings')
}
const navigateToEditProfile = () => {
    router.push(`/user/edit/${user.value.id}`)
}
const navigateToDiscover = () => {
    router.push('/discover')
}

// 昵称修改
const toggleEditNickname = async () => {
    if (!editingNickname.value) {
        editedNickname.value = user.value.nickname || '';
    }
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

// 签名修改
const toggleEditSignature = async () => {
    if (!editingSignature.value) {
        editedSignature.value = user.value.signature || '';
    }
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

// 邮箱更新
const handleEmailUpdate = (newEmail) => {
    user.value.email = newEmail
    store.commit('updateUser', { email: newEmail })
    showEmailModal.value = false
}

// 打开头像模态框
const openAvatarModal = () => {
    showAvatarModal.value = true
}

// 角色格式化
const formatRole = (role) => {
    const roles = {
        'ADMIN': '管理员',
        'USER': '普通用户'
    }
    return roles[role] || role
}

// 跳转到用户主页
const navigateToUserProfile = (userId) => {
    if (userId === route.params.userId) return
    router.push(`/user/profile/${userId}`)
}

// 权限检查
const checkUserProfilePermission = (targetUserId) => {
    try {
        if (store.state.user.id == targetUserId) return true
        const xhr = new XMLHttpRequest()
        xhr.open('GET', `/api/user/privacy/profile?targetUserId=${targetUserId}`, false)
        const token = localStorage.getItem('token')
        if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`)
        xhr.send()
        if (xhr.status === 200) {
            const response = JSON.parse(xhr.responseText)
            return response.code === 200 && response.data
        } else {
            console.error('权限检查失败，状态码:', xhr.status)
            return false
        }
    } catch (error) {
        console.error('检查个人主页权限失败:', error)
        return false
    }
}

// 获取用户信息
const fetchUserProfile = async () => {
    loading.value = true
    try {
        const targetUserId = route.params.userId
        const userResponse = await axios.get(`/user/get/${targetUserId}`)
        if (userResponse.data.code === 200) {
            user.value = userResponse.data.data
        } else return

        if (!isCurrentUser.value) {
            const followResponse = await axios.get(`/user/relations/existsFollowRelation?targetUserId=${targetUserId}`)
            if (followResponse.data.code === 200) {
                isFollowing.value = followResponse.data.data
            }
        }

        const countsResponse = await axios.get(`/user/relations/counts?userId=${targetUserId}`)
        if (countsResponse.data.code === 200) {
            followingCount.value = countsResponse.data.data.followingCount || 0
            followerCount.value = countsResponse.data.data.followerCount || 0
        }

        if (isCurrentUser.value) {
            const privacyResponse = await axios.get(`/user/privacy/settings`)
            if (privacyResponse.data.code === 200) {
                const data = privacyResponse.data.data
                followingVisibility.value = data.followingVisibility || 1
                followerVisibility.value = data.followerVisibility || 1
                profileVisibility.value = data.profileVisibility || 1
                workVisibility.value = data.workVisibility || 1
            }
            // 加载收藏夹与点赞数据
            fetchFavoriteList()
            fetchLikedList()
        }

        // 加载当前页签数据
        if (activeTab.value === 'following') fetchFollowingList()
        else if (activeTab.value === 'followers') fetchFollowersList()
        else if (activeTab.value === 'works') fetchWorkList()
    } catch (error) {
        console.error('获取用户信息失败:', error)
        showToast('获取用户信息失败，请稍后再试')
    } finally {
        loading.value = false
    }
}

// 头像上传成功处理
const handleAvatarUpload = (newAvatarUrl) => {
    user.value.avatarUrl = newAvatarUrl
    store.commit('updateUser', { avatarUrl: newAvatarUrl })
    showAvatarModal.value = false
    showToast('头像上传成功')
}

// 日期格式化
const formatDate = (dateString) => {
    if (!dateString) return '未知'
    const options = { year: 'numeric', month: 'long', day: 'numeric' }
    return new Date(dateString).toLocaleDateString('zh-CN', options)
}

// 日期时间格式化
const formatDateTime = (dateString) => {
    if (!dateString) return '未知'
    const options = {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    }
    return new Date(dateString).toLocaleString('zh-CN', options)
}

// 获取关注列表
const fetchFollowingList = async () => {
    followingLoading.value = true
    try {
        const userId = route.params.userId
        const response = await axios.get(`/user/relations/following`, {
            params: { userId, page: followingCurrentPage.value, size: followingPageSize.value }
        })
        if (response.data.code === 200) {
            followingpermission.value = true
            followingList.value = response.data.data.list || []
            followingTotal.value = response.data.data.total || 0
        }
    } catch (error) {
        followingpermission.value = false
        console.error('获取关注列表失败:', error)
    } finally {
        followingLoading.value = false
    }
}

// 获取作品列表
const fetchWorkList = async () => {
    workLoading.value = true
    try {
        const targetUserId = route.params.userId
        const worksResponse = await axios.post(`/quote/original`, {
            page: workCurrentPage.value,
            size: workPageSize.value,
            userId: targetUserId,
            original: 1
        })
        if (worksResponse.data.code === 200) {
            workpermission.value = true
            works.value = worksResponse.data.data.records || []
            workCount.value = worksResponse.data.data.total || 0
        }
        fetchLikeStatus()
        fetchFavoriteCounts()
    } catch (error) {
        workpermission.value = false
        console.error('获取作品列表失败:', error)
    } finally {
        workLoading.value = false
    }
}

// 获取点赞列表
const fetchLikedList = async () => {
    likedLoading.value = true
    try {
        const userId = store.state.user?.id
        const response = await axios.get(`/like/list`, {
            params: { userId, page: 1, size: 20 }
        })
        if (response.data.code === 200) {
            likedList.value = response.data.data.records || []
        }
    } catch (error) {
        console.error('获取点赞列表失败:', error)
    } finally {
        likedLoading.value = false
    }
}

const getDefaultFolderId = () => {
    // 防御性检查
    if (!Array.isArray(favoriteFolders.value)) {
        console.error('❌ favoriteFolders.value 不是数组');
        return null;
    }

    // 空数组处理
    if (favoriteFolders.value.length === 0) {
        console.warn('⚠️ 收藏夹列表为空');
        return null;
    }

    // 查找默认收藏夹（兼容不同后端格式）
    const defaultFolder = favoriteFolders.value.find(f =>
        f.isDefault === true ||
        f.isDefault === 1 ||
        f.name?.includes('默认') ||
        f.name?.includes('我的收藏')
    );

    if (defaultFolder) {
        console.log('✅ 找到默认收藏夹:', {
            id: defaultFolder.id,
            name: defaultFolder.name,
            isDefault: defaultFolder.isDefault
        });
        return defaultFolder.id;
    }

    console.log('ℹ️ 未找到标记为默认的收藏夹，将按排序选择');

    // 按排序选择（确保处理可能的undefined）
    const sorted = [...favoriteFolders.value].sort((a, b) => {
        const aOrder = Number(a.orderNum) || 0;
        const bOrder = Number(b.orderNum) || 0;
        return bOrder - aOrder;
    });

    const selected = sorted[0];
    console.log(`🎯 自动选择排序最高的收藏夹:`, {
        id: selected.id,
        name: selected.name,
        orderNum: selected.orderNum
    });
    activeFolderId.value = selected.id;
    return activeFolderId.value;
};
// 获取收藏列表
const fetchFavoriteList = async (defaultFolderId) => {

    favoriteLoading.value = true
    try {
        const userId = store.state.user?.id
        const response = await axios.get(`/favorite/list`, {
            params: {
                userId,
                folderId: defaultFolderId == null ? activeFolderId.value : defaultFolderId,
                page: 1,
                size: 20
            }
        })
        if (response.data.code === 200) {
            favoriteList.value = response.data.data.records || []
            console.log('收藏列表:', favoriteList.value)
        }
    } catch (error) {
        console.error('获取收藏列表失败:', error)
    } finally {
        favoriteLoading.value = false
    }
}

// 获取点赞状态
const fetchLikeStatus = async () => {
    try {
        const contentIds = works.value.map(q => q.id)
        if (contentIds.length === 0) return
        const operatorUserId = store.state.user?.id
        const response = await axios.post('/like/status', {
            userId: operatorUserId,
            entities: contentIds.map(id => ({
                entityType: 0,
                entityId: String(id)
            }))
        })
        if (response.data.code === 200) {
            const statusMap = new Map(
                response.data.data.results.map(item => [
                    item.entityId,
                    { liked: item.liked, count: item.count }
                ])
            )
            works.value = works.value.map(quote => ({
                ...quote,
                isLiked: statusMap.get(String(quote.id))?.liked || false,
                likeCount: statusMap.get(String(quote.id))?.count || 0
            }))
        }
    } catch (error) {
        console.error('获取点赞状态失败:', error)
    }
}

// 获取收藏数量
const fetchFavoriteCounts = async () => {
    try {
        const quoteIds = works.value.map(q => q.id)
        if (quoteIds.length === 0) return
        const response = await axios.post('/favorite/quote/count', quoteIds)
        if (response.data.code === 200) {
            const countsMap = new Map(
                Object.entries(response.data.data).map(([quoteId, count]) => [
                    Number(quoteId),
                    Number(count)
                ])
            )
            works.value = works.value.map(quote => ({
                ...quote,
                favoriteCount: countsMap.get(quote.id) || 0
            }))
        }
    } catch (error) {
        console.error('获取收藏数量失败:', error)
    }
}

// 获取粉丝列表
const fetchFollowersList = async () => {
    followersLoading.value = true
    try {
        const userId = route.params.userId
        const response = await axios.get(`/user/relations/followers`, {
            params: { targetUserId: userId, page: followersCurrentPage.value, size: followersPageSize.value }
        })
        if (response.data.code === 200) {
            followersPermission.value = true
            followersList.value = response.data.data.list || []
            followersTotal.value = response.data.data.total || 0
        }
    } catch (error) {
        followersPermission.value = false
        console.error('获取粉丝列表失败:', error)
    } finally {
        followersLoading.value = false
    }
}

// 关注用户
const handleFollow = async (targetUserId) => {
    try {
        const userId = store.state.user?.id
        if (!userId) return
        await axios.post(`/user/relations/follow?targetUserId=${targetUserId}`)
        const user = followersList.value.find(u => u.id === targetUserId)
        if (user) user.follow = true
        if (isCurrentUser.value) followingCount.value += 1
        else if (targetUserId === route.params.userId) {
            isFollowing.value = true
            followerCount.value += 1
            if (activeTab.value === 'followers') fetchFollowersList()
        }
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
        followingList.value = followingList.value.filter(u => u.id !== targetUserId)
        followingTotal.value -= 1
        const user = followersList.value.find(u => u.id === targetUserId)
        if (user) user.follow = false
        if (isCurrentUser.value) followingCount.value -= 1
        if (!isCurrentUser.value && targetUserId === route.params.userId) {
            isFollowing.value = false
            followerCount.value -= 1
            if (activeTab.value === 'followers') fetchFollowersList()
        }
        showToast('取消关注成功')
    } catch (error) {
        showToast('取消关注失败', error.response?.data?.message || '操作失败，请重试')
        console.error('取消关注失败:', error)
    }
}

// 切换关注状态
const toggleFollow = async () => {
    followLoading.value = true
    try {
        if (isFollowing.value) await handleUnfollow(route.params.userId)
        else await handleFollow(route.params.userId)
    } catch (error) {
        console.error('切换关注状态失败:', error)
    } finally {
        followLoading.value = false
    }
}

// 保存隐私设置
const savePrivacySettings = async () => {
    privacyLoading.value = true
    try {
        const userId = store.state.user?.id
        if (!userId) return
        const response = await axios.post('/user/privacy/update', {
            followingVisibility: Number(followingVisibility.value),
            followerVisibility: Number(followerVisibility.value),
            profileVisibility: Number(profileVisibility.value),
            workVisibility: Number(workVisibility.value)
        })
        if (response.data.code === 200) showToast('隐私设置保存成功')
        else showToast('隐私设置保存失败')
    } catch (error) {
        console.error('保存隐私设置失败:', error)
        showToast('保存隐私设置失败，请重试')
    } finally {
        privacyLoading.value = false
    }
}

// 监听收藏夹切换
watch(activeFolderId, fetchFavoriteList)

// 监听页签切换
watch(activeTab, (newTab) => {
    if (newTab === 'following') fetchFollowingList()
    else if (newTab === 'followers') fetchFollowersList()
    else if (newTab === 'works') fetchWorkList()
    else if (newTab === 'favorite') {
         fetchFavoriteFolders()
         console.log('fetchFavoriteList')
         activeFolderId.value = activeFolderId.value || getDefaultFolderId()
         console.log("activeFolderId", activeFolderId.value)
         fetchFavoriteList()
    }
    else if (newTab === 'liked') fetchLikedList()
})

// 监听用户ID变化
watch(() => route.params.userId, () => {
    loading.value = true
    works.value = []
    followingList.value = []
    followersList.value = []
    followingCurrentPage.value = 1
    followersCurrentPage.value = 1
    const hasPermission = checkUserProfilePermission(route.params.userId)
    if (!hasPermission) {
        showToast('无权限访问该用户主页')
        router.push(`/quotes`)
        return
    }
    fetchUserProfile()
})
// 初始化加载数据
const setupDefaultFolder = async () => {
    // 1. 先获取收藏夹列表
    await fetchFavoriteFolders();

    // 2. 获取默认收藏夹ID
    const defaultFolderId = getDefaultFolderId();

    // 3. 使用默认ID加载内容
    if (defaultFolderId) {
        await fetchFavoriteList(defaultFolderId);
    } else {
        console.warn('没有可用的默认收藏夹');
    }
};
// 挂载时初始化
onMounted(() => {
    window.addEventListener('scroll', handleScroll)
    const hasPermission = checkUserProfilePermission(route.params.userId)
    if (!hasPermission) {
        showToast('无权限访问该用户主页')
        router.push(`/quotes`)
        return
    }
    fetchUserProfile()
    setupDefaultFolder()
})

// 卸载时清理
onUnmounted(() => {
    window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
/* 基础动画 */
@keyframes spin {
    to { transform: rotate(360deg); }
}

.animate-spin {
    animation: spin 1s linear infinite;
}

/* 滚动条隐藏 */
.scrollbar-hide::-webkit-scrollbar {
    display: none;
}
.scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
}

/* 页签样式（抖音红色主题） */
.tab-button {
    position: relative;
}

/* 作品/收藏/点赞卡片交互 */
.grid > div {
    transition: all 0.2s ease;
}
.grid > div:hover {
    transform: scale(1.02);
    box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}

/* 移动端适配 - 同步调整头像位置 */
@media (max-width: 768px) {
    /* 背景图与头像适配 */
    .bgHeight {
        height: 250px !important;
    }
    .avatarTop {
        top: 140px !important; /* 从160改为140，同步桌面端上移逻辑 */
    }
    /* 白色区域重叠量减少 */
    .mt-\[-60px\] {
        margin-top: -50px !important;
    }
    /* 统计数据间距调整 */
    .gap-6.md\:gap-10 {
        gap: 4px !important;
    }
    /* 作品网格适配 */
    .grid-cols-3 {
        grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
    }
}

/* 按钮点击反馈 */
button:active {
    transform: scale(0.95);
    transition: transform 0.1s ease;
}

/* 统计项点击反馈 */
.cursor-pointer:active {
    transform: scale(0.95);
    transition: transform 0.1s ease;
}

/* 白色主区域阴影优化 */
.shadow-md {
    box-shadow: 0 -4px 12px rgba(0,0,0,0.05);
}

/* 头像层级确保 */
.absolute.left-4.z-20 {
    z-index: 20 !important;
}

/* 用户信息层级确保 */
.absolute.left-28.md\:left-32.z-20 {
    z-index: 20 !important;
}
</style>
