import { defineStore } from 'pinia';
import { getDialogs, getMessages, sendMessage as apiSendMessage } from '../api/assistant';
import { ENV } from '@/config/env'
export const useAssistantStore = defineStore('assistant', {
state: () => ({
  // 统一窗口状态管理（移除冗余状态）
  isVisible: false,
  isMinimized: false,
  
  // 对话数据
  dialogs: [],
  messages: [],
  selectedDialogId: null,
  module: 'CHAT_HELP',
  // 用户信息
  userId: null,
  
  // 未读消息计数
  unreadCount: 0,
  
  // WebSocket连接
  socket: null,

  // 新增：标记用户信息是否已初始化
  isUserInfoInitialized: false,
  // ai属性
  selectAiType:'',
  selectAiModel:''
}),

actions: {
  // 关键改进：允许从外部（组件中）设置用户信息
  setUserInfo(userInfo) {
    if (userInfo?.id) { 
      this.userId = userInfo.id;
      this.isUserInfoInitialized = true;
      console.log('用户信息已从组件设置:', this.userId);
      console.log('用户信息已初始化:', this.isUserInfoInitialized);
      // 用户信息初始化后，自动加载对话列表
      if (!this.dialogs.length) {
        this.loadDialogs(); // 这里可能也需要调用，确保对话列表加载
      }
      
      if (this.selectedDialogId) {
        this.loadMessages(this.selectedDialogId);
      }
    } else {
      console.warn('传入的用户信息不完整');
    }
  },
  // 切换聊天窗口显示状态 - 统一入口
  toggleChatWindow() {
    console.log('toggleChatWindow', this.isVisible);

    // 如果处于最小化状态，恢复窗口
    if (this.isMinimized) {
      this.isMinimized = false;
      this.isVisible = true;
    } else {
          console.log('toggleChatWindow1', this.isVisible);
      // 否则切换可见性
      this.isVisible = !this.isVisible;
          console.log('toggleChatWindow2', this.isVisible);
    }
    
    // 如果窗口显示，重置未读计数
    if (this.isVisible) {
      this.unreadCount = 0;
      // 确保WebSocket已连接
      if (!this.socket) {
        this.initWebSocket();
      }
    }
    
    console.log('窗口状态更新: isVisible=', this.isVisible, 'isMinimized=', this.isMinimized);
  },
  
  // 设置窗口最小化状态
  setIsMinimized(minimized) {
    this.isMinimized = minimized;
    this.isVisible = !minimized;
    
    // 如果窗口最小化，重置未读计数
    if (minimized) {
      this.unreadCount = 0;
    }
  },
  
  // 增加未读计数
  incrementUnreadCount() {
    // 只有在窗口不可见时才增加未读计数
    if (!this.isVisible && !this.isMinimized) {
      this.unreadCount++;
    }
  },
  
  // 加载对话列表
  async loadDialogs() {
    if (!this.isUserInfoInitialized) {
      console.error('用户信息未初始化，无法加载对话列表');
      return [];
    }
    try {
      const response = await getDialogs(this.userId);
      console.log('获取对话列表成功：', response);
      this.dialogs = response.records || [];
      
      if (this.dialogs.length > 0 && !this.selectedDialogId) {
        this.selectedDialogId = this.dialogs[this.dialogs.length - 1].dialogId;
        await this.loadMessages(this.selectedDialogId);
      }
      
      return this.dialogs;
    } catch (error) {
      console.error('加载对话列表失败:', error);
      return [];
    }
  },
  
  // 加载对话消息
  async loadMessages(dialogId) {
    console.log('加载对话消息...');
    console.log('加载对话消息:', dialogId);
    try {
      const response = await getMessages(dialogId);
      console.log('加载对话消息:', response);
      const lastMessage = response.lastMessage;
      this.messages = []
      if (lastMessage) {
        this.messages.push(lastMessage)
        return this.messages;
      }
      return this.messages;
    } catch (error) {
      console.error(`加载对话 ${dialogId} 的消息失败:`, error);
      return [];
    }
  },
  
  // 选择对话
  async selectDialog(dialogId) {
    this.selectedDialogId = dialogId;
    await this.loadMessages(dialogId);
  },
  
  // 创建新对话
  async createNewDialog() {
    this.selectedDialogId = null;
    this.messages = [];
    return
  },
  
  // 添加消息到当前对话
  async addMessage(message) {
    console.log('添加消息:', message);
    this.messages.push(message);
    console.log('消息:', this.messages);
    console.log('对话ID:', this.selectedDialogId);
    // 更新对话列表中的最后一条消息
    if (this.selectedDialogId) {
      const dialogIndex = this.dialogs.findIndex(d => d.dialogId === this.selectedDialogId);
      if (dialogIndex !== -1) {
        this.dialogs[dialogIndex].lastMessage.content = message.content;
        this.dialogs[dialogIndex].lastMessage.sendTime = message.sendTime;
      }
    }
    
    return message;
  },
  
  // 发送消息
  async sendMessage(content) {
    if (!this.isUserInfoInitialized) {
      console.error('用户信息未初始化，无法发送消息');
      throw new Error('用户未登录');
    }
    try {
      console.log('发送消息3333:', this.selectedDialogId);
      let newDialog = this.selectedDialogId?false:true;
      const response = await apiSendMessage({
        dialogId: this.selectedDialogId?this.selectedDialogId:null,
        content: content,
        userId: this.userId,
        aiType: this.selectAiType,
        aiModel: this.selectAiModel
      });
      console.log('发送消息成功：', response);
      console.log('发送消息3333:', newDialog);
      
      // 如果是新对话，更新对话ID
      if (newDialog) {
        this.selectedDialogId = response.data.dialogId;
        
        // 更新本地对话列表
        const newDialog = {
          dialogId: response.data.dialogId,
          userId: this.userId,
          lastMessage: response.data,
          lastTime: new Date().toISOString(),
          status: 0,
          title:response.data.title
        };
        
        this.dialogs.unshift(newDialog);
        console.log('dialogs', this.dialogs);
      }
      
      return response;
    } catch (error) {
      console.error('发送消息失败:', error);
      throw error;
    }
  },
  
  // 初始化WebSocket连接
  initWebSocket() {
    if (!this.isUserInfoInitialized) {
      console.warn('用户信息未初始化，无法初始化WebSocket');
      return;
    }

    if (this.socket) return;
    
    try {
      // 根据环境选择协议
      const adminFlag = this.userId == 1? true: false;
      console.log('adminFlag:', adminFlag);
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      let wsUrl = '';
      if (adminFlag) {
        wsUrl = `${protocol}//${ENV.API_FRONT}/api/dialog/ws/admin?userId=${this.userId}`;
      } else { 
        wsUrl = `${protocol}//${ENV.API_FRONT}/api/dialog/ws/user?userId=${this.userId || ''}`;
      }

      console.log('wsUrl:', wsUrl);
      this.socket = new WebSocket(wsUrl);
      
      this.socket.onopen = () => {
        console.log('WebSocket连接已建立');
      };
      
      this.socket.onmessage = (event) => {
        console.log('收到WebSocket消息:', event.data);
        try {
          console.log('event.data:', event.data);
          const message = JSON.parse(event.data);
          console.log('message:', message);
          this.handleWebSocketMessage(message);
        } catch (error) {
          console.error('解析WebSocket消息失败:', error);
        }
      };
      
      this.socket.onclose = () => {
        console.log('WebSocket连接已关闭，尝试重连...');
        this.socket = null;
        // 5秒后尝试重连
        setTimeout(() => this.initWebSocket(), 5000);
      };
      
      this.socket.onerror = (error) => {
        console.error('WebSocket错误:', error);
      };
    } catch (error) {
      console.error('初始化WebSocket失败:', error);
      this.socket = null;
    }
  },
  
  // 处理WebSocket消息
  handleWebSocketMessage(message) {
    // 如果是当前对话的消息，直接添加
    console.log('处理WebSocket消息:', message);
    console.log('message.dialogId:', message.dialogId);
    console.log('this.selectedDialogId:', this.selectedDialogId);
    if (!this.selectedDialogId) {
      this.selectedDialogId = message.dialogId;
    }
    this.addMessage({
        content: message.content,
        senderType: message.senderType,
        sendTime: new Date().toISOString()
    });
  }
}
});