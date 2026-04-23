<template>
  <UserRelationModalScene
    :model-value="modelValue"
    :target-user-id="targetUserId"
    :follower-count="followerCount"
    :following-count="followingCount"
    @update:modelValue="$emit('update:modelValue', $event)"
  />
</template>

<script setup lang="ts">
import UserRelationModalScene from "@/widgets/relation/UserRelationModalScene.vue";

defineProps<{
  modelValue: boolean;
  targetUserId: string | number;
  followerCount?: string | number;
  followingCount?: string | number;
}>();

defineEmits(["update:modelValue"]);
</script>
