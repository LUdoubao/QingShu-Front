<template>
  <div class="page-container">
    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <div class="spinner"></div>
      <p class="loading-text">加载中...</p>
    </div>

    <!-- 错误状态 -->
    <div v-else-if="error" class="error-container">
      <i class="fa fa-exclamation-circle error-icon"></i>
      <p class="error-message">{{ errorMessage }}</p>
      <button @click="reloadData" class="retry-button">重试</button>
    </div>

    <!-- 未登录提示（指定用户模式） -->
    <div v-else-if="needLogin" class="login-prompt-container">
      <div class="login-prompt-card">
        <h3 class="login-title">需要登录访问</h3>
        <p class="login-desc">此内容仅对指定用户开放，请先登录</p>
        <button @click="gotoLogin" class="login-button">去登录</button>
      </div>
    </div>

    <!-- 无权限提示（指定用户模式） -->
    <div v-else-if="noPermission" class="permission-container">
      <div class="permission-card">
        <i class="fa fa-lock permission-icon"></i>
        <h3 class="permission-title">无访问权限</h3>
        <p class="permission-desc">您没有权限访问此内容</p>
      </div>
    </div>

    <!-- 密码验证 -->
    <div v-else-if="needPassword" class="password-container">
      <div class="password-card">
        <h3 class="password-title">需要密码访问</h3>
        <p class="password-desc">此内容受密码保护，请输入访问密码</p>
        
        <form @submit.prevent="submitPassword" class="password-form">
          <input
            type="password"
            v-model="password"
            class="password-input"
            placeholder="请输入密码"
            required
          >
          <p v-if="passwordError" class="password-error">{{ passwordError }}</p>
          <button 
            type="submit" 
            class="password-btn"
            :disabled="submittingPassword"
          >
            <span v-if="submittingPassword">验证中...</span>
            <span v-else>确认访问</span>
          </button>
        </form>
      </div>
    </div>

    <!-- 内容展示 -->
    <div v-else class="card-container">
      <div class="card-bg" :style="{ backgroundImage: `url('${bgImage}')` }"> 
        <div class="author-info">
          <p class="vertical-text">{{ poet + poetSplit + poemTitle }}</p>
        </div>
        
        <div class="poem-info">
          <p class="poem-content" v-html="formattedPoemContent"></p>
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

// 诗句数据
const bgImage = ref(`${ENV.API_FRONT}` + '/api/public/oss/files?fileKey=k2025-26i1q0Ga5wwxHKUkRW23xmb62PZgdFUl57v6O');
const poet = ref('');
const poetSplit = ref('·');
const poemTitle = ref('');
const poemContent = ref('');

// 处理文本换行
const formattedPoemContent = computed(() => {
  return poemContent.value
    .replace(/，/g, '，<br>')
    .replace(/？/g, '？<br>')
    .replace(/。/g, '。<br>');
});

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

// 获取诗句详情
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
      throw new Error(response.data.message || '获取诗句详情失败');
    }
  } catch (err) {
    console.error('获取诗句详情失败:', err);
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
/* 全局样式重置 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:root, html, body {
  height: 100vh;
  margin: 0;
  padding: 0;
  overflow: hidden;
}

.page-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 95vh;
  padding: 10px;
}

/* 登录提示样式 */
.login-prompt-container {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  max-width: 400px;
  padding: 15px;
}

.login-prompt-card {
  width: 100%;
  padding: 25px 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.1);
  text-align: center;
}

.login-title {
  font-size: 20px;
  color: #333;
  margin-bottom: 8px;
}

.login-desc {
  font-size: 14px;
  color: #666;
  margin-bottom: 24px;
  line-height: 1.5;
}

.login-button {
  padding: 14px 0;
  background-color: #ff6b8b;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 16px;
  cursor: pointer;
  transition: background-color 0.3s;
  width: 100%;
}

.login-button:hover {
  background-color: #ff5276;
}

/* 无权限提示样式 */
.permission-container {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  max-width: 400px;
  padding: 15px;
}

.permission-card {
  width: 100%;
  padding: 30px 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.1);
  text-align: center;
}

.permission-icon {
  font-size: 48px;
  color: #ff6b8b;
  margin-bottom: 16px;
}

.permission-title {
  font-size: 20px;
  color: #333;
  margin-bottom: 8px;
}

.permission-desc {
  font-size: 14px;
  color: #666;
  line-height: 1.5;
}

.card-container {
  width: 700px;
  height: 400px;
  max-width: calc(100vw - 20px);
  max-height: calc(100vh - 20px);
  overflow: hidden;
  border-radius: 12px;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
  position: relative;
}

/* 移动端基础适配 */
@media (max-width: 768px) {
  .card-container {
    width: 95vw;
    height: auto;
    aspect-ratio: 4/3;
    max-height: 90vh;
  }
  
  .author-info {
    top: 15px;
    right: 15px;
  }
  
  .vertical-text {
    font-size: 14px;
  }
  
  .poem-info {
    bottom: 20px;
    width: 90%;
  }
  
  .poem-content {
    font-size: clamp(16px, 5vw, 22px);
    line-height: 1.6;
  }
  
  .card-bg::after {
    height: 50%;
  }
}

/* 小屏手机适配 (375px以下) */
@media (max-width: 375px) {
  .card-container {
    aspect-ratio: 3/4;
  }
  
  .author-info {
    top: 10px;
    right: 10px;
  }
  
  .vertical-text {
    font-size: 12px;
  }
  
  .poem-info {
    bottom: 15px;
  }
  
  .poem-content {
    font-size: clamp(14px, 5vw, 18px);
    line-height: 1.5;
  }
}

.card-bg {
  width: 100%;
  height: 100%;
  background-size: cover;
  background-position: center;
  position: relative;
}

.card-bg::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: 0;
  width: 100%;
  height: 40%;
  background: linear-gradient(to top, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 100%);
}

.author-info {
  position: absolute;
  top: 30px;
  right: 40px;
  color: #fff;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.8);
  z-index: 10;
}

.vertical-text {
  margin: 0;
  font-family: 'Noto Serif', serif;
  writing-mode: vertical-rl;
  text-orientation: upright;
  font-size: 18px;
}

.poem-info {
  color: #fff;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.8);
  text-align: center;
  width: 80%;
  margin: 0 auto;
  position: absolute;
  bottom: 30px;
  left: 0;
  right: 0;
  z-index: 10;
}

.poem-content {
  font-size: 24px;
  line-height: 1.8;
  margin: 0;
  white-space: normal;
  font-family: 'Noto Serif', serif;
  letter-spacing: 0.5px;
}

.poem-content br {
  line-height: 1.8;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #ff6b8b;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.loading-text {
  margin-top: 16px;
  color: #666;
  font-size: 16px;
  text-align: center;
}

.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
  text-align: center;
  width: 90%;
  max-width: 300px;
}

.error-icon {
  font-size: 48px;
  color: #ff6b8b;
  margin-bottom: 16px;
}

.error-message {
  color: #666;
  font-size: 16px;
  margin-bottom: 24px;
  line-height: 1.5;
}

.retry-button {
  padding: 10px 20px;
  background-color: #ff6b8b;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  transition: background-color 0.3s;
  width: 100%;
}

.retry-button:hover {
  background-color: #ff5276;
}

.password-container {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  max-width: 400px;
  padding: 15px;
}

.password-card {
  width: 100%;
  padding: 25px 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.1);
}

.password-title {
  font-size: 20px;
  color: #333;
  text-align: center;
  margin-bottom: 8px;
}

.password-desc {
  font-size: 14px;
  color: #666;
  text-align: center;
  margin-bottom: 24px;
  line-height: 1.5;
}

.password-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.password-input {
  padding: 14px 16px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 16px;
}

.password-input:focus {
  outline: none;
  border-color: #ff6b8b;
}

.password-error {
  color: #ff4d4f;
  font-size: 14px;
  margin-top: -8px;
  margin-bottom: -8px;
}

.password-btn {
  padding: 14px 0;
  background-color: #ff6b8b;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 16px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.password-btn:hover {
  background-color: #ff5276;
}

.password-btn:disabled {
  background-color: #ffb3c1;
  cursor: not-allowed;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>
    