<template>
    <div class="min-h-screen bg-white">
        <!-- 顶部导航 -->
        <div class="sticky top-0 z-10 bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between">
            <button class="w-8 h-8 flex items-center justify-center" @click="router.back()">
                <i class="iconfont icon-fanhui1 text-[30px] text-gray-900"></i>
            </button>
            <h1 class="text-lg font-bold text-gray-900">隐私设置</h1>
            <div class="w-8 h-8"></div> <!-- 占位 -->
        </div>

        <!-- 隐私设置内容 -->
        <div class="px-4 py-6 space-y-8">
            <!-- 个人主页可见性 -->
            <div class="privacy-section">
                <h3 class="text-base font-medium text-gray-900 mb-4">个人主页可见性</h3>
                <div class="space-y-2">
                    <label class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                        <input
                            type="radio"
                            v-model.number="profileVisibility"
                            value="1"
                            class="w-4 h-4 text-red-500 focus:ring-red-500"
                        >
                        <div class="ml-3">
                            <div class="font-medium text-gray-900 text-sm">公开</div>
                            <div class="text-xs text-gray-500 mt-0.5">所有人可以查看你的个人主页</div>
                        </div>
                    </label>
                    <label class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                        <input
                            type="radio"
                            v-model.number="profileVisibility"
                            value="2"
                            class="w-4 h-4 text-red-500 focus:ring-red-500"
                        >
                        <div class="ml-3">
                            <div class="font-medium text-gray-900 text-sm">仅互关</div>
                            <div class="text-xs text-gray-500 mt-0.5">只有与你相互关注的人可以查看</div>
                        </div>
                    </label>
                    <label class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                        <input
                            type="radio"
                            v-model.number="profileVisibility"
                            value="3"
                            class="w-4 h-4 text-red-500 focus:ring-red-500"
                        >
                        <div class="ml-3">
                            <div class="font-medium text-gray-900 text-sm">私密</div>
                            <div class="text-xs text-gray-500 mt-0.5">只有你自己可以查看</div>
                        </div>
                    </label>
                </div>
            </div>

            <!-- 作品列表可见性 -->
            <div class="privacy-section">
                <h3 class="text-base font-medium text-gray-900 mb-4">作品列表可见性</h3>
                <div class="space-y-2">
                    <label class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                        <input
                            type="radio"
                            v-model.number="workVisibility"
                            value="1"
                            class="w-4 h-4 text-red-500 focus:ring-red-500"
                        >
                        <div class="ml-3">
                            <div class="font-medium text-gray-900 text-sm">公开</div>
                            <div class="text-xs text-gray-500 mt-0.5">所有人可以查看你的作品列表</div>
                        </div>
                    </label>
                    <label class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                        <input
                            type="radio"
                            v-model.number="workVisibility"
                            value="2"
                            class="w-4 h-4 text-red-500 focus:ring-red-500"
                        >
                        <div class="ml-3">
                            <div class="font-medium text-gray-900 text-sm">仅互关</div>
                            <div class="text-xs text-gray-500 mt-0.5">只有与你相互关注的人可以查看</div>
                        </div>
                    </label>
                    <label class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                        <input
                            type="radio"
                            v-model.number="workVisibility"
                            value="3"
                            class="w-4 h-4 text-red-500 focus:ring-red-500"
                        >
                        <div class="ml-3">
                            <div class="font-medium text-gray-900 text-sm">私密</div>
                            <div class="text-xs text-gray-500 mt-0.5">只有你自己可以查看</div>
                        </div>
                    </label>
                </div>
            </div>

            <!-- 关注列表可见性 -->
            <div class="privacy-section">
                <h3 class="text-base font-medium text-gray-900 mb-4">关注列表可见性</h3>
                <div class="space-y-2">
                    <label class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                        <input
                            type="radio"
                            v-model.number="followingVisibility"
                            value="1"
                            class="w-4 h-4 text-red-500 focus:ring-red-500"
                        >
                        <div class="ml-3">
                            <div class="font-medium text-gray-900 text-sm">公开</div>
                            <div class="text-xs text-gray-500 mt-0.5">所有人可以查看你的关注列表</div>
                        </div>
                    </label>
                    <label class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                        <input
                            type="radio"
                            v-model.number="followingVisibility"
                            value="2"
                            class="w-4 h-4 text-red-500 focus:ring-red-500"
                        >
                        <div class="ml-3">
                            <div class="font-medium text-gray-900 text-sm">仅互关</div>
                            <div class="text-xs text-gray-500 mt-0.5">只有与你相互关注的人可以查看</div>
                        </div>
                    </label>
                    <label class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                        <input
                            type="radio"
                            v-model.number="followingVisibility"
                            value="3"
                            class="w-4 h-4 text-red-500 focus:ring-red-500"
                        >
                        <div class="ml-3">
                            <div class="font-medium text-gray-900 text-sm">私密</div>
                            <div class="text-xs text-gray-500 mt-0.5">只有你自己可以查看</div>
                        </div>
                    </label>
                </div>
            </div>

            <!-- 粉丝列表可见性 -->
            <div class="privacy-section">
                <h3 class="text-base font-medium text-gray-900 mb-4">粉丝列表可见性</h3>
                <div class="space-y-2">
                    <label class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                        <input
                            type="radio"
                            v-model.number="followerVisibility"
                            value="1"
                            class="w-4 h-4 text-red-500 focus:ring-red-500"
                        >
                        <div class="ml-3">
                            <div class="font-medium text-gray-900 text-sm">公开</div>
                            <div class="text-xs text-gray-500 mt-0.5">所有人可以查看你的粉丝列表</div>
                        </div>
                    </label>
                    <label class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                        <input
                            type="radio"
                            v-model.number="followerVisibility"
                            value="2"
                            class="w-4 h-4 text-red-500 focus:ring-red-500"
                        >
                        <div class="ml-3">
                            <div class="font-medium text-gray-900 text-sm">仅互关</div>
                            <div class="text-xs text-gray-500 mt-0.5">只有与你相互关注的人可以查看</div>
                        </div>
                    </label>
                    <label class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                        <input
                            type="radio"
                            v-model.number="followerVisibility"
                            value="3"
                            class="w-4 h-4 text-red-500 focus:ring-red-500"
                        >
                        <div class="ml-3">
                            <div class="font-medium text-gray-900 text-sm">私密</div>
                            <div class="text-xs text-gray-500 mt-0.5">只有你自己可以查看</div>
                        </div>
                    </label>
                </div>
            </div>
            <!-- 私信接收范围 -->
            <div class="privacy-section">
                <h3 class="text-base font-medium text-gray-900 mb-4">私信接收范围</h3>
                <div class="space-y-2">
                    <label class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                        <input
                            type="radio"
                            v-model.number="chatVisibility"
                            value="1"
                            class="w-4 h-4 text-red-500 focus:ring-red-500"
                        >
                        <div class="ml-3">
                            <div class="font-medium text-gray-900 text-sm">公开</div>
                            <div class="text-xs text-gray-500 mt-0.5">所有人可以发送</div>
                        </div>
                    </label>
                    <label class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                        <input
                            type="radio"
                            v-model.number="chatVisibility"
                            value="2"
                            class="w-4 h-4 text-red-500 focus:ring-red-500"
                        >
                        <div class="ml-3">
                            <div class="font-medium text-gray-900 text-sm">仅互关</div>
                            <div class="text-xs text-gray-500 mt-0.5">只有与你相互关注的人可以发送</div>
                        </div>
                    </label>
                    <label class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                        <input
                            type="radio"
                            v-model.number="chatVisibility"
                            value="4"
                            class="w-4 h-4 text-red-500 focus:ring-red-500"
                        >
                        <div class="ml-3">
                            <div class="font-medium text-gray-900 text-sm">仅关注</div>
                            <div class="text-xs text-gray-500 mt-0.5">只有关注你的人可以发送</div>
                        </div>
                    </label>
                    <label class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                        <input
                            type="radio"
                            v-model.number="chatVisibility"
                            value="3"
                            class="w-4 h-4 text-red-500 focus:ring-red-500"
                        >
                        <div class="ml-3">
                            <div class="font-medium text-gray-900 text-sm">私密</div>
                            <div class="text-xs text-gray-500 mt-0.5">不允许任何人发送</div>
                        </div>
                    </label>
                </div>
            </div>
            <!-- 保存按钮 -->
            <button
                class="w-full bg-red-500 text-white py-3 px-4 rounded-lg font-medium hover:bg-red-600 transition-colors mt-4"
                @click="savePrivacySettings"
                :disabled="privacyLoading"
            >
                <span v-if="privacyLoading">保存中...</span>
                <span v-else>保存设置</span>
            </button>
        </div>
    </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { ref, onMounted } from 'vue'
import axios from '@/api'
import { showToast } from '@/utils/toast'

const router = useRouter()
const store = useStore()

// 隐私设置状态（保留原有）
const followingVisibility = ref(1)
const followerVisibility = ref(1)
const profileVisibility = ref(1)
const workVisibility = ref(1)
const chatVisibility = ref(1)
const privacyLoading = ref(false)

// 加载现有隐私设置
const fetchPrivacySettings = async () => {
    try {
        const response = await axios.get(`/user/privacy/settings`)
        if (response.data.code === 200) {
            const data = response.data.data
            followingVisibility.value = data.followingVisibility || 1
            followerVisibility.value = data.followerVisibility || 1
            profileVisibility.value = data.profileVisibility || 1
            workVisibility.value = data.workVisibility || 1
            chatVisibility.value = data.chatVisibility || 1
        }
    } catch (error) {
        console.error('获取隐私设置失败:', error)
        showToast('获取隐私设置失败')
    }
}

// 保存隐私设置（保留原有逻辑）
const savePrivacySettings = async () => {
    privacyLoading.value = true
    try {
        const userId = store.state.user?.id
        if (!userId) return

        const response = await axios.post('/user/privacy/update', {
            followingVisibility: Number(followingVisibility.value),
            followerVisibility: Number(followerVisibility.value),
            profileVisibility: Number(profileVisibility.value),
            workVisibility: Number(workVisibility.value),
            chatVisibility: Number(chatVisibility.value)
        })

        if (response.data.code === 200) {
            showToast('隐私设置保存成功')
            router.back() // 保存后返回上一页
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

// 初始化加载
onMounted(() => {
    fetchPrivacySettings()
})
</script>

<style scoped>
/* 单选框选中状态样式优化 */
input[type="radio"]:checked + div .font-medium {
    color: #ef4444; /* 抖音红色 */
}

/* 选项卡 hover 效果 */
label:hover {
    border-color: #fecdd3; /* 浅红色边框 */
}
</style>
