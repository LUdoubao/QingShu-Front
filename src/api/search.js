import request from '@/api/index.js'

export const getSearchSuggestions = async (keyword) => {
  const response = await request.get('/search/suggestions', {
    params: { keyword }
  })

  const result = response.data
  if (result.code !== 200) {
    throw new Error(result.message || '获取搜索建议失败')
  }

  return result.data || { quotes: [], tags: [], categories: [] }
}

export const getSearchResults = async ({ keyword, page = 1, size = 10, type = 'quote' }) => {
  const response = await request.get('/search/results', {
    params: { keyword, page, size, type }
  })

  const result = response.data
  if (result.code !== 200) {
    throw new Error(result.message || '搜索失败')
  }

  return result.data || { total: 0, records: [], current: 1, size, pages: 0 }
}

export const getSearchHistory = async () => {
  const response = await request.get('/search/history')
  const result = response.data

  if (result.code !== 200) {
    throw new Error(result.message || '获取搜索历史失败')
  }

  return Array.isArray(result.data) ? result.data : []
}

export const clearSearchHistory = async () => {
  const response = await request.post('/search/clear')
  const result = response.data

  if (result.code !== 200) {
    throw new Error(result.message || '清空搜索历史失败')
  }

  return true
}

