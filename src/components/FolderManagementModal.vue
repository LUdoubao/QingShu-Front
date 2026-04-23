<template>
  <FolderManagementScene
    :model-value="modelValue"
    :folder-id="folderId"
    modal
    @update:modelValue="$emit('update:modelValue', $event)"
    @close="$emit('update:modelValue', false)"
    @folderDeleted="$emit('folderDeleted')"
  />
</template>

<script setup lang="ts">
import FolderManagementScene from "@/widgets/favorite/FolderManagementScene.vue";

defineProps<{
  modelValue: boolean;
  folderId: string | number;
}>();

defineEmits(["update:modelValue", "folderDeleted"]);
</script>
