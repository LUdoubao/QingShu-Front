<template>
  <div class="avatar-uploader">
    <div class="upload-area" @click="triggerFileInput">
      <div v-if="!previewImage" class="upload-placeholder">
        <i class="iconfont icon-camera"></i>
        <p>点击上传头像</p>
      </div>
      <img v-else :src="previewImage" alt="预览头像" class="preview-image">
      <input 
        ref="fileInput"
        type="file"
        accept="image/jpeg,image/png"
        @change="handleFileChange"
        style="display: none"
      >
    </div>
    
    <div class="upload-actions">
      <button 
        class="btn-primary"
        :disabled="!selectedFile || uploading"
        @click="uploadAvatar"
      >
        <span v-if="uploading">上传中...</span>
        <span v-else>上传头像</span>
      </button>
      <button 
        class="btn-secondary"
        @click="handleCancel"
        :disabled="uploading"
      >
        取消
      </button>
    </div>
    
    <p class="upload-hint">支持 JPG/PNG 格式，大小不超过 2MB</p>
    
    <div v-if="errorMessage" class="error-message">
      {{ errorMessage }}
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import axios from '@/api'

const props = defineProps({
  userId: {
    type: Number,
    required: true
  }
})

const emit = defineEmits(['upload-success', 'close'])

const fileInput = ref(null)
const selectedFile = ref(null)
const previewImage = ref(null)
const uploading = ref(false)
const errorMessage = ref('')

const triggerFileInput = () => {
  fileInput.value.click()
}

const handleFileChange = (e) => {
  const file = e.target.files[0]
  if (!file) return
  
  // 重置状态
  errorMessage.value = ''
  
  // 检查文件类型
  const validTypes = ['image/jpeg', 'image/png']
  if (!validTypes.includes(file.type)) {
    errorMessage.value = '只支持 JPG 和 PNG 格式的图片'
    return
  }
  
  // 检查文件大小 (2MB)
  const maxSize = 2 * 1024 * 1024
  if (file.size > maxSize) {
    errorMessage.value = '图片大小不能超过 2MB'
    return
  }
  
  selectedFile.value = file
  
  // 生成预览
  const reader = new FileReader()
  reader.onload = (e) => {
    previewImage.value = e.target.result
  }
  reader.readAsDataURL(file)
}

const uploadAvatar = async () => {
  if (!selectedFile.value || uploading.value) return
  
  uploading.value = true
  errorMessage.value = ''
  
  try {
    const formData = new FormData()
    formData.append('file', selectedFile.value)
    formData.append('userId', props.userId)
    
    const response = await axios.post('/user/upload/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      } 
    })
    
    if (response.data) {
      console.log('上传成功:', response.data.data)
      emit('upload-success', response.data.data)
      handleCancel()
    }
  } catch (error) {
    console.error('上传头像失败:', error)
    errorMessage.value = error.response?.data?.message || '上传失败，请重试'
  } finally {
    uploading.value = false
  }
}

const handleCancel = () => {
  selectedFile.value = null
  previewImage.value = null
  errorMessage.value = ''
  if (fileInput.value) {
    fileInput.value.value = ''
  }
  emit('close')
}
</script>

<style scoped>
.avatar-uploader {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  width: 100%;
  max-width: 400px;
  margin: 0 auto;
}

.upload-area {
  width: 150px;
  height: 150px;
  border: 2px dashed #ddd;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  overflow: hidden;
  position: relative;
  transition: border-color 0.3s;
}

.upload-area:hover {
  border-color: #1e80ff;
}

.upload-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #999;
  text-align: center;
}

.upload-placeholder i {
  font-size: 40px;
  margin-bottom: 8px;
  color: #ccc;
}

.upload-placeholder p {
  margin: 0;
  font-size: 14px;
}

.preview-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.upload-actions {
  display: flex;
  gap: 12px;
  width: 100%;
  justify-content: center;
}

.btn-primary {
  background: #1e80ff;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  min-width: 100px;
  transition: background 0.3s;
}

.btn-primary:hover {
  background: #1171ee;
}

.btn-primary:disabled {
  background: #a0c6ff;
  cursor: not-allowed;
}

.btn-secondary {
  background: white;
  color: #1e80ff;
  border: 1px solid #1e80ff;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  min-width: 100px;
  transition: all 0.3s;
}

.btn-secondary:hover {
  background: #f0f8ff;
}

.btn-secondary:disabled {
  color: #a0c6ff;
  border-color: #a0c6ff;
  cursor: not-allowed;
}

.upload-hint {
  color: #999;
  font-size: 12px;
  margin: 0;
  text-align: center;
}

.error-message {
  color: #f53f3f;
  font-size: 14px;
  margin-top: 8px;
  text-align: center;
}
</style>