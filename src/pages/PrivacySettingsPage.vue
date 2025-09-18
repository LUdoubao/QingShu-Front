<template>
    <div class="min-h-screen bg-gray-50">
        <!-- 顶部导航 -->
        <div class="sticky top-0 z-20 bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between">
            <button class="w-8 h-8 flex items-center justify-center" @click="router.back()">
                <i class="iconfont icon-fanhui1 text-[20px] text-gray-900"></i>
            </button>
            <h1 class="text-lg font-bold text-gray-900">隐私设置</h1>
            <div class="w-8 h-8"></div> <!-- 占位 -->
        </div>

        <!-- 隐私设置内容 -->
        <div class="py-4">
            <!-- 个人主页可见性设置组 -->
            <div class="bg-white mb-4">
                <h3 class="text-sm font-medium text-gray-500 px-4 py-3">个人主页可见性</h3>
                <button
                    class="w-full flex items-center justify-between p-4 border-t border-gray-100 text-left"
                    @click="showOptions('profileVisibility', $event)"
                    :disabled="privacyLoading"
                >
                    <span class="text-gray-900">个人主页访问权限</span>
                    <div class="flex items-center">
                        <span class="text-gray-500 mr-2">{{ getOptionLabel('profileVisibility') }}</span>
                        <i class="iconfont icon-youjiantou text-gray-400 text-xs"></i>
                    </div>
                </button>
            </div>

            <!-- 作品列表可见性设置组 -->
            <div class="bg-white mb-4">
                <h3 class="text-sm font-medium text-gray-500 px-4 py-3">作品列表可见性</h3>
                <button
                    class="w-full flex items-center justify-between p-4 border-t border-gray-100 text-left"
                    @click="showOptions('workVisibility', $event)"
                    :disabled="privacyLoading"
                >
                    <span class="text-gray-900">作品列表访问权限</span>
                    <div class="flex items-center">
                        <span class="text-gray-500 mr-2">{{ getOptionLabel('workVisibility') }}</span>
                        <i class="iconfont icon-youjiantou text-gray-400 text-xs"></i>
                    </div>
                </button>
            </div>

            <!-- 关注列表可见性设置组 -->
            <div class="bg-white mb-4">
                <h3 class="text-sm font-medium text-gray-500 px-4 py-3">关注列表可见性</h3>
                <button
                    class="w-full flex items-center justify-between p-4 border-t border-gray-100 text-left"
                    @click="showOptions('followingVisibility', $event)"
                    :disabled="privacyLoading"
                >
                    <span class="text-gray-900">关注列表访问权限</span>
                    <div class="flex items-center">
                        <span class="text-gray-500 mr-2">{{ getOptionLabel('followingVisibility') }}</span>
                        <i class="iconfont icon-youjiantou text-gray-400 text-xs"></i>
                    </div>
                </button>
            </div>

            <!-- 粉丝列表可见性设置组 -->
            <div class="bg-white mb-4">
                <h3 class="text-sm font-medium text-gray-500 px-4 py-3">粉丝列表可见性</h3>
                <button
                    class="w-full flex items-center justify-between p-4 border-t border-gray-100 text-left"
                    @click="showOptions('followerVisibility', $event)"
                    :disabled="privacyLoading"
                >
                    <span class="text-gray-900">粉丝列表访问权限</span>
                    <div class="flex items-center">
                        <span class="text-gray-500 mr-2">{{ getOptionLabel('followerVisibility') }}</span>
                        <i class="iconfont icon-youjiantou text-gray-400 text-xs"></i>
                    </div>
                </button>
            </div>

            <!-- 私信接收范围设置组 -->
            <div class="bg-white mb-4">
                <h3 class="text-sm font-medium text-gray-500 px-4 py-3">私信接收范围</h3>
                <button
                    class="w-full flex items-center justify-between p-4 border-t border-gray-100 text-left"
                    @click="showOptions('chatVisibility', $event)"
                    :disabled="privacyLoading"
                >
                    <span class="text-gray-900">谁可以给我发私信</span>
                    <div class="flex items-center">
                        <span class="text-gray-500 mr-2">{{ getChatOptionLabel() }}</span>
                        <i class="iconfont icon-youjiantou text-gray-400 text-xs"></i>
                    </div>
                </button>
            </div>

            <!-- 黑名单管理设置组 -->
            <div class="bg-white mb-4">
                <h3 class="text-sm font-medium text-gray-500 px-4 py-3">黑名单管理</h3>
                <button
                    class="w-full flex items-center justify-between p-4 border-t border-gray-100 text-left"
                    @click="navigateToBlacklist()"
                    :disabled="blacklistLoading"
                >
                    <span class="text-gray-900">黑名单</span>
                    <div class="flex items-center">
                        <span class="text-gray-500 mr-2">{{ blacklistCount }} 人</span>
                        <i class="iconfont icon-youjiantou text-gray-400 text-xs"></i>
                    </div>
                </button>
            </div>
        </div>

        <!-- 底部选项弹窗 -->
        <div
            v-if="showOptionsModal"
            class="fixed inset-0 z-50 flex flex-col"
        >
            <!-- 背景蒙层 -->
            <div
                class="flex-1 bg-black bg-opacity-50"
                @click="hideOptions()"
                :style="{ pointerEvents: privacyLoading ? 'none' : 'auto' }"
            ></div>

            <!-- 选项容器 -->
            <div class="bg-white rounded-t-xl p-4">
                <h4 class="text-center font-medium text-gray-900 py-3 border-b border-gray-100">
                    {{ currentOptionsTitle }}
                </h4>

                <div class="py-2">
                    <!-- 通用选项列表 (除私信外) -->
                    <template v-if="currentOptionsType !== 'chatVisibility'">
                        <button
                            v-for="option in commonOptions"
                            :key="option.value"
                            class="w-full text-left p-4 flex items-center justify-between"
                            @click="selectOption(option.value)"
                            :disabled="privacyLoading"
                        >
                            <span class="text-gray-900">{{ option.label }}</span>
                            <i
                                v-if="getCurrentValue() === option.value"
                                class="iconfont icon-duigou text-red-500"
                            ></i>
                        </button>
                    </template>

                    <!-- 私信选项列表 -->
                    <template v-if="currentOptionsType === 'chatVisibility'">
                        <button
                            v-for="option in chatOptions"
                            :key="option.value"
                            class="w-full text-left p-4 flex items-center justify-between"
                            @click="selectOption(option.value)"
                            :disabled="privacyLoading"
                        >
                            <span class="text-gray-900">{{ option.label }}</span>
                            <i
                                v-if="getCurrentValue() === option.value"
                                class="iconfont icon-duigou text-red-500"
                            ></i>
                        </button>
                    </template>
                </div>

                <!-- 取消按钮 -->
                <button
                    class="w-full mt-2 py-3 text-gray-500 font-medium"
                    @click="hideOptions()"
                    :disabled="privacyLoading"
                >
                    取消
                </button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { ref, onMounted, computed } from 'vue'
import axios from '@/api'
import { showToast } from '@/utils/toast'

const router = useRouter()
const store = useStore()

// 隐私设置状态
const followingVisibility = ref(1)
const followerVisibility = ref(1)
const profileVisibility = ref(1)
const workVisibility = ref(1)
const chatVisibility = ref(1)
const privacyLoading = ref(false)

// 黑名单相关状态
const blacklistCount = ref(0)
const blacklistLoading = ref(false)

// 弹窗控制
const showOptionsModal = ref(false)
const currentOptionsType = ref('')

// 选项配置
const commonOptions = [
    { value: 1, label: '公开' },
    { value: 2, label: '仅互关' },
    { value: 3, label: '私密' }
]

const chatOptions = [
    { value: 1, label: '所有人可以发送' },
    { value: 2, label: '仅互关可以发送' },
    { value: 4, label: '仅关注我的人可以发送' },
    { value: 3, label: '不允许任何人发送' }
]

// 获取当前选项标题
const currentOptionsTitle = computed(() => {
    const titles = {
        profileVisibility: '个人主页访问权限',
        workVisibility: '作品列表访问权限',
        followingVisibility: '关注列表访问权限',
        followerVisibility: '粉丝列表访问权限',
        chatVisibility: '谁可以给我发私信'
    }
    return titles[currentOptionsType.value] || ''
})

// 显示选项弹窗
const showOptions = (type, event) => {
    event.stopPropagation()
    currentOptionsType.value = type
    showOptionsModal.value = true
}

// 隐藏选项弹窗
const hideOptions = () => {
    showOptionsModal.value = false
    currentOptionsType.value = ''
}

// 跳转到黑名单管理页面
const navigateToBlacklist = () => {
    router.push('/privacy/blacklist')
}

// 获取当前值
const getCurrentValue = () => {
    switch(currentOptionsType.value) {
        case 'profileVisibility':
            return profileVisibility.value
        case 'workVisibility':
            return workVisibility.value
        case 'followingVisibility':
            return followingVisibility.value
        case 'followerVisibility':
            return followerVisibility.value
        case 'chatVisibility':
            return chatVisibility.value
        default:
            return null
    }
}

// 选择选项 - 修改后会自动保存
const selectOption = async (value) => {
    // 记录旧值用于保存失败时恢复
    const oldValue = getCurrentValue()

    // 更新当前值
    switch(currentOptionsType.value) {
        case 'profileVisibility':
            profileVisibility.value = value
            break
        case 'workVisibility':
            workVisibility.value = value
            break
        case 'followingVisibility':
            followingVisibility.value = value
            break
        case 'followerVisibility':
            followerVisibility.value = value
            break
        case 'chatVisibility':
            chatVisibility.value = value
            break
    }

    // 调用保存接口
    const saveSuccess = await savePrivacySettings()

    // 如果保存失败，恢复旧值
    if (!saveSuccess) {
        switch(currentOptionsType.value) {
            case 'profileVisibility':
                profileVisibility.value = oldValue
                break
            case 'workVisibility':
                workVisibility.value = oldValue
                break
            case 'followingVisibility':
                followingVisibility.value = oldValue
                break
            case 'followerVisibility':
                followerVisibility.value = oldValue
                break
            case 'chatVisibility':
                chatVisibility.value = oldValue
                break
        }
    }

    // 无论保存成功与否都关闭弹窗
    hideOptions()
}

// 获取选项标签
const getOptionLabel = (type) => {
    const value = {
        profileVisibility: profileVisibility.value,
        workVisibility: workVisibility.value,
        followingVisibility: followingVisibility.value,
        followerVisibility: followerVisibility.value
    }[type]

    const option = commonOptions.find(opt => opt.value === value)
    return option ? option.label : commonOptions[0].label
}

// 获取私信选项标签
const getChatOptionLabel = () => {
    const option = chatOptions.find(opt => opt.value === chatVisibility.value)
    return option ? option.label : chatOptions[0].label
}

// 获取黑名单数量
const fetchBlacklistCount = async () => {
    blacklistLoading.value = true
    try {
        const response = await axios.get(`/user/block/count`)
        if (response.data.code === 200) {
            blacklistCount.value = response.data.data || 0
        }
    } catch (error) {
        console.error('获取黑名单数量失败:', error)
        showToast('获取黑名单数量失败')
    } finally {
        blacklistLoading.value = false
    }
}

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

// 保存隐私设置 - 修改为返回保存结果
const savePrivacySettings = async () => {
    privacyLoading.value = true
    try {
        const userId = store.state.user?.id
        if (!userId) {
            showToast('用户信息不存在')
            return false
        }

        const response = await axios.post('/user/privacy/update', {
            followingVisibility: Number(followingVisibility.value),
            followerVisibility: Number(followerVisibility.value),
            profileVisibility: Number(profileVisibility.value),
            workVisibility: Number(workVisibility.value),
            chatVisibility: Number(chatVisibility.value)
        })

        if (response.data.code === 200) {
            return true
        } else {
            showToast('保存失败')
            return false
        }
    } catch (error) {
        console.error('保存隐私设置失败:', error)
        showToast('保存失败，请重试')
        return false
    } finally {
        privacyLoading.value = false
    }
}

// 初始化加载
onMounted(() => {
    fetchPrivacySettings()
    fetchBlacklistCount()
})
</script>

<style scoped>
/* 动画效果 */
@keyframes slideUp {
    from {
        transform: translateY(100%);
    }
    to {
        transform: translateY(0);
    }
}

/* 底部弹窗样式 */
.bg-opacity-50 {
    backdrop-filter: blur(2px);
}

.rounded-t-xl {
    border-top-left-radius: 16px;
    border-top-right-radius: 16px;
    animation: slideUp 0.3s ease-out forwards;
}

/* 选项高亮效果 */
button:focus {
    outline: none;
}

button:hover:not(:disabled) {
    background-color: #f5f5f5;
}

button:disabled {
    opacity: 0.7;
    cursor: not-allowed;
}

/* 图标样式补充 */
.icon-youjiantou {
    width: 16px;
    height: 16px;
}

.icon-duigou {
    width: 20px;
    height: 20px;
}
</style>
