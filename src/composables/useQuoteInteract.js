import { useStore } from 'vuex'
import { showToast } from '@/utils/toast'
import {useRouter} from "vue-router";

export const useQuoteInteract = () => {
    const router = useRouter()
    const store = useStore()

    // 登录校验：返回true表示已登录，false表示未登录并跳转
    const checkLogin = () => {
        if (!store.state.user) {
            showToast('请先登录')
            router.push('/login')
            return false
        }
        return true
    }

    // 点赞前置处理
    const beforeLike = () => {
        return checkLogin()
    }

    // 收藏前置处理
    const beforeFavorite = () => {
        return checkLogin()
    }

    // 关注前置处理
    const beforeFollow = () => {
        return checkLogin()
    }

    return {
        checkLogin,
        beforeLike,
        beforeFavorite,
        beforeFollow
    }
}