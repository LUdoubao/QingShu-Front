import { createRouter, createWebHistory } from 'vue-router'
import { showToast } from "@/utils/toast.js";
import { isMobile } from '@/utils/device';
import HomePage from '@/pages/HomePage.vue'
import Login from '@/pages/Login.vue'
import Register from '@/pages/Register.vue'
import Quotes from '@/views/QuoteListPage.vue'
import QuoteRecommend from '@/views/QuoteRecommendPage.vue'
import QuoteManager from '@/pages/QuoteManager.vue'
import QuoteVerify from '@/pages/QuoteVerify.vue'
import NotificationDetail from '@/pages/NotificationDetail.vue'
import SettingsPage from '@/pages/SettingsPage.vue'
import PrivacySettingsPage from '@/pages/PrivacySettingsPage.vue'
import UserFollowing from '@/pages/UserFollowing.vue'
import UserFollowers from '@/pages/UserFollowers.vue'
import EditProfile from '@/pages/EditProfile.vue'
import Nickname from '@/pages/Nickname.vue'
import Signature from '@/pages/Signature.vue'
import FolderManagement from '@/pages/FolderManagement.vue'
import AccountSecurity from '@/pages/AccountSecurity.vue'
import UpdateEmail from '@/pages/EmailForm.vue'
import ChangePassword from '@/pages/ChangePassword.vue'
import SystemNotification from '@/pages/SystemNotification.vue'
import LikeNotification from '@/pages/LikeNotification.vue'
import CommentNotification from '@/pages/CommentNotification.vue'
import AuditQuoteDetail from '@/pages/AuditQuoteDetail.vue'
import DialogDetail from '@/pages/DialogDetail.vue'
import TagList from '@/pages/TagSelect.vue'
import TopicDetail from '@/pages/TopicDetail.vue'
import TopicList from '@/pages/TopicList.vue'
import BlacklistManagement from '@/pages/BlacklistManagement.vue'
import UserReportDetail from '@/pages/UserReportDetail.vue'
import UserReportList from '@/pages/UserReportList.vue'
import AdminReportList from '@/pages/AdminReportList.vue'
import AdminReportDetail from '@/pages/AdminReportDetail.vue'
import ChatList from "@/pages/ChatList.vue";
import CreatorCenter from "@/pages/CreatorCenter.vue";
import ArticleManagement from "@/pages/ArticleManagement.vue";
import ContentData from "@/pages/ContentData.vue";
import QuoteCard from '@/components/card/QuoteCard.vue'
import ShareCard from '@/components/card/ShareCard.vue'
import Card1 from '@/components/card/1.vue'
import Card2 from '@/components/card/2.vue'
const routes = [
    {
        path: '/',
        component: HomePage
    },
    {
        path: '/login',
        component: Login
    },
    {
        path: '/register',
        component: Register
    },
    {
        path: '/quotes', // 动态路由参数
        component: Quotes,
        name: 'QuoteList', // 添加 name，用于 keep-alive
        meta: {
            requiresAuth: true,
            keepAlive: true,  // 标记需要缓存
            title: '引文列表',
            saveScrollPosition: true // 标记需要保存滚动位置
        }
    },
    {
        path: '/quoteRecommend', // 动态路由参数
        component: QuoteRecommend,
        name: 'QuoteRecommend', // 添加 name，用于 keep-alive
        meta: {
            requiresAuth: true,
            keepAlive: true,  // 标记需要缓存
            title: '推荐列表',
            saveScrollPosition: true // 标记需要保存滚动位置
        }
    },
    {
        path: '/quotes',
        children: [
            // 创建引文路由
            {
                path: 'create',
                component: () => {
                    if (isMobile()) {
                        // 移动端组件
                        return import('@/pages/QuoteCreate.vue')
                    } else {
                        // 桌面端组件
                        return import('@/pages/QuoteCreate_PC.vue')
                    }
                },
                meta: { requiresAuth: true },
                name: 'QuoteCreate' // 添加命名路由，便于编程式导航
            },
            {
                path: 'edit/:id',
                component: () => {
                    if (isMobile()) {
                        // 移动端组件
                        return import('@/pages/QuoteUpdate.vue')
                    } else {
                        // 桌面端组件
                        return import('@/pages/QuoteUpdate_PC.vue')
                    }
                },
                meta: { requiresAuth: true },
                name: 'QuoteUpdate'
            }
        ]
    },
    // 新增标签相关路由
    {
        path: '/tags',
        meta: { requiresAuth: true }, // 标签管理也需要认证
        children: [
            // 标签列表路由
            {
                path: '',
                component: TagList,
                name: 'TagList'
            }
        ]
    },
    {
        path: '/quotes/manager', // 动态路由参数
        component: QuoteManager,
        meta: { requiresAuth: true }
    },
    {
        path: '/quotes/verify',
        name: 'QuoteVerify',
        component: QuoteVerify,
        meta: {
            requiresAuth: true,
            requiresAdmin: true // 添加管理员标记
        }
    },
    {
        path: '/notifications',
        name: 'NotificationList',
        component: () => {
            if (isMobile()) {
                // 移动端组件
                return import('@/pages/NotificationList.vue')
            } else {
                // 桌面端组件
                return import('@/pages/NotificationList_PC.vue')
            }
        },
        meta: { requiresAuth: true }
    },
    {
        path: '/notifications/detail/:id',
        name: 'NotificationDetail',
        component: NotificationDetail,
        meta: { requiresAuth: true }
    },
    {
        path: '/chats',
        name: 'ChatList',
        component: ChatList,
        props: (route) => ({
            shareSessionId: route.query.shareSessionId,
            defaultContent: route.query.defaultContent
        }),
        meta: { requiresAuth: true }
    },
    {
        path: '/like/hot',
        name: 'HotContent',
        component: () => {
            if (isMobile()) {
                // 移动端组件
                return import('@/pages/QuoteHot.vue')
            } else {
                // 桌面端组件
                return import('@/pages/QuoteHot_PC.vue')
            }
        },
        meta: {
            title: '热门排行榜',
            meta: { requiresAuth: true }
        }
    },
    {
        path: '/user/profile/:userId',
        name: 'PersonalCenter',
        component: () => {
            if (isMobile()) {
                // 移动端组件
                return import('@/pages/PersonalCenter.vue')
            } else {
                // 桌面端组件
                return import('@/pages/PersonalCenter_PC.vue')
            }
        },
        meta: { requiresAuth: true }
    },
    {
        path: '/quotes/:id',
        name: 'QuoteDetail',
        component: () => {
            if (isMobile()) {
                // 移动端组件
                return import('@/pages/QuoteDetail.vue')
            } else {
                // 桌面端组件
                return import('@/pages/QuoteDetail_PC.vue')
            }
        },
        props: true, // 将路由参数传递为组件的props
        meta: {
            requiresAuth: true,
            isDetailPage: true // 标记这是详情页
        }
    },
    {
        path: '/public/share/:type/:id/:hash',
        name: 'QuoteShare',
        component: ShareCard,
        props: route => ({
            shareType: route.params.type,
            resourceId: route.params.id,
            shareHash: route.params.hash
        })
    },
    {
        path: '/followFeed',
        name: 'FollowFeed',
        component: () => {
            if (isMobile()) {
                // 移动端组件
                return import('@/pages/FollowFeed.vue')
            } else {
                // 桌面端组件
                return import('@/pages/FollowFeed_PC.vue')
            }
        },
        meta: {
            requiresAuth: true
        }
    },
    {
        path: '/topic/detail/:id',
        name: 'TopicDetail',
        component: TopicDetail,
        meta: {
            requiresAuth: true
        }
    },
    {
        path: '/topicList',
        name: 'TopicList',
        component: TopicList,
        meta: {
            requiresAuth: true
        }
    },
    {
        path: '/settings',
        name: 'SettingsPage',
        component: SettingsPage,
        meta: {
            requiresAuth: true
        }
    },
    {
        path: '/settings/privacy',
        name: 'PrivacySettingsPage',
        component: PrivacySettingsPage,
        meta: {
            requiresAuth: true
        }
    },
    {
        path: '/user/following/:userId', // 关注列表路由（带目标用户ID参数）
        name: 'UserFollowing',
        component: UserFollowing,
        meta: {
            requireAuth: true, // 需要登录才能访问
            title: '关注列表' // 页面标题
        }
    },
    {
        path: '/user/followers/:userId',
        name: 'UserFollowers',
        component: UserFollowers,
        meta: {
            requireAuth: true, // 需要登录才能访问
            title: '粉丝列表' // 页面标题
        }
    },
    {
        path: '/user/edit/:userId',
        name: 'EditProfile',
        component: EditProfile,
        meta: {
            requireAuth: true, // 需要登录才能访问
            title: '编辑主页' // 页面标题
        }
    },
    {
        path: '/settings/account-security/:userId',
        name: 'AccountSecurity',
        component: AccountSecurity,
        meta: {
            requireAuth: true, // 需要登录才能访问
            title: '账号安全' // 页面标题
        }
    },
    {
        path: '/user/edit/nickname/:userId',
        name: 'Nickname',
        component: Nickname,
        meta: {
            requireAuth: true, // 需要登录才能访问
            title: '编辑昵称' // 页面标题
        }
    },
    {
        path: '/user/edit/signature/:userId',
        name: 'Signature',
        component: Signature,
        meta: {
            requireAuth: true, // 需要登录才能访问
            title: '编辑签名' // 页面标题
        }
    },
    {
        path: '/folder/manage/:folderId',
        name: 'FolderManagement',
        component: FolderManagement,
        meta: {
            requireAuth: true, // 需要登录才能访问
            title: '收藏夹管理' // 页面标题
        }
    },
    {
        path: '/user/updateEmail',
        name: 'UpdateEmail',
        component: UpdateEmail,
        meta: {
            requireAuth: true, // 需要登录才能访问
            title: '更新邮箱' // 页面标题
        }
    },
    {
        path: '/user/changePwd',
        name: 'ChangePassword',
        component: ChangePassword,
        meta: {
            requireAuth: true, // 需要登录才能访问
            title: '更新密码' // 页面标题
        }
    },
    {
        path: '/notifications/type/system',
        name: 'SystemNotification',
        component: SystemNotification,
        meta: {
            requireAuth: true, // 需要登录才能访问
            title: '系统通知' // 页面标题
        }
    },
    {
        path: '/notifications/type/like',
        name: 'LikeNotification',
        component: LikeNotification,
        meta: {
            requireAuth: true, // 需要登录才能访问
            title: '点赞通知' // 页面标题
        }
    },
    {
        path: '/notifications/type/comment',
        name: 'CommentNotification',
        component: CommentNotification,
        meta: {
            requireAuth: true, // 需要登录才能访问
            title: '评论通知' // 页面标题
        }
    },
    {
        path: '/search',
        name: 'SearchPage',
        component: () => {
            if (isMobile()) {
                // 移动端组件
                return import('@/pages/SearchPage.vue')
            } else {
                // 桌面端组件
                return import('@/pages/SearchPage_PC.vue')
            }
        },
        meta: {
            requireAuth: true, // 需要登录才能访问
            title: '搜索' // 页面标题
        }
    },
    {
        path: '/privacy/blacklist',
        name: 'BlacklistManagement',
        component: BlacklistManagement,
        meta: {
            requireAuth: true, // 需要登录才能访问
            title: '黑名单管理' // 页面标题
        }
    },
    {
        path: '/notifications/verifyQuote/detail/:id',
        name: 'VerifyQuoteDetail',
        component: () => {
            if (isMobile()) {
                // 移动端组件
                return import('@/pages/VerifyQuoteDetail.vue')
            } else {
                // 桌面端组件
                return import('@/pages/VerifyQuoteDetail_PC.vue')
            }
        },
        meta: {
            requireAuth: true, // 需要登录才能访问
            title: '引文待审核详情'
        }
    },
    {
        path: '/notifications/auditQuote/detail/:id',
        name: 'AuditQuoteDetail',
        component: AuditQuoteDetail,
        meta: {
            requireAuth: true, // 需要登录才能访问
            title: '引文审核结果详情'
        }
    },
    {
        path: '/user/report/list',
        name: 'UserReportList',
        component: UserReportList,
        meta: {
            requireAuth: true, // 需要登录才能访问
            title: '举报记录'
        }
    },
    {
        path: '/admin/report/list',
        name: 'AdminReportList',
        component: AdminReportList,
        meta: {
            requireAuth: true, // 需要登录才能访问
            title: '举报管理'
        }
    },
    {
        path: '/user/reports/:id',
        name: 'UserReportDetail',
        component: UserReportDetail,
        meta: {
            requireAuth: true, // 需要登录才能访问
            title: '举报详情'
        }
    },
    {
        path: '/admin/reports/:id',
        name: 'AdminReportDetail',
        component: AdminReportDetail,
        meta: {
            requireAuth: true, // 需要登录才能访问
            title: '举报处理'
        }
    },
    {
        path: '/chat/detail', // 完整路径：/chat/detail（与router.push的path匹配）
        name: 'DialogDetail', // 路由名称（推荐用name跳转，路径变更时无需修改）
        component: DialogDetail, // 懒加载聊天详情组件
        props: (route) => ({
            // 将query参数映射为组件props（组件内可直接通过props接收，无需依赖$route.query）
            sessionId: route.query.sessionId,
            targetUserId: route.query.targetUserId,
            targetUserName: route.query.targetUserName,
            targetUserAvatar: route.query.targetUserAvatar,
            defaultContent: route.query.defaultContent
        }),
        meta: {
            title: '聊天详情', // 基础标题（组件内可动态更新为“用户名 - 聊天”）
            requiresAuth: true, // 聊天页面需登录权限
            keepAlive: false, // 不缓存（避免切换会话时显示旧数据）
            noSidebar: true // 自定义meta：聊天详情页隐藏侧边栏（可选，根据布局需求）
        },
        // 路由导航守卫：进入前校验必填参数（避免参数缺失导致页面报错）
        beforeEnter: (to, from, next) => {
            const {sessionId, targetUserId} = to.query
            // 校验核心必填参数（参考ChatDetail组件initPageParams的参数校验逻辑）
            if (!sessionId || !targetUserId) {
                showToast('聊天参数缺失，无法进入聊天页')
                next({name: 'NotificationList'}) // 参数缺失时跳回聊天列表
                return
            }
            // 校验通过，允许进入页面
            next()
        }
    },
    {
        path: '/creator/center',
        name: 'CreatorCenter',
        component: CreatorCenter,
        meta: {
            requireAuth: true, // 需要登录才能访问
            title: '创作者中心'
        }
    },
    {
        path: '/creator/articles',
        name: 'ArticleManagement',
        component: ArticleManagement,
        meta: {
            requireAuth: true, // 需要登录才能访问
            title: '文章管理'
        }
    },
    {
        path: '/content/data',
        name: 'ContentData',
        component: ContentData,
        meta: {
            requireAuth: true, // 需要登录才能访问
            title: '内容数据'
        }
    },
]

const router = createRouter({
    history: createWebHistory(),
    routes,
    scrollBehavior(to, from, savedPosition) {
        // 如果目标路由需要保存滚动位置，且是从详情页返回
        if (to.meta?.saveScrollPosition && from.meta?.isDetailPage) {
            // 返回 savedPosition（配合 keep-alive 使用）
            if (savedPosition) {
                return savedPosition
            }
            // 如果没有 savedPosition，保持当前位置（不滚动）
            return false
        }

        // 默认行为：返回顶部
        return { top: 0, behavior: 'smooth' }
    }
})

// 添加导航守卫
router.beforeEach(async (to, from, next) => {
    const token = localStorage.getItem('token')
    const user = JSON.parse(localStorage.getItem('user') || 'null')

    // 1. 检查认证页面（登录/注册）
    const isAuthRoute = ['/login', '/register'].includes(to.path)
    if (isAuthRoute) {
        if (token && user) {
            // 已登录用户访问认证页面，重定向到首页
            return next('/quotes')
        }
        // 未登录用户访问认证页面，直接放行
        return next()
    }

    // 2. 检查受保护路由
    const isProtectedRoute = to.matched.some(record => record.meta.requiresAuth)
    if (isProtectedRoute && !token) {
        // 未登录用户访问受保护路由，重定向到登录页
        return next({
            path: '/',
            query: { redirect: to.fullPath } // 保存原始路径以便登录后跳转
        })
    }

    // 3. 检查管理员权限
    if (to.meta.requiresAdmin) {
        try {
            // 验证管理员身份
            if (user?.id === 1 && user?.username === 'admin') {
                return next() // 是管理员，放行
            } else {
                return next('/') // 非管理员，重定向到首页
            }
        } catch (error) {
            console.error('验证管理员失败:', error)
            return next('/')
        }
    }

    // 4. 默认放行
    next()
})
// 路由配置中添加全局后置守卫
router.afterEach((to, from) => {
    // 当跳转到quotes页面时
    if (to.path === '/quotes') {
        // 确保页面加载后重置滚动相关样式
        setTimeout(() => {
            // 重置body的overflow属性
            document.body.style.overflow = 'auto';
            // 重置html的overflow属性
            document.documentElement.style.overflow = 'auto';
            // 触发一次滚动事件刷新
            window.dispatchEvent(new Event('scroll'));
        }, 0);
    }
});

export default router
