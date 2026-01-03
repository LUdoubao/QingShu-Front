<template>
    <!-- 蒙层：点击关闭弹窗，PC端半透明背景，居中布局容器 -->
    <div
        v-if="modelValue"
        class="fixed inset-0 bg-black/50 z-40 flex justify-center items-center"
        @click="handleMaskClick"
    >
        <!-- 设置弹窗：PC端居中显示，固定最大宽度，带阴影和全圆角 -->
        <div
            class="bg-white rounded-lg max-w-md w-full max-h-[80vh] overflow-y-auto z-50 shadow-lg transition-all duration-300"
            :class="{ 'opacity-100 scale-100': modelValue, 'opacity-0 scale-95': !modelValue }"
            @click.stop
        >
            <!-- 弹窗顶部：关闭按钮 + 标题 -->
            <div class="sticky top-0 z-10 bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between">
                <button class="w-8 h-8 flex items-center justify-center" @click="closePopup">
                    <i class="iconfont icon-guanbi text-lg text-gray-900"></i>
                </button>
                <h1 class="text-lg font-bold text-gray-900">设置</h1>
                <div class="w-8 h-8"></div> <!-- 占位 -->
            </div>

            <!-- 设置列表：复用原有内容，适配居中弹窗 -->
            <div class="px-4 py-2 pb-6">
                <!-- 账号设置 -->
                <div class="mb-4">
                    <h2 class="text-xs text-gray-500 px-2 py-2">账号设置</h2>
                    <div class="space-y-1">
                        <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg"  @click="handleOpenPrivacy">
                            <div class="flex items-center gap-3">
                                <div class="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-500">
                                    <i class="iconfont icon-suo"></i>
                                </div>
                                <span class="text-sm text-gray-900">隐私设置</span>
                            </div>
                            <i class="iconfont icon-right text-gray-400"></i>
                        </div>
                        <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg"  @click="handleOpenAccountSafe">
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

                <!-- 退出登录按钮 -->
                <div class="mt-8 px-4">
                    <button class="w-full py-3 text-red-500 font-medium text-sm border
                border-red-200 rounded-lg hover:bg-red-50 transition-colors"
                            @click="logout">
                        退出登录
                    </button>
                </div>
            </div>
        </div>
    </div>
    <!-- 引入隐私设置PC端弹窗 -->
    <PrivacySettingsModal v-model="showPrivacy" />
    <!-- 引入账号安全PC端弹窗 -->
    <AccountSecurityModal v-model="showAccountSafe" />
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { useAssistantStore } from '../store/assistantStore';
import { showToast } from '@/utils/toast'
import axios from '@/api'
import PrivacySettingsModal from "@/components/PrivacySettingsModal.vue";
import {ref} from "vue";
import AccountSecurityModal from "@/components/AccountSecurityModal.vue";

const showAccountSafe = ref(false)
const showPrivacy = ref(false)
// 定义Props：控制弹窗显隐（v-model绑定）
const props = defineProps({
    modelValue: {
        type: Boolean,
        default: false
    }
})

// 定义Emits：更新弹窗显隐状态
const emit = defineEmits(['update:modelValue'])

const assistantStore = useAssistantStore();
const router = useRouter()
const store = useStore()

// 关闭弹窗
const closePopup = () => {
    emit('update:modelValue', false)
}

// 点击蒙层关闭弹窗
const handleMaskClick = () => {
    closePopup()
}
// 打开隐私弹窗：先关闭设置弹窗，再显示隐私弹窗
const handleOpenPrivacy = () => {
    closePopup()
    showPrivacy.value = true
}
// 打开账号安全弹窗：先关闭设置弹窗，再显示账号安全弹窗
const handleOpenAccountSafe = () => {
    closePopup()
    showAccountSafe.value = true
}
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

        // 关闭弹窗后跳转到登录页
        closePopup()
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
        // 关闭弹窗后跳转到登录页
        closePopup()
        await router.push('/')
    }
}


// 功能开发中提示
const developing = () => {
    showToast('功能开发中...')
}

// 跳转到账号安全页（携带当前用户ID，跳转前关闭弹窗）
const navigateToAccountSecurity = () => {
    closePopup()
    const userId = store.state.user?.id
    router.push(`/settings/account-security/${userId}`)
}
</script>

<style scoped>
/* PC端弹窗过渡动画：淡入淡出 + 轻微缩放，更符合PC端交互 */
.opacity-100 {
    opacity: 1;
    transform: scale(1);
}

.opacity-0 {
    opacity: 0;
    transform: scale(0.95);
}

/* 列表项点击反馈 */
.bg-gray-50:active {
    background-color: #f3f4f6;
    transition: background-color 0.1s ease;
}

/* PC端弹窗样式优化 */
.rounded-lg {
    border-radius: 0.5rem;
}

.max-w-md {
    max-width: 28rem; /* 适配PC端弹窗宽度，可根据需求调整 */
}

.shadow-lg {
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1);
}

.max-h-\[80vh\] {
    max-height: 80vh;
}

.overflow-y-auto {
    overflow-y: auto;
}

.w-full {
    width: 100%;
}
</style>