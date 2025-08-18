<template>
  <div v-if="showTips" class="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
    <div class="bg-white rounded-2xl max-w-md w-full shadow-xl overflow-hidden transform transition-all">
      <!-- 弹窗头部 -->
      <div class="bg-amber-50 border-b border-amber-100 px-6 py-4 flex justify-between items-center">
        <h3 class="text-xl font-semibold text-gray-800">青书使用指南</h3>
        <button 
          class="text-gray-500 hover:text-gray-800 transition-colors"
          @click="closeTips"
        >
          <i class="iconfont icon-guanbi text-xl"></i>
        </button>
      </div>
      
      <!-- 弹窗内容 -->
      <div class="p-6 max-h-[70vh] overflow-y-auto">
        <p class="text-gray-600 mb-6 text-center">欢迎使用青书，这里是各功能区域的简要说明</p>
        
        <div class="space-y-5">
          <!-- 功能说明列表 -->
          <div class="flex items-start gap-4 p-3 rounded-xl hover:bg-amber-50 transition-colors">
            <div class="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
              <span class="font-semibold text-amber-600">首页</span>
            </div>
            <div>
              <h4 class="font-medium text-gray-800">​青书·​天枢​</h4>
              <p class="text-gray-600 text-sm mt-1">系统总览与入口，快速导航至各功能模块</p>
            </div>
          </div>
          
          <div class="flex items-start gap-4 p-3 rounded-xl hover:bg-amber-50 transition-colors">
            <div class="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
              <span class="font-semibold text-amber-600">列表</span>
            </div>
            <div>
              <h4 class="font-medium text-gray-800">青书·集</h4>
              <p class="text-gray-600 text-sm mt-1">浏览所有引文内容，支持筛选与搜索</p>
            </div>
          </div>
          
          <div class="flex items-start gap-4 p-3 rounded-xl hover:bg-amber-50 transition-colors">
            <div class="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
              <span class="font-semibold text-amber-600">管理</span>
            </div>
            <div>
              <h4 class="font-medium text-gray-800">青书·秩</h4>
              <p class="text-gray-600 text-sm mt-1">管理您创建的引文，可进行编辑与删除</p>
            </div>
          </div>
          
          <div class="flex items-start gap-4 p-3 rounded-xl hover:bg-amber-50 transition-colors">
            <div class="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
              <span class="font-semibold text-amber-600">排行</span>
            </div>
            <div>
              <h4 class="font-medium text-gray-800">青书·榜</h4>
              <p class="text-gray-600 text-sm mt-1">查看热门引文排行榜，发现优质内容</p>
            </div>
          </div>
          
          <div class="flex items-start gap-4 p-3 rounded-xl hover:bg-amber-50 transition-colors">
            <div class="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
              <span class="font-semibold text-amber-600">创建</span>
            </div>
            <div>
              <h4 class="font-medium text-gray-800">青书·志</h4>
              <p class="text-gray-600 text-sm mt-1">发布新的引文内容，分享您的发现</p>
            </div>
          </div>
          
          <div class="flex items-start gap-4 p-3 rounded-xl hover:bg-amber-50 transition-colors">
            <div class="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
              <span class="font-semibold text-amber-600">个人</span>
            </div>
            <div>
              <h4 class="font-medium text-gray-800">青书·庐</h4>
              <p class="text-gray-600 text-sm mt-1">个人中心，管理账号信息与系统设置</p>
            </div>
          </div>
          
          <div class="flex items-start gap-4 p-3 rounded-xl hover:bg-amber-50 transition-colors">
            <div class="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
              <span class="font-semibold text-amber-600">收藏</span>
            </div>
            <div>
              <h4 class="font-medium text-gray-800">青书·琅​</h4>
              <p class="text-gray-600 text-sm mt-1">查看您收藏的引文，可按文件夹分类</p>
            </div>
          </div>
        </div>
        
        <!-- 提示选项 -->
        <div class="mt-8 flex items-center">
          <input 
            type="checkbox" 
            id="dont-show-again" 
            v-model="dontShowAgain"
            class="w-4 h-4 text-amber-500 border-gray-300 rounded focus:ring-amber-200"
          >
          <label for="dont-show-again" class="ml-2 text-sm text-gray-600">
            此设备不再显示此提示
          </label>
        </div>
      </div>
      
      <!-- 底部按钮 -->
      <div class="px-6 py-4 border-t border-amber-50 flex justify-end">
        <button 
          class="px-6 py-2.5 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors font-medium text-sm"
          @click="closeTips"
        >
          我知道了
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

// 状态管理
const showTips = ref(false)
const dontShowAgain = ref(false)

// 检查是否首次进入
onMounted(() => {
  // 检查永久关闭标志
  const neverShow = localStorage.getItem('neverShowTips') === 'true'

  // 检查本次会话关闭标志
  const sessionHide = sessionStorage.getItem('sessionHideTips') === 'true'

  // 如果未设置永久关闭且本次会话未关闭，则显示提示
  if (!neverShow && !sessionHide) {
    showTips.value = true
  }
})

// 关闭提示
const closeTips = () => {
  // 设置本次会话关闭标志
  sessionStorage.setItem('sessionHideTips', 'true')

  // 如果用户勾选了"不再提示"，设置永久关闭标志
  if (dontShowAgain.value) {
    localStorage.setItem('neverShowTips', 'true')
  }

  // 关闭弹窗
  showTips.value = false
}
</script>

<style scoped>
/* 滚动条样式优化 */
::-webkit-scrollbar {
  width: 6px;
}

::-webkit-scrollbar-track {
  background: #f5f5f5;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb {
  background: #d1d5db;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: #9ca3af;
}
</style>
    