import axios from './index'

// 关注用户
export const followUser = (targetUserId) => {
    return axios.post(`/user/relations/follow?targetUserId=${Number(targetUserId)}`)
}

// 取消关注
export const unfollowUser = (targetUserId) => {
    return axios.post(`/user/relations/unfollow?targetUserId=${Number(targetUserId)}`)
}

// 检查个人主页权限
export const checkProfilePermission = (targetUserId) => {
    return axios.get('/user/privacy/profile', { params: { targetUserId } })
}

// 导航到用户个人主页（含权限校验）
export const navigateToProfile = async (router, store, targetUserId, showToast) => {
    if (!store.state.user) {
        showToast('请先登录查看个人主页')
        return router.push('/login')
    }
    if (!targetUserId) {
        showToast('用户信息不存在')
        return
    }
    // 自己的主页直接访问
    if (String(store.state.user.id) === String(targetUserId)) {
        return router.push(`/user/profile/${targetUserId}`)
    }
    // 检查权限
    const res = await checkProfilePermission(targetUserId)
    if (res.data.code === 200 && res.data.data) {
        router.push(`/user/profile/${targetUserId}`)
    } else {
        showToast('无权限访问该用户主页')
    }
}