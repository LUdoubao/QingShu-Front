import { defineStore } from 'pinia';
import { getDialogs, getMessages, sendMessage as apiSendMessage } from '../api/assistant';

export const useAssistantStore = defineStore('assistant', {
state: () => ({
  // 统一窗口状态管理（移除冗余状态）
  isVisible: false,
  isMinimized: false,
  
  // 对话数据
  dialogs: [],
  messages: [],
  selectedDialogId: null,
  
  // 用户信息
  userId: '1', // 实际应用中应从登录状态获取
  
  // 未读消息计数
  unreadCount: 0,
  
  // WebSocket连接
  socket: null
}),

actions: {
  // 切换聊天窗口显示状态 - 统一入口
  toggleChatWindow() {
    // 如果处于最小化状态，恢复窗口
    if (this.isMinimized) {
      this.isMinimized = false;
      this.isVisible = true;
    } else {
      // 否则切换可见性
      this.isVisible = !this.isVisible;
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
    try {
      const response = await getDialogs(this.userId);
      this.dialogs = response.records || [];
      
      // 如果没有选中的对话，默认选择第一个
      if (this.dialogs.length > 0 && !this.selectedDialogId) {
        this.selectedDialogId = this.dialogs[0].dialogId;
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
    try {
      const response = await getMessages(dialogId);
      this.messages = response || [];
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
    
    // 实际应用中可能需要调用API创建对话
    const newDialog = {
      dialogId: Date.now(),
      userId: this.userId,
      lastMessage: '新对话',
      lastTime: new Date().toISOString(),
      status: 0
    };
    
    this.dialogs.unshift(newDialog);
    this.selectedDialogId = newDialog.dialogId;
    
    return newDialog;
  },
  
  // 添加消息到当前对话
  async addMessage(message) {
    this.messages.push(message);
    
    // 更新对话列表中的最后一条消息
    if (this.selectedDialogId) {
      const dialogIndex = this.dialogs.findIndex(d => d.dialogId === this.selectedDialogId);
      if (dialogIndex !== -1) {
        this.dialogs[dialogIndex].lastMessage = message.content;
        this.dialogs[dialogIndex].lastTime = message.timestamp;
      }
    }
    
    return message;
  },
  
  // 发送消息
  async sendMessage(content) {
    try {
      const response = await apiSendMessage({
        dialogId: this.selectedDialogId,
        content: content,
        userId: this.userId
      });
      
      // 如果是新对话，更新对话ID
      if (!this.selectedDialogId) {
        this.selectedDialogId = response.dialogId;
        
        // 更新本地对话列表
        const newDialog = {
          dialogId: response.dialogId,
          userId: this.userId,
          lastMessage: content,
          lastTime: new Date().toISOString(),
          status: 0
        };
        
        this.dialogs.unshift(newDialog);
      }
      
      return response;
    } catch (error) {
      console.error('发送消息失败:', error);
      throw error;
    }
  },
  
  // 初始化WebSocket连接
  initWebSocket() {
    if (this.socket) return;
    
    try {
      // 根据环境选择协议
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws/dialog/${this.userId || 'anonymous'}`;
      
      this.socket = new WebSocket(wsUrl);
      
      this.socket.onopen = () => {
        console.log('WebSocket连接已建立');
      };
      
      this.socket.onmessage = (event) => {
        console.log('收到WebSocket消息:', event.data);
        try {
          const message = JSON.parse(event.data);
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
    if (message.dialogId === this.selectedDialogId) {
      this.addMessage({
        content: message.content,
        senderType: message.senderType,
        timestamp: new Date().toISOString()
      });
    } else {
      // 其他对话的消息，增加未读计数
      this.incrementUnreadCount();
    }
  }
}
});