<template>
    <!-- 账号安全PC端居中弹窗 -->
    <div
        v-if="modelValue"
        class="fixed inset-0 bg-black/50 z-40 flex justify-center items-center"
        @click="closeAccountSafeModal"
    >
        <!-- 弹窗主体：适配PC端样式，保留所有功能 -->
        <div
            class="bg-white rounded-lg max-w-lg w-full max-h-[80vh] overflow-y-auto z-60 shadow-lg transition-all duration-300"
            :class="{ 'opacity-100 scale-100': modelValue, 'opacity-0 scale-95': !modelValue }"
            @click.stop
        >
            <!-- 弹窗头部：关闭按钮 + 标题（替换原有返回导航） -->
            <div class="sticky top-0 z-10 bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between">
                <button class="w-8 h-8 flex items-center justify-center" @click="closeAccountSafeModal">
                    <i class="iconfont icon-guanbi text-[24px] text-gray-900"></i>
                </button>
                <h1 class="text-lg font-bold text-gray-900">账号安全</h1>
                <div class="w-8 h-8"></div> <!-- 占位保持布局对称 -->
            </div>

            <!-- 主体内容区：放入弹窗内，调整间距适配PC端 -->
            <div class="px-6 py-8">
                <!-- 2.1 用户头像 -->
                <div class="flex justify-center mb-4">
                    <img
                        :src="userAvatar"
                        alt="用户头像"
                        class="w-16 h-16 rounded-full object-cover border-2 border-gray-100"
                    >
                </div>

                <!-- 2.2 用户昵称 -->
                <div class="flex justify-center mb-1">
                    <h2 class="text-base font-medium text-gray-900">{{ userName }}</h2>
                </div>

                <!-- 2.3 用户账号（脱敏展示，示例：手机号/用户名） -->
                <div class="flex justify-center mb-10">
                    <p class="text-sm text-gray-500">@{{ formattedUserAccount }}</p>
                </div>

                <!-- 2.4 账号安全设置列表 -->
                <div class="space-y-1">
                    <!-- 邮箱设置（脱敏展示） -->
                    <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg" @click="handleOpenUpdateEmail">
                        <!-- 左侧：图标 + 文字 -->
                        <div class="flex items-center gap-3">
                            <div class="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-500">
                                <i class="iconfont icon-youxiang"></i>
                            </div>
                            <span class="text-sm text-gray-900">邮箱地址</span>
                        </div>
                        <!-- 右侧：脱敏邮箱 + 箭头（表示可进入编辑，此处仅展示） -->
                        <div class="flex items-center gap-2">
                            <span class="text-sm text-gray-900">{{ formattedEmail }}</span>
                            <i class="iconfont icon-right text-gray-400 text-xs"></i>
                        </div>
                    </div>

                    <!-- 密码设置 -->
                    <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg" @click="handleNavigateToChangePassword">
                        <div class="flex items-center gap-3">
                            <div class="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-500">
                                <i class="iconfont icon-xiugaimima"></i>
                            </div>
                            <span class="text-sm text-gray-900">修改密码</span>
                        </div>
                        <i class="iconfont icon-right text-gray-400 text-xs"></i>
                    </div>
                </div>
            </div>
        </div>
    </div>
    <!-- 引入修改邮箱PC端弹窗 -->
    <EmailFormModal v-model="showUpdateEmail" />
</template>

<script setup>
import { useRouter, useRoute } from 'vue-router'
import { useStore } from 'vuex'
import { computed, onMounted, ref, watch } from 'vue'
import axios from '@/api'
import EmailFormModal from "@/components/EmailFormModal.vue";

// 定义Props：控制账号安全弹窗显隐（由设置弹窗通过v-model控制）
const props = defineProps({
    modelValue: {
        type: Boolean,
        default: false
    }
})

// 定义Emits：更新弹窗显隐状态
const emit = defineEmits(['update:modelValue'])

// 路由与状态管理
const router = useRouter()
const store = useStore()

// 获取当前用户信息（从Vuex中获取，需确保用户状态已初始化）
const userInfo = computed(() => store.state.user || {})
const formattedEmail = ref('')
const showUpdateEmail = ref(false)

// 1. 基础信息（处理默认值）
const userAvatar = computed(() => {
    return userInfo.value.avatarUrl || '/images/default-avatar.jpg' // 默认头像路径
})
const userName = computed(() => {
    return userInfo.value.nickname || '未知用户'
})

const formattedUserAccount = computed(() => {
    return userInfo.value.username || '未设置'
})

// 打开修改邮箱弹窗：先关闭账号安全弹窗，再显示修改邮箱弹窗
const handleOpenUpdateEmail = () => {
    closeAccountSafeModal()

    showUpdateEmail.value = true
}
/**
 * 邮箱脱敏：保留前2位 + @ + 域名，中间用*代替（示例：zh***@163.com）
 * @param {string} email - 原始邮箱
 * @returns {string} 脱敏后邮箱
 */
const formatEmail = (email) => {
    if (!email) return '未绑定'
    return email
}

// 获取用户邮箱信息
const getEmail = async () => {
    if (userInfo.value.email && userInfo.value.email !== '') {
        formattedEmail.value = userInfo.value.email
    } else {
        try {
            const response = await axios.get(`/user/editGetEmail`)
            if (response.data.code === 200) {
                formattedEmail.value = response.data.data
                store.commit('updateUser', { email: response.data.data })
            } else {
                formattedEmail.value = ''
            }
        } catch (error) {
            console.error('获取邮箱失败:', error)
            formattedEmail.value = ''
        }
    }
}

// 跳转修改邮箱页面（先关闭弹窗，再跳转）
const handleNavigateToUpdateEmail = () => {
    closeAccountSafeModal()
    router.push({ name: 'UpdateEmail' }) // 指向独立页面路由
}

// 跳转修改密码页面（先关闭弹窗，再跳转）
const handleNavigateToChangePassword = () => {
    closeAccountSafeModal()
    router.push({ name: 'ChangePassword' }) // 匹配路由配置的name
}

// 关闭账号安全弹窗
const closeAccountSafeModal = () => {
    emit('update:modelValue', false)
}

// 初始化加载
onMounted(() => {
    console.log(props.modelValue)
    // 弹窗显示时加载邮箱数据
    if (props.modelValue) {
        getEmail()
    }
})

// 监听弹窗显隐状态，显示时刷新邮箱数据
watch(() => props.modelValue, (newVal) => {
    if (newVal) {
        getEmail()
    }
})
</script>

<style scoped>
/* 列表项点击反馈（仿抖音交互，保留原有样式） */
.bg-gray-50 {
    transition: background-color 0.15s ease;
}
.bg-gray-50:active {
    background-color: #f0f0f0; /* 点击时深色背景 */
}

/* PC端弹窗核心样式 */
.opacity-100 {
    opacity: 1;
    transform: scale(1);
}

.opacity-0 {
    opacity: 0;
    transform: scale(0.95);
}

.max-w-lg {
    max-width: 32rem; /* PC端合适宽度，与其他弹窗保持一致 */
}

.max-h-\[80vh\] {
    max-height: 80vh; /* 限制高度，超出可滚动 */
}

.overflow-y-auto {
    overflow-y: auto;
}

.shadow-lg {
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1);
}

.rounded-lg {
    border-radius: 0.5rem; /* 全圆角，贴合PC端视觉 */
}

/* 头像边框样式优化 */
.rounded-full {
    border-radius: 9999px !important;
}

/* 图标样式补充 */
.icon-guanbi {
    width: 24px;
    height: 24px;
}

.icon-youxiang, .icon-xiugaimima {
    width: 16px;
    height: 16px;
}

.icon-right {
    width: 12px;
    height: 12px;
}
</style>