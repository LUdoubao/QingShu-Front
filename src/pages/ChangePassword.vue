<template>
    <div class="min-h-screen bg-gray-50 flex flex-col">
        <!-- 顶部导航（系统统一样式：置顶+返回按钮） -->
        <div class="sticky top-0 z-10 bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between">
            <button
                class="w-8 h-8 flex items-center justify-center text-gray-900 hover:text-gray-600 transition-colors"
                @click="handleBack"
            >
                <i class="iconfont icon-fanhui1 text-[24px]"></i>
            </button>
            <h1 class="text-lg font-bold text-gray-900">修改密码</h1>
            <div class="w-8 h-8"></div> <!-- 右侧占位保持对称 -->
        </div>

        <!-- 主体内容（表单居中+系统间距） -->
        <div class="flex-1 flex items-start justify-center px-4 py-8">
            <div class="w-full max-w-md bg-white rounded-xl shadow-sm p-6">
                <!-- 修改密码表单 -->
                <form @submit.prevent="handleSubmit" class="space-y-6">
                    <!-- 1. 旧密码输入 -->
                    <div class="space-y-2">
                        <label for="oldPassword" class="block text-sm font-medium text-gray-700">
                            旧密码
                        </label>
                        <input
                            id="oldPassword"
                            type="password"
                            v-model="form.oldPassword"
                            placeholder="请输入当前密码"
                            class="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm"
                            @blur="validateOldPassword"
                            :class="errors.oldPassword ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''"
                        >
                        <p v-if="errors.oldPassword" class="text-xs text-red-500">
                            {{ errors.oldPassword }}
                        </p>
                    </div>

                    <!-- 2. 新密码输入 -->
                    <div class="space-y-2">
                        <label for="newPassword" class="block text-sm font-medium text-gray-700">
                            新密码
                        </label>
                        <input
                            id="newPassword"
                            type="password"
                            v-model="form.newPassword"
                            placeholder="8-20位，包含字母和数字"
                            class="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm"
                            @input="validateNewPassword"
                            @blur="validateNewPassword"
                            :class="errors.newPassword ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''"
                        >
                        <!-- 密码强度提示（增强用户体验） -->
                        <div v-if="form.newPassword.length > 0" class="flex items-center gap-2">
                            <div class="flex-1 h-1 bg-gray-200 rounded-full overflow-hidden">
                                <div
                                    class="h-full rounded-full transition-all duration-300"
                                    :class="getPasswordStrengthClass()"
                                ></div>
                            </div>
                            <span class="text-xs text-gray-500">
                                {{ getPasswordStrengthText() }}
                            </span>
                        </div>
                        <p v-if="errors.newPassword" class="text-xs text-red-500">
                            {{ errors.newPassword }}
                        </p>
                    </div>

                    <!-- 3. 确认新密码输入（前端新增，防止输入错误） -->
                    <div class="space-y-2">
                        <label for="confirmNewPassword" class="block text-sm font-medium text-gray-700">
                            确认新密码
                        </label>
                        <input
                            id="confirmNewPassword"
                            type="password"
                            v-model="form.confirmNewPassword"
                            placeholder="请再次输入新密码"
                            class="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm"
                            @input="validateConfirmPassword"
                            @blur="validateConfirmPassword"
                            :class="errors.confirmNewPassword ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''"
                        >
                        <p v-if="errors.confirmNewPassword" class="text-xs text-red-500">
                            {{ errors.confirmNewPassword }}
                        </p>
                    </div>

                    <!-- 提交按钮 -->
                    <button
                        type="submit"
                        class="w-full py-2.5 bg-blue-500 text-white rounded-lg font-medium text-sm hover:bg-blue-600 transition-colors disabled:bg-blue-300 disabled:cursor-not-allowed"
                        :disabled="isSubmitting || !isFormValid"
                    >
                        <span v-if="!isSubmitting">确认修改</span>
                        <span v-if="isSubmitting" class="flex items-center justify-center gap-1.5">
                            <div class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            提交中...
                        </span>
                    </button>
                </form>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import axios from '@/api'
import { showToast } from '@/utils/toast'
import { useAssistantStore } from '../store/assistantStore';

const assistantStore = useAssistantStore();
// 路由与状态管理
const router = useRouter()
const store = useStore()

// 1. 表单数据
const form = reactive({
    oldPassword: '',    // 旧密码（对应后端oldPassword）
    newPassword: '',    // 新密码（对应后端newPassword）
    confirmNewPassword: '' // 确认新密码（前端新增）
})

// 2. 状态管理
const errors = reactive({
    oldPassword: '',
    newPassword: '',
    confirmNewPassword: ''
})
const isSubmitting = ref(false) // 提交中状态（防止重复提交）

// 3. 登录状态校验（进入页面先判断是否登录）
const checkLoginStatus = () => {
    const isLogin = !!store.state.user?.id || !!localStorage.getItem('token')
    if (!isLogin) {
        showToast('请先登录')
        router.push('/login')
        return false
    }
    return true
}

// 4. 前端验证逻辑（与后端规则完全对齐）
// 4.1 验证旧密码
const validateOldPassword = () => {
    if (!form.oldPassword.trim()) {
        errors.oldPassword = '请输入旧密码'
    } else {
        errors.oldPassword = ''
    }
}

// 4.2 验证新密码（匹配后端：8-20位+字母+数字）
const validateNewPassword = () => {
    const newPwd = form.newPassword.trim()
    if (!newPwd) {
        errors.newPassword = '请输入新密码'
    } else if (newPwd.length < 8 || newPwd.length > 20) {
        errors.newPassword = '新密码需为8-20位'
    } else if (!/^(?=.*[A-Za-z])(?=.*\d)/.test(newPwd)) {
        errors.newPassword = '新密码需包含字母和数字'
    } else if (newPwd === form.oldPassword.trim()) {
        errors.newPassword = '新密码不能与旧密码相同'
    } else {
        errors.newPassword = ''
    }
    // 联动验证确认密码
    validateConfirmPassword()
}

// 4.3 验证确认新密码
const validateConfirmPassword = () => {
    const confirmPwd = form.confirmNewPassword.trim()
    if (!confirmPwd) {
        errors.confirmNewPassword = '请确认新密码'
    } else if (confirmPwd !== form.newPassword.trim()) {
        errors.confirmNewPassword = '两次输入的密码不一致'
    } else {
        errors.confirmNewPassword = ''
    }
}

// 5. 密码强度提示（增强体验，非强制）
const getPasswordStrengthClass = () => {
    const newPwd = form.newPassword.trim()
    if (newPwd.length < 10 || !/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)/.test(newPwd)) {
        return 'bg-red-500 w-1/3' // 弱
    } else if (newPwd.length < 12 || !/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[!@#$%^&*])/.test(newPwd)) {
        return 'bg-yellow-500 w-2/3' // 中
    } else {
        return 'bg-green-500 w-full' // 强
    }
}

const getPasswordStrengthText = () => {
    const newPwd = form.newPassword.trim()
    if (newPwd.length < 10 || !/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)/.test(newPwd)) {
        return '弱'
    } else if (newPwd.length < 12 || !/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[!@#$%^&*])/.test(newPwd)) {
        return '中'
    } else {
        return '强'
    }
}

// 6. 表单整体校验（提交前触发）
const isFormValid = computed(() => {
    // 先执行全量校验
    validateOldPassword()
    validateNewPassword()
    validateConfirmPassword()
    // 所有错误为空则表单有效
    return Object.values(errors).every(err => err === '')
})

// 7. 提交修改（调用后端接口）
const handleSubmit = async () => {
    if (!checkLoginStatus()) return
    if (!isFormValid.value) return

    isSubmitting.value = true
    try {
        const response = await axios.post('/user/password', {
            oldPassword: form.oldPassword.trim(), // 对应后端PasswordChangeDto的oldPassword
            newPassword: form.newPassword.trim()  // 对应后端PasswordChangeDto的newPassword
        })

        // 后端返回success=true则修改成功（匹配后端返回格式）
        if (response.data.success) {
            showToast('密码修改成功，请重新登录')
            await logout()
        }
    } catch (error) {
        showToast(error.response?.data?.message || '密码修改失败')
    } finally {
        isSubmitting.value = false
    }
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
// 8. 返回上一页
const handleBack = () => {
    router.back()
}

// 9. 页面初始化：校验登录状态
checkLoginStatus()
</script>

<style scoped>
/* 加载动画 */
@keyframes spin {
    to { transform: rotate(360deg); }
}
.animate-spin {
    animation: spin 1s linear infinite;
}

/* 表单输入框交互优化 */
input:focus {
    outline: none;
}

/* 适配移动端软键盘 */
@media (max-height: 500px) {
    .py-8 {
        padding-top: 2rem !important;
        padding-bottom: 2rem !important;
    }
}
</style>
