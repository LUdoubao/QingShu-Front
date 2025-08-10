<template>
  <div class="share-card-container min-h-screen bg-amber-50 flex items-center justify-center p-4 sm:p-6 md:p-8">
    <!-- 加载状态 -->
    <div v-if="loading" class="text-center py-10">
      <div class="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-600"></div>
      <p class="mt-4 text-amber-800 font-medium">加载中...</p>
    </div>

    <!-- 错误状态 -->
    <div v-else-if="error" class="text-center max-w-md w-full bg-white rounded-lg shadow-md p-6 border border-amber-100">
      <div class="text-amber-600 mb-4">
        <i class="fa fa-exclamation-circle text-3xl"></i>
      </div>
      <h3 class="text-lg font-semibold text-gray-800 mb-2">加载失败</h3>
      <p class="text-gray-600 mb-4">{{ errorMessage }}</p>
      <button 
        @click="reloadData"
        class="px-4 py-2 bg-amber-600 text-white rounded-md hover:bg-amber-700 transition-colors duration-300"
      >
        重试
      </button>
    </div>

    <!-- 需要登录 -->
    <div v-else-if="needLogin" class="text-center max-w-md w-full bg-white rounded-lg shadow-md p-6 border border-amber-100">
      <div class="text-amber-600 mb-4">
        <i class="fa fa-lock text-3xl"></i>
      </div>
      <h3 class="text-lg font-semibold text-gray-800 mb-2">需要登录</h3>
      <p class="text-gray-600 mb-4">该内容需要登录后才能查看</p>
      <button 
        @click="gotoLogin"
        class="px-4 py-2 bg-amber-600 text-white rounded-md hover:bg-amber-700 transition-colors duration-300"
      >
        前往登录
      </button>
    </div>

    <!-- 无权限 -->
    <div v-else-if="noPermission" class="text-center max-w-md w-full bg-white rounded-lg shadow-md p-6 border border-amber-100">
      <div class="text-amber-600 mb-4">
        <i class="fa fa-ban text-3xl"></i>
      </div>
      <h3 class="text-lg font-semibold text-gray-800 mb-2">无访问权限</h3>
      <p class="text-gray-600 mb-4">您没有权限查看此内容</p>
    </div>

    <!-- 需要密码 -->
    <div v-else-if="needPassword" class="max-w-md w-full bg-white rounded-lg shadow-md overflow-hidden border border-amber-100">
      <div class="bg-amber-700 text-white p-4">
        <h3 class="text-lg font-semibold">受保护内容</h3>
        <p class="text-amber-100 text-sm">此内容需要密码才能查看</p>
      </div>
      <div class="p-6">
        <div class="mb-4">
          <label for="password" class="block text-gray-700 mb-2">请输入访问密码</label>
          <input
            id="password"
            v-model="password"
            type="password"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
            placeholder="输入密码"
          >
          <p v-if="passwordError" class="text-red-500 text-sm mt-1">{{ passwordError }}</p>
        </div>
        <button
          @click="submitPassword"
          :disabled="submittingPassword"
          class="w-full py-2 bg-amber-600 text-white rounded-md hover:bg-amber-700 transition-colors duration-300 disabled:opacity-70"
        >
          <span v-if="submittingPassword">验证中...</span>
          <span v-else>确认密码</span>
        </button>
      </div>
    </div>

    <!-- 分享卡片内容 -->
    <!-- <div v-else class="max-w-2xl w-full bg-white rounded-lg shadow-xl overflow-hidden transform transition-all duration-300 hover:shadow-2xl">
      <div class="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-amber-300 to-amber-600"></div>
      
      <div class="relative h-48 sm:h-64 overflow-hidden">
        <img 
          :src="bgImage" 
          alt="背景图" 
          class="w-full h-full object-cover opacity-30"
        >
        <div class="absolute inset-0 bg-gradient-to-b from-amber-50/40 to-amber-100/70"></div>
        
        <div class="absolute top-4 right-4 text-amber-600/30">
          <i class="fa fa-book text-5xl"></i>
        </div>
      </div>

      <div class="p-6 sm:p-8 relative">
        <div class="absolute top-4 left-4 text-amber-200 text-5xl opacity-50">
          <i class="fa fa-quote-left"></i>
        </div>
        
        <div class="mb-6 pl-4">
          <p 
            class="text-gray-800 text-lg sm:text-xl leading-relaxed italic font-serif"
            v-html="formattedPoemContent"
          ></p>
        </div>

        <div class="text-right mb-8 border-t border-amber-100 pt-4">
          <p class="text-amber-800 font-medium">
            {{ poet }} {{ poetSplit }} {{ poemTitle }}
          </p>
        </div>

        <div class="flex items-center justify-between pt-4 border-t border-amber-100">
          <div class="flex items-center">
            <img 
              :src="shareUserAvatar" 
              alt="分享人头像" 
              class="w-10 h-10 rounded-full object-cover border-2 border-amber-200"
            >
            <div class="ml-3">
              <p class="text-gray-700 font-medium">{{ shareUserName }}</p>
              <p class="text-gray-500 text-sm">{{ formatShareTime(shareTime) }}</p>
            </div>
          </div>
          
          <button class="text-amber-600 hover:text-amber-800 transition-colors duration-300 p-2 rounded-full hover:bg-amber-50">
            <i class="fa fa-share-alt text-lg"></i>
          </button>
        </div>
      </div>
    </div> -->
    
    <!-- <div v-else class="max-w-2xl w-full bg-white rounded-2xl shadow-lg overflow-hidden transition-all duration-500 hover:shadow-xl">
      <div class="grid md:grid-cols-5 h-full">
        <div class="md:col-span-2 relative overflow-hidden">
          <img 
            :src="bgImage" 
            alt="背景图" 
            class="absolute inset-0 w-full h-full object-cover transform hover:scale-110 transition-transform duration-700"
          >
          <div class="absolute inset-0 bg-gradient-to-r from-indigo-900/80 to-indigo-700/60"></div>
          <div class="absolute bottom-6 left-6 text-white">
            <i class="fa fa-quote-right text-4xl opacity-70"></i>
          </div>
        </div>
        
        <div class="md:col-span-3 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div class="mb-6">
              <p 
                class="text-gray-800 text-lg sm:text-xl leading-relaxed font-light"
                v-html="formattedPoemContent"
              ></p>
            </div>
            
            <div class="text-left mb-6 pb-4 border-b border-indigo-100">
              <p class="text-indigo-700 font-semibold italic">
                {{ poemTitle }} {{ poetSplit }} {{ poet }}
              </p>
            </div>
          </div>
          
          <div class="flex items-center justify-between">
            
            <div class="flex items-center">
              <img 
                :src="shareUserAvatar" 
                alt="分享人头像" 
                class="w-8 h-8 rounded-full object-cover ring-2 ring-indigo-100"
              >
              <div class="ml-2">
                <p class="text-gray-600 text-sm">{{ shareUserName }}</p>
                <p class="text-gray-400 text-xs">{{ formatShareTime(shareTime) }}</p>
              </div>
            </div>
            
            <button class="text-gray-500 hover:text-indigo-600 transition-colors duration-300 p-2 rounded-full hover:bg-gray-50">
              <i class="fa fa-share-alt"></i>
            </button>
          </div>
        </div>
      </div>
    </div> -->
    
    <!-- <div v-else class="max-w-2xl w-full bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl shadow-md overflow-hidden transition-all duration-500 hover:shadow-xl">
      <div class="p-6 sm:p-8 relative">
        <div class="absolute -top-12 -right-12 w-32 h-32 bg-teal-500 rounded-full opacity-10"></div>
        
        <div class="flex flex-col md:flex-row gap-6 items-start">
          <div class="md:w-1/3 shrink-0">
            <div class="rounded-lg overflow-hidden shadow-md transform transition-transform duration-500 hover:scale-105">
              <img 
                :src="bgImage" 
                alt="背景图" 
                class="w-full h-48 object-cover"
              >
            </div>
            <div class="mt-4 text-center md:text-left">
              <img 
                :src="shareUserAvatar" 
                alt="分享人头像" 
                class="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm mx-auto md:mx-0"
              >
              <div class="mt-2">
                <p class="text-gray-800 font-medium text-sm">{{ shareUserName }}</p>
                <p class="text-gray-500 text-xs">{{ formatShareTime(shareTime) }}</p>
              </div>
            </div>
          </div>
          
          <div class="md:w-2/3">
            <div class="inline-block px-3 py-1 bg-teal-100 text-teal-800 text-xs font-medium rounded-full mb-4">
              {{ poemTitle }}
            </div>
            
            <div class="relative pl-6 mb-6">
              <div class="absolute left-0 top-1 text-teal-400">
                <i class="fa fa-quote-left text-xl"></i>
              </div>
              <p 
                class="text-gray-700 text-base sm:text-lg leading-relaxed font-sans"
                v-html="formattedPoemContent"
              ></p>
            </div>
            
            <div class="flex justify-between items-center pt-4 border-t border-gray-200">
              <p class="text-teal-600 font-medium italic">
                —— {{ poet }}
              </p>
              
              <div class="flex gap-2">
                <button class="text-gray-500 hover:text-teal-600 transition-colors duration-300 p-2 rounded-full hover:bg-gray-200">
                  <i class="fa fa-bookmark-o"></i>
                </button>
                <button class="text-gray-500 hover:text-teal-600 transition-colors duration-300 p-2 rounded-full hover:bg-gray-200">
                  <i class="fa fa-share-alt"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div> -->
    
    <!-- <div v-else class="max-w-2xl w-full bg-gray-900 rounded-2xl shadow-2xl overflow-hidden transform transition-all duration-500 hover:shadow-[0_20px_50px_rgba(0,0,0,0.3)] hover:-translate-y-1">
      <div class="relative">
    <div class="absolute inset-0 bg-gradient-to-r from-blue-900/20 to-gray-900/80 z-10"></div>
    <img 
      :src="bgImage" 
      alt="背景图" 
      class="w-full h-40 object-cover transform transition-transform duration-700 hover:scale-110"
    >
    <div class="absolute top-4 right-4 z-20 bg-gray-800/80 backdrop-blur-sm text-white px-3 py-1 rounded-full text-xs font-medium">
      {{ poemTitle }}
    </div>
      </div>

      <div class="p-6 sm:p-8 relative">
        <div class="absolute -top-10 left-6 w-20 h-20 rounded-full border-4 border-gray-900 overflow-hidden shadow-lg">
          <img 
            :src="shareUserAvatar" 
            alt="分享人头像" 
            class="w-full h-full object-cover"
          >
        </div>

        <div class="pl-24">
          <div class="mb-6 relative">
            <div class="absolute -left-6 top-2 text-blue-400/30">
              <i class="fa fa-quote-left text-4xl"></i>
            </div>
            <p 
              class="text-gray-200 text-lg sm:text-xl leading-relaxed font-light"
              v-html="formattedPoemContent"
            ></p>
          </div>

          <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-6 border-t border-gray-800">
            <div>
              <p class="text-gray-400 text-sm">分享自</p>
              <p class="text-white font-medium">{{ shareUserName }}</p>
              <p class="text-gray-500 text-xs mt-1">{{ formatShareTime(shareTime) }}</p>
            </div>

            <div class="flex items-center gap-4">
              <p class="text-blue-400 font-medium italic">
                {{ poet }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div> -->
    
    <!-- 1-->
    <!-- <div v-else class="max-w-2xl w-full bg-white rounded-3xl shadow-sm overflow-hidden transition-all duration-500 hover:shadow-xl">
      <div class="p-1">
        <div class="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl overflow-hidden">
          <div class="relative h-48 overflow-hidden rounded-t-2xl">
            <img 
              :src="bgImage" 
              alt="背景图" 
              class="w-full h-full object-cover transition-transform duration-1000 hover:scale-105"
            >
            <div class="absolute inset-0 bg-gradient-to-t from-gray-900/40 to-transparent"></div>
            <div class="absolute bottom-4 left-4 right-4">
              <span class="inline-block px-3 py-1 bg-white/90 backdrop-blur-sm text-gray-800 text-xs font-medium rounded-full">
                {{ poemTitle }}
              </span>
            </div>
            <div class="absolute top-6 right-6 w-12 h-12 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center text-white">
              <i class="fa fa-quote-right"></i>
            </div>
          </div>

          <div class="p-6 sm:p-8">
            <div class="mb-8">
              <p 
                class="text-gray-700 text-lg sm:text-xl leading-relaxed font-light"
                v-html="formattedPoemContent"
              ></p>
            </div>

            <div class="border-t border-gray-200 pt-6 pb-2">
              <p class="text-emerald-600 font-medium italic text-right">
                —— {{ poet }}
              </p>
            </div>

            <div class="flex items-center justify-between pt-4">
              <div class="flex items-center gap-3">
                <div class="relative">
                  <img 
                    :src="shareUserAvatar" 
                    alt="分享人头像" 
                    class="w-10 h-10 rounded-full object-cover"
                  >
                  <div class="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white"></div>
                </div>
                <div>
                  <p class="text-gray-800 font-medium text-sm">{{ shareUserName }}</p>
                  <p class="text-gray-500 text-xs">{{ formatShareTime(shareTime) }}</p>
                </div>
              </div>

              
            </div>
          </div>
        </div>
      </div>
    </div> -->
    
    <!-- <div v-else class="max-w-2xl w-full bg-[#f8f5f0] rounded-xl overflow-hidden shadow-lg transition-all duration-500 hover:shadow-xl relative">
    <div class="absolute inset-0 opacity-10 bg-[url('data:image/png;base64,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')]"></div>
    
    <div class="p-6 sm:p-8">
      <div class="flex flex-col md:flex-row gap-8">
        <div class="md:w-2/3">
          <div class="mb-1">
            <span class="inline-block px-2.5 py-1 bg-[#e8dcca] text-[#8b7355] text-xs font-medium rounded">
              {{ poemTitle }}
            </span>
          </div>
          
          <div class="relative pl-8 my-6">
            <div class="absolute left-0 top-0 text-[#d2b48c]/40">
              <i class="fa fa-quote-left text-3xl"></i>
            </div>
            <p 
              class="text-[#5d5347] text-lg sm:text-xl leading-relaxed font-serif"
              v-html="formattedPoemContent"
            ></p>
          </div>
          
          <p class="text-[#8b7355] font-medium italic mt-4">
            {{ poet }}
          </p>
        </div>
        
        <div class="md:w-1/3">
          <div class="border-4 border-white shadow-md rounded-lg overflow-hidden transform rotate-1 transition-transform duration-500 hover:rotate-0">
            <img 
              :src="bgImage" 
              alt="背景图" 
              class="w-full h-64 object-cover"
            >
          </div>
          
          <div class="mt-6 flex items-center">
            <img 
              :src="shareUserAvatar" 
              alt="分享人头像" 
              class="w-10 h-10 rounded-full object-cover border-2 border-[#e8dcca]"
            >
            <div class="ml-3">
              <p class="text-[#5d5347] font-medium text-sm">{{ shareUserName }}</p>
              <p class="text-[#a67c52] text-xs">{{ formatShareTime(shareTime) }}</p>
            </div>
          </div>
          
          
        </div>
      </div>
    </div>
    
    <div class="h-1 bg-gradient-to-r from-[#d2b48c] via-[#a67c52] to-[#8b7355]"></div>
    </div> -->
    
    <div v-else class="max-w-2xl w-full bg-white rounded-3xl overflow-hidden shadow-xl transition-all duration-700 hover:shadow-2xl relative">
      <div class="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-rose-300 via-pink-400 to-violet-300"></div>
      
      <div class="relative h-52 overflow-hidden">
        <img 
          :src="bgImage" 
          alt="浪漫风格背景图" 
          class="w-full h-full object-cover filter brightness-90 transition-transform duration-1000 hover:scale-105"
        >
        <div class="absolute inset-0 bg-gradient-to-t from-white via-white/60 to-transparent"></div>
        
        <div class="absolute top-6 left-6 w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
          <i class="fa fa-heart-o text-2xl"></i>
        </div>
        
        <div class="absolute bottom-6 left-6 right-6">
          <span class="inline-block px-4 py-1.5 bg-white/90 backdrop-blur-sm text-pink-700 text-xs font-medium rounded-full shadow-sm">
            {{ poemTitle }}
          </span>
        </div>
      </div>

      <div class="p-6 sm:p-8 relative">
        <div class="absolute top-8 left-6 text-pink-100 text-6xl opacity-30 -z-10">
          <i class="fa fa-quote-left"></i>
        </div>
        
        <div class="mb-8 pl-4 relative z-10">
          <p 
            class="text-gray-700 text-lg sm:text-xl leading-relaxed font-light italic"
            v-html="formattedPoemContent"
          ></p>
        </div>
        
        <div class="text-right mb-8 pb-4 border-b border-pink-100">
          <p class="text-pink-600 font-medium">
            —— {{ poet }}
          </p>
        </div>
        
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="relative">
              <img 
                :src="shareUserAvatar" 
                alt="分享人头像" 
                class="w-10 h-10 rounded-full object-cover border-2 border-pink-100"
              >
              <div class="absolute -bottom-1 -right-1 w-4 h-4 bg-pink-300 rounded-full border-2 border-white"></div>
            </div>
            <div>
              <p class="text-gray-800 font-medium text-sm">{{ shareUserName }}</p>
              <p class="text-gray-500 text-xs">{{ formatShareTime(shareTime) }}</p>
            </div>
          </div>
          

        </div>
      </div>
      
      <div class="h-2 bg-gradient-to-r from-transparent via-pink-100 to-transparent"></div>
    </div>


  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, defineProps } from 'vue';
import axios from '@/api';
import { useRouter, useRoute } from 'vue-router';
import { useStore } from 'vuex'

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
const bgImage = ref('https://doubao-1017.oss-cn-beijing.aliyuncs.com/avatars/1/c08e0187-2ab8-4662-bc8e-e0a3111e98d7.png');
const poet = ref(''); // 文案作者
const poetSplit = ref('·');
const poemTitle = ref(''); // 文案作品
const poemContent = ref(''); // 文案内容

// 分享人信息
const shareUserName = ref(''); // 分享人
const shareUserAvatar = ref('https://doubao-1017.oss-cn-beijing.aliyuncs.com/avatars/1/c08e0187-2ab8-4662-bc8e-e0a3111e98d7.png'); // 分享人头像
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
      shareUserName.value = detail.shareUser?.nickName || '未知用户';
      shareUserAvatar.value = detail.shareUser?.avatar || 'https://doubao-1017.oss-cn-beijing.aliyuncs.com/avatars/1/c08e0187-2ab8-4662-bc8e-e0a3111e98d7.png';
      shareTime.value = detail.createdTime || new Date().toISOString();
      // 1-公开模式，2-密码模式，3-指定用户模式
      if (detail.accessControl === 1) {
        // 公开模式，直接获取内容
        quoteId.value = detail.quoteId;
        detail.detailFetched = true
        return detail;
      } else if (detail.accessControl === 2) {
        // 密码模式
        needPassword.value = true;
        detail.detailFetched = true
        return detail;
      } else if (detail.accessControl === 3) {
        console.log('指定用户模式');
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
        detail.detailFetched = true
        return detail;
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

// 验证分享链接
const verifyShareLink = async (needPassword,password) => {
  if (!password && needPassword === true) {
    throw new Error('请输入密码');
  }
  
  try {
    const shareUrl = getShareUrl();
    const response = await axios.get('/public/share/verify', {
      params: {
        shareLink: shareUrl,
        password: password,
        userId: currentUser.value.userId
      }
    });

    const result = response.data;
    if (result.code === 200 && result.data) {
      const verifyResult = result.data;
      
      if (verifyResult.valid && verifyResult.quoteId) {
        return verifyResult.quoteId;
      } else {
        throw new Error(verifyResult.message || '验证失败');
      }
    } else {
      throw new Error(result.message || '验证请求失败');
    }
  } catch (err) {
    console.error('验证失败:', err);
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
    const id = await verifyShareLink(needPassword,password.value);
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
  
    if (detailFetched) {
      const shareType = detailFetched.shareType;
      const accessControl = detailFetched.accessControl
      if(shareType === 1 && accessControl !== 2) {
        // 非密码模式，验证链接
        await verifyShareLink(false,null);
      }
    }

    // 第三步：如果有权限且获取到了quoteId，则加载内容
    if (detailFetched && !needPassword.value && !needLogin.value && !noPermission.value && quoteId.value) {
      await getPoemDetail(quoteId.value);
    }
  } catch (err) {
    console.error('初始化失败:', err);
    error.value = true;
    errorMessage.value = err.message || '页面加载失败';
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
/* 基础样式补充 */
.share-card-container {
  font-family: 'Noto Serif SC', 'Source Han Serif CN', serif;
}

/* 动画效果 */
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.share-card-container > div {
  animation: fadeIn 0.5s ease-out;
}

/* 响应式调整 */
@media (max-width: 640px) {
  .poem-content {
    font-size: 16px;
  }
  
  .author-info {
    font-size: 14px;
  }
}
</style>
