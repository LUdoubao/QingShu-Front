<template>
    <div class="min-h-screen bg-gray-50 flex flex-col">
        <!-- 1. 顶部导航栏（与昵称修改页、编辑主页风格统一） -->
        <div class="fixed top-0 left-0 right-0 z-30 flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200">
            <!-- 返回按钮（功能、样式与昵称修改页完全一致） -->
            <button
                class="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-800 hover:bg-gray-200 transition-colors"
                @click="handleGoBack"
            >
                <i class="iconfont icon-fanhui1 text-lg"></i>
            </button>

            <!-- 页面标题（对应个性签名功能） -->
            <h1 class="text-gray-900 text-lg font-medium">修改个性签名</h1>

            <!-- 右侧占位（保持布局对称，与返回按钮宽度一致） -->
            <div class="w-10 h-10"></div>
        </div>

        <!-- 2. 主内容区（顶部留白适配固定导航，核心功能区） -->
        <div class="flex-1 pt-16 px-4 pb-20">
            <div class="max-w-md mx-auto bg-white rounded-xl shadow-sm p-6 mt-4">
                <!-- 个性签名专属提示描述（新增：明确用途、格式、字数限制） -->
                <div class="mb-4 text-sm text-gray-500 space-y-1">
                    <p>• 个性签名将展示在你的主页个人信息区，体现个人风格</p>
                    <p>• 最多可输入100个字符，支持换行显示（Enter键换行）</p>
                    <p>• 建议避免包含违规、敏感内容，保持积极健康的表达</p>
                </div>

                <!-- 签名显示/编辑区域（适配多行文本特性） -->
                <div class="relative">
                    <!-- 非编辑状态：显示当前签名（支持多行换行） -->
                    <div
                        v-if="!editingSignature"
                        class="w-full py-3 px-4 bg-gray-50 rounded-lg border border-gray-200 cursor-pointer hover:bg-gray-100 transition-colors min-h-[80px] flex items-start p-4"
                        @click="toggleEditSignature"
                    >
                        <p class="text-gray-900 whitespace-pre-wrap">
                            {{ user.signature || '未设置个性签名，点击此处添加' }}
                        </p>
                    </div>

                    <!-- 编辑状态：显示多行文本框（适配签名多行需求） -->
                    <div v-else class="flex flex-col gap-3">
                        <textarea
                            v-model="editedSignature"
                            maxlength="100"
                            placeholder="请输入个性签名（支持Enter键换行，最多100字符）"
                            class="flex-1 py-3 px-4 bg-gray-50 rounded-lg border border-gray-200 focus:border-red-500 focus:outline-none transition-colors min-h-[80px] resize-none"
                            @keyup.enter.prevent="handleTextareaEnter"
                        ></textarea>

                        <!-- 字符计数（新增：实时显示已输入字符数） -->
                        <p class="text-right text-xs text-gray-400">
                            {{ editedSignature.length }}/100
                        </p>

                        <!-- 操作按钮区（加载/保存按钮，与昵称页风格统一） -->
                        <div class="flex justify-end">
                            <button
                                v-if="loading"
                                class="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center text-gray-500"
                                disabled
                            >
                                <i class="iconfont icon-jiazai animate-spin"></i>
                            </button>

                            <button
                                v-else
                                class="w-12 h-12 rounded-lg bg-red-500 flex items-center justify-center text-white hover:bg-red-600 transition-colors"
                                @click="toggleEditSignature"
                            >
                                <i class="iconfont icon-duigou"></i>
                            </button>
                        </div>
                    </div>
                </div>

                <!-- 错误提示（位置、样式与昵称页一致） -->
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

// 路由与状态管理（逻辑与昵称修改页一致）
const router = useRouter()
const store = useStore()
const route = useRoute()

// 状态定义（适配个性签名特性：支持多行、字符计数）
const user = ref({ signature: '' }) // 用户信息（仅需签名字段）
const editingSignature = ref(false) // 签名编辑状态切换
const editedSignature = ref('') // 编辑中的签名内容
const loading = ref(false) // 提交加载状态（防止重复提交）
const errorMsg = ref('') // 错误提示信息

// 1. 复用个性签名修改方法（保留原核心逻辑，新增验证、字符限制、加载状态）
const toggleEditSignature = async () => {
    // 清空上一次的错误提示
    errorMsg.value = ''

    // 进入编辑状态：初始化文本框值（保留原签名换行格式）
    if (!editingSignature.value) {
        editedSignature.value = user.value.signature || ''
        editingSignature.value = !editingSignature.value
        // 文本框自动聚焦（优化用户体验）
        setTimeout(() => {
            document.querySelector('textarea[placeholder*="个性签名"]')?.focus()
        }, 100)
        return
    }

    // 退出编辑状态：验证并提交签名
    if (editingSignature.value) {
        // 1. 表单验证（针对签名特性补充规则）
        const signatureTrim = editedSignature.value.trim()
        // 可选：允许空签名（若业务允许，可删除此判断）
        // if (!signatureTrim) {
        //     errorMsg.value = '个性签名不能为空'
        //     return
        // }
        // 字符数限制（与textarea maxlength保持一致）
        if (signatureTrim.length > 100) {
            errorMsg.value = '个性签名不能超过100个字符'
            return
        }
        // 签名未修改时，直接退出编辑状态
        if (signatureTrim === user.value.signature) {
            editingSignature.value = !editingSignature.value
            return
        }

        // 2. 提交请求（带加载状态，防止重复点击）
        loading.value = true
        try {
            const userId = route.params.userId || store.state.user?.id
            const response = await axios.post('/user/updateInfo', {
                userId,
                signature: signatureTrim // 提交修剪后的签名（去除首尾空格）
            })

            if (response.data.code === 200) {
                // 更新本地状态与全局Vuex状态
                user.value.signature = signatureTrim
                store.commit('updateUser', { signature: signatureTrim })
                showToast('更新签名成功')
                // 提交成功后退出编辑状态
                editingSignature.value = !editingSignature.value

                handleGoBack()
            } else {
                throw new Error(response.data.message || '更新签名失败')
            }
        } catch (error) {
            // 错误提示（区分接口错误与网络错误）
            showToast(error.message || '网络异常，更新签名失败，请稍后再试')
            console.error('更新个性签名失败:', error)
        } finally {
            // 无论成功失败，都关闭加载状态
            loading.value = false
        }
    }
}

// 2. 文本框换行优化（可选：解决Enter键触发表单提交问题，保留换行功能）
const handleTextareaEnter = (e) => {
    // 仅在没有按下Shift键时，正常插入换行（避免误触）
    if (!e.shiftKey) {
        const start = e.target.selectionStart
        const end = e.target.selectionEnd
        // 在光标位置插入换行符
        editedSignature.value = editedSignature.value.substring(0, start) + '\n' + editedSignature.value.substring(end)
        // 重置光标位置到换行后
        e.target.selectionStart = e.target.selectionEnd = start + 1
    }
}

// 3. 返回上一页（与昵称修改页、编辑主页逻辑完全一致）
const handleGoBack = () => {
    router.back()
}

// 4. 页面挂载：初始化用户当前签名（逻辑与昵称修改页一致）
const fetchUserSignature = async () => {
    try {
        const userId = route.params.userId || store.state.user?.id
        // TODO 获取目标用户基本信息
        const response = await axios.get(`/user/getWithSignature/${userId}`)
        if (response.data.code === 200) {
            // 保留签名的原始换行格式（不做处理，直接赋值）
            user.value.signature = response.data.data.signature || ''
        } else {
            showToast('获取用户信息失败，无法修改签名')
            handleGoBack()
        }
    } catch (error) {
        console.error('获取用户个性签名失败:', error)
        showToast('网络错误，请稍后再试')
        handleGoBack()
    }
}

// 页面挂载时执行初始化（权限验证+获取签名）
onMounted(() => {
    // 权限验证：仅当前用户可修改自己的签名（与昵称修改页一致）
    const currentUserId = String(store.state.user?.id)
    const targetUserId = String(route.params.userId)
    if (currentUserId !== targetUserId) {
        showToast('没有权限修改他人的个性签名')
        handleGoBack()
        return
    }

    // 初始化用户签名
    fetchUserSignature()
})
</script>

<style scoped>
/* 基础样式（与昵称修改页复用，确保风格统一） */
.iconfont {
    font-family: "iconfont" !important;
    font-size: 16px;
    font-style: normal;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
}

/* 加载动画（与昵称修改页完全一致） */
@keyframes spin {
    to { transform: rotate(360deg); }
}
.animate-spin {
    animation: spin 1s linear infinite;
}

/* 文本框样式优化（适配多行特性） */
textarea:focus {
    box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.2); /* 与输入框聚焦样式一致 */
}
textarea.resize-none {
    resize: none; /* 禁止拉伸文本框，保持布局稳定 */
}

/* 非编辑状态显示区样式（适配多行文本） */
.min-h-\[80px\] {
    min-height: 80px; /* 确保空状态时有足够点击区域 */
}
.whitespace-pre-wrap {
    white-space: pre-wrap; /* 保留文本中的换行符，正常显示多行 */
}

/* 适配小屏幕设备（与昵称修改页一致，确保响应式体验） */
@media (max-width: 375px) {
    .max-w-md {
        max-width: 100%;
    }
    .p-6 {
        padding: 4px;
    }
    .min-h-\[80px\] {
        min-height: 70px; /* 小屏适当减小高度，避免占用过多空间 */
    }
}
</style>
