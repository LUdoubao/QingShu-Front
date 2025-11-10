<template>
    <aside class="w-16 md:w-56 bg-white border-r border-gray-200 flex-shrink-0 fixed h-full z-20">
        <nav class="py-4 h-full flex flex-col">
            <!-- 首页（独立菜单） -->
            <a
                href="/creator/center"
                class="flex items-center gap-3 px-3 py-3 mb-1 transition-all duration-200"
                :class="isActive('/creator/center') ? 'active' : 'text-gray-700 non-active'"
            >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path>
                </svg>
                <span class="hidden md:inline text-sm font-medium">首页</span>
            </a>

            <!-- 内容管理（下拉菜单） -->
            <div class="relative">
                <!-- 父级菜单 -->
                <div
                    class="flex items-center justify-between gap-3 px-3 py-3 mb-1 w-full cursor-pointer transition-all duration-200"
                    :class="isContentParentActive ? 'active' : 'text-gray-700 non-active'"
                    @click="isContentOpen = !isContentOpen"
                >
                    <div class="flex items-center gap-3">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
                        </svg>
                        <span class="hidden md:inline text-sm font-medium">内容管理</span>
                    </div>
                    <!-- 下拉箭头 -->
                    <svg
                        class="w-4 h-4 transition-transform duration-200"
                        :class="isContentOpen ? 'rotate-180' : ''"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                    </svg>
                </div>

                <!-- 子菜单 -->
                <div
                    class="hidden md:block pl-10 py-1 space-y-1 border-l-2 ml-3 overflow-hidden transition-all duration-200"
                    :class="[
                    isContentOpen ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0',
                    isContentParentActive ? 'border-blue-200' : 'border-gray-100'
                  ]"
                >
                    <a
                        href="/creator/articles"
                        class="block py-1.5 text-xs font-medium transition-colors"
                        :class="isActive('/creator/articles') ? 'text-blue-600' : 'text-gray-600 hover:text-blue-600'"
                    >
                        文章管理
                    </a>
                </div>
            </div>

            <!-- 数据中心（下拉菜单） -->
            <div class="relative">
                <!-- 父级菜单 -->
                <div
                    class="flex items-center justify-between gap-3 px-3 py-3 mb-1 w-full cursor-pointer transition-all duration-200"
                    :class="isDataParentActive ? 'active' : 'text-gray-700 non-active'"
                    @click="isDataOpen = !isDataOpen"
                >
                    <div class="flex items-center gap-3">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                        </svg>
                        <span class="hidden md:inline text-sm font-medium">数据中心</span>
                    </div>
                    <!-- 下拉箭头 -->
                    <svg
                        class="w-4 h-4 transition-transform duration-200"
                        :class="isDataOpen ? 'rotate-180' : ''"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                    </svg>
                </div>

                <!-- 子菜单 -->
                <div
                    class="hidden md:block pl-10 py-1 space-y-1 border-l-2 ml-3 overflow-hidden transition-all duration-200"
                    :class="[
                    isDataOpen ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0',
                    isDataParentActive ? 'border-blue-200' : 'border-gray-100'
                  ]"
                >
                    <a
                        href="/content/data"
                        class="block py-1.5 text-xs font-medium transition-colors"
                        :class="isActive('/content/data') ? 'text-blue-600' : 'text-gray-600 hover:text-blue-600'"
                    >
                        内容数据
                    </a>
                </div>
            </div>
        </nav>
    </aside>
</template>

<style scoped>
a {
    text-decoration: none;
}

.active {
    @apply text-blue-600 bg-blue-50 border-r-4 border-blue-600;
}

.non-active:hover {
    @apply bg-gray-50 text-gray-900;
}

@media (max-width: 768px) {
    .w-4.h-4 {
        display: none;
    }
}
</style>

<script setup lang="ts">
import { useRoute } from 'vue-router';
import { ref, computed } from 'vue';

const route = useRoute();
const isContentOpen = ref(false);
const isDataOpen = ref(false);

/**
 * 精确匹配路由：仅当前路由完全等于目标路径，或为目标路径的子路径（以 / 分隔）时才匹配
 * 解决类似 /creator/articlesXXX 被误判为匹配的问题
 */
const isActive = (targetPath: string) => {
    // 正则表达式：匹配精确路径或子路径（确保 targetPath 后是 / 或路径结束）
    const regex = new RegExp(`^${targetPath}(/.*)?$`);
    const isMatch = regex.test(route.path);
    console.log('isMatch:',targetPath + ' ' + isMatch)
    return isMatch;
};

/**
 * 内容管理父菜单激活状态：子菜单路由匹配时激活
 */
const isContentParentActive = computed(() => {
    // 仅匹配 /creator/articles 及其子路径（如 /creator/articles/123）
    return new RegExp('^/creator/articles(/.*)?$').test(route.path);
});

/**
 * 数据中心父菜单激活状态
 */
const isDataParentActive = computed(() => {
    return new RegExp('^/content/data(/.*)?$').test(route.path);
});

// 初始化菜单状态
const initMenuState = () => {
    isContentOpen.value = isContentParentActive.value;
    isDataOpen.value = isDataParentActive.value;
};

initMenuState();
</script>