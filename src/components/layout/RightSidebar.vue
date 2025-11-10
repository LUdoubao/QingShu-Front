<template>
    <aside class="w-0 lg:w-72 bg-white border-l border-gray-200 flex-shrink-0 overflow-y-auto hidden lg:block transition-all duration-300">
        <div class="p-5">
            <!-- 创作者公告 -->
            <div class="mb-6 bg-amber-50 border border-amber-100 rounded-lg p-4">
                <h3 class="font-medium text-gray-900 flex items-center gap-2 mb-3">
                    <svg class="w-4 h-4 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                    创作者公告
                </h3>
                <p class="text-sm text-gray-600 line-clamp-2">
                    近期平台将优化内容推荐机制，优质原创内容将获得更多流量扶持，详情请查看公告。
                </p>
                <a href="#" class="text-xs text-blue-600 mt-2 block hover:underline">查看详情 →</a>
            </div>
        </div>
    </aside>
</template>

<style scoped>
/* 滚动条优化 */
::-webkit-scrollbar {
    width: 4px;
}
::-webkit-scrollbar-thumb {
    background: #e2e8f0;
    border-radius: 2px;
}
::-webkit-scrollbar-thumb:hover {
    background: #cbd5e1;
}

/* 链接样式统一 */
a {
    text-decoration: none;
}
</style>