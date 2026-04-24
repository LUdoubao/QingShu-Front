import { useUserRelationState } from "./useUserRelationState";

interface UseUserRelationModalOptions {
  initialTab?: "followers" | "following";
  followerCount?: any;
  followingCount?: any;
}

export const useUserRelationModal = (targetUserIdSource: any, options: UseUserRelationModalOptions = {}) => {
  return useUserRelationState(targetUserIdSource, options);
};
