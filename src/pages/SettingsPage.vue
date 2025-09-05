<template>
    <div class="min-h-screen bg-white">
        <!-- 顶部导航 -->
        <div class="sticky top-0 z-10 bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between">
            <button class="w-8 h-8 flex items-center justify-center" @click="router.back()">
                <i class="iconfont icon-fanhui text-[30px] text-gray-900"></i>
            </button>
            <h1 class="text-lg font-bold text-gray-900">设置</h1>
            <div class="w-8 h-8"></div> <!-- 占位 -->
        </div>

        <!-- 设置列表 -->
        <div class="px-4 py-2">
            <!-- 账号设置 -->
            <div class="mb-4">
                <h2 class="text-xs text-gray-500 px-2 py-2">账号设置</h2>
                <div class="space-y-1">
                    <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg" @click="navigateToPrivacy">
                        <div class="flex items-center gap-3">
                            <div class="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-500">
                                <i class="iconfont icon-suo"></i>
                            </div>
                            <span class="text-sm text-gray-900">隐私设置</span>
                        </div>
                        <i class="iconfont icon-right text-gray-400"></i>
                    </div>
                    <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg"  @click="navigateToAccountSecurity">
                        <div class="flex items-center gap-3">
                            <div class="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-500">
                                <i class="iconfont icon-icon-lock"></i>
                            </div>
                            <span class="text-sm text-gray-900">账号安全</span>
                        </div>
                        <i class="iconfont icon-right text-gray-400"></i>
                    </div>
                </div>
            </div>

            <!-- 其他设置 -->
            <div>
                <h2 class="text-xs text-gray-500 px-2 py-2">其他设置</h2>
                <div class="space-y-1">
                    <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg" @click="developing">
                        <div class="flex items-center gap-3">
                            <div class="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-500">
                                <i class="iconfont icon-bangzhuyufankui"></i>
                            </div>
                            <span class="text-sm text-gray-900">帮助与反馈</span>
                        </div>
                    </div>
                    <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg" @click="developing">
                        <div class="flex items-center gap-3">
                            <div class="w-8 h-8 rounded-full bg-yellow-100 flex items-center justify-center text-yellow-600">
                                <i class="iconfont icon-guanyuwomen"></i>
                            </div>
                            <span class="text-sm text-gray-900">关于我们</span>
                        </div>
                    </div>
                </div>
            </div>

            <div class="mt-8 px-4">
                <button class="w-full py-3 text-red-500 font-medium text-sm border
                border-red-200 rounded-lg hover:bg-red-50 transition-colors"
                        @click="logout">
                    退出登录
                </button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { useAssistantStore } from '../store/assistantStore';
import { showToast } from '@/utils/toast'
import axios from '@/api'
const assistantStore = useAssistantStore();
const router = useRouter()
const store = useStore()
// 退出登录
const logout = async () => {
    try {
        // 调用后端退出接口
        await axios.post('/user/logout')
        if (assistantStore) {
            assistantStore.isVisible = false
            console.log('窗口状态',assistantStore.isVisible)
        }
        // 清除本地存储
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        localStorage.removeItem('refreshToken')
        sessionStorage.clear();

        // 重置axios请求头
        delete axios.defaults.headers.common['Authorization']
        delete axios.defaults.headers.common['X-User-Id']
        delete axios.defaults.headers.common['X-User-Role']

        // 重置Vuex状态
        await store.dispatch('logout')

        // 跳转到登录页
        await router.push('/')

    } catch (error) {
        console.error('退出登录失败:', error)
        // 即使API调用失败，也要清除本地状态
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        localStorage.removeItem('refreshToken')
        sessionStorage.clear();
        if (store) {
            await store.dispatch('logout')
        }
        if (assistantStore) {
            assistantStore.isVisible = false
        }
        await router.push('/')
    }
}

// 跳转到隐私设置页
const navigateToPrivacy = () => {
    router.push('/settings/privacy')
}
const developing = () => {
    showToast('功能开发中...')
}
// 新增：跳转到账号安全页（携带当前用户ID，便于权限判断）
const navigateToAccountSecurity = () => {
    const userId = store.state.user?.id
    router.push(`/settings/account-security/${userId}`)
}
</script>

<style scoped>
/* 列表项点击反馈 */
.bg-gray-50:active {
    background-color: #f3f4f6;
    transition: background-color 0.1s ease;
}
</style>
