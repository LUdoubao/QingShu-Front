<template>
    <div class="uploader-container">
        <!-- 1. 文件选择输入（隐藏原生控件） -->
        <input
            type="file"
            ref="fileInput"
            class="hidden"
            :accept="accept"
            @change="handleFileSelect"
            :disabled="uploading"
        >

        <!-- 2. 上传按钮（抖音风格） -->
        <button
            class="upload-btn w-full py-3 px-4 rounded-lg bg-gray-100 text-gray-800 font-medium text-sm hover:bg-gray-200 transition-colors active:scale-98 disabled:opacity-70 disabled:cursor-not-allowed"
            @click="openFileSelector"
            :disabled="uploading"
        >
            <i v-if="uploading" class="iconfont icon-jiazai animate-spin mr-2"></i>
            {{ uploading ? '上传中...' : buttonText }}
        </button>

        <!-- 3. 文件预览区域（选中文件后显示） -->
        <div v-if="previewUrl" class="preview-container mt-4">
            <div class="preview-header flex justify-between items-center mb-2">
                <p class="text-sm text-gray-600">预览</p>
                <button
                    class="text-xs text-gray-500 hover:text-gray-700"
                    @click="clearPreview"
                >
                    移除
                </button>
            </div>
            <div
                class="preview-wrapper overflow-hidden rounded-lg bg-gray-50"
                :class="{ 'aspect-video': isVideo, 'aspect-square': !isVideo }"
            >
                <!-- 图片预览 -->
                <img
                    v-if="!isVideo && previewUrl"
                    :src="previewUrl"
                    alt="文件预览"
                    class="w-full h-full object-cover"
                >
                <!-- 视频预览（基础支持） -->
                <video
                    v-if="isVideo && previewUrl"
                    :src="previewUrl"
                    alt="视频预览"
                    class="w-full h-full object-contain"
                    controls
                    muted
                    loop
                ></video>
            </div>

            <!-- 4. 上传进度条（上传中显示） -->
            <div v-if="uploading" class="progress-container mt-3">
                <div class="progress-info flex justify-between text-xs text-gray-500 mb-1">
                    <span>上传进度</span>
                    <span>{{ progress }}%</span>
                </div>
                <div class="w-full h-1 bg-gray-200 rounded-full overflow-hidden">
                    <div
                        class="h-full bg-red-500 transition-all duration-300 ease-linear"
                        :style="{ width: progress + '%' }"
                    ></div>
                </div>
            </div>

            <!-- 5. 确认上传按钮（预览后显示） -->
            <button
                v-if="previewUrl && !uploading"
                class="confirm-upload-btn w-full mt-4 py-2.5 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 transition-colors active:scale-98"
                @click="handleUpload"
            >
                确认上传
            </button>
        </div>

        <!-- 6. 错误提示（文件不符合要求时显示） -->
        <p v-if="errorMsg" class="error-msg mt-2 text-xs text-red-500">{{ errorMsg }}</p>
    </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import axios from '@/api'
import { showToast } from '@/utils/toast'

// 1. Props 定义（支持外部配置）
const props = defineProps({
    // 允许的文件类型（如 "image/*"、"image/jpeg,image/png"）
    accept: {
        type: String,
        default: 'image/*'
    },
    // 上传按钮文字
    buttonText: {
        type: String,
        default: '选择文件'
    },
    // 最大文件大小（单位：MB）
    maxSize: {
        type: Number,
        default: 10 // 默认10MB
    },
    // 上传接口地址（默认使用项目统一OSS上传接口）
    uploadUrl: {
        type: String,
        default: '/file/upload/oss'
    },
    // 是否支持多文件上传（当前组件暂不支持，预留扩展）
    multiple: {
        type: Boolean,
        default: false
    }
})

// 2. 状态管理
const fileInput = ref(null) // 文件输入控件引用
const selectedFile = ref(null) // 选中的文件对象
const previewUrl = ref('') // 文件预览地址
const uploading = ref(false) // 上传中状态
const progress = ref(0) // 上传进度（0-100）
const errorMsg = ref('') // 错误提示信息
const isVideo = computed(() => {
    // 判断是否为视频文件
    return selectedFile.value
        ? selectedFile.value.type.startsWith('video/')
        : false
})

// 3. 暴露事件（上传成功/失败/取消）
const emit = defineEmits(['upload-success', 'upload-fail', 'upload-cancel'])

// 4. 打开文件选择器
const openFileSelector = () => {
    if (uploading.value) return
    // 重置错误提示
    errorMsg.value = ''
    // 触发原生文件输入点击
    fileInput.value?.click()
}

// 5. 处理文件选择
const handleFileSelect = (e) => {
    const file = e.target.files[0]
    if (!file) return

    // 验证文件类型
    if (!validateFileType(file)) {
        errorMsg.value = `不支持的文件类型，请选择${props.accept}格式`
        clearSelectedFile()
        return
    }

    // 验证文件大小
    if (!validateFileSize(file)) {
        errorMsg.value = `文件大小不能超过${props.maxSize}MB`
        clearSelectedFile()
        return
    }

    // 验证通过，保存文件并生成预览
    selectedFile.value = file
    generatePreviewUrl(file)

    // 清空文件输入（解决重复选择同一文件不触发change事件的问题）
    e.target.value = ''
}

// 6. 验证文件类型
const validateFileType = (file) => {
    if (!props.accept) return true

    // 解析accept规则（支持逗号分隔多个类型，如 "image/jpeg,image/png"）
    const acceptTypes = props.accept.split(',').map(type => type.trim())

    // 处理通配符类型（如 "image/*"）
    const isWildcardMatch = acceptTypes.some(type =>
        type.endsWith('*') && file.type.startsWith(type.replace('*', ''))
    )

    // 处理具体类型（如 "image/jpeg"）
    const isExactMatch = acceptTypes.includes(file.type)

    return isWildcardMatch || isExactMatch
}

// 7. 验证文件大小（MB转字节）
const validateFileSize = (file) => {
    const maxSizeBytes = props.maxSize * 1024 * 1024
    return file.size <= maxSizeBytes
}

// 8. 生成文件预览地址
const generatePreviewUrl = (file) => {
    // 使用FileReader生成预览URL
    const reader = new FileReader()
    reader.onload = (e) => {
        previewUrl.value = e.target.result
    }
    // 根据文件类型选择读取方式
    if (isVideo.value) {
        reader.readAsDataURL(file)
    } else {
        reader.readAsDataURL(file)
    }
}

// 9. 清除选中文件和预览
const clearPreview = () => {
    selectedFile.value = null
    previewUrl.value = ''
    errorMsg.value = ''
    emit('upload-cancel')
}

// 10. 清除文件输入（内部使用）
const clearSelectedFile = () => {
    fileInput.value?.value && (fileInput.value.value = '')
    selectedFile.value = null
    previewUrl.value = ''
}

// 11. 处理文件上传（FormData格式）
const handleUpload = async () => {
    if (!selectedFile.value || uploading.value) return

    uploading.value = true
    progress.value = 0
    errorMsg.value = ''

    try {
        // 构建FormData（适配后端文件上传格式）
        const formData = new FormData()
        formData.append('file', selectedFile.value)
        // 可选：添加额外参数（如文件用途、用户ID等）
        formData.append('bizType', 'user_profile') // 业务类型标识

        // 发起带进度的上传请求
        const response = await axios.post(props.uploadUrl, formData, {
            // 监听上传进度
            onUploadProgress: (progressEvent) => {
                if (progressEvent.lengthComputable) {
                    const percent = Math.round((progressEvent.loaded / progressEvent.total) * 100)
                    progress.value = percent
                }
            },
            // 设置请求头（FormData无需手动设置Content-Type）
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        })

        // 处理上传结果（假设后端返回格式：{ code: 200, data: { fileUrl: 'xxx' }, message: 'success' }）
        if (response.data.code === 200 && response.data.data?.fileUrl) {
            const fileUrl = response.data.data.fileUrl
            showToast('上传成功')
            // 通知父组件上传成功，并传递文件URL
            emit('upload-success', fileUrl)
            // 重置组件状态
            clearPreview()
        } else {
            throw new Error(response.data.message || '上传失败，服务器返回异常')
        }
    } catch (error) {
        const errorMsg = error.response?.data?.message || error.message || '上传失败，请稍后重试'
        showToast(errorMsg)
        errorMsg.value = errorMsg
        emit('upload-fail', errorMsg)
    } finally {
        uploading.value = false
        progress.value = 0
    }
}

// 12. 监听props变化，重置状态（如切换accept类型时）
watch([() => props.accept, () => props.maxSize], () => {
    if (selectedFile.value) {
        // 重新验证已选文件是否符合新的规则
        if (!validateFileType(selectedFile.value) || !validateFileSize(selectedFile.value)) {
            clearPreview()
        }
    }
})
</script>

<style scoped>
/* 基础动画（与项目风格统一） */
@keyframes spin {
    to { transform: rotate(360deg); }
}
.animate-spin {
    animation: spin 1s linear infinite;
}

/* 容器样式 */
.uploader-container {
    width: 100%;
}

/* 预览区域样式 */
.preview-container {
    width: 100%;
}
.preview-wrapper {
    border: 1px solid #f0f0f0;
}
/* 适配视频预览 */
video {
    background-color: #fafafa;
}

/* 进度条样式 */
.progress-container {
    width: 100%;
}

/* 错误提示样式 */
.error-msg {
    min-height: 16px; /* 防止布局跳动 */
}

/* 响应式调整 */
@media (max-width: 375px) {
    .upload-btn {
        padding: 2.5px 0;
        font-size: 13px;
    }
    .confirm-upload-btn {
        padding: 2px 0;
        font-size: 13px;
    }
}
</style>
