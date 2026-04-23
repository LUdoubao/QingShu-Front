/**
 * 判断是否为诗句
 * @param {string} content - 引文内容
 * @returns {boolean}
 */
export { isPoetry } from "@/shared/lib/quote-format";

/**
 * 拼接标签和话题的文本（用于title提示）
 * @param {object} quote - 引文对象
 * @returns {string}
 */
export { getTagsTopicsText } from "@/shared/lib/quote-format";
