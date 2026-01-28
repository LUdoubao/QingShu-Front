import axios from './index'

// 获取收藏夹列表
export const getFavoriteFolders = (userId, type = 0) => {
    return axios.get('/favorite/folder/list', {
        params: { userId, type }
    })
}

// 获取收藏状态
export const getFavoriteStatus = (userId, contentIds) => {
    return axios.post('/favorite/status', contentIds, {
        params: { userId }
    })
}

// 添加收藏
export const addFavorite = (params) => {
    return axios.post('/favorite/add', null, { params })
}

// 取消收藏
export const cancelFavorite = (params) => {
    return axios.post('/favorite/remove', null, { params })
}

// 创建收藏夹
export const createFavoriteFolder = (params) => {
    return axios.post('/favorite/folder/create', null, { params })
}