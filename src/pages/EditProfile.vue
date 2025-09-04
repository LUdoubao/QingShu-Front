<template>
    <div class="min-h-screen bg-gray-50 flex flex-col">
        <!-- 1. 顶部导航栏（固定定位，覆盖背景图） -->
        <div class="fixed top-0 left-0 right-0 z-30 flex items-center justify-between px-4 py-3 bg-transparent">
            <!-- 返回按钮 -->
            <button
                class="w-10 h-10 rounded-full bg-black/20 flex items-center justify-center text-white backdrop-blur-sm hover:bg-black/30 transition-colors"
                @click="handleGoBack"
            >
                <i class="iconfont icon-fanhui text-lg"></i>
            </button>

            <!-- 标题 -->
            <h1 class="text-white text-lg font-medium">编辑主页</h1>

            <!-- 保存按钮（占位，实际在子页面保存） -->
            <div class="w-10 h-10"></div>
        </div>

        <!-- 2. 背景图区域（可上传） -->
        <div class="relative w-full h-48 md:h-56 overflow-hidden">
            <!-- 背景图 -->
            <img
                :src="user.bgUrl || defaultBgUrl"
                alt="主页背景图"
                class="w-full h-full object-cover z-0"
            >
            <!-- 背景图上传按钮（右下角） -->
            <button
                class="absolute bottom-2 right-2 z-50  w-6 h-6 md:w-8 md:h-8 rounded-full bg-black/50 text-white
                 flex items-center justify-center cursor-pointer hover:bg-black/70 transition-colors"
                @click="openBgUploadModal"
            >
                <i class="iconfont icon-icon_camera text-xs"></i>
            </button>
        </div>

        <!-- 仅展示完全重构后的「用户头像区域」，其他代码保持不变 -->
        <div class="relative px-6 mt-[-24px]">
            <!-- 头像外层容器：新增独立定位层，避免与其他元素层级冲突 -->
            <div class="relative inline-block">
                <!-- 头像容器：保留基础样式，移除可能干扰的overflow影响 -->
                <div class="w-24 h-24 md:w-28 md:h-28 rounded-full border-4 border-white shadow-lg">
                    <!-- 头像图片容器：单独控制图片显示，避免影响按钮 -->
                    <div class="w-full h-full rounded-full overflow-hidden">
                        <img
                            :src="user.avatarUrl || defaultAvatarUrl"
                            alt="用户头像"
                            class="w-full h-full object-cover"
                        >
                    </div>
                    <!-- 头像上传按钮：完全独立定位，与图片容器平级 -->
                    <button
                        class="absolute -bottom-1 -right-1 z-50 w-9 h-9 md:w-11 md:h-11 rounded-full bg-black/70 text-white flex items-center justify-center
                    shadow-lg hover:bg-black/90 transition-all duration-300 border-2 border-white"
                        @click="openAvatarUploadModal"
                        title="更换头像"
                        style="position: absolute !important; z-index: 50 !important;"
                    >
                        <i class="iconfont icon-icon_camera text-sm md:text-base" style="font-size: 16px !important;"></i>
                    </button>
                </div>
            </div>
        </div>

        <!-- 4. 编辑选项列表（抖音风格卡片） -->
        <div class="flex-1 bg-white mt-4 rounded-t-2xl shadow-sm px-4 py-2">
            <!-- 个人信息编辑项 -->
            <div class="space-y-1 md:space-y-2 py-2">
                <!-- 昵称编辑 -->
                <div
                    class="flex items-center justify-between px-3 py-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                    @click="navigateToEdit('nickname')"
                >
                    <div class="flex items-center">
                        <i class="iconfont icon-user text-gray-500 text-xl mr-4"></i>
                        <div>
                            <p class="text-sm text-gray-500">昵称</p>
                            <p class="text-base text-gray-900 mt-0.5">{{ user.nickname || '未设置' }}</p>
                        </div>
                    </div>
                    <i class="iconfont icon-arrow-right text-gray-400 text-lg"></i>
                </div>

                <!-- 账号展示（不可编辑） -->
                <div class="flex items-center justify-between px-3 py-4 bg-gray-50 rounded-lg">
                    <div class="flex items-center">
                        <i class="iconfont icon-idcard text-gray-500 text-xl mr-4"></i>
                        <div>
                            <p class="text-sm text-gray-500">账号</p>
                            <p class="text-base text-gray-900 mt-0.5">@{{ user.username || 'unknown_user' }}</p>
                        </div>
                    </div>
                    <p class="text-sm text-gray-400">不可修改</p>
                </div>

                <!-- 签名编辑 -->
                <div
                    class="flex items-center justify-between px-3 py-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                    @click="navigateToEdit('signature')"
                >
                    <div class="flex items-center flex-1">
                        <i class="iconfont icon-pen text-gray-500 text-xl mr-4"></i>
                        <div class="flex-1">
                            <p class="text-sm text-gray-500">个性签名</p>
                            <p class="text-base text-gray-900 mt-0.5 line-clamp-1">{{ user.signature || '未设置个性签名' }}</p>
                        </div>
                    </div>
                    <i class="iconfont icon-arrow-right text-gray-400 text-lg ml-2"></i>
                </div>
            </div>

            <!-- 底部留白（适配移动端） -->
            <div class="h-20"></div>
        </div>

        <!-- 背景图上传模态框 -->
        <Modal v-model="showBgUploadModal" title="更换主页背景" @close="showBgUploadModal = false">
            <div class="p-2">
                <div class="aspect-video bg-gray-100 rounded-lg overflow-hidden mb-4">
                    <img
                        :src="user.bgUrl || defaultBgUrl"
                        alt="预览背景图"
                        class="w-full h-full object-cover"
                    >
                </div>
                <Uploader
                    accept="image/*"
                    @upload-success="handleBgUploadSuccess"
                    button-text="选择背景图"
                    class="w-full"
                />
            </div>
        </Modal>

        <!-- 头像上传模态框 -->
        <Modal v-model="showAvatarUploadModal" title="更换头像" @close="showAvatarUploadModal = false">
            <AvatarUploader
                :userId="user.id"
                @upload-success="handleAvatarUploadSuccess"
                @close="showAvatarUploadModal = false"
            />
        </Modal>

        <!-- 底部导航栏 -->
        <MobileBottomNav />
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useStore } from 'vuex'
import { useRoute, useRouter } from 'vue-router'
import axios from '@/api'
import { showToast } from '@/utils/toast'

// 组件引用
import Modal from '@/components/Modal.vue'
import AvatarUploader from '@/components/AvatarUploader.vue'
import Uploader from '@/components/Uploader.vue' // 通用文件上传组件
import MobileBottomNav from "@/components/MobileBottomNav.vue";

// 路由与状态管理
const router = useRouter()
const store = useStore()
const route = useRoute()

// 默认资源地址
const defaultAvatarUrl = '/images/default-avatar.jpg'
const defaultBgUrl = 'http://82.157.246.233/api/public/oss/files?fileKey=k2025-26i1q0Ga5wwxHKUkRW23xmb62PZgdFUl57v6O'

// 状态管理
const user = ref({
    id: null,
    username: '',
    nickname: '',
    phone: '',
    email: '',
    signature: '',
    avatarUrl: '',
    bgUrl: ''
})
const showBgUploadModal = ref(false)
const showAvatarUploadModal = ref(false)
const loading = ref(false)
// 1. 打开头像上传模态框
const openAvatarUploadModal = () => {
    // 显示头像上传模态框
    showAvatarUploadModal.value = true
}

// 2. 打开背景图上传模态框
const openBgUploadModal = () => {
    console.log('打开背景图上传模态框')
    // 显示背景图上传模态框
    showBgUploadModal.value = true
}
// 初始化用户信息
const fetchUserInfo = async () => {
    loading.value = true
    try {
        const userId = route.params.userId || store.state.user?.id
        const response = await axios.get(`/user/get/${userId}`)

        if (response.data.code === 200) {
            user.value = response.data.data
        } else {
            showToast('获取用户信息失败')
            await router.push(`/user/profile/${userId}`)
        }
    } catch (error) {
        console.error('获取用户信息失败:', error)
        showToast('网络错误，请稍后再试')
        await router.push(`/user/profile/${route.params.userId}`)
    } finally {
        loading.value = false
    }
}

// 背景图上传成功处理
const handleBgUploadSuccess = async (fileUrl) => {
    try {
        // 保存背景图地址到服务器
        const response = await axios.put('/user/updateInfo', {
            userId: user.value.id,
            bgUrl: fileUrl
        })

        if (response.data.code === 200) {
            user.value.bgUrl = fileUrl
            store.commit('updateUser', { bgUrl: fileUrl })
            showBgUploadModal.value = false
            showToast('背景图更新成功')
        } else {
            showToast('背景图保存失败')
        }
    } catch (error) {
        console.error('背景图上传失败:', error)
        showToast('网络错误，请稍后再试')
    }
}

// 头像上传成功处理
const handleAvatarUploadSuccess = (newAvatarUrl) => {
    user.value.avatarUrl = newAvatarUrl
    store.commit('updateUser', { avatarUrl: newAvatarUrl })
    showAvatarUploadModal.value = false
    showToast('头像更新成功')
}

// 跳转至具体编辑页面
const navigateToEdit = (type) => {
    const userId = user.value.id
    const routes = {
        nickname: `/user/edit/nickname/${userId}`,
        signature: `/user/edit/signature/${userId}`
    }

    router.push(routes[type] || `/quotes`)
}


// 返回上一页
const handleGoBack = () => {
    router.back()
}

// 页面挂载时初始化
onMounted(() => {
    // 验证是否为当前用户
    const currentUserId = String(store.state.user?.id)
    const targetUserId = String(route.params.userId)

    if (currentUserId !== targetUserId) {
        showToast('没有权限编辑他人资料')
        router.push(`/quotes`)
        return
    }

    fetchUserInfo()
})
</script>

<style scoped>
/* 基础样式优化 */
.iconfont {
    font-family: "iconfont" !important;
    font-size: 16px;
    font-style: normal;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
}

/* 模态框内容样式 */

/* 上传按钮样式 */

/* 列表项动画效果 */
.cursor-pointer {
    transition: all 0.2s ease;
}

.cursor-pointer:active {
    transform: scale(0.98);
}

/* 适配小屏幕设备 */
@media (max-width: 375px) {
    .h-48 {
        height: 160px !important;
    }

    .w-24, .h-24 {
        width: 80px !important;
        height: 80px !important;
    }

    .mt-\[-24px\] {
        margin-top: -20px !important;
    }
}

/* 适配大屏幕设备 */
@media (min-width: 768px) {
}


/* 3. 大屏设备适配（确保不同尺寸下都不遮挡） */
@media (min-width: 768px) {
    .md\:text-base {
        font-size: 1rem !important; /* 大屏图标放大，提升辨识度 */
    }
}

/* 4. 禁止头像图片层级覆盖按钮（兜底保障） */
.object-cover.z-0 {
    z-index: 0 !important; /* 明确图片层级0，按钮z-20可完全覆盖 */
}
</style>
