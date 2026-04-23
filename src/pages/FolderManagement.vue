<template>
  <FolderManagementScene :folder-id="String(route.params.folderId || '')" />
</template>

<script setup lang="ts">
import { useRoute } from "vue-router";
import FolderManagementScene from "@/widgets/favorite/FolderManagementScene.vue";

const route = useRoute();
</script>
