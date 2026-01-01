import { createStore } from 'vuex'
import createPersistedState from 'vuex-persistedstate'
import {useNotificationStore} from "@/store/notification.js";
import {isDeepEqual} from "@/utils/helper.js";
import { ENV } from '@/config/env'

const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
const WS_CONFIG = {
    getBaseUrl: (token) => {
        const apiHost =`${ENV.API_HOST_PROT}` + '/api/dialog'
        return `${protocol}//${apiHost}/ws/chat?token=${token}`
    },
    RECONNECT_INTERVAL: 3000, // 重连间隔（毫秒）
    MAX_RECONNECT_COUNT: 5,   // 最大重连次数
    HEARTBEAT_INTERVAL: 30000 // 心跳间隔（毫秒，防止连接超时）
}

export default createStore({
    state() {
        return {
            user: null,
            // ---------------------- 新增：聊天消息状态 ----------------------
            messages: [],            // 全局聊天消息列表
            currentSessionId: '',    // 当前选中的会话ID（用于过滤消息）
            // 新增：滚动控制标记
            needScrollToBottom: false,  // 是否需要滚动到底部
            sessions: [],  // 新增：会话信息存储
            totalUnread: 0, // 总未读数量（所有会话之和）
            chatting: false, // 是否正在聊天页面
            // ---------------------- WebSocket相关状态 ----------------------
            webSocket: null,          // WebSocket实例
            wsStatus: 'closed',       // 连接状态：closed/connecting/open/error
            wsMessageQueue: [],       // 未发送消息队列（连接断开时缓存）
            wsReconnectCount: 0,      // 当前重连次数
            wsReconnectTimer: null,   // 重连定时器
            wsHeartbeatTimer: null,   // 心跳定时器
            lastHeartbeatTime: 0   // 最后一次心跳时间戳
        }
    },
    mutations: {
        // ---------------------- 原有用户状态mutations ----------------------
        setUser(state, user) {
            state.user = user
        },
        resetAuth(state) {
            state.user = null
        },
        updateUser(state, payload) {
            if (state.user) {
                state.user = { ...state.user, ...payload }
            }
        },

        // ---------------------- 新增：聊天消息相关mutations ----------------------
        // 设置当前会话ID（用于过滤消息）
        setCurrentSessionId(state, sessionId) {
            state.currentSessionId = sessionId
        },
        clearSessionUnReadCount(state, sessionId) {
            state.sessions = state.sessions.map(session => {
                if (String(session.id) === String(sessionId)) {
                    // 通知后端清零会话未读数
                    this.dispatch('sendWsMessage', {
                        msgType: 'UNREAD_COUNT_CHANGE',
                        data: {
                            sessionId: sessionId,
                            unreadCount: 0
                        }
                    })
                    session.unreadCount = 0
                }
                return session
            })
        },
        setSessions(state, sessions) {
            state.sessions = sessions
        },
        // 增量更新会话列表（优化版：仅在实际变化时更新）
        updateSessions(state, newSessions) {
            if (!newSessions || !newSessions.length) return;

            // 2. 构建新旧会话的映射表（用id作为唯一标识）
            const newSessionMap = new Map(newSessions.map(chat => [chat.id, chat]));
            const updatedSessions = [];

            if (state.sessions) {
                // 3. 处理现有会话：只更新有变化的项（复用无变化项的引用）
                state.sessions.forEach(oldChat => {
                    const newChat = newSessionMap.get(oldChat.id);
                    if (newChat) {
                        // 深度对比，只有实际变化时才创建新对象（否则复用旧引用）
                        if (!isDeepEqual(oldChat, newChat)) {
                            updatedSessions.push({ ...newChat }); // 变化项：新引用
                        } else {
                            updatedSessions.push(oldChat); // 无变化项：复用旧引用
                        }
                        newSessionMap.delete(oldChat.id);
                    } else {
                        // 删除会话
                        console.log("删除会话", oldChat)
                    }
                });

                // 4. 添加全新的会话（新会话放在列表头部）
                const newChats = Array.from(newSessionMap.values());
                if (newChats.length) {
                    newChats.forEach(chat => (chat.isNew = true));
                    state.sessions = [...newChats, ...updatedSessions];
                } else {
                    state.sessions = updatedSessions;
                }
            } else {
                state.sessions = newSessions;
            }

            state.sessions = state.sessions.sort((a, b) => {
                // 置顶会话排在前面
                if (a.isTop !== b.isTop) {
                    return b.isTop - a.isTop;
                }
                // 相同置顶状态下，按最后消息时间倒序
                return new Date(b.lastMsgTime) - new Date(a.lastMsgTime);
            });
        },
        // 清除"新会话"标识（用于动画结束后）
        clearNewFlag(state) {
            state.sessions.forEach(chat => {
                if (chat.isNew) delete chat.isNew;
            });
        },
        updateSession(state, payload) {
            // store.commit('updateSession', { index, session: updatedChat })
            state.sessions = state.sessions.map((session, index) => {
                if (index === payload.index) {
                    return {
                        ...session,
                        ...payload.session
                    }
                }
            })
        },
        prependSession(state, session) {
            // store.commit('prependSession', updatedChat)
            state.sessions.unshift(session)
        },
        markSessionAsRead(state, sessionId) {
            state.sessions = state.sessions.map((session, index) => {
                if (session.id === sessionId) {
                    return {
                        ...session,
                        unreadCount: 0
                    }
                }
                return session
            })
        },
        markAllSessionsAsRead( state) {
            state.sessions = state.sessions.map(session => {
                return {
                    ...session,
                    unreadCount: 0
                }
            })
        },
        setChatting(state, chatting) {
            state.chatting = chatting
        },
        handleHeartBeatRespMessage(state, newMsg) {
            state.lastHeartbeatTime = newMsg?.data?.timestamp || Date.now()
            console.log(`收到心跳响应 | 服务器时间: ${new Date(state.lastHeartbeatTime).toLocaleTimeString()}`)
        },
        // 追加消息
        appendMessage(state, newMsg) {
            const msg = newMsg?.data

            const firstPage = state.messages.length === 0;
            // 1. 校验消息合法性（避免无效数据）
            if (!msg?.id || !msg?.contentType || newMsg?.msgType !== 'PRIVATE_MSG') {
                console.error('无效消息，跳过追加：', newMsg)
                return
            }

            // 2. 去重：避免重复接收同一消息
            const isDuplicate = state.messages.some(existMsg => String(existMsg.id) === String(msg.id))
            if (isDuplicate) {
                return
            }

            if (!state.chatting && !msg.selfSend && newMsg?.new && msg.status !== 'READ') {
                // 聊天页面未打开时且不是自己发送的且是新消息且不是已读状态，更新会话列表未读数量
                const session = state.sessions.find(session => String(session.id) === String(msg.showSessionId))
                if (session) {
                    // 更新未读数
                    session.unreadCount = (session?.unreadCount || 0) + 1
                    // 更新会话最新消息
                    session.lastMsgContent = msg.content
                    session.lastMsgTime = msg.sendTime
                    session.isLastMsgOwner = 0
                    session.lastMsgId = msg.id

                    // 通知数+1
                    const notificationStore = useNotificationStore()
                    notificationStore.incrementUnreadCountChat()
                }
            }

            // 3. 追加消息到列表（仅保留当前会话和对方与自己会话的消息，避免跨会话干扰）
            if (String(msg.sessionId) === String(state.currentSessionId) || String(msg.showSessionId) === String(state.currentSessionId)) {
                // 如果此时正在聊天页面且当前消息不是自己发送的，则更新该消息的已读状态并清零该会话未读数
                if (state.chatting && !msg.selfSend) {
                    msg.status = 'READ'
                    // websocket推送已读状态且发送者
                    this.dispatch('sendWsMessage', {
                        msgType: 'MSG_READ_CONFIRM',
                        data: {
                            sessionId: String(msg.sessionId),
                            sendId: msg.senderId,
                            msgId: msg.id
                        }
                    })
                    // 清零该会话未读数，通知服务端清零+本地清零
                    this.dispatch('sendWsMessage', {
                        msgType: 'UNREAD_COUNT_CHANGE',
                        data: {
                            sessionId: String(msg.showSessionId),
                            unreadCount: 0
                        }
                    })
                    state.sessions = state.sessions.map(session => {
                        if (String(session.id) === String(msg.showSessionId)) {
                            return {
                                ...session,
                                unreadCount: 0
                            }
                        }
                        return session
                    })
                }
                if (msg.status === 'SENDING' || newMsg?.new) {
                    state.messages.push({
                        ...msg,
                        // 补充前端所需字段（与组件逻辑对齐）
                        selfSend: msg.senderId?.toString() === state.user?.id?.toString(),
                        sendTimeFormatted: formatMsgTime(msg.sendTime) // 复用组件中的时间格式化逻辑
                    })
                } else {
                    state.messages.unshift({
                        ...msg,
                        // 补充前端所需字段（与组件逻辑对齐）
                        selfSend: msg.senderId?.toString() === state.user?.id?.toString(),
                        sendTimeFormatted: formatMsgTime(msg.sendTime) // 复用组件中的时间格式化逻辑
                    })
                }

                // 新增：设置滚动标记为true（收到新消息时需要滚动）
                const isCurrentWindowActive = !document.hidden;
                if ((isCurrentWindowActive || !msg.selfSend) && (firstPage || newMsg?.new)) {
                    state.needScrollToBottom = true
                }
            }
        },
        // 删除消息
        removeMessage(state, msgId) {
            if (!msgId) {
                console.log('无效消息，跳过删除')
                return
            }
            state.messages = state.messages.filter(m => String(m.id) !== String(msgId))
        },

        handleMsgReadMessage(state, newMsg) {
            const data = newMsg?.data
            if (newMsg?.msgType !== 'MSG_READ') {
                console.error('无效消息，跳过更新：', newMsg)
                return
            }
            const sessionId = data?.sessionId
            const msgIds = data?.msgIds
            const readTime = data?.readTime
            state.messages = state.messages.map(m => {
                // 判断消息id是否包含temp字符
                if (String(m.sessionId) === String(sessionId) || m.id.includes('temp')) {
                    m.readTime = readTime
                    if (msgIds.includes(m.id)) {
                        m.status = 'READ'
                    }
                }
                return m
            })
        },

        handleSentMessage(state, newMsg) {
            if (!newMsg?.msgType || newMsg?.msgType !== 'SENT') {
                console.error('无效消息，跳过处理：', newMsg)
                return
            }
            const newId = newMsg?.msgId
            const id = newMsg?.tmpId
            console.log('handleSentMessage', id)
            const msgIndex = state.messages.findIndex(m => String(m.id) === String(id))
            if (msgIndex !== -1) {
                state.messages[msgIndex] = {
                    ...state.messages[msgIndex],
                    id: newId,
                    status: 'SENT'
                }
            }
        },
        handleUserOnlineMessage (state, newMsg) {
            if (!newMsg?.msgType || newMsg?.msgType !== 'USER_ONLINE') {
                console.error('无效消息，跳过更新：', newMsg)
                return
            }
            state.sessions = state.sessions.map(s => {
                if (s.id === newMsg?.data?.sessionId) {
                    console.log('上线成功', s.id)
                    s.online = true
                }
                return s
            })
        },
        handleUserOfflineMessage (state, newMsg) {
            if (!newMsg?.msgType || newMsg?.msgType !== 'USER_OFFLINE') {
                console.error('无效消息，跳过更新：', newMsg)
                return
            }
            state.sessions = state.sessions.map(s => {
                if (s.id === newMsg?.data?.sessionId) {
                    console.log('下线成功', s.id)
                    s.online = false
                }
                return s
            })
        },
        updateMessage(state, newMsg) {
            if (!newMsg?.msgType || newMsg?.msgType !== 'UPDATE_MSG') {
                console.error('无效消息，跳过更新：', newMsg)
                return
            }
            const id =  newMsg?.data?.id;
            const newId =  newMsg?.data?.newId;

            const msgIndex = state.messages.findIndex(m => String(m.id) === String(id))
            if (msgIndex !== -1) {
                state.messages[msgIndex] = {
                    ...state.messages[msgIndex],
                    id: newId,
                    status: newMsg?.data?.status
                }
            }
        },
        // 新增：重置滚动标记
        resetScrollFlag(state) {
            state.needScrollToBottom = false;
        },
        // 清空当前会话消息（如切换会话时）
        clearCurrentSessionMessages(state) {
            state.messages = state.messages.filter(
                msg => String(msg.sessionId) !== String(state.currentSessionId) && String(msg.showSessionId) !== String(state.currentSessionId)
            )
        },
        clearChatting(state) {
            state.chatting = false
        },

        // ---------------------- WebSocket状态mutations ----------------------
        // 设置WebSocket实例
        setWebSocket(state, wsInstance) {
            state.webSocket = wsInstance
        },
        // 更新连接状态
        setWsStatus(state, status) {
            state.wsStatus = status
        },
        // 添加消息到队列
        addWsMessageQueue(state, message) {
            state.wsMessageQueue.push(message)
        },
        // 清空消息队列
        clearWsMessageQueue(state) {
            state.wsMessageQueue = []
        },
        clearSessions(state) {
            state.sessions = []
        },
        // 更新重连次数
        setWsReconnectCount(state, count) {
            state.wsReconnectCount = count
        },
        // 设置重连定时器
        setWsReconnectTimer(state, timer) {
            // 清除原有定时器防止内存泄漏
            if (state.wsReconnectTimer) clearTimeout(state.wsReconnectTimer)
            state.wsReconnectTimer = timer
        },
        // 设置心跳定时器
        setWsHeartbeatTimer(state, timer) {
            // 清除原有心跳防止内存泄漏
            if (state.wsHeartbeatTimer) clearInterval(state.wsHeartbeatTimer)
            state.wsHeartbeatTimer = timer
        },
        setNeedScrollToBottom(state, value) {
            state.needScrollToBottom = value
        },
    },
    actions: {
        // ---------------------- 原有用户行为actions ----------------------
        login({ commit, dispatch }, user) {
            commit('setUser', user)
            // 登录成功后初始化WebSocket
            commit('setWsReconnectCount', 0) // 重置重连次数
            console.log('initWebSocket')
            dispatch('initWebSocket')
        },
        logout({ commit, dispatch }) {
            // 登出时关闭WebSocket连接
            dispatch('closeWebSocket')
            commit('resetAuth')
        },

        // ---------------------- WebSocket核心actions ----------------------
        /**
         * 初始化WebSocket连接
         * 依赖用户状态（userId），需在用户登录后调用
         */
        initWebSocket({ state, commit, dispatch }) {
            // 1. 校验前置条件（用户已登录 + 未处于连接中）
            if (!state.user?.id || state.wsStatus === 'connecting' || state.wsStatus === 'open') {
                console.log('initWebSocket: 前置条件不满足，跳过初始化')
                return
            }

            // 2. 构建WS连接地址
            const wsUrl = WS_CONFIG.getBaseUrl(state.user.token)
            const ws = new WebSocket(wsUrl)
            commit('setWebSocket', ws)
            commit('setWsStatus', 'connecting')
            console.log(ws)

            // 3. 监听WS事件
            // 连接成功
            ws.onopen = () => {
                console.log('WebSocket连接成功')
                commit('setWsStatus', 'open')
                commit('setWsReconnectCount', 0) // 重置重连次数
                dispatch('startWsHeartbeat')     // 启动心跳
                dispatch('sendWsQueueMessages')  // 发送队列中缓存的消息
            }

            // 接收消息（可根据业务扩展消息类型处理）
            ws.onmessage = (event) => {
                try {
                    const message = JSON.parse(event.data)
                    console.log('收到WebSocket消息:', message)
                    // 此处可扩展：根据消息类型分发处理（如更新聊天消息、在线状态等）
                    dispatch('dispatchMessage', message);  // 这里是关键
                } catch (error) {
                    console.error('解析WebSocket消息失败:', error)
                }
            }

            // 连接错误
            ws.onerror = (error) => {
                console.error('WebSocket连接错误:', error)
                commit('setWsStatus', 'error')
                dispatch('handleWsReconnect') // 触发重连
            }

            // 连接关闭
            ws.onclose = (event) => {
                console.log('WebSocket连接关闭:', event)
                commit('setWsStatus', 'closed')
                commit('setWebSocket', null)
                // 停止心跳
                commit('setWsHeartbeatTimer', null)
                // 非主动关闭（如网络断开）则触发重连
                if (!event.wasClean) {
                    dispatch('handleWsReconnect')
                }
            }
        },
        // 新增：处理消息路由（根据类型分发到不同 mutation）
        dispatchMessage({ commit }, newMsg) {
            if (!newMsg?.msgType) return;

            // 根据消息类型触发不同的 mutation
            switch (newMsg.msgType) {
                case 'PRIVATE_MSG':
                    newMsg.new = true;
                    // 私发消息：触发 appendMessage
                    commit('appendMessage', newMsg);
                    break;
                case 'HEARTBEAT_RESP':
                    // 心跳响应：触发 handleMessage
                    commit('handleHeartBeatRespMessage', newMsg);
                    break;
                case 'MSG_READ':
                    commit('handleMsgReadMessage', newMsg);
                    break;
                case 'USER_ONLINE':
                    commit('handleUserOnlineMessage', newMsg);
                    break;
                case 'USER_OFFLINE':
                    commit('handleUserOfflineMessage', newMsg);
                    break;
                case 'SENT':
                    commit('handleSentMessage', newMsg);
                    break
                // 其他消息类型...
                default:
                    console.log('未处理的消息类型:', newMsg.msgType);
            }
        },
        /**
         * 辅助mutation：切换当前选中的会话（用于重置未读计数）
         * @param {Object} state - Vuex状态
         * @param {String/Number} sessionId - 要切换的会话ID
         */
        setCurrentSessionId(state, sessionId) {
            // 切换前重置原会话的“滚动标记”
            state.needScrollToBottom = false
            // 切换到新会话，重置该会话的未读计数
            state.sessions.forEach(session => {
                if (session.id === sessionId) {
                    session.unreadCount = 0
                }
            })
            // 更新当前会话ID
            state.currentSessionId = sessionId
        },
        /**
         * 发送WebSocket消息
         * @param state
         * @param commit
         * @param {Object} message - 待发送的消息（需包含msgType、data等结构）
         */
        sendWsMessage({ state, commit }, message) {
            // 1. 校验消息格式
            if (!message?.msgType) {
                console.error('WebSocket消息缺少msgType字段')
                return
            }

            const stringifiedMsg = JSON.stringify(message)

            // 2. 根据连接状态处理消息
            if (state.wsStatus === 'open' && state.webSocket) {
                // 连接正常：直接发送
                try {
                    state.webSocket.send(stringifiedMsg)
                } catch (error) {
                    console.error('WebSocket消息发送失败:', error)
                    commit('addWsMessageQueue', stringifiedMsg) // 发送失败加入队列
                }
            } else {
                // 连接异常：加入消息队列
                console.warn('WebSocket未连接，消息已加入队列')
                commit('addWsMessageQueue', stringifiedMsg)
            }
        },

        /**
         * 发送队列中缓存的消息（连接恢复后调用）
         */
        sendWsQueueMessages({ state, commit }) {
            if (state.wsStatus !== 'open' || !state.webSocket || state.wsMessageQueue.length === 0) return

            // 批量发送队列消息
            state.wsMessageQueue.forEach((msg) => {
                try {
                    state.webSocket.send(msg)
                } catch (error) {
                    console.error('队列消息发送失败:', error)
                    // 保留发送失败的消息（下次重连再试）
                    commit('addWsMessageQueue', msg)
                }
            })

            // 全部发送成功后清空队列
            commit('clearWsMessageQueue')
        },

        /**
         * 处理WebSocket重连逻辑
         */
        handleWsReconnect({ state, commit, dispatch }) {
            // 1. 校验重连条件（未超过最大重连次数 + 用户已登录）
            if (state.wsReconnectCount >= WS_CONFIG.MAX_RECONNECT_COUNT || !state.user?.id) {
                console.error('WebSocket重连次数已达上限，停止重连')
                commit('setWsReconnectCount', 0)
                return
            }

            // 2. 计算下次重连时间（指数退避：3s → 6s → 12s...，最大不超过30s）
            const reconnectDelay = Math.min(
                WS_CONFIG.RECONNECT_INTERVAL * Math.pow(2, state.wsReconnectCount),
                30000
            )

            // 3. 设置重连定时器
            const timer = setTimeout(() => {
                console.log(`WebSocket第${state.wsReconnectCount + 1}次重连...`)
                commit('setWsReconnectCount', state.wsReconnectCount + 1)
                dispatch('initWebSocket') // 重新初始化连接
            }, reconnectDelay)

            commit('setWsReconnectTimer', timer)
        },

        /**
         * 启动WebSocket心跳（防止长连接超时）
         */
        startWsHeartbeat({ state, commit, dispatch, getters  }) {
            // 清除原有心跳
            commit('setWsHeartbeatTimer', null)

            // 定时发送心跳消息
            const timer = setInterval(() => {
                if (state.wsStatus === 'open' && state.webSocket) {
                    dispatch('sendWsMessage', {
                        msgType: 'HEARTBEAT',
                        data: { userId: state.user.id, timestamp: Date.now() }
                    })
                }
            }, WS_CONFIG.HEARTBEAT_INTERVAL)
            console.log(`发送心跳 | 时间: ${new Date().toLocaleTimeString()}`)
            // 检查心跳超时（防止后端无响应）
            if (getters.isHeartbeatTimeout) {
                console.warn('心跳超时，触发重连')
                dispatch('handleWsReconnect')
            }
            commit('setWsHeartbeatTimer', timer)
        },

        /**
         * 主动关闭WebSocket连接
         * @param state
         * @param commit
         * @param {boolean} isLogout - 是否因登出触发（登出时不重连）
         */
        closeWebSocket({ state, commit }, isLogout = false) {
            // 1. 关闭WebSocket实例
            if (state.webSocket) {
                // 标记为主动关闭（避免触发重连）
                state.webSocket.close(1000, isLogout ? 'user-logout' : 'manual-close')
                commit('setWebSocket', null)
            }

            // 2. 清理状态
            commit('setWsStatus', 'closed')
            commit('setWsReconnectTimer', null)   // 清除重连定时器
            commit('setWsHeartbeatTimer', null)   // 清除心跳定时器
            if (isLogout) {
                commit('clearWsMessageQueue')       // 登出时清空消息队列
                commit('clearSessions')
                commit('clearChatting')
                commit('setCurrentSessionId', null) // 登出时重置当前会话ID
                commit('setWsReconnectCount', 0)    // 重置重连次数
            }
        }
    },
    getters: {
        // ---------------------- 原有用户权限getter ----------------------
        isAdmin: state => {
            return state.user?.id === 1 && state.user?.username === 'admin'
        },
        // 新增：获取滚动状态
        shouldScrollToBottom: state => state.needScrollToBottom,
        // ---------------------- WebSocket状态getters ----------------------
        // 获取WebSocket连接状态文本（用于UI展示）
        wsStatusText: state => {
            const statusMap = {
                closed: '已断开',
                connecting: '连接中...',
                open: '已连接',
                error: '连接错误'
            }
            return statusMap[state.wsStatus] || '未知状态'
        },
        // 判断WebSocket是否可发送消息
        canSendWsMessage: state => {
            return state.wsStatus === 'open' && !!state.webSocket
        },
        // 获取未发送消息队列长度
        wsQueueLength: state => {
            return state.wsMessageQueue.length
        },
        // 心跳是否超时（30秒未收到响应则视为超时）
        isHeartbeatTimeout: (state) => {
            return state.lastHeartbeatTime > 0 &&
                Date.now() - state.lastHeartbeatTime > 30000
        },
        getSessions: state => {
            return state.sessions
        },
        getSession: state => {
            return (sessionId) => {
                return state.sessions.find(session => String(session.id) === String(sessionId))
            }
        }
    },
    plugins: [
        createPersistedState({
            key: 'quote-manager',
            paths: ['user'] // WebSocket实例不可序列化，仅持久化用户状态
        })
    ]
})
// ---------------------- 辅助函数：消息时间格式化（与组件逻辑一致） ----------------------
function formatMsgTime(timeStr) {
    if (!timeStr) return ''
    const date = new Date(timeStr)
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const msgDate = new Date(date.getFullYear(), date.getMonth(), date.getDate())

    if (msgDate.getTime() === today.getTime()) {
        return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
    }
    if (msgDate.getTime() === today.getTime() - 24 * 60 * 60 * 1000) {
        return `昨天 ${date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`
    }
    if (date.getFullYear() === now.getFullYear()) {
        return `${date.getMonth() + 1}-${date.getDate()} ${date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`
    }
    return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()} ${date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`
}
