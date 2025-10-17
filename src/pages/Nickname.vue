<template>
    <div class="min-h-screen bg-gray-50 flex flex-col">
        <!-- 1. 顶部导航栏（与编辑主页风格统一，保留返回按钮） -->
        <div class="fixed top-0 left-0 right-0 z-30 flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200">
            <!-- 返回按钮（功能与编辑主页一致） -->
            <button
                class="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-800 hover:bg-gray-200 transition-colors"
                @click="handleGoBack"
            >
                <i class="iconfont icon-fanhui1 text-lg"></i>
            </button>

            <!-- 页面标题 -->
            <h1 class="text-gray-900 text-lg font-medium">修改昵称</h1>

            <!-- 右侧占位（与返回按钮对称，保持布局平衡） -->
            <div class="w-10 h-10"></div>
        </div>

        <!-- 2. 主内容区（顶部留白适配固定导航） -->
        <div class="flex-1 pt-16 px-4 pb-20">
            <div class="max-w-md mx-auto bg-white rounded-xl shadow-sm p-6 mt-4">
                <!-- 昵称说明 -->
                <p class="text-sm text-gray-500 mb-4">
                    昵称将展示在你的主页和作品中，最多可输入16个字符
                </p>

                <!-- 昵称显示/编辑区域 -->
                <div class="relative">
                    <!-- 非编辑状态：显示当前昵称 -->
                    <div
                        v-if="!editingNickname"
                        class="w-full py-3 px-4 bg-gray-50 rounded-lg border border-gray-200 cursor-pointer hover:bg-gray-100 transition-colors"
                        @click="toggleEditNickname"
                    >
                        <p class="text-gray-900">{{ user.nickname || '未设置昵称' }}</p>
                    </div>

                    <!-- 编辑状态：显示输入框 -->
                    <div v-else class="flex items-center gap-2">
                        <input
                            v-model="editedNickname"
                            type="text"
                            maxlength="16"
                            placeholder="请输入昵称"
                            class="flex-1 py-3 px-4 bg-gray-50 rounded-lg border border-gray-200 focus:border-red-500 focus:outline-none transition-colors"
                            @keyup.enter="toggleEditNickname"
                        >
                        <!-- 加载状态：替换保存按钮 -->
                        <button
                            v-if="loading"
                            class="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center text-gray-500"
                            disabled
                        >
                            <i class="iconfont icon-jiazai animate-spin"></i>
                        </button>

                        <!-- 保存按钮 -->
                        <button
                            v-else
                            class="w-12 h-12 rounded-lg bg-red-500 flex items-center justify-center text-white hover:bg-red-600 transition-colors"
                            @click="toggleEditNickname"
                        >
                            <i class="iconfont icon-duigou"></i>
                        </button>
                    </div>
                </div>

                <!-- 错误提示 -->
                <p v-if="errorMsg" class="mt-3 text-xs text-red-500">{{ errorMsg }}</p>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useStore } from 'vuex'
import { useRouter, useRoute } from 'vue-router'
import axios from '@/api'
import { showToast } from '@/utils/toast'

// 路由与状态管理
const router = useRouter()
const store = useStore()
const route = useRoute()

// 状态定义
const user = ref({ nickname: '' }) // 用户信息（仅需昵称字段）
const editingNickname = ref(false) // 编辑状态切换
const editedNickname = ref('') // 编辑中的昵称
const loading = ref(false) // 提交加载状态
const errorMsg = ref('') // 错误提示

// 1. 复用昵称修改方法（保留原逻辑，新增验证和加载状态）
const toggleEditNickname = async () => {
    // 清空错误提示
    errorMsg.value = ''

    // 进入编辑状态：初始化输入框值
    if (!editingNickname.value) {
        editedNickname.value = user.value.nickname || ''
        editingNickname.value = !editingNickname.value
        // 输入框自动聚焦（需配合nextTick，可选优化）
        setTimeout(() => {
            document.querySelector('input[placeholder="请输入昵称"]')?.focus()
        }, 100)
        return
    }

    // 退出编辑状态：验证并提交
    if (editingNickname.value) {
        // 1. 表单验证
        const nicknameTrim = editedNickname.value.trim()
        if (!nicknameTrim) {
            errorMsg.value = '昵称不能为空'
            return
        }
        if (nicknameTrim.length > 16) {
            errorMsg.value = '昵称不能超过16个字符'
            return
        }
        if (nicknameTrim === user.value.nickname) {
            // 昵称未修改，直接退出编辑状态
            editingNickname.value = !editingNickname.value
            return
        }

        // 2. 提交请求（带加载状态）
        loading.value = true
        try {
            const userId = route.params.userId || store.state.user?.id
            const response = await axios.post('/user/updateInfo', {
                userId,
                nickname: nicknameTrim
            })

            if (response.data.code === 200) {
                // 更新本地和全局状态
                user.value.nickname = nicknameTrim
                store.commit('updateUser', { nickname: nicknameTrim })
                showToast('更新昵称成功')
                // 提交成功后退出编辑状态
                editingNickname.value = !editingNickname.value

                handleGoBack()
            } else {
                throw new Error(response.data.message || '更新失败')
            }
        } catch (error) {
            showToast(error.response.data.message || '更新昵称失败，请稍后再试')
            console.error('更新昵称失败:', error)
        } finally {
            loading.value = false
        }
    }
}

// 2. 返回上一页（与编辑主页逻辑一致）
const handleGoBack = () => {
    router.back()
}

// 3. 页面挂载：初始化用户昵称
const fetchUserNickname = async () => {
    try {
        const userId = route.params.userId || store.state.user?.id
        const response = await axios.get(`/user/get/${userId}`)

        if (response.data.code === 200) {
            user.value.nickname = response.data.data.nickname || ''
        } else {
            showToast('获取用户信息失败')
            handleGoBack()
        }
    } catch (error) {
        console.error('获取用户昵称失败:', error)
        showToast('网络错误，请稍后再试')
        handleGoBack()
    }
}

// 页面挂载时初始化
onMounted(() => {
    // 验证权限（与编辑主页一致：仅当前用户可修改）
    const currentUserId = String(store.state.user?.id)
    const targetUserId = String(route.params.userId)
    if (currentUserId !== targetUserId) {
        showToast('没有权限修改他人昵称')
        handleGoBack()
        return
    }

    fetchUserNickname()
})
</script>

<style scoped>
/* 基础样式（与编辑主页复用） */
.iconfont {
    font-family: "iconfont" !important;
    font-size: 16px;
    font-style: normal;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
}

/* 加载动画 */
@keyframes spin {
    to { transform: rotate(360deg); }
}
.animate-spin {
    animation: spin 1s linear infinite;
}

/* 输入框聚焦样式优化 */
input:focus {
    box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.2);
}

/* 适配小屏幕 */
@media (max-width: 375px) {
    .max-w-md {
        max-width: 100%;
    }
    .p-6 {
        padding: 4px;
    }
}
</style>
