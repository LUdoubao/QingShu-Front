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
                    <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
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
                    <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div class="flex items-center gap-3">
                            <div class="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-500">
                                <i class="iconfont icon-bangzhuyufankui"></i>
                            </div>
                            <span class="text-sm text-gray-900">帮助与反馈</span>
                        </div>
                    </div>
                    <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div class="flex items-center gap-3">
                            <div class="w-8 h-8 rounded-full bg-yellow-100 flex items-center justify-center text-yellow-600">
                                <i class="iconfont icon-guanyuwomen"></i>
                            </div>
                            <span class="text-sm text-gray-900">关于我们</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 退出登录（仅当前用户显示） -->
            <div v-if="isCurrentUser" class="mt-8 px-4">
                <button class="w-full py-3 text-red-500 font-medium text-sm border border-red-200 rounded-lg hover:bg-red-50 transition-colors">
                    退出登录
                </button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { computed } from 'vue'

const router = useRouter()
const store = useStore()

// 是否为当前用户
const isCurrentUser = computed(() => {
    // 根据实际路由参数判断，此处示例
    return store.state.user?.id === router.currentRoute.value.params.userId
})

// 跳转到隐私设置页
const navigateToPrivacy = () => {
    router.push('/settings/privacy')
}
</script>

<style scoped>
/* 列表项点击反馈 */
.bg-gray-50:active {
    background-color: #f3f4f6;
    transition: background-color 0.1s ease;
}
</style>
