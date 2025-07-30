<template>
  <div 
    class="confirm-dialog-backdrop" 
    v-if="visible"
    @click.self="handleCancel"
  >
    <div class="confirm-dialog-container" :class="{ 'scale-in': visible, 'scale-out': !visible }">
      <!-- 标题区域 -->
      <div class="confirm-dialog-header" v-if="title">
        <h3 class="confirm-dialog-title">{{ title }}</h3>
        <button 
          class="confirm-dialog-close" 
          @click="handleCancel"
          aria-label="关闭"
        >
          <i class="fa fa-times"></i>
        </button>
      </div>
      
      <!-- 内容区域 -->
      <div class="confirm-dialog-body">
        <slot>{{ message }}</slot>
      </div>
      
      <!-- 按钮区域 -->
      <div class="confirm-dialog-footer">
        <button 
          class="confirm-dialog-btn confirm-dialog-btn-cancel"
          @click="handleCancel"
        >
          {{ cancelText }}
        </button>
        <button 
          class="confirm-dialog-btn confirm-dialog-btn-confirm"
          @click="handleConfirm"
        >
          {{ confirmText }}
        </button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ConfirmDialog',
  props: {
    // 控制对话框显示/隐藏
    visible: {
      type: Boolean,
      default: false
    },
    // 对话框标题
    title: {
      type: String,
      default: '确认操作'
    },
    // 对话框消息内容
    message: {
      type: String,
      default: '您确定要执行此操作吗？'
    },
    // 确认按钮文本
    confirmText: {
      type: String,
      default: '确认'
    },
    // 取消按钮文本
    cancelText: {
      type: String,
      default: '取消'
    },
    // 点击确认按钮的回调函数
    onConfirm: {
      type: Function,
      default: () => {}
    },
    // 点击取消按钮的回调函数
    onCancel: {
      type: Function,
      default: () => {}
    }
  },
  methods: {
    // 处理确认操作
    handleConfirm() {
      this.onConfirm();
    },
    // 处理取消操作
    handleCancel() {
      this.onCancel();
    }
  },
  watch: {
    // 监听visible变化，添加动画完成后的处理
    visible(newVal) {
      if (!newVal) {
        // 动画结束后触发，可用于重置状态
        this.$emit('update:visible', false);
      }
    }
  }
};
</script>

<style scoped>
/* 背景遮罩 */
.confirm-dialog-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  opacity: 0;
  transition: opacity 0.3s ease;
}

/* 当对话框可见时显示背景 */
.confirm-dialog-backdrop:not([v-if=false]) {
  opacity: 1;
}

/* 对话框容器 */
.confirm-dialog-container {
  width: 90%;
  max-width: 500px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  transform: scale(0.9);
  transition: transform 0.3s ease;
}

/* 显示动画 */
.scale-in {
  transform: scale(1);
}

/* 隐藏动画 */
.scale-out {
  transform: scale(0.9);
}

/* 标题区域 */
.confirm-dialog-header {
  padding: 16px 20px;
  border-bottom: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.confirm-dialog-title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.confirm-dialog-close {
  background: none;
  border: none;
  font-size: 18px;
  color: #999;
  cursor: pointer;
  transition: color 0.2s;
  padding: 4px;
  border-radius: 50%;
}

.confirm-dialog-close:hover {
  color: #333;
  background-color: #f5f5f5;
}

/* 内容区域 */
.confirm-dialog-body {
  padding: 20px;
  font-size: 16px;
  color: #666;
  line-height: 1.5;
}

/* 按钮区域 */
.confirm-dialog-footer {
  padding: 12px 20px;
  border-top: 1px solid #eee;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.confirm-dialog-btn {
  padding: 8px 20px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: 1px solid transparent;
}

/* 取消按钮样式 */
.confirm-dialog-btn-cancel {
  background-color: #f5f5f5;
  color: #666;
}

.confirm-dialog-btn-cancel:hover {
  background-color: #e5e5e5;
}

/* 确认按钮样式 */
.confirm-dialog-btn-confirm {
  background-color: #4285f4;
  color: #fff;
}

.confirm-dialog-btn-confirm:hover {
  background-color: #3367d6;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .confirm-dialog-container {
    max-width: 90%;
  }
  
  .confirm-dialog-footer {
    flex-direction: column;
  }
  
  .confirm-dialog-btn {
    width: 100%;
  }
}
</style>
