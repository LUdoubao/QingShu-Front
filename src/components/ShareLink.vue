<template>
    <!-- 分享弹窗：PC居中/移动端底部弹出 -->
    <div
        class="share-modal fixed z-50 animate-fade-in"
        :class="{ 'hidden': !visible }"
    >
        <!-- 遮罩层（PC/移动端通用） -->
        <div class="share-modal__overlay absolute inset-0 bg-black/50 text-gray-700" @click.self="close"></div>

        <!-- 弹窗内容区：PC居中/移动端底部 -->
        <div
            class="share-modal__content relative bg-white p-4 overflow-y-auto"
            :class="{
        // 移动端样式
        'mobile-content': true,
        // PC端样式（通过媒体查询覆盖，此处预留class）
        'pc-content': true
      }"
        >
            <!-- 顶部栏：分享给 + 关闭 -->
            <div class="share-modal__header flex justify-between items-center mb-4">
                <h3 class="text-lg font-semibold text-gray-800">分享给</h3>
                <button
                    class="share-modal__close w-8 h-8 flex items-center justify-center text-gray-500 hover:text-gray-800 transition-colors"
                    @click="close"
                    aria-label="关闭"
                >
                    <i class="iconfont icon-guanbi"></i>
                </button>
            </div>

            <!-- 关注的用户列表 -->
            <div class="share-modal__users mb-4 overflow-x-auto pb-2">
                <div class="flex space-x-3">
                    <template v-for="(user, index) in followedUsers" :key="user.id">
                        <button
                            class="share-modal__user flex flex-col items-center"
                            @click="shareToUser(user)"
                        >
                            <div class="share-modal__avatar w-12 h-12 rounded-full overflow-hidden border-2 border-white shadow-sm">
                                <img :src="user.targetAvatarUrl || 'https://picsum.photos/id/237/200'" alt="用户头像" class="w-full h-full object-cover">
                            </div>
                            <span class="share-modal__username text-xs mt-1 text-gray-700 truncate w-12 text-center">{{ user.targetNickname }}</span>
                        </button>
                    </template>
                </div>
            </div>

            <!-- 提示文字 -->
            <div class="share-modal__hint mb-4 text-center text-sm text-gray-500">
                <p v-if="quote.original">此为原创内容，可设置分享权限</p>
                <p v-else>此内容为非原创，默认生成公开分享链接</p>
            </div>

            <!-- 分享区域：非原创 -->
            <div v-if="!quote.original" class="share-modal__actions mb-4">
                <div class="flex justify-center space-x-4">
                    <!-- 微信分享 -->
                    <button
                        class="share-modal__action w-12 h-12 rounded-full flex flex-col items-center justify-center text-white bg-green-500 shadow hover:bg-green-600 transition-all"
                        title="微信"
                        @click="shareTo('wechat')"
                    >
                        <i class="iconfont icon-weixin text-xl"></i>
                    </button>

                    <!-- 朋友圈分享 -->
                    <button
                        class="share-modal__action w-12 h-12 rounded-full flex flex-col items-center justify-center text-white bg-green-400 shadow hover:bg-green-500 transition-all"
                        title="朋友圈"
                        @click="shareTo('wechatMoments')"
                    >
                        <i class="iconfont icon-iconfontzhizuobiaozhunbduan36 text-xl"></i>
                    </button>

                    <!-- QQ分享 -->
                    <button
                        class="share-modal__action w-12 h-12 rounded-full flex flex-col items-center justify-center text-white bg-blue-400 shadow hover:bg-blue-500 transition-all"
                        title="QQ"
                        @click="shareTo('qq')"
                    >
                        <i class="iconfont icon-QQ text-xl"></i>
                    </button>

                    <!-- 复制链接 -->
                    <button
                        class="share-modal__action w-12 h-12 rounded-full flex flex-col items-center justify-center text-white bg-blue-600 shadow hover:bg-blue-700 transition-all"
                        title="复制链接"
                        @click="copyToClipboard"
                    >
                        <i class="iconfont icon-link text-xl"></i>
                    </button>
                </div>
            </div>

            <!-- 分享区域：原创（权限设置） -->
            <div v-else class="share-modal__original mb-4">
                <!-- 权限选择 -->
                <div class="access-options space-y-3 mb-4">
                    <div
                        class="access-option border rounded-lg p-3 cursor-pointer transition-all"
                        :class="{ 'border-amber-500 bg-amber-50': accessControl === 'PUBLIC' }"
                        @click="accessControl = 'PUBLIC'; changeMode = true"
                    >
                        <div class="access-option__radio flex items-center">
                            <div
                                class="access-option__indicator w-4 h-4 rounded-full border flex items-center justify-center transition-all"
                                :class="{ 'border-amber-500 bg-amber-500 text-white': accessControl === 'PUBLIC' }"
                            >
                                <i
                                    class="iconfont icon-icon-check text-xs"
                                    v-if="accessControl === 'PUBLIC'"
                                ></i>
                            </div>
                            <span class="ml-2 text-sm text-gray-800">公开分享</span>
                        </div>
                    </div>

                    <div
                        class="access-option border rounded-lg p-3 cursor-pointer transition-all"
                        :class="{ 'border-amber-500 bg-amber-50': accessControl === 'PASSWORD' }"
                        @click="accessControl = 'PASSWORD' ; changeMode = true"
                    >
                        <div class="access-option__radio flex items-center">
                            <div
                                class="access-option__indicator w-4 h-4 rounded-full border flex items-center justify-center transition-all"
                                :class="{ 'border-amber-500 bg-amber-500 text-white': accessControl === 'PASSWORD' }"
                            >
                                <i
                                    class="iconfont icon-icon-check text-xs"
                                    v-if="accessControl === 'PASSWORD'"
                                ></i>
                            </div>
                            <span class="ml-2 text-sm text-gray-800">密码保护</span>
                        </div>

                        <div
                            class="access-option__password pt-3 mt-2 border-t border-amber-100"
                            v-if="accessControl === 'PASSWORD'"
                        >
                            <label for="password" class="block text-xs font-medium text-gray-700 mb-1">设置密码</label>
                            <input
                                type="password"
                                id="password"
                                v-model="password"
                                class="w-full px-2 py-1.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-amber-200 focus:border-amber-500"
                                placeholder="请输入密码"
                            >
                            <p
                                class="text-xs text-red-500 mt-1"
                                v-if="passwordError"
                            >
                                {{ passwordError }}
                            </p>
                        </div>
                    </div>

                    <div
                        class="access-option border rounded-lg p-3 cursor-pointer transition-all"
                        :class="{ 'border-amber-500 bg-amber-50': accessControl === 'SPECIFIED' }"
                        @click="accessControl = 'SPECIFIED' ; changeMode = true"
                    >
                        <div class="access-option__radio flex items-center">
                            <div
                                class="access-option__indicator w-4 h-4 rounded-full border flex items-center justify-center transition-all"
                                :class="{ 'border-amber-500 bg-amber-500 text-white': accessControl === 'SPECIFIED' }"
                            >
                                <i
                                    class="iconfont icon-icon-check text-xs"
                                    v-if="accessControl === 'SPECIFIED'"
                                ></i>
                            </div>
                            <span class="ml-2 text-sm text-gray-800">指定用户</span>
                        </div>

                        <div
                            class="access-option__users pt-3 mt-2 border-t border-amber-100"
                            v-if="accessControl === 'SPECIFIED'"
                        >
                            <label class="block text-xs font-medium text-gray-700 mb-1">授权用户ID (用逗号分隔)</label>
                            <input
                                type="text"
                                v-model="authorizedUsers"
                                class="w-full px-2 py-1.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-amber-200 focus:border-amber-500"
                                placeholder="例如: 1001,1002,1003"
                            >
                            <p
                                class="text-xs text-red-500 mt-1"
                                v-if="usersError"
                            >
                                {{ usersError }}
                            </p>
                        </div>
                    </div>
                </div>

                <!-- 有效期选择 -->
                <div class="expiry-section mb-4">
                    <label class="block text-xs font-medium text-gray-700 mb-1">有效期</label>
                    <select
                        v-model="expireDays"
                        class="w-full px-2 py-1.5 border border-gray-300 rounded-md text-sm bg-white appearance-none focus:outline-none focus:ring-1 focus:ring-amber-200 focus:border-amber-500 bg-[url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23666%22 stroke-width=%222%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22%3E%3Cpolyline points=%226 9 12 15 18 9%22%3E%3C/polyline%3E%3C/svg%3E')] bg-no-repeat bg-right-[8px] bg-center"
                    >
                        <option value="1">1天</option>
                        <option value="7">7天</option>
                        <option value="30">30天</option>
                        <option value="90">90天</option>
                        <option value="365">1年</option>
                        <option value="0">永久有效</option>
                    </select>
                </div>

                <!-- 生成链接按钮 -->
                <button
                    class="w-full py-2 bg-amber-500 text-white rounded-md hover:bg-amber-600 transition-colors"
                    @click="shareLink && !changeMode ? copyToClipboard() : generateShareLink()"
                >
                    <span v-if="loading && !shareLink">生成中...</span>
                    <span v-else-if="shareLink && !changeMode">已生成,点击复制</span>
                    <span v-else>生成分享链接</span>
                </button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import axios from '@/api'
import { showToast } from '@/utils/toast'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import {isMobile} from "@/utils/device.js";
import { recordShare, Scene } from '@/utils/behaviorTracker' // Import the share tracking function

const store = useStore()

// 接收父组件参数
const props = defineProps({
    visible: {
        type: Boolean,
        default: false
    },
    quote: {
        type: Object,
        required: true
    }
})

// 暴露事件
const emit = defineEmits(['close'])
const router = useRouter()

// 状态管理
const loading = ref(false)
const shareLink = ref('')
const copied = ref(false)
const platform = ref('')
const followedUsers = ref([])
const changeMode = ref(true)
// 分享设置（原创内容用）
const accessControl = ref('PUBLIC')
const password = ref('')
const passwordError = ref('')
const authorizedUsers = ref('')
const usersError = ref('')
const expireDays = ref('7')
const linkId = ref(null) // 存储当前分享链接ID，用于更新接口
const originalConfig = ref({ // 存储原始配置，用于回显
    accessControl: 'PUBLIC',
    authorizedUsers: '',
    expireDays: '7'
})

/**
 * 获取私聊会话列表（对接后端接口）
 */
const fetchChatConversations = async () => {
    try {
        const userId = store.state.user?.id
        if (!userId) return

        const response = await axios.get(`/dialog/session/list`, {
            params: {
                userId,
                pageNo: 1,
                pageSize: 10
            }
        })

        if (response.data.code === 200) {
            followedUsers.value = response.data.records
        }
    } catch (error) {
        console.error('获取私聊会话列表失败:', error)
        showToast('获取聊天记录失败，请检查网络')
    }
}

// 关闭弹窗
const close = () => {
    emit('close')
}

// 重置状态 - 原创内容回显原配置
const resetState = () => {
    if (!props.quote.original) return;

    loading.value = false
    passwordError.value = ''
    usersError.value = ''
    // 回显原始配置
    accessControl.value = originalConfig.value.accessControl
    authorizedUsers.value = originalConfig.value.authorizedUsers
    expireDays.value = originalConfig.value.expireDays
    password.value = '' // 密码不回显明文
}

// 验证表单（原创内容用）
const validateForm = () => {
    let isValid = true

    // 密码验证
    if (accessControl.value === 'PASSWORD') {
        if (!password.value || password.value.length < 6) {
            passwordError.value = '密码长度不能少于6位'
            isValid = false
        } else {
            passwordError.value = ''
        }
    }

    // 授权用户验证
    if (accessControl.value === 'SPECIFIED') {
        if (!authorizedUsers.value) {
            usersError.value = '请输入至少一个授权用户ID'
            isValid = false
        } else {
            const userIds = authorizedUsers.value.split(',').map(id => id.trim())
            if (userIds.some(id => !id)) {
                usersError.value = '用户ID格式不正确'
                isValid = false
            } else {
                usersError.value = ''
            }
        }
    }

    return isValid
}

// 计算过期时间 - 非原创内容返回null（永久有效）
const calculateExpireTime = () => {
    // 非原创内容默认永久有效，返回null
    if (!props.quote.original) {
        return null
    }

    // 原创内容根据选择计算有效期
    if (expireDays.value === '0') {
        return null
    }

    const now = new Date()
    now.setDate(now.getDate() + parseInt(expireDays.value))
    return now
}

// 生成分享链接（原创内容用，非原创在弹窗打开时自动获取）
const generateShareLink = async () => {
    if (!validateForm()) {
        return
    }

    loading.value = true

    try {
        // 构建请求参数
        const dto = {
            quoteId: props.quote.id,
            shareType: props.quote.original ? 'ORIGINAL' : 'NON_ORIGINAL',
            accessControl: props.quote.original ? accessControl.value : 'PUBLIC',
            password: accessControl.value === 'PASSWORD' ? password.value : null,
            authorizedUserIds: accessControl.value === 'SPECIFIED'
                ? authorizedUsers.value.split(',').map(id => id.trim())
                : null,
            expireTime: calculateExpireTime()
        }

        let response;
        // 调用创建接口
        response = await axios.post('/share/links', dto)

        if (response.data.code === 200) {
            shareLink.value = response.data.data.shareLink
            showToast('分享链接已生成，可复制分享')
            // 更新原始配置缓存
            if (props.quote.original) {
                originalConfig.value = {
                    accessControl: accessControl.value,
                    authorizedUsers: authorizedUsers.value,
                    expireDays: expireDays.value
                }
            }
            
            // Record share behavior after successful link generation
            recordShare(props.quote.id, Scene.HOME, {
                shareType: props.quote.original ? 'ORIGINAL' : 'NON_ORIGINAL',
                accessControl: accessControl.value
            })
        } else {
            throw new Error(response.data.message || (linkId.value ? '更新分享链接失败' : '生成分享链接失败'))
        }
    } catch (err) {
        showToast(err.message || '生成分享链接时发生错误，请重试')
        console.error('生成分享链接失败:', err)
    } finally {
        loading.value = false
        changeMode.value = false
    }
}

// 查询已存在的分享链接（非原创内容打开弹窗时自动调用）
const fetchExistingShareLink = async () => {
    if (!props.visible || !props.quote?.id || props.quote.original) return

    loading.value = true

    try {
        // 调用查询接口
        const response = await axios.get(`/share/link/${props.quote.id}`)

        if (response.data.code === 200 && response.data.data) {
            shareLink.value = response.data.data.shareUrl
            linkId.value = response.data.data.id // 保存linkId用于更新
            
            // Record share behavior when fetching existing share link
            recordShare(props.quote.id, Scene.HOME, {
                shareType: 'NON_ORIGINAL',
                accessControl: 'PUBLIC'
            })
        } else {
            // 生成分享链接
            const dto = {
                quoteId: props.quote.id,
                shareType: props.quote.original ? 'ORIGINAL' : 'NON_ORIGINAL',
                accessControl: props.quote.original ? accessControl.value : 'PUBLIC',
                password: accessControl.value === 'PASSWORD' ? password.value : null,
                authorizedUserIds: accessControl.value === 'SPECIFIED'
                    ? authorizedUsers.value.split(',').map(id => id.trim())
                    : null,
                expireTime: calculateExpireTime()
            }
            const responseCreate = await axios.post('/share/links', dto)
            if (responseCreate.data.code !== 200) {
                throw new Error(responseCreate.data.message || '分享失败')
            }
            shareLink.value = responseCreate.data.data.shareLink
            
            // Record share behavior after successful link creation
            recordShare(props.quote.id, Scene.HOME, {
                shareType: props.quote.original ? 'ORIGINAL' : 'NON_ORIGINAL',
                accessControl: accessControl.value
            })
        }
    } catch (err) {
        console.error('查询分享链接失败:', err)
    } finally {
        loading.value = false
    }
}

const copyToClipboard = () => {
    if (!shareLink.value) {
        showToast('请先生成分享链接')
        return
    }

    // 检查 Clipboard API 是否可用
    if (!navigator.clipboard) {
        // 降级方案：使用老式的 document.execCommand
        const textarea = document.createElement('textarea')
        textarea.value = shareLink.value
        document.body.appendChild(textarea)
        textarea.select()

        try {
            document.execCommand('copy')
            copied.value = true
            showToast('链接已复制到剪贴板')
            
            // Record share behavior when copying link
            recordShare(props.quote.id, Scene.HOME, {
                shareMethod: 'copy_link',
                shareChannel: 'clipboard'
            })

            setTimeout(() => {
                copied.value = false
            }, 2000)
        } catch (err) {
            console.error('复制失败:', err)
            showToast('复制失败，请手动复制')
        } finally {
            document.body.removeChild(textarea)
        }
        return
    }

    // 使用现代 Clipboard API
    navigator.clipboard.writeText(shareLink.value)
        .then(() => {
            copied.value = true
            showToast('链接已复制到剪贴板')
            
            // Record share behavior when copying link
            recordShare(props.quote.id, Scene.HOME, {
                shareMethod: 'copy_link',
                shareChannel: 'clipboard'
            })

            setTimeout(() => {
                copied.value = false
            }, 2000)
        })
        .catch(err => {
            console.error('复制失败:', err)
            showToast('复制失败，请手动复制')
        })
}

// 分享到社交媒体
const shareTo = (platformName) => {
    if (!shareLink.value) {
        showToast('请先生成分享链接')
        return;
    }

    platform.value = platformName;

    let shareUrl = ''
    const title = '我发现了一段很棒的引文，快来看看吧！'

    switch (platformName) {
        case 'weibo':
            shareUrl = `https://service.weibo.com/share/share.php?url=${encodeURIComponent(shareLink.value)}&title=${encodeURIComponent(title)}`
            window.open(shareUrl, '_blank', 'width=600,height=400')
            
            // Record share behavior for Weibo
            recordShare(props.quote.id, Scene.HOME, {
                shareMethod: 'social_media',
                shareChannel: 'weibo'
            })
            break
        case 'qq':
            shareUrl = `https://connect.qq.com/widget/shareqq/index.html?url=${encodeURIComponent(shareLink.value)}&title=${encodeURIComponent(title)}`
            window.open(shareUrl, '_blank', 'width=600,height=400')
            
            // Record share behavior for QQ
            recordShare(props.quote.id, Scene.HOME, {
                shareMethod: 'social_media',
                shareChannel: 'qq'
            })
            break
        case 'wechat':
            showToast('请在微信中打开链接分享')
            
            // Record share behavior for WeChat
            recordShare(props.quote.id, Scene.HOME, {
                shareMethod: 'social_media',
                shareChannel: 'wechat'
            })
            break
        case 'wechatMoments':
            showToast('请在微信中打开链接分享到朋友圈')
            
            // Record share behavior for WeChat Moments
            recordShare(props.quote.id, Scene.HOME, {
                shareMethod: 'social_media',
                shareChannel: 'wechat_moments'
            })
            break
        default:
            return
    }

    // 重置平台状态
    setTimeout(() => {
        platform.value = ''
    }, 500)
}

// 分享给关注的用户（跳转到聊天页并回填内容）
const shareToUser = (user) => {
    if (!user?.id) return
    if (!shareLink.value) {
        showToast('请先生成分享链接')
        return
    }
    const conversationId = user.id

    if (isMobile()) {
        // 跳转到聊天详情页，携带引文内容
        router.push({
            path: `/chat/detail`,
            query: {
                sessionId: conversationId,
                targetUserId: user?.targetId,
                targetUserName: user?.targetNickname,
                targetUserAvatar: user?.targetAvatarUrl,
                defaultContent: shareLink.value
            }
        });
    } else {
        router.push({
            path: `/chats`,
            query: {
                shareSessionId: conversationId,
                defaultContent: shareLink.value
            }
        });
    }
    
    // Record share behavior when sharing to specific user
    recordShare(props.quote.id, Scene.HOME, {
        shareMethod: 'direct_message',
        shareChannel: 'chat',
        targetUserId: user?.id,
        targetUserName: user?.targetNickname
    })

    close(); // 关闭分享弹窗
}

// 监听visible变化
watch(() => props.visible, (newVal) => {
    if (newVal) {
        // 当弹窗打开时，如果是非原创内容，查询已有分享链接
        if (!props.quote.original) {
            fetchExistingShareLink()
        }
    } else {
        // 当弹窗关闭时重置状态
        resetState()
    }
})

// 当组件挂载且visible为true时处理
onMounted(() => {
    fetchChatConversations()
    if (props.visible && !props.quote.original) {
        fetchExistingShareLink()
    }
})
</script>

<style scoped>
/* 基础动画 */
@keyframes fade-in {
    from { opacity: 0; }
    to { opacity: 1; }
}

/* 移动端动画：从底部滑入 */
@keyframes slide-from-bottom {
    from { transform: translateY(100%); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
}

/* PC端动画：淡入+缩放 */
@keyframes scale-in {
    from { transform: scale(0.9); opacity: 0; }
    to { transform: scale(1); opacity: 1; }
}

/* 通用样式 */
.share-modal {
    animation: fade-in 0.2s ease-out forwards;
}

.hidden {
    display: none;
}

.share-modal__overlay {
    z-index: 1;
}

.share-modal__content {
    z-index: 2;
}

/* 移动端样式（默认） */
.mobile-content {
    bottom: 0;
    left: 0;
    right: 0;
    max-h: 80vh;
    border-top-left-radius: 1rem;
    border-top-right-radius: 1rem;
    animation: slide-from-bottom 0.3s ease-out forwards;
}

/* 用户列表滚动条隐藏 */
.share-modal__users {
    scrollbar-width: none; /* 隐藏滚动条 */
    -ms-overflow-style: none;
}

.share-modal__users::-webkit-scrollbar {
    display: none;
}

/* 交互样式 */
.share-modal__user,
.share-modal__avatar,
.share-modal__username,
.share-modal__action,
.access-option,
.access-option__radio,
.expiry-section select {
    cursor: pointer;
}

.share-modal__close:hover {
    background-color: #f5f5f5;
    border-radius: 50%;
}

/* PC端样式（768px以上） */
@media (min-width: 768px) {
    .share-modal {
        /* PC端：全屏居中容器 */
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .pc-content {
        /* PC端弹窗尺寸 */
        max-width: 600px;
        max-height: 90vh;
        /* 全圆角 */
        border-radius: 1rem;
        /* PC端动画 */
        animation: scale-in 0.3s ease-out forwards;
        /* PC端阴影 */
        box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
        /* 取消移动端的底部定位 */
        position: relative;
        bottom: auto;
        left: auto;
        right: auto;
    }

    /* PC端优化用户列表布局 */
    .share-modal__users {
        overflow-x: hidden;
        overflow-y: auto;
        max-height: 120px;
    }

    .share-modal__users .flex {
        flex-wrap: wrap;
        gap: 1rem;
        justify-content: center;
    }

    /* PC端按钮hover效果强化 */
    .share-modal__action {
        transition: all 0.2s ease;
    }

    .share-modal__action:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    }

    /* PC端权限选项hover效果 */
    .access-option {
        transition: all 0.2s ease;
    }

    .access-option:hover {
        border-color: #d97706;
        background-color: #fffbeb;
    }
}
</style>