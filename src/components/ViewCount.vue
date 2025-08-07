<template>
  <span class="view-count" :class="{ 'loading': loading }">
    <i class="iconfont icon-icon1" v-if="!loading && !error"></i>
    <i class="iconfont icon-loading" v-if="loading"></i>
    <!-- 优化显示条件：加载中不显示数字，避免0的闪烁 -->
    <span v-if="!loading && !error">{{ count }}</span>
    <span v-if="error" class="error-text" @click="retry">数据加载失败</span>
  </span>
</template>

<script>
import { getViewCount, recordView } from '@/api/viewCount';

export default {
  name: 'ViewCount',
  props: {
    contentId: {
      type: Number,
      required: true
    },
    fromList: {
      type: Boolean,
      default: false
    },
    author: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      count: '', // 初始值设为空，避免显示0
      loading: true,
      error: false,
      startTime: null,
      hasInteraction: false,
      isRecorded: false,
      ipAddress: '',
      // 事件监听器引用
      unloadHandler: null,
      pageHideHandler: null,
      visibilityChangeHandler: null,
      routeChangeHandler: null,
      // 新增防抖标识
      isRefreshing: false
    };
  },
  mounted() {
    console.log(`[ViewCount] 组件挂载 - contentId: ${this.contentId}, 来源: ${this.fromList ? '列表页' : '详情页'}, 是否作者: ${this.author}`);
    
    this.startTime = new Date().getTime();
    
    // 并行执行IP获取和浏览量获取，减少总体延迟
    Promise.all([
      this.fetchIpAddress().catch(error => {
        console.warn(`[ViewCount] 获取IP地址失败: ${error.message}`);
      }),
      this.fetchViewCount()
    ]);
    
    this.bindLeaveEventListeners();
    
    if (this.fromList) {
      const contentItem = this.$el.closest('.content-item');
      if (contentItem) {
        contentItem.addEventListener('click', this.handleInteraction);
      } else {
        console.warn('[ViewCount] 未找到.content-item父元素');
      }
    }
  },
  methods: {
    fetchIpAddress() {
      return new Promise((resolve, reject) => {
        console.log('[ViewCount] 开始获取IP地址');
        
        const ipApiUrls = [
          'https://ipapi.co/json/',
          'https://icanhazip.com/'
        ];

        const tryFetch = (index) => {
          if (index >= ipApiUrls.length) {
            reject(new Error('所有IP查询接口均调用失败'));
            return;
          }

          fetch(ipApiUrls[index])
            .then(response => {
              if (!response.ok) throw new Error(`HTTP错误: ${response.status}`);
              if (ipApiUrls[index].includes('ipify.org') || ipApiUrls[index].includes('ipapi.co')) {
                return response.json();
              } else {
                return response.text();
              }
            })
            .then(data => {
              let ip;
              if (typeof data === 'string') {
                ip = data.trim();
              } else if (data.ip) {
                ip = data.ip;
              } else if (data.ip_address) {
                ip = data.ip_address;
              } else {
                throw new Error('无法解析IP地址数据');
              }
              
              this.ipAddress = ip;
              console.log(`[ViewCount] IP地址获取成功: ${ip}`);
              resolve(ip);
            })
            .catch(error => {
              console.warn(`[ViewCount] IP接口${index + 1}调用失败: ${error.message}`);
              tryFetch(index + 1);
            });
        };

        tryFetch(0);
      });
    },
    
    bindLeaveEventListeners() {
      this.unloadHandler = () => this.handlePageUnload('beforeunload');
      window.addEventListener('beforeunload', this.unloadHandler);
      
      this.pageHideHandler = () => this.handlePageUnload('pagehide');
      window.addEventListener('pagehide', this.pageHideHandler);
      
      this.visibilityChangeHandler = () => {
        if (document.visibilityState === 'hidden') {
          this.handlePageUnload('visibilitychange');
        }
      };
      document.addEventListener('visibilitychange', this.visibilityChangeHandler);
      
      if (this.$router) {
        this.routeChangeHandler = (to, from) => {
          this.handlePageUnload('router-change');
        };
        this.$router.beforeEach(this.routeChangeHandler);
      }
    },
    
    removeLeaveEventListeners() {
      if (this.unloadHandler) {
        window.removeEventListener('beforeunload', this.unloadHandler);
      }
      
      if (this.pageHideHandler) {
        window.removeEventListener('pagehide', this.pageHideHandler);
      }
      
      if (this.visibilityChangeHandler) {
        document.removeEventListener('visibilitychange', this.visibilityChangeHandler);
      }
      
      if (this.$router && this.routeChangeHandler) {
        this.$router.beforeEach(this.routeChangeHandler);
      }
    },
    
    // 获取浏览量
    fetchViewCount() {
      if (this.isRefreshing) return Promise.resolve();
      
      this.isRefreshing = true;
      this.loading = true;
      
      return getViewCount(this.contentId)
        .then(response => {
          console.log(`[ViewCount] 浏览量获取成功 - contentId: ${this.contentId}, 数据:`, response.data);
          // 确保获取到有效数字后再更新，避免中间状态
          if (typeof response.data.data === 'number') {
            this.count = this.formatNumber(response.data.data);
          }
          this.loading = false;
          this.error = false;
          this.isRefreshing = false;
        })
        .catch(error => {
          console.error(`[ViewCount] 浏览量获取失败 - contentId: ${this.contentId}, 错误:`, error.message || error);
          this.loading = false;
          this.error = true;
          this.isRefreshing = false;
        });
    },
    
    retry() {
      this.error = false;
      this.fetchViewCount();
    },
    
    handlePageUnload(eventType) {
      
      if (eventType === 'beforeunload' && !this.isRecorded) {
        this.syncRecordViewCount();
      } else if (!this.isRecorded) {
        this.recordViewCount();
      }
    },
    
    syncRecordViewCount() {
      if (this.isRecorded || this.author) {
        console.log(`[ViewCount] 作者浏览不计入浏览量 - contentId: ${this.contentId}`);
        return;
      }
      
      console.log(`[ViewCount] 同步记录浏览 - contentId: ${this.contentId}`);
      
      const endTime = new Date().getTime();
      const duration = Math.floor((endTime - this.startTime) / 1000);
      
      const userIdentity = this.getUserIdentity();
      const params = {
        contentId: this.contentId,
        fromList: this.fromList,
        viewDuration: duration,
        hasInteraction: this.hasInteraction,
        author: this.author,
        ipAddress: this.ipAddress,
        userAgent: navigator.userAgent,
        userIdentity: userIdentity
      };
      
      try {
        const xhr = new XMLHttpRequest();
        const url = this.$api.viewCount.recordView;
        xhr.open('POST', url, false);
        xhr.setRequestHeader('Content-Type', 'application/json;charset=UTF-8');
        xhr.send(JSON.stringify(params));
        
        if (xhr.status >= 200 && xhr.status < 300) {
          const response = JSON.parse(xhr.responseText);
          console.log(`[ViewCount] 同步记录成功 - contentId: ${this.contentId}, 结果:`, response);
          this.isRecorded = true;
        } else {
          console.error(`[ViewCount] 同步记录失败 - 状态码: ${xhr.status}`);
        }
      } catch (error) {
        console.error(`[ViewCount] 同步记录异常 - contentId: ${this.contentId}, 错误:`, error);
      }
    },
    
    handleInteraction() {
      this.hasInteraction = true;
    },
    
    // 优化记录浏览量逻辑：记录成功后重新获取最新数据而非本地加1
    recordViewCount() {
      if (this.isRecorded || this.author) {
        console.log(`[ViewCount] 作者浏览不计入浏览量 - contentId: ${this.contentId}`);
        return;
      }
      
      console.log(`[ViewCount] 开始记录浏览 - contentId: ${this.contentId}`);
      
      const endTime = new Date().getTime();
      const duration = Math.floor((endTime - this.startTime) / 1000);
      
      const userIdentity = this.getUserIdentity();
      const params = {
        contentId: this.contentId,
        fromList: this.fromList,
        viewDuration: duration,
        hasInteraction: this.hasInteraction,
        author: this.author,
        ipAddress: this.ipAddress,
        userAgent: navigator.userAgent,
        userIdentity: userIdentity
      };
      
      recordView(params)
        .then(response => {
          const isSuccess = response.data;
          console.log(`[ViewCount] 浏览记录请求结果 - contentId: ${this.contentId}, 成功: ${isSuccess}`);
          
          if (isSuccess) {
            this.isRecorded = true;
            // 记录成功后重新获取最新浏览量，避免本地计算导致的不一致
            this.fetchViewCount();
          }
        })
        .catch(error => {
          console.error(`[ViewCount] 浏览记录请求失败 - 错误:`, error.message || error);
        });
    },
    
    getUserIdentity() {
      const user = this.$store.getters.userInfo;
      let identity;
      
      if (user && user.id) {
        identity = `user_${user.id}`;
      } else {
        let deviceId = localStorage.getItem('deviceId');
        if (!deviceId) {
          deviceId = `device_${this.generateUUID()}`;
          localStorage.setItem('deviceId', deviceId);
        }
        identity = deviceId;
      }
      return identity;
    },
    
    generateUUID() {
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
      });
    },
    
    formatNumber(num) {
      if (typeof num !== 'number' || isNaN(num)) {
        return '0';
      }
      return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }
  },
  beforeDestroy() {
    
    this.removeLeaveEventListeners();
    
    if (this.fromList) {
      const contentItem = this.$el.closest('.content-item');
      if (contentItem) {
        contentItem.removeEventListener('click', this.handleInteraction);
      }
    }
    
    if (!this.isRecorded) {
      this.recordViewCount();
    }
  }
};
</script>

<style scoped>
.view-count {
  display: inline-flex;
  align-items: center;
  color: #8A8A8A;
  font-size: 12px;
}

.iconfont {
  width: 16px;
  height: 16px;
  margin-right: 4px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.icon-loading {
  animation: spin 1s linear infinite;
}

.error-text {
  color: #ff4d4f;
  cursor: pointer;
  text-decoration: underline;
}

@keyframes countIncrement {
  0% { opacity: 0; transform: translateY(-10px); }
  50% { opacity: 0.8; }
  100% { opacity: 0; transform: translateY(10px); }
}

.count-increment {
  position: absolute;
  color: #8A8A8A;
  font-size: 12px;
  animation: countIncrement 0.5s ease-out forwards;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
</style>
