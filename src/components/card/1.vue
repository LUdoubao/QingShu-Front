<template>
  <div class="share-card-container min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-6 md:p-8">
    <!-- 加载状态 -->
    <div v-if="loading" class="text-center py-10">
      <div class="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      <p class="mt-4 text-slate-700 font-medium">加载中...</p>
    </div>

    <!-- 错误状态 -->
    <div v-else-if="error" class="text-center max-w-md w-full bg-white rounded-lg shadow-md p-6 border border-slate-100">
      <div class="text-blue-500 mb-4">
        <i class="fa fa-exclamation-circle text-3xl"></i>
      </div>
      <h3 class="text-lg font-semibold text-slate-800 mb-2">加载失败</h3>
      <p class="text-slate-600 mb-4">{{ errorMessage }}</p>
      <button 
        @click="reloadData"
        class="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors duration-300"
      >
        重试
      </button>
    </div>

    <!-- 需要登录 -->
    <div v-else-if="needLogin" class="text-center max-w-md w-full bg-white rounded-lg shadow-md p-6 border border-slate-100">
      <div class="text-blue-500 mb-4">
        <i class="fa fa-lock text-3xl"></i>
      </div>
      <h3 class="text-lg font-semibold text-slate-800 mb-2">需要登录</h3>
      <p class="text-slate-600 mb-4">该内容需要登录后才能查看</p>
      <button 
        @click="gotoLogin"
        class="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors duration-300"
      >
        前往登录
      </button>
    </div>

    <!-- 无权限 -->
    <div v-else-if="noPermission" class="text-center max-w-md w-full bg-white rounded-lg shadow-md p-6 border border-slate-100">
      <div class="text-blue-500 mb-4">
        <i class="fa fa-ban text-3xl"></i>
      </div>
      <h3 class="text-lg font-semibold text-slate-800 mb-2">无访问权限</h3>
      <p class="text-slate-600 mb-4">您没有权限查看此内容</p>
    </div>

    <!-- 需要密码 -->
    <div v-else-if="needPassword" class="max-w-md w-full bg-white rounded-lg shadow-md overflow-hidden border border-slate-100">
      <div class="bg-blue-600 text-white p-4">
        <h3 class="text-lg font-semibold">受保护内容</h3>
        <p class="text-blue-100 text-sm">此内容需要密码才能查看</p>
      </div>
      <div class="p-6">
        <div class="mb-4">
          <label for="password" class="block text-slate-700 mb-2">请输入访问密码</label>
          <input
            id="password"
            v-model="password"
            type="password"
            class="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="输入密码"
          >
          <p v-if="passwordError" class="text-red-500 text-sm mt-1">{{ passwordError }}</p>
        </div>
        <button
          @click="submitPassword"
          :disabled="submittingPassword"
          class="w-full py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors duration-300 disabled:opacity-70"
        >
          <span v-if="submittingPassword">验证中...</span>
          <span v-else>确认密码</span>
        </button>
      </div>
    </div>

    <!-- 分享卡片内容 -->
    <div v-else class="max-w-2xl w-full bg-white rounded-lg shadow-lg overflow-hidden transform transition-all duration-300 hover:shadow-xl">
      <!-- 装饰元素 -->
      <div class="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-blue-300 to-blue-600"></div>
      
      <!-- 背景图 -->
      <div class="relative h-48 sm:h-64 overflow-hidden">
        <img 
          :src="bgImage" 
          alt="背景图" 
          class="w-full h-full object-cover opacity-20"
        >
        <div class="absolute inset-0 bg-gradient-to-b from-blue-50/30 to-blue-100/60"></div>
      </div>

      <!-- 文案内容 -->
      <div class="p-6 sm:p-8 relative">
        <!-- 引用符号装饰 -->
        <div class="absolute top-4 left-4 text-blue-100 text-5xl opacity-40">
          <i class="fa fa-comment-o"></i>
        </div>
        
        <div class="mb-6 pl-4">
          <p 
            class="text-slate-800 text-lg sm:text-xl leading-relaxed font-sans"
            v-html="formattedPoemContent"
          ></p>
        </div>

        <!-- 作者和作品信息 -->
        <div class="text-right mb-8 border-t border-blue-100 pt-4">
          <p class="text-blue-700 font-medium">
            {{ poet }} {{ poetSplit }} {{ poemTitle }}
          </p>
        </div>

        <!-- 分享信息 -->
        <div class="flex items-center justify-between pt-4 border-t border-blue-100">
          <div class="flex items-center">
            <img 
              :src="shareUserAvatar" 
              alt="分享人头像" 
              class="w-10 h-10 rounded-full object-cover border-2 border-blue-100"
            >
            <div class="ml-3">
              <p class="text-slate-700 font-medium">{{ shareUserName }}</p>
              <p class="text-slate-500 text-sm">{{ formatShareTime(shareTime) }}</p>
            </div>
          </div>
          
          <!-- 分享按钮 -->
          <button class="text-blue-500 hover:text-blue-700 transition-colors duration-300 p-2 rounded-full hover:bg-blue-50">
            <i class="fa fa-share-alt text-lg"></i>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, defineProps } from 'vue';
import axios from '@/api';
import { useRouter, useRoute } from 'vue-router';
import { useStore } from 'vuex'
import { ENV } from '@/config/env'
const store = useStore()
const router = useRouter();
const route = useRoute(); // 获取当前路由实例

// 接收路由参数
const props = defineProps({
  shareType: {
    type: String,
    required: true
  },
  resourceId: {
    type: String,
    required: true
  },
  shareHash: {
    type: String,
    required: true
  }
});

// 当前用户状态
const currentUser = ref({
  isLoggedIn: false,
  userId: null
});

// 获取当前用户状态
const fetchCurrentUser = async () => {
  try {
    const user = store.state.user
    if (user) {
      console.log('当前用户已登录：', user);
      currentUser.value = {
        isLoggedIn: true,
        userId: user.id
      };
    } else {
      currentUser.value = {
        isLoggedIn: false,
        userId: null
      };
    }
  } catch (err) {
    console.error('获取用户状态失败:', err);
    currentUser.value = {
      isLoggedIn: false,
      userId: null
    };
  }
};

// 状态管理
const loading = ref(true);
const error = ref(false);
const errorMessage = ref('');
const needPassword = ref(false); // 密码模式
const needLogin = ref(false); // 需要登录（指定用户模式）
const noPermission = ref(false); // 无权限（指定用户模式）
const password = ref('');
const passwordError = ref('');
const submittingPassword = ref(false);
const quoteId = ref(null); // 存储引文ID
const shareMode = ref(''); // 分享模式：1-公开，2-密码，3-指定用户

// 文案数据
const bgImage = ref(`${ENV.API_FRONT}` + '/api/public/oss/files?fileKey=k2025-26i1q0Ga5wwxHKUkRW23xmb62PZgdFUl57v6O');
const poet = ref(''); // 文案作者
const poetSplit = ref('·');
const poemTitle = ref(''); // 文案作品
const poemContent = ref(''); // 文案内容

// 分享人信息
const shareUserName = ref(''); // 分享人
const shareUserAvatar = ref(`${ENV.API_FRONT}` + '/api/public/oss/files?fileKey=k2025-26i1q0Ga5wwxHKUkRW23xmb62PZgdFUl57v6O'); // 分享人头像
const shareTime = ref(''); // 分享时间

const formattedPoemContent = computed(() => {
  return poemContent.value
    // 先处理句号换行（句号前不进行额外换行）
    .replace(/。(?!<br>)/g, '。<br>')
    // 处理连续两个非句号标点换行（排除句号前的情况）
    .replace(/([，？！])([^，？！\n]*[，？！])(?![。])/g, '$1$2<br>');
});
// 格式化分享时间
const formatShareTime = (time) => {
  if (!time) return '';
  
  const date = new Date(time);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// 构建分享链接
const getShareUrl = () => {
  return `${props.shareType}/${props.resourceId}/${props.shareHash}`;
};

// 构建完整的当前页面URL（用于登录后跳转）
const getCurrentPageUrl = () => {
  // 保留当前路由的完整路径和参数
  return router.resolve({
    path: route.path,
    query: route.query,
    params: route.params
  }).href;
};

// 检查当前用户是否有权限访问（指定用户模式下）
const checkUserPermission = (authorizedUsers) => {
  // 检查用户是否登录
  if (!currentUser.value.isLoggedIn) {
    return { hasPermission: false, needLogin: true };
  }
  
  // 检查当前用户是否在授权用户列表中
  const hasPermission = authorizedUsers.includes(currentUser.value.userId);
  return { hasPermission, needLogin: false };
};

// 获取分享链接详情 - 判断分享模式和权限
const fetchShareDetail = async () => {
  try {
    const shareUrl = getShareUrl();
    const response = await axios.get('/public/share/detail', {
      params: {
        shareUrl: shareUrl
      }
    });

    const result = response.data;
    if (result.code === 200 && result.data) {
      const detail = result.data;
      shareMode.value = detail.accessControl;
      
      // 保存分享人信息
      shareUserName.value = detail.userInfo?.nickname || '未知用户';
      shareUserAvatar.value = detail.userInfo?.avatarUrl ||`${ENV.API_FRONT}` + '/api/public/oss/files?fileKey=k2025-26i1q0Ga5wwxHKUkRW23xmb62PZgdFUl57v6O';
      shareTime.value = detail.createdTime || new Date().toISOString();
      
      // 1-公开模式，2-密码模式，3-指定用户模式
      if (detail.accessControl === 1) {
        // 公开模式，直接获取内容
        quoteId.value = detail.quoteId;
        return true;
      } else if (detail.accessControl === 2) {
        // 密码模式
        needPassword.value = true;
        return true;
      } else if (detail.accessControl === 3) {
        // 指定用户模式，检查权限
        const { hasPermission, needLogin: loginRequired } = checkUserPermission(detail.authorizedUsers || []);
        
        if (loginRequired) {
          needLogin.value = true;
        } else if (!hasPermission) {
          noPermission.value = true;
        } else {
          // 有权限，直接获取内容
          quoteId.value = detail.quoteId;
        }
        return true;
      }
    } else {
      throw new Error(result.message || '获取链接详情失败');
    }
  } catch (err) {
    console.error('获取链接详情失败:', err);
    error.value = true;
    errorMessage.value = err.message || '获取链接信息失败';
    return false;
  }
};

// 验证分享链接 - 仅在密码模式下调用
const verifyShareLink = async (password) => {
  if (!password) {
    throw new Error('请输入密码');
  }
  
  try {
    const shareUrl = getShareUrl();
    const response = await axios.get('/public/share/verify', {
      params: {
        shareLink: shareUrl,
        password: password
      }
    });

    const result = response.data;
    if (result.code === 200 && result.data) {
      const verifyResult = result.data;
      
      if (verifyResult.valid && verifyResult.quoteId) {
        return verifyResult.quoteId;
      } else {
        throw new Error(verifyResult.message || '密码验证失败');
      }
    } else {
      throw new Error(result.message || '验证请求失败');
    }
  } catch (err) {
    console.error('密码验证失败:', err);
    throw err;
  }
};

// 获取文案详情
const getPoemDetail = async (quoteId) => {
  try {
    const response = await axios.get(`/public/quote/detail/${quoteId}`);
    
    if (response.data.code === 200 && response.data.data) {
      const data = response.data.data;
      bgImage.value = data.backgroundImage || bgImage.value;
      poet.value = data.author || '佚名';
      poemTitle.value = data.source || '无题';
      poemContent.value = data.content || '';
    } else {
      throw new Error(response.data.message || '获取文案详情失败');
    }
  } catch (err) {
    console.error('获取文案详情失败:', err);
    throw err;
  }
};

// 提交密码 - 密码模式下调用
const submitPassword = async () => {
  if (!password.value) {
    passwordError.value = '请输入密码';
    return;
  }
  
  submittingPassword.value = true;
  passwordError.value = '';
  error.value = false;
  
  try {
    const id = await verifyShareLink(password.value);
    if (id) {
      needPassword.value = false;
      quoteId.value = id;
      await getPoemDetail(id);
    }
  } catch (err) {
    if (err.message.includes('密码')) {
      passwordError.value = err.message || '密码错误，请重新输入';
    } else {
      error.value = true;
      errorMessage.value = err.message || '验证时发生错误';
    }
  } finally {
    submittingPassword.value = false;
  }
};

// 跳转到登录页面，并记录当前页面地址
const gotoLogin = () => {
  // 获取当前页面的完整URL作为跳转参数
  const currentUrl = getCurrentPageUrl();
  
  // 跳转到登录页，并携带redirect参数
  router.push({ 
    path: '/login',
    query: { 
      redirect: currentUrl  // 存储当前页面地址，用于登录后跳转回来
    }
  });
};

// 重新加载数据
const reloadData = () => {
  // 重置所有状态
  loading.value = true;
  error.value = false;
  errorMessage.value = '';
  needPassword.value = false;
  needLogin.value = false;
  noPermission.value = false;
  passwordError.value = '';
  password.value = '';
  quoteId.value = null;
  shareMode.value = '';
  
  init();
};

// 初始化流程
const init = async () => {
  try {
    // 第一步：获取当前用户状态
    await fetchCurrentUser();
    
    // 第二步：获取链接详情，判断分享模式和权限
    const detailFetched = await fetchShareDetail();
    
    // 第三步：如果有权限且获取到了quoteId，则加载内容
    if (detailFetched && !needPassword.value && !needLogin.value && !noPermission.value && quoteId.value) {
      await getPoemDetail(quoteId.value);
    }
  } catch (err) {
    console.error('初始化失败:', err);
    error.value = true;
    errorMessage.value = '页面加载失败，请重试';
  } finally {
    loading.value = false;
  }
};

// 监听路由参数变化
watch(
  () => [props.shareType, props.resourceId, props.shareHash],
  () => {
    reloadData();
  },
  { deep: true }
);

// 监听用户登录状态变化（登录后重新检查权限）
watch(
  () => currentUser.value.isLoggedIn,
  (newVal, oldVal) => {
    // 如果用户从登录变为未登录，或从未登录变为已登录
    if (newVal !== oldVal) {
      reloadData();
    }
  }
);

// 组件挂载时初始化
onMounted(() => {
  init();
});
</script>

<style scoped>
/* 现代简约风格的额外样式 */
.share-card-container {
  font-family: 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
}

/* 卡片悬停效果 */
.bg-white {
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.bg-white:hover {
  transform: translateY(-3px);
}
</style>
