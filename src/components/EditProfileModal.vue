<template>
    <Modal v-model="visible" title="编辑资料" width="420px">
        <div class="px-4 pb-4">
            <!-- 头像 -->
            <div class="flex justify-center mb-4">
                <div class="relative w-20 h-20 rounded-full overflow-hidden">
                    <img
                        :src="form.avatarUrl"
                        class="w-full h-full object-cover"
                     alt=""/>
                    <!-- 自己可见的更换头像按钮 -->
                    <button
                        class="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center cursor-pointer
                             hover:bg-black/70 transition-colors"
                        @click="openAvatarModal"
                    >
                        <i class="iconfont icon-icon_camera"></i>
                    </button>
                </div>
            </div>

            <!-- 昵称 -->
            <div class="mb-3">
                <label class="text-sm text-gray-500">名字</label>
                <input
                    v-model="form.nickname"
                    maxlength="20"
                    class="w-full mt-1 px-3 py-2 border rounded-md focus:ring focus:ring-red-200"
                />
                <div class="text-right text-xs text-gray-400">
                    {{ form.nickname.length }}/20
                </div>
            </div>

            <!-- 简介 -->
            <div>
                <label class="text-sm text-gray-500">简介</label>
                <textarea
                    v-model="form.signature"
                    rows="3"
                    class="w-full mt-1 px-3 py-2 border rounded-md resize-none focus:ring focus:ring-red-200"
                />
            </div>

            <!-- 底部按钮 -->
            <div class="flex justify-end gap-3 mt-6">
                <button
                    class="px-4 py-2 bg-gray-100 rounded-md"
                    @click="visible = false"
                >
                    取消
                </button>
                <button
                    class="px-4 py-2 bg-red-500 text-white rounded-md"
                    @click="save"
                >
                    保存
                </button>
            </div>
        </div>
    </Modal>
    <Modal v-model="showAvatarModal" title="修改头像" @close="showAvatarModal = false">
        <AvatarUploader :userId="props.user.id"
                        @upload-success="handleAvatarUpload"
                        @close="showAvatarModal = false"/>
    </Modal>
</template>

<script setup>
import { ref, watch, computed } from 'vue'
import axios from '@/api'
import { showToast } from '@/utils/toast'
import Modal from '@/components/Modal.vue'
import {useStore} from "vuex";
import {useRoute} from "vue-router";
import AvatarUploader from "@/components/AvatarUploader.vue";
const store = useStore()

const props = defineProps({
    modelValue: Boolean,
    user: Object
})
const showAvatarModal = ref(false)

const emit = defineEmits(['update:modelValue', 'success'])

const visible = computed({
    get: () => props.modelValue,
    set: v => emit('update:modelValue', v)
})

const form = ref({
    nickname: '',
    signature: '',
    avatarUrl: ''
})

watch(
    () => props.user,
    (u) => {
        if (u) {
            form.value.nickname = u.nickname || ''
            form.value.signature = u.signature || ''
            form.value.avatarUrl = u.avatarUrl
        }
    },
    { immediate: true }
)
// 打开头像模态框
const openAvatarModal = () => {
    showAvatarModal.value = true
}
// 头像上传成功处理
const handleAvatarUpload = (newAvatarUrl) => {
    form.value.avatarUrl = newAvatarUrl
    store.commit('updateUser', { avatarUrl: newAvatarUrl })
    showAvatarModal.value = false
    showToast('头像上传成功')
}

const save = async () => {
    try {
        await axios.post('/user/updateInfo', {
            userId: props.user.id,
            nickname: form.value.nickname,
            signature: form.value.signature
        })
        showToast('保存成功')
        visible.value = false
        emit('success')
    } catch {
        showToast('保存失败')
    }
}
</script>
