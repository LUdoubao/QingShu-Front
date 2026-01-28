/**
 * 判断是否为诗句
 * @param {string} content - 引文内容
 * @returns {boolean}
 */
export const isPoetry = (content) => {
    if (!content) return false
    const lines = content.split('\n').filter(line => line.trim())
    // 判定条件：行数≥2 且 单行字符数≤20
    return lines.length >= 2 && lines.every(line => line.trim().length <= 20)
}

/**
 * 拼接标签和话题的文本（用于title提示）
 * @param {object} quote - 引文对象
 * @returns {string}
 */
export const getTagsTopicsText = (quote) => {
    let text = ''
    if (quote.tags && quote.tags.length > 0) {
        text += `标签：${quote.tags.map(tag => tag.name).join('、')}`
    }
    if (quote.topics && quote.topics.length > 0) {
        text += `${text ? ' | ' : ''}话题：${quote.topics.map(topic => topic.name).join('、')}`
    }
    return text
}