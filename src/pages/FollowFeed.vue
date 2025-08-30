<template>
  <NavBar />
  <!-- 修改容器样式，添加最小高度确保占满屏幕 -->
  <div class="container bg-amber-50 mx-auto px-4 py-6 mt-16 min-h-[calc(100vh-4rem)]">
    <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
      <!-- 页面标题和控制区 -->
      <div class="lg:col-span-1">
        <div class="flex items-center mb-4 md:mb-0">
          <h1 class="text-2xl font-bold mr-3">关注动态</h1>
        </div>
        
        <div class="flex items-center space-x-3">
          <!-- 刷新按钮 -->
          <button 
            class="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 py-2 px-3 rounded-md text-sm flex items-center hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            @click="refreshFeed"
          >
            <i class="iconfont icon-shuaxin"></i>
          </button>
        </div>
      </div>
      
      <!-- 动态列表 -->
      <div class="lg:col-span-2">
        <!-- 主动态流 -->
        <div class="lg:col-span-2 space-y-6">
          <!-- 动态卡片 -->
          <div 
            v-for="(dynamic) in dynamicList" 
            :key="dynamic.id"
            class="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden transition-all hover:shadow-md"
           
          >
            <!-- 动态头部 -->
            <div class="p-5">
              <div class="flex items-start justify-between">
                <div class="flex items-center space-x-3">
                  
                  <img 
                    :src="dynamic.actorAvatar || 'https://picsum.photos/id/237/200'" 
                    alt="用户头像" 
                    class="w-10 h-10 rounded-full object-cover"
                    @click.stop="navigateToUserProfile(dynamic.actorId)"
                  >
                  
                  <div class="  dark:text-gray-400">
                    <p @click.stop="navigateToUserProfile(dynamic.actorId)">{{ dynamic.actorName }}</p>
                    
                    <div class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                      <span>{{ dynamic.eventTypeName }}</span>
                      <span class="mx-1">·</span>
                      <span>{{ formatDateTime(dynamic.eventTime) }}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <!-- 动态内容 -->
              <div class="mt-4">
                <p class="text-gray-700 dark:text-gray-300 mb-3"  @click="viewQuoteDetail(dynamic.targetId)">
                  {{ dynamic.contentSummary }}
                </p>
              </div>
            </div>
          </div>
          
          <!-- 加载状态 -->
          <div v-if="loading" class="py-10 flex flex-col items-center justify-center">
            <div class="w-8 h-8 border-4 border-gray-300 border-t-indigo-600 rounded-full animate-spin"></div>
            <p class="mt-3 text-gray-500 dark:text-gray-400">加载中...</p>
          </div>
          
          <!-- 没有更多数据 - 调整底部间距适配移动端导航 -->
          <div v-if="!loading && !hasMore && dynamicList.length > 0" class="py-8 md:pb-8 pb-20 flex flex-col items-center justify-center">
            <p class="text-gray-500 dark:text-gray-400 text-sm">已经到底啦~</p>
          </div>
          
          <!-- 空状态 -->
          <div v-if="!loading && dynamicList.length === 0" class="py-16 flex flex-col items-center justify-center text-center bg-white dark:bg-gray-800 rounded-xl shadow-sm">
            <div class="w-16 h-16 bg-indigo-100 dark:bg-indigo-900 rounded-full flex items-center justify-center mb-4">
              <i class="fa fa-user-plus text-2xl text-indigo-600 dark:text-indigo-400"></i>
            </div>
            <h3 class="text-lg font-medium mb-2">还没有关注的人</h3>
            <router-link to="/quotes" class="text-indigo-600 dark:text-indigo-400 hover:underline flex items-center">
              <span>去发现更多内容</span>
              <i class="fa fa-arrow-right ml-1"></i>
            </router-link>
          </div>
        </div>
      </div>

     
      <!-- 返回顶部按钮 - 调整底部位置适配移动端导航 -->
      <button 
        v-if="showBackToTop"
        class="fixed lg:bottom-6 bottom-16 right-6 bg-indigo-600 hover:bg-indigo-700 text-white w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-all z-40"
        @click="scrollToTop"
      >
        <i class="iconfont icon-fanhuidingbu"></i>
      </button>
    </div>
   
  </div>
  <!-- 移动端底部导航 -->
  <MobileBottomNav />
</template>

<script setup>
import { ref, onMounted, onUnmounted,nextTick } from 'vue';
import axios from '@/api'
import NavBar from '@/components/NavBar.vue'
import MobileBottomNav from '@/components/MobileBottomNav.vue'
import { showToast } from '@/utils/toast'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
const store = useStore()
const router = useRouter()
// 动态列表数据
const dynamicList = ref([]);
const loading = ref(false);
const page = ref(1);
const size = ref(5);
const sortType = ref(0); // 0: 时间倒序, 1: 智能排序
const hasMore = ref(true); // 控制是否还有更多数据

// 显示返回顶部按钮
const showBackToTop = ref(false);

// 格式化时间
const formatDateTime = (dateString) => {
  const options = { 
    year: 'numeric', 
    month: '2-digit', 
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }
  return new Date(dateString).toLocaleString('zh-CN', options).replace(/\//g, '-')
}
// 新增：导航到用户个人主页方法
const navigateToUserProfile = async (userId) => {
  try {
    // 检查用户是否登录
    if (!store.state.user) {
      showToast('请先登录查看个人主页')
      return router.push('/login')
    }
    
    // 检查目标用户是否存在
    if (!userId) {
      showToast('用户信息不存在')
      return
    }
    
    // 检查权限（示例：假设某些用户信息需要关注后才能查看）
    const hasPermission = await checkUserProfilePermission(userId)
    
    if (hasPermission) {
      // 有权限，导航到个人主页
      router.push(`/user/profile/${userId}`)
    } else {
      // 无权限，提示关注
      showToast('无权限')
    }
  } catch (error) {
    console.error('导航到个人主页失败:', error)
    showToast('无法访问该用户主页')
  }
}

// 新增：检查访问个人主页的权限
const checkUserProfilePermission = async (targetUserId) => {
  try {
    // 如果是访问自己的主页，直接通过
    if (store.state.user.id == targetUserId) {
      return true
    }
    
    // 调用API检查权限或关注状态
    const response = await axios.get('/user/privacy/profile', {
      params: {
        targetUserId: targetUserId
      }
    })
    
    return response.data.code === 200 && response.data.data
  } catch (error) {
    console.error('检查个人主页权限失败:', error)
    return false
  }
}
// 加载动态列表
const loadDynamicList = async (reset = false) => {
  // 如果正在加载或没有更多数据，直接返回
  if (loading.value || (!reset && !hasMore.value)) return;
  
  if (reset) {
    page.value = 1;
    hasMore.value = true; // 重置时恢复有更多数据的状态
  }
  
  loading.value = true;
  
  try {
    const response = await axios.get('/feed/list', {
      params: {
        page: page.value,
        pageSize: size.value,
        sortType: sortType.value
      },
    });
    
    const data = response.data.data?.list || [];
    const totalItems = response.data.data?.total || 0;
    
    if (reset) {
      // 重置列表
      dynamicList.value = data.map(item => ({
        ...item,
        showCommentInput: false,
        commentContent: '',
        showComments: false,
        comments: []
      }));
    } else {
      // 追加数据
      if (data && data.length) {
        data.forEach(item => {
          dynamicList.value.push({
            ...item,
            showCommentInput: false,
            commentContent: '',
            showComments: false,
            comments: []
          });
        });
      }
    }
    
    // 判断是否还有更多数据
    const currentTotal = page.value * size.value;
    hasMore.value = currentTotal < totalItems;
    
    // 页码自增
    page.value++;
  } catch (error) {
    console.error('加载动态失败:', error);
  } finally {
    loading.value = false;
  }
};
const viewQuoteDetail = (quoteId) => {
  router.push(`/quotes/${quoteId}`)
}
// 刷新动态
const refreshFeed = () => {
  // 先清空列表，避免视觉残留
  dynamicList.value = [];
  // 刷新时先滚动到顶部
  scrollToTop();
  loadDynamicList(true);
};

// 加载更多
const loadMore = () => {
  loadDynamicList();
};


// 滚动到顶部 - 增强版，确保能回到顶部
const scrollToTop = (force = false) => {
 // 方案1: 强制同步滚动
  window.scrollTo(0, 0);
  
  // 方案2: 针对不同浏览器的兼容处理
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
  
  // 方案3: 如果需要平滑滚动，在强制滚动后执行
  if (!force) {
    setTimeout(() => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }, 50);
  }
  
  // 方案4: 双重保险，确保滚动生效
  if (force) {
    setTimeout(() => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }, 100);
  }
};

// 监听滚动事件，控制返回顶部按钮显示和滚动分页
const handleScroll = () => {
  // 计算滚动位置
  const scrollPosition = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
  
  // 控制返回顶部按钮显示
  showBackToTop.value = scrollPosition > 150;
  
  // 滚动分页逻辑 - 当滚动到距离底部300px时加载更多
  if (
    !loading.value && 
    hasMore.value &&
    window.innerHeight + scrollPosition >= document.body.offsetHeight - 300
  ) {
    loadMore();
  }
};

// 页面加载时初始化
onMounted(() => {
   // 页面加载时自动滚动到顶部
  // 浏览器可能会记住滚动位置，这里强制覆盖
  window.addEventListener('load', () => {
    scrollToTop(true);
  }, { once: true });
  
  // DOM渲染完成后再次滚动
  nextTick(() => {
    scrollToTop(true);
    
    // 延迟一段时间再次确保
    setTimeout(() => {
      scrollToTop(true);
    }, 300);
  });
  loadDynamicList(true);

  // 使用捕获阶段监听，确保能捕获到滚动事件
  window.addEventListener('scroll', handleScroll, { passive: true, capture: true });
});

// 页面卸载时清理事件监听
onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll, { capture: true });
});
</script>

<style scoped>
/* 自定义滚动条样式 */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background-color: rgba(156, 163, 175, 0.5);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background-color: rgba(156, 163, 175, 0.8);
}

/* 平滑滚动 */
html {
  scroll-behavior: smooth;
}

/* 确保body和html占满整个视口高度 */
body, html {
  height: 100%;
  overflow-x: hidden;
}
</style>
    