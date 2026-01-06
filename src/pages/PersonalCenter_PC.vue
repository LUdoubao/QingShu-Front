<template>
    <div class="min-h-screen bg-gray-50 flex flex-col">
        <!-- 顶部导航栏 - 响应式调整 -->
        <NavBar class="sticky top-0 z-30 bg-white shadow-sm" />

        <!-- PC端主容器 -->
        <div class="flex-1 w-full max-w-7xl mx-auto flex flex-col lg:flex-row gap-6 px-4 py-6">
            <!-- 左侧主内容区 -->
            <div class="flex-1">
                <!-- 1. 顶部背景图容器（包含背景图、设置按钮、头像、用户基础信息） -->
                <div
                    ref="bgContainer"
                    class="relative w-full overflow-hidden rounded-lg transition-all duration-300 ease-in-out z-0"
                    :style="{ height: isMobile.value ? (bgHeight + 'px') : '300px' }"
                >
                    <!-- 背景图（默认图+用户自定义） -->
                    <img
                        :src="bgUrl"
                        :alt="displayName"
                        class="w-full h-full object-cover"
                    >
                    <!-- 顶部设置按钮 - 仅PC端显示 -->
                    <button
                        v-if="!isMobile.value && isCurrentUser"
                        class="absolute top-4 right-4 z-20 px-3 py-1.5 bg-black/20 text-white text-sm rounded hover:bg-black/30 transition-colors"
                        @click="showSettings = true"
                    >
                        <i class="iconfont icon-shezhi mr-1"></i>设置
                    </button>

                    <!-- 用户头像（重叠在背景图下方，细白边框） -->
                    <div
                        ref="avatarContainer"
                        class="absolute left-6 z-20 transition-all duration-300 ease-in-out"
                        :style="{ top: isMobile.value ? (avatarTop + 'px') : '170px' }"
                    >
                        <img
                            :src="avatarUrl"
                            :alt="displayName"
                            class="w-24 h-24 md:w-32 md:h-32 rounded-full object-cover border-4 border-white shadow-md"
                        >
                        <!-- 自己可见的更换头像按钮 -->
                        <button
                            v-if="isCurrentUser"
                            class="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center cursor-pointer
                             hover:bg-black/70 transition-colors"
                            @click="openAvatarModal"
                        >
                            <i class="iconfont icon-icon_camera"></i>
                        </button>
                    </div>

                    <!-- 用户基础信息（昵称+账号，重叠在背景图上） -->
                    <div
                        class="absolute left-36 md:left-44 z-20 transition-all duration-300 ease-in-out"
                        :style="{ top: isMobile.value ? (avatarTop + 16 + 'px') : '230px' }"
                    >
                        <!-- 昵称（白色） -->
                        <h1 class="text-2xl md:text-3xl font-bold text-white mb-1">{{ displayName }}</h1>
                        <!-- 用户账号（灰色小字） -->
                        <p class="text-sm text-gray-200">@{{ user.username || 'unknown_user' }}</p>
                    </div>
                </div>

                <!-- 2. 白色主内容区（带阴影分层） -->
                <div class="bg-white rounded-lg shadow-md mt-6 p-6">
                    <!-- 2.1 个性签名区域 -->
                    <div class="mb-2">
                        <p class="text-gray-700">{{ user.signature || '暂无个性签名' }}</p>
                    </div>

                    <!-- 2.2 统计数据 -->
                    <div class="flex items-center gap-0 mb-2">
                        <!-- 关注统计项（横向排列） -->
                        <div
                            class="flex flex-row items-center cursor-pointer px-2 gap-1"
                            @click="handleStatClick('following', user?.id)"
                        >
                            <span class="text-sm text-gray-500">关注  </span>
                            <span class="text-xl font-bold text-gray-900">{{ followingCount }}</span>
                        </div>
                        <!-- 分隔符 | -->
                        <span class="text-sm text-gray-300 mx-1">|</span>
                        <!-- 粉丝统计项（横向排列） -->
                        <div
                            class="flex flex-row items-center cursor-pointer px-2 gap-1"
                            @click="handleStatClick('followers', user?.id)"
                        >
                            <span class="text-sm text-gray-500">粉丝  </span>
                            <span class="text-xl font-bold text-gray-900">{{ followerCount }}</span>
                        </div>
                        <!-- 按钮区域：和统计项保持对齐 -->
                        <div class="ml-6 flex items-center gap-2">
                            <!-- 自己主页：编辑资料 -->
                            <button
                                v-if="isCurrentUser"
                                class="px-4 py-1 border bg-red-500 rounded-md text-sm font-medium text-white hover:bg-red-600 transition-colors"
                                @click="navigateToEditProfile"
                            >
                                编辑资料
                            </button>
                            <!-- 他人主页：关注按钮和发消息按钮 -->
                            <template v-else-if="!isCurrentUser && store.state.user">
                                <!-- 发消息按钮（仅已关注时显示） -->
                                <button
                                    v-if="isFollowing"
                                    class="px-4 py-1 bg-blue-500 text-white rounded-md text-sm font-medium hover:bg-blue-600 transition-colors"
                                    :disabled="messageLoading"
                                    @click="handleSendMessage"
                                >
                                <span v-if="messageLoading">
                                  <i class="iconfont icon-jiazai animate-spin mr-1"></i>处理中
                                </span>
                                    <span v-else>发消息</span>
                                </button>
                                <!-- 关注按钮 -->
                                <button
                                    class="px-4 py-1 rounded-md text-sm font-medium transition-all"
                                    :class="isFollowing
                                      ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                      : 'bg-red-500 text-white hover:bg-red-600'"
                                                                :disabled="followLoading"
                                                                @click="toggleFollow"
                                                            >
                                    <span v-if="followLoading">
                                      <i class="iconfont icon-jiazai animate-spin mr-1"></i>处理中
                                    </span>
                                    <span v-else>{{ isFollowing ? '已关注' : '关注' }}</span>
                                </button>
                            </template>
                        </div>
                    </div>

                    <!-- 2.4 多页签导航（作品/收藏/点赞） -->
                    <div class="border-b border-gray-200 mb-6">
                        <div class="flex">
                            <button
                                class="tab-button px-6 py-3 text-center font-medium transition-colors"
                                :class="activeTab === 'works' ? 'text-red-500 border-b-2 border-red-500' : 'text-gray-500 hover:text-gray-700'"
                                @click="activeTab = 'works'"
                            >
                                作品  {{workCount}}
                            </button>
                            <button
                                class="tab-button px-6 py-3 text-center font-medium transition-colors"
                                :class="activeTab === 'favorite' ? 'text-red-500 border-b-2 border-red-500' : 'text-gray-500 hover:text-gray-700'"
                                @click="activeTab = 'favorite'"
                            >
                                收藏
                            </button>
                            <button
                                class="tab-button px-6 py-3 text-center font-medium transition-colors"
                                :class="activeTab === 'liked' ? 'text-red-500 border-b-2 border-red-500' : 'text-gray-500 hover:text-gray-700'"
                                @click="activeTab = 'liked'"
                            >
                                赞过
                            </button>
                        </div>
                    </div>

                    <!-- 2.5 页签内容区 -->
                    <div>
                        <!-- 加载状态 -->
                        <div v-if="loading" class="flex flex-col items-center justify-center min-h-[300px]">
                            <div class="w-8 h-8 border-4 border-gray-200 border-t-red-500 rounded-full animate-spin mb-3"></div>
                            <p class="text-sm text-gray-500">加载中...</p>
                        </div>

                        <!-- 作品列表 -->
                        <div
                            v-else-if="activeTab === 'works'"
                            class="space-y-4 pb-[calc(60px+env(safe-area-inset-bottom))]"
                        >
                            <div v-if="workLoading" class="py-12 flex flex-col items-center justify-center">
                                <div class="w-6 h-6 border-4 border-gray-200 border-t-red-500 rounded-full animate-spin mb-2"></div>
                                <p class="text-xs text-gray-500">加载作品中...</p>
                            </div>

                            <div v-if="!workLoading && !workpermission" class="py-16 flex flex-col items-center justify-center text-center">
                                <div class="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                                    <i class="iconfont icon-suo text-gray-400 text-xl"></i>
                                </div>
                                <h3 class="text-sm font-medium text-gray-900">无法查看作品</h3>
                                <p class="text-xs text-gray-500 mt-1 max-w-xs">该用户的作品未公开</p>
                            </div>

                            <!-- 作品网格（PC端4列，移动端2列） -->
                            <div v-if="!workLoading && workpermission" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                                <div
                                    v-for="work in works"
                                    :key="work.id"
                                    class="aspect-square bg-gray-50 rounded-sm border border-gray-100 relative overflow-hidden group"
                                    @click="handleWorkClick(work.id)"
                                >
                                    <!-- 作品内容 -->
                                    <div class="w-full h-full p-2 flex items-center justify-center bg-white">
                                        <p class="text-xs text-gray-700 text-center break-words line-clamp-3" >{{ work.content || '无内容' }}</p>
                                    </div>
                                    <!-- 作品统计（底部悬浮） -->
                                    <div class="absolute bottom-2 right-2 flex flex-col items-end gap-1">
                                        <span class="text-xs text-white  px-1 py-0.5 rounded flex items-center gap-0.5">
                                            <i class="iconfont icon-dianzan1 text-red-600">{{ work.likeCount || 0 }}</i>
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div v-if="!workLoading && workpermission && works.length === 0" class="py-16 flex flex-col items-center justify-center text-center">
                                <div class="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                                    <i class="iconfont icon-wenzhang text-gray-400 text-xl"></i>
                                </div>
                                <h3 class="text-sm font-medium text-gray-900">暂无作品</h3>
                                <p class="text-xs text-gray-500 mt-1 max-w-xs">
                                    {{ isCurrentUser ? '快去发布你的第一条作品吧' : '该用户尚未发布作品' }}
                                </p>
                                <button
                                    v-if="isCurrentUser"
                                    @click="handleGoToPublish"
                                    class="mt-3 px-4 py-1.5 bg-red-500 text-white rounded-full text-xs font-medium hover:bg-red-600 transition-colors"
                                >
                                    发布作品
                                </button>
                            </div>
                        </div>

                        <!-- 收藏内容列表 -->
                        <div
                            v-else-if="activeTab === 'favorite'"
                            class="pb-[calc(60px+env(safe-area-inset-bottom))]"
                        >
                            <!-- 1. 收藏分类选项 -->
                            <div class="flex items-center gap-2 px-2 overflow-x-auto flex-nowrap border-b border-gray-100 py-2 mb-4">
                                <button
                                    class="px-5 py-1.5 text-sm font-medium rounded-full transition-colors whitespace-nowrap"
                                    :class="activeCollectionType === 'my-collection'
                                        ? 'bg-red-500 text-white'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'"
                                    @click="activeCollectionType = 'my-collection'"
                                >
                                    我的收藏夹
                                </button>
                                <button
                                    class="px-5 py-1.5 text-sm font-medium rounded-full transition-colors whitespace-nowrap"
                                    :class="activeCollectionType === 'text'
                                        ? 'bg-red-500 text-white'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'"
                                    @click="activeCollectionType = 'text'"
                                >
                                    文案
                                </button>
                            </div>

                            <!-- 2. 收藏夹列表 -->
                            <div class="space-y-6" v-if="activeCollectionType === 'my-collection'">
                                <!-- 加载状态 -->
                                <div v-if="favoriteLoading" class="py-12 flex flex-col items-center justify-center">
                                    <div class="w-6 h-6 border-4 border-gray-200 border-t-red-500 rounded-full animate-spin mb-2"></div>
                                    <p class="text-xs text-gray-500">加载收藏内容中...</p>
                                </div>

                                <!-- 无收藏内容 -->
                                <div v-if="!favoriteLoading && favoriteFolders.length === 0" class="py-16 flex flex-col items-center justify-center text-center">
                                    <div class="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                                        <i class="iconfont icon-shoucang1 text-gray-400 text-xl"></i>
                                    </div>
                                    <h3 class="text-sm font-medium text-gray-900">暂无收藏夹</h3>
                                    <p class="text-xs text-gray-500 mt-1 max-w-xs">
                                        {{ isCurrentUser ? '点击下方按钮创建你的第一个收藏夹吧' : '该用户暂无收藏夹' }}
                                    </p>
                                </div>

                                <!-- 收藏夹卡片 -->
                                <div
                                    v-if="!favoriteLoading && favoriteFolders.length > 0"
                                    v-for="(folder, folderIndex) in filteredCollectionFolders"
                                    :key="folder.id"
                                    class="border border-gray-100 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                                >
                                    <!-- 收藏夹头部（名称+数量） -->
                                    <div class="px-4 py-3 border-b border-gray-100 flex justify-between items-center" @click="openFolderModal(folder.id)">
                                        <h3 class="text-base font-medium text-gray-900">{{ folder.name }}</h3>
                                        <span class="text-xs text-gray-500">{{ folder.itemCount || 0 }} 个内容</span>
                                    </div>

                                    <!-- 收藏内容网格 -->
                                    <div class="grid grid-cols-3 gap-1 p-3">
                                        <div
                                            v-for="(item, itemIndex) in folder?.items?.slice(0, 3)"
                                            :key="item.id"
                                            class="aspect-square bg-gray-50 relative overflow-hidden rounded-sm border border-gray-100"
                                        >
                                            <div class="w-full h-full p-2 flex items-center justify-center bg-white">
                                                <p class="text-xs text-gray-700 text-center break-words line-clamp-3" @click = "handleWorkClick(item.quote?.id)">{{ item.quote?.content || '该内容已删除' }}</p>
                                            </div>
                                            <!-- 超出3个时显示数量标记 -->
                                            <div
                                                v-if="folder.itemCount > 3 && itemIndex === 2"
                                                class="absolute inset-0 bg-black/50 flex items-center justify-center text-white text-xs font-medium"
                                                @click="handleGoToFolderManage(folder.id)"
                                            >
                                                +{{ folder.itemCount - 2 }}
                                            </div>
                                        </div>
                                        <!-- 空内容占位 -->
                                        <div
                                            v-if="folder?.items?.length === 0"
                                            class="col-span-3 h-16 bg-gray-50 flex items-center justify-center"
                                        >
                                            <p class="text-xs text-gray-400">暂无收藏内容</p>
                                        </div>
                                    </div>
                                </div>

                                <!-- 加载完成提示 -->
                                <div
                                    v-if="!favoriteLoading && favoriteFolders.length > 0 && filteredCollectionFolders.length === favoriteFolders.length"
                                    class="py-6 flex items-center justify-center text-xs text-gray-400"
                                >
                                    暂时没有更多了
                                </div>
                            </div>

                            <!-- 3. 文本收藏内容列表 -->
                            <div v-if="activeCollectionType === 'text'" class="space-y-6" data-collection-type="text">
                                <!-- 加载状态 -->
                                <div v-if="textLoading && textItems.length === 0" class="py-12 flex flex-col items-center justify-center">
                                    <div class="w-6 h-6 border-4 border-gray-200 border-t-red-500 rounded-full animate-spin mb-2"></div>
                                    <p class="text-xs text-gray-500">加载文本收藏内容中...</p>
                                </div>

                                <!-- 无文本收藏内容 -->
                                <div v-if="!textLoading && textItems.length === 0" class="py-16 flex flex-col items-center justify-center text-center">
                                    <div class="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                                        <i class="iconfont icon-wenzhang text-gray-400 text-xl"></i>
                                    </div>
                                    <h3 class="text-sm font-medium text-gray-900">暂无文本收藏</h3>
                                    <p class="text-xs text-gray-500 mt-1 max-w-xs">
                                        {{ isCurrentUser ? '快去收藏喜欢的文本内容吧' : '该用户暂无文本收藏' }}
                                    </p>
                                </div>

                                <!-- 文本收藏内容列表 -->
                                <div v-if="!textLoading && textItems.length > 0" class="space-y-4">
                                    <div
                                        v-for="(item, index) in textItems"
                                        :key="item.id"
                                        :data-collection-item="item.id"
                                        class="border border-gray-100 rounded-xl p-4 hover:shadow-md transition-shadow"
                                    >
                                        <!-- 文本内容 -->
                                        <p class="text-sm text-gray-800 mb-3 break-words" @click="handleWorkClick(item.quote.id)">
                                            {{ item.quote?.content || '该内容已删除' }}
                                        </p>

                                        <!-- 收藏时间和来源 -->
                                        <div class="flex justify-between items-center text-xs text-gray-500">
                                            <span>收藏于 {{ formatDateTime(item.createdTime) }}</span>
                                            <span @click="handleWorkClick(item.quote?.id)" class="text-red-500 cursor-pointer">查看原文</span>
                                        </div>
                                    </div>
                                </div>

                                <!-- 加载更多触发器 -->
                                <div ref="loadMoreTrigger" class="py-6 flex justify-center h-16">
                                    <div v-if="textLoading && textItems.length > 0" class="w-5 h-5 border-3 border-gray-200 border-t-red-500 rounded-full animate-spin"></div>
                                    <p v-else-if="!textHasMore && textItems.length > 0" class="text-xs text-gray-400">已经到底啦</p>
                                </div>
                            </div>


                            <!-- 3. 新增收藏夹按钮（底部固定，导航栏上方） -->
                            <button
                                v-if="isCurrentUser && activeCollectionType === 'my-collection'"
                                class="fixed bottom-20 left-1/2 transform -translate-x-1/2 w-[200px] py-3 rounded-full
                                bg-white border-2 border-dashed border-red-500 text-red-500 flex items-center
                                justify-center gap-2 text-sm font-medium hover:bg-red-50 transition-colors shadow-sm"
                                @click="handleCreateFolder"
                            >
                                <i class="iconfont icon-xinzeng"></i>
                                <span>创建收藏夹</span>
                            </button>
                        </div>

                        <!-- 点赞内容列表 -->
                        <div
                            v-else-if="activeTab === 'liked'"
                            class="space-y-2 pb-[calc(60px+env(safe-area-inset-bottom))]"
                        >
                            <div v-if="likedLoading" class="py-12 flex flex-col items-center justify-center">
                                <div class="w-6 h-6 border-4 border-gray-200 border-t-red-500 rounded-full animate-spin mb-2"></div>
                                <p class="text-xs text-gray-500">加载点赞内容中...</p>
                            </div>

                            <div v-if="!likedLoading && likedList.length === 0" class="py-16 flex flex-col items-center justify-center text-center">
                                <div class="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                                    <i class="iconfont icon-icon text-gray-400 text-xl"></i>
                                </div>
                                <h3 class="text-sm font-medium text-gray-900">暂无点赞内容</h3>
                                <p class="text-xs text-gray-500 mt-1 max-w-xs">
                                    {{ isCurrentUser ? '去点赞喜欢的内容吧' : '该用户暂无点赞内容' }}
                                </p>
                            </div>

                            <!-- 点赞内容网格 -->
                            <div v-if="!likedLoading && likedList.length > 0" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                                <div
                                    v-for="item in likedList"
                                    :key="item.id"
                                    class="aspect-square bg-gray-50 rounded-sm border border-gray-100 relative overflow-hidden group"
                                >
                                    <div class="w-full h-full p-2 flex items-center justify-center bg-white">
                                        <p class="text-xs text-gray-700 text-center break-words line-clamp-3"  @click = "handleWorkClick(item.quote.id)">{{ item.quote?.content || '该文案已失效' }}</p>
                                    </div>
                                    <div class="absolute bottom-2 right-2 flex flex-col items-end gap-1">
                                        <span class="text-xs text-white  px-1 py-0.5 rounded flex items-center gap-0.5">
                                            <i class="iconfont icon-dianzan1 text-red-600">{{ item.likeCount || 0 }}</i>
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 右侧边栏 - 仅PC端显示 -->
            <div class="hidden lg:block w-80 space-y-6">
                <!-- 创作中心卡片 -->
                <div class="bg-white rounded-lg shadow-sm p-5">
                    <h3 class="font-medium text-gray-900 mb-4">创作中心</h3>
                    <div class="space-y-4">
                        <div class="flex items-center justify-between">
                            <span class="text-sm text-gray-600">内容数据</span>
                            <span class="text-sm text-blue-500 cursor-pointer" @click="navigateToContentData">查看详情</span>
                        </div>
                        <div class="pt-3 border-t border-gray-100">
                            <button class="w-full py-2 bg-red-500 text-white rounded-md text-sm font-medium hover:bg-red-600 transition-colors"
                            @click="handleGoToPublish()">
                                发布作品
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- 模态框 -->
        <Modal v-model="showAvatarModal" title="修改头像" @close="showAvatarModal = false">
            <AvatarUploader :userId="user.id"
                            @upload-success="handleAvatarUpload"
                            @close="showAvatarModal = false"/>
        </Modal>
        <!-- 新增收藏夹模态框 -->
        <Modal v-model="showCreateFolderModal" title="创建收藏夹" @close="showCreateFolderModal = false">
            <div class="p-4">
                <div class="mb-4">
                    <label class="block text-sm text-gray-700 mb-1">收藏夹名称</label>
                    <input
                        v-model="newFolderName"
                        type="text"
                        maxlength="20"
                        placeholder="输入收藏夹名称（最多20字）"
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-red-500 focus:outline-none transition-colors"
                    >
                    <p class="text-xs text-gray-500 mt-1">{{ newFolderName.length }}/20</p>
                </div>
                <div class="flex gap-2">
                    <button
                        class="flex-1 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                        @click="showCreateFolderModal = false"
                    >
                        取消
                    </button>
                    <button
                        class="flex-1 py-2 bg-red-500 text-white rounded-lg text-sm hover:bg-red-600 transition-colors"
                        :disabled="!newFolderName.trim()"
                        @click="submitCreateFolder"
                    >
                        创建
                    </button>
                </div>
            </div>
        </Modal>
        <!-- 编辑资料弹窗（PC） -->
        <EditProfileModal
            v-model="showEditModal"
            :user="user"
            @success="fetchUserInfo"
        />
        <!-- 引入设置弹窗组件 -->
        <SettingsModal v-model="showSettings" />
        <UserFollowModal
            v-model="showRelationModal"
            :target-user-id="targetUserId"
            :follower-count="followerCount"
            :following-count="followingCount"
        />
        <!-- 收藏夹详情弹窗 -->
        <FolderManagementModal
            v-model="showFolderModal"
            :folder-id="currentFolderId"
            @folderDeleted="handleFolderDeleted"
            @folderRenamed="handleFolderRenamed"
        />
    </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useStore } from 'vuex'
import { useRoute, useRouter } from 'vue-router'
import axios from '@/api'
import { showToast } from '@/utils/toast'
import {isMobile} from "@/utils/device.js";

// 组件引用
import Modal from '@/components/Modal.vue'
import AvatarUploader from '@/components/AvatarUploader.vue'
import NavBar from "@/components/NavBar.vue";
import EditProfileModal from "@/components/EditProfileModal.vue";
import SettingsModal from "@/components/SettingsModal.vue";
import UserFollowModal from "@/components/UserFollowModal.vue";
import FolderManagementModal from "@/components/FolderManagementModal.vue";

const router = useRouter()
const store = useStore()
const route = useRoute()
const showEditModal = ref(false)
const showSettings = ref(false)
// 背景图与头像滚动控制
const bgContainer = ref(null)
const avatarContainer = ref(null)
const bgHeight = ref(250)
const avatarTop = ref(100)
const showRelationModal = ref(false)
const targetUserId = ref(store.state.user?.id) // 目标用户ID
// 收藏相关状态
const favoriteFolders = ref([]) // 收藏夹列表（包含内容）
const favoriteLoading = ref(false)
const activeCollectionType = ref('my-collection') // 收藏分类：我的收藏/文案/话题
const showCreateFolderModal = ref(false) // 新增收藏夹模态框
const newFolderName = ref('') // 新收藏夹名称
const defaultFolderId = ref(null)
const showFolderModal = ref(false)
const currentFolderId = ref('')
// 点赞内容相关状态
const likedList = ref([])
const likedLoading = ref(false)

// 文本收藏相关状态
const textItems = ref([]) // 文本收藏内容列表
const textLoading = ref(false) // 文本内容加载状态
const textPage = ref(1) // 文本内容当前页码
const textHasMore = ref(true) // 文本内容是否有更多
const textItemCount = ref(0) // 文本内容总数
const loadMoreTrigger = ref(null) // 加载更多触发器元素
const observer = ref(null) // 滚动观察者实例

// 消息相关状态
const messageLoading = ref(false) // 发送消息加载状态

// 基础状态
const showAvatarModal = ref(false)
const user = ref({
    id: null,
    username: '',
    nickname: '',
    email: '',
    signature: '',
    avatarUrl: '',
    bgUrl: '',
    createdTime: '',
    role: 'USER',
    industry: '',
    education: ''
})
const followingCount = ref(0)
const followerCount = ref(0)
const loading = ref(true)
const isCurrentUser = computed(() => String(store.state.user?.id) === String(route.params.userId))
const activeTab = ref(isCurrentUser.value ? 'works' : 'works')
const displayName = computed(() => user.value.nickname || user.value.username || '用户')
const avatarUrl = computed(() => user.value.avatarUrl || '/images/default-avatar.jpg')
const bgUrl = computed(() => user.value.bgUrl || '/images/default-avatar.jpg')
const isFollowing = ref(false)
const followLoading = ref(false)
const works = ref([])
const workCount = ref(0)
const workLoading = ref(false)
const workCurrentPage = ref(1)
const workPageSize = ref(20)
const workpermission = ref(true)
const followingList = ref([])
const followingTotal = ref(0)
const followersList = ref([])
const followersTotal = ref(0)
const followersLoading = ref(false)
const followingVisibility = ref(1)
const followerVisibility = ref(1)
const profileVisibility = ref(1)
const workVisibility = ref(1)
const fetchUserInfo = async () => {
    const res = await axios.get('/user/editGet')
    if (res.data.code === 200) {
        user.value = res.data.data
    }
}
// 打开弹窗并指定默认页签
const openRelationModal = () => {
    showRelationModal.value = true
}
// 前往发布页面
const handleGoToPublish = () => {
    router.push('/quotes/create')
}
const  navigateToContentData = () => {
    router.push('/content/data')
}

// 前往收藏夹管理页面
const handleGoToFolderManage = (folderId) => {
    router.push({
        path: `/folder/manage/${folderId}`,
    })
}
// 打开收藏夹弹窗
const openFolderModal = (folderId) => {
    currentFolderId.value = folderId
    showFolderModal.value = true
}
// 收藏夹删除后刷新列表
const handleFolderDeleted = (folderId) => {
    favoriteFolders.value = favoriteFolders.value.filter(item => item.id !== folderId)
}
// 收藏夹重命名后刷新列表
const handleFolderRenamed = ({ folderId, newName }) => {
    const target = favoriteFolders.value.find(item => item.id === folderId)
    if (target) target.name = newName
}
// 返回上一页
const goBack = () => {
    router.back()
}

// 处理发消息功能
const handleSendMessage = async () => {
    if (!user.value.id || !store.state.user?.id) {
        return
    }

    messageLoading.value = true
    try {
        const response = await axios.post('/dialog/session/create', {
            userId: store.state.user.id,
            targetId: user.value.id,
            sessionType: 'USER'
        })

        if (response.data.code === 200 && response.data.data) {
            const chat = {
                id: response.data.data,
                targetId: user.value.id,
                targetNickname: user.value.nickname,
                targetAvatarUrl: user.value.avatarUrl
            }
            await viewChatDetail(chat)
        } else {
            showToast('创建会话失败，请稍后再试')
        }
    } catch (error) {
        console.error('创建会话失败:', error)
    } finally {
        messageLoading.value = false
    }
}

// 查看聊天详情
const viewChatDetail = async (chat) => {
    await router.push({
        path: '/chat/detail',
        query: {
            sessionId: chat.id,
            targetUserId: chat.targetId,
            targetUserName: chat.targetNickname,
            targetUserAvatar: chat.targetAvatarUrl
        }
    })
}

// 格式化日期时间
const formatDateTime = (dateString) => {
    const options = {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    }
    return new Date(dateString).toLocaleString('zh-CN', options).replace(/\//g, '-')
}

// 格式化日期（仅年月日）
const formatDate = (dateString) => {
    const options = {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }
    return new Date(dateString).toLocaleString('zh-CN', options).replace(/\//g, '-')
}

// 滚动事件处理
const handleScroll = () => {
    if (isMobile.value) {
        const scrollTop = window.scrollY
        if (scrollTop <= 200) {
            bgHeight.value = 250 - scrollTop * 0.75
            avatarTop.value = 100 - scrollTop * 0.5
        } else {
            bgHeight.value = 150
            avatarTop.value = 90
        }
    }
}

// 统计项点击事件
const handleStatClick = (tab, targetUserId) => {
    if (tab === 'following') {
        openRelationModal()
        return
    }
    if (tab === 'followers') {
        openRelationModal()
        return;
    }
    activeTab.value = tab
    if (tab === 'works') fetchWorkList()
    if (tab === 'favorite') fetchFavoriteFolders()
    if (tab === 'liked') fetchLikedList()
}

// 作品点击事件
const handleWorkClick = (workId) => {
    if (!workId) {
        showToast("该内容已被删除")
    } else {
        router.push(`/quotes/${workId}`)
    }
}

// 页面跳转方法
const navigateToSettings = () => {
    router.push('/settings')
}
const navigateToEditProfile = () => {
    if (!isMobile.value) {
        showEditModal.value = true
    } else {
        router.push(`/user/edit/${user.value.id}`)
    }
}

// 打开头像模态框
const openAvatarModal = () => {
    showAvatarModal.value = true
}

// 检查个人主页权限
const checkUserProfilePermission = async (targetUserId) => {
    try {
        if (String(store.state.user.id) === String(targetUserId)) return true
        const response = await axios.get('/user/privacy/profile', {
            params: { targetUserId }
        })
        return response.data.code === 200 && response.data.data
    } catch (error) {
        console.error('检查个人主页权限失败:', error)
        return false
    }
}

// 获取用户信息
const fetchUserProfile = async () => {
    loading.value = true
    try {
        const targetUserId = route.params.userId
        const userResponse = await axios.get(`/user/getWithSignature/${targetUserId}`)
        if (userResponse.data.code === 200) {
            user.value = userResponse.data.data
            if (targetUserId === store.state.user.id) {
                // 是本人时更新用户信息
                store.commit('updateUser',
                    {
                        nickname: user.value.nickname,
                        signature: user.value.signature
                    }
                )
            }
        } else return

        if (!isCurrentUser.value) {
            const followResponse = await axios.get(`/user/relations/existsFollowRelation?targetUserId=${targetUserId}`)
            if (followResponse.data.code === 200) {
                isFollowing.value = followResponse.data.data
            }
        }

        const countsResponse = await axios.get(`/user/relations/counts?userId=${targetUserId}`)
        if (countsResponse.data.code === 200) {
            followingCount.value = countsResponse.data.data.followingCount || 0
            followerCount.value = countsResponse.data.data.followerCount || 0
        }

        if (isCurrentUser.value) {
            const privacyResponse = await axios.get(`/user/privacy/settings`)
            if (privacyResponse.data.code === 200) {
                const data = privacyResponse.data.data
                followingVisibility.value = data.followingVisibility || 1
                followerVisibility.value = data.followerVisibility || 1
                profileVisibility.value = data.profileVisibility || 1
                workVisibility.value = data.workVisibility || 1
            }
            await fetchLikedList()
        }

        if (activeTab.value === 'followers') await fetchFollowersList()
        else if (activeTab.value === 'works') await fetchWorkList()
    } catch (error) {
        console.error('获取用户信息失败:', error)
    } finally {
        loading.value = false
    }
}

// 头像上传成功处理
const handleAvatarUpload = async (newAvatarUrl) => {
    user.value.avatarUrl = newAvatarUrl
    store.commit('updateUser', { avatarUrl: newAvatarUrl })
    showAvatarModal.value = false
    showToast('头像上传成功')
}

// 获取作品列表
const fetchWorkList = async () => {
    workLoading.value = true
    try {
        const targetUserId = route.params.userId
        const worksResponse = await axios.post(`/quote/original`, {
            page: workCurrentPage.value,
            size: workPageSize.value,
            userId: targetUserId,
            original: 1
        })
        if (worksResponse.data.code === 200) {
            workpermission.value = true
            works.value = worksResponse.data.data.records || []
            workCount.value = worksResponse.data.data.total || 0
        }
        await fetchLikeStatus()
        await fetchFavoriteCounts()
    } catch (error) {
        workpermission.value = false
        console.error('获取作品列表失败:', error)
    } finally {
        workLoading.value = false
    }
}

// 获取点赞列表
const fetchLikedList = async () => {
    likedLoading.value = true
    try {
        const userId = route.params.userId
        const response = await axios.get(`/like/list`, {
            params: { userId, page: 1, size: 20 }
        })
        if (response.data.code === 200) {
            likedList.value = response.data.data.records || []
        }
    } catch (error) {
        console.error('获取点赞列表失败:', error)
    } finally {
        likedLoading.value = false
    }
}

// 获取收藏夹列表
const fetchFavoriteFolders = async () => {
    favoriteLoading.value = true
    try {
        const userId = route.params.userId

        if (!userId) return

        // 获取收藏夹列表
        const folderResponse = await axios.get('/favorite/folder/list', {
            params: {
                userId,
                type: 0  // 引文
            }
        })
        if (folderResponse.data.code !== 200) {
            showToast('获取收藏夹列表失败，请稍后再试')
            return
        }
        const data = folderResponse.data.data
        // 获取默认收藏夹对象
        const d = data.find(f => f.isDefault === 1)
        defaultFolderId.value = d.id
        // 移除默认收藏夹
        const filteredFolders = data.filter(f => f.isDefault !== 1)
        // 遍历收藏夹，获取每个收藏夹的内容和数量
        const folders = (filteredFolders || []).map(folder => ({
            id: folder.id,
            name: folder.name,
            isDefault: Boolean(folder.isDefault),
            orderNum: folder.orderNum || 0,
            itemCount: 0, // 收藏内容数量
            items: [] // 收藏内容列表
        }))

        // 批量获取每个收藏夹的内容
        for (const folder of folders) {
            const contentResponse = await axios.get(`/favorite/list`, {
                params: {
                    userId,
                    folderId: folder.id,
                    page: 1,
                    size: 10 // 多获取一些，方便展示前3个
                }
            })
            if (contentResponse.data.code === 200) {
                folder.items = contentResponse.data.data.records || []
                folder.itemCount = contentResponse.data.data.total || 0
            }
        }

        favoriteFolders.value = folders
        // 自动选中第一个收藏夹（如果有）
        if (folders.length > 0) {
            activeCollectionType.value = 'my-collection'
        }
    } catch (error) {
        console.error('获取收藏夹列表失败:', error)
    } finally {
        favoriteLoading.value = false
    }
}

// 筛选收藏夹
const filteredCollectionFolders = computed(() => {
    if (activeCollectionType === 'my-collection') {
        return favoriteFolders.value
    } else if (activeCollectionType === 'text') {
        return []
    } else if (activeCollectionType === 'topic') {
        return favoriteFolders.value.filter(folder =>
            folder.name.includes('话题') || (folder.items[0]?.quote?.type === 'topic')
        )
    }
    return favoriteFolders.value
})

// 获取文本收藏内容
const fetchTextItems = async (force = false) => {
    if (textLoading.value || (!textHasMore.value && !force)) return

    textLoading.value = true
    try {
        const response = await axios.get(`/favorite/list`, {
            params: {
                userId: route.params.userId,
                folderId: defaultFolderId.value,
                page: textPage.value,
                size: 10
            }
        })

        if (response.data.code === 200) {
            const data = response.data.data
            const records = data.records || []

            if (force) {
                textItems.value = records
                textPage.value = 2
            } else {
                textItems.value = [...textItems.value, ...records]
                textPage.value += 1
            }

            textHasMore.value = textItems.value.length < data.total
            textItemCount.value = data.total
        }
    } catch (error) {
        console.error('获取收藏内容失败:', error)
    } finally {
        textLoading.value = false
    }
}

// 初始化滚动观察者
const initIntersectionObserver = () => {
    if (observer.value) {
        observer.value.disconnect()
    }

    observer.value = new IntersectionObserver(
        (entries) => {
            const [entry] = entries
            if (entry.isIntersecting && textHasMore.value && !textLoading.value) {
                fetchTextItems()
            }
        },
        {
            rootMargin: '0px 0px 200px 0px',
            threshold: 0.1
        }
    )

    if (loadMoreTrigger.value) {
        observer.value.observe(loadMoreTrigger.value)
    }
}

// 打开创建收藏夹模态框
const handleCreateFolder = () => {
    newFolderName.value = ''
    showCreateFolderModal.value = true
}

// 提交创建收藏夹
const submitCreateFolder = async () => {
    const folderName = newFolderName.value.trim()
    if (!folderName) {
        showToast('请输入收藏夹名称')
        return
    }
    if (folderName.length > 20) {
        showToast('收藏夹名称不能超过20个字符')
        return
    }

    try {
        const userId = store.state.user?.id
        const response = await axios.post('/favorite/folder/create', null, {
            params: {
                userId: userId,
                folderName: folderName.trim()
            }
        })
        if (response.data.code === 200) {
            showToast('收藏夹创建成功')
            showCreateFolderModal.value = false
            await fetchFavoriteFolders()
        } else {
            showToast('收藏夹创建失败')
        }
    } catch (error) {
        console.error('创建收藏夹失败:', error)
    }
}

// 获取点赞状态
const fetchLikeStatus = async () => {
    try {
        const contentIds = works.value.map(q => q.id)
        if (contentIds.length === 0) return
        const operatorUserId = store.state.user?.id
        const response = await axios.post('/like/status', {
            userId: operatorUserId,
            entities: contentIds.map(id => ({
                entityType: 0,
                entityId: String(id)
            }))
        })
        if (response.data.code === 200) {
            const statusMap = new Map(
                response.data.data.results.map(item => [
                    item.entityId,
                    { liked: item.liked, count: item.count }
                ])
            )
            works.value = works.value.map(quote => ({
                ...quote,
                isLiked: statusMap.get(String(quote.id))?.liked || false,
                likeCount: statusMap.get(String(quote.id))?.count || 0
            }))
        }
    } catch (error) {
        console.error('获取点赞状态失败:', error)
    }
}

// 获取收藏数量
const fetchFavoriteCounts = async () => {
    try {
        const quoteIds = works.value.map(q => q.id)
        if (quoteIds.length === 0) return
        const response = await axios.post('/favorite/quote/count', quoteIds)
        if (response.data.code === 200) {
            const countsMap = new Map(
                Object.entries(response.data.data).map(([quoteId, count]) => [
                    Number(quoteId),
                    Number(count)
                ])
            )
            works.value = works.value.map(quote => ({
                ...quote,
                favoriteCount: countsMap.get(quote.id) || 0
            }))
        }
    } catch (error) {
        console.error('获取收藏数量失败:', error)
    }
}

// 获取粉丝列表
const fetchFollowersList = async () => {
    followersLoading.value = true
    try {
        const userId = route.params.userId
        const response = await axios.get(`/user/relations/followers`, {
            params: { targetUserId: userId, page: followersCurrentPage.value, size: followersPageSize.value }
        })
        if (response.data.code === 200) {
            followersList.value = response.data.data.list || []
            followersTotal.value = response.data.data.total || 0
        }
    } catch (error) {
        console.error('获取粉丝列表失败:', error)
    } finally {
        followersLoading.value = false
    }
}

// 关注/取消关注
const handleFollow = async (targetUserId) => {
    try {
        const userId = store.state.user?.id
        if (!userId) return
        await axios.post(`/user/relations/follow?targetUserId=${targetUserId}`)
        const user = followersList.value.find(u => u.id === targetUserId)
        if (user) user.follow = true
        if (isCurrentUser.value) followingCount.value += 1
        else if (targetUserId === route.params.userId) {
            isFollowing.value = true
            followerCount.value += 1
            if (activeTab.value === 'followers') fetchFollowersList()
        }
        showToast('关注成功')
    } catch (error) {
        console.error('关注失败:', error)
    }
}
const handleUnfollow = async (targetUserId) => {
    try {
        const userId = store.state.user?.id
        if (!userId) return
        await axios.post(`/user/relations/unfollow?targetUserId=${targetUserId}`)
        followingList.value = followingList.value.filter(u => u.id !== targetUserId)
        followingTotal.value -= 1
        const user = followersList.value.find(u => u.id === targetUserId)
        if (user) user.follow = false
        if (isCurrentUser.value) followingCount.value -= 1
        if (!isCurrentUser.value && targetUserId === route.params.userId) {
            isFollowing.value = false
            followerCount.value -= 1
            if (activeTab.value === 'followers') fetchFollowersList()
        }
        showToast('取消关注成功')
    } catch (error) {
        console.error('取消关注失败:', error)
    }
}
const toggleFollow = async () => {
    followLoading.value = true
    try {
        if (isFollowing.value) await handleUnfollow(route.params.userId)
        else await handleFollow(route.params.userId)
    } catch (error) {
        console.error('切换关注状态失败:', error)
    } finally {
        followLoading.value = false
    }
}

// 监听收藏分类切换
watch(activeCollectionType, () => {
    if (activeTab.value === 'favorite') {
        favoriteLoading.value = true
        setTimeout(() => {
            favoriteLoading.value = false
        }, 300)
    }
})

// 监听页签切换
watch(activeTab, (newTab) => {
    if (newTab === 'works') fetchWorkList()
    else if (newTab === 'favorite') {
        fetchFavoriteFolders()
        activeCollectionType.value = 'my-collection'
    }
    else if (newTab === 'liked') fetchLikedList()
})

// 监听用户ID变化
watch(() => route.params.userId, async () => {
    loading.value = true
    works.value = []
    followingList.value = []
    followersList.value = []
    const hasPermission = await checkUserProfilePermission(route.params.userId)
    if (!hasPermission) {
        showToast('无权限访问该用户主页')
        await router.push(`/quotes`)
        return
    }
    await fetchUserProfile()
})

// 初始化加载数据
onMounted(async () => {
    try {
        const hasPermission = await checkUserProfilePermission(route.params.userId)
        if (!hasPermission) {
            showToast('无权限访问该用户主页')
            await router.push(`/quotes`)
            return
        }
        window.addEventListener('scroll', handleScroll)
        await fetchUserProfile()
        if (activeCollectionType.value === 'text') {
            await nextTick(initIntersectionObserver)
        }
    } catch (error) {
        console.error('权限检查失败:', error)
        showToast('权限检查失败，请重试')
        await router.push(`/quotes`)
    }
})

// 监听收藏分类切换
watch(activeCollectionType, (newVal) => {
    if (newVal === 'text') {
        textPage.value = 1
        textItems.value = []
        textHasMore.value = true
        fetchTextItems(true)
        nextTick(() => {
            initIntersectionObserver()
            fetchTextItems(true)
        })
    } else if (newVal === 'my-collection') {
        fetchFavoriteFolders()
        if (observer.value) {
            observer.value.disconnect()
        }
    } else {
        if (observer.value) {
            observer.value.disconnect()
        }
    }
})

// 卸载时清理
onUnmounted(() => {
    window.removeEventListener('scroll', handleScroll)
    if (observer.value) {
        observer.value.disconnect()
    }
})
</script>

<style scoped>
/* 基础动画 */
@keyframes spin {
    to { transform: rotate(360deg); }
}
.animate-spin {
    animation: spin 1s linear infinite;
}

/* 滚动条隐藏 */
.scrollbar-hide::-webkit-scrollbar {
    display: none;
}
.scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
}

/* 页签样式 */
.tab-button {
    position: relative;
}

/* 作品/收藏/点赞卡片交互 */
.grid > div {
    transition: all 0.2s ease;
}
.grid > div:hover {
    transform: scale(1.02);
    box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}

/* 移动端适配 */
@media (max-width: 1024px) {
    .mt-\[-60px\] {
        margin-top: -50px !important;
    }
    .gap-6.md\:gap-10 {
        gap: 4px !important;
    }
}

.cursor-pointer:active {
    transform: scale(0.95);
    transition: transform 0.1s ease;
}

/* 白色主区域阴影优化 */
.shadow-md {
    box-shadow: 0 -4px 12px rgba(0,0,0,0.05);
}

/* 头像层级确保 */
.absolute.left-4.z-20 {
    z-index: 20 !important;
}
.absolute.left-28.md\:left-32.z-20 {
    z-index: 20 !important;
}

/* 收藏内容占位样式 */
.aspect-square.bg-gray-50.border {
    background-color: #f9fafb !important;
    border: 1px solid #f3f4f6 !important;
}

.border-2.border-dashed.border-red-500 {
    border-style: dashed !important;
    border-color: #ef4444 !important;
}
.border-2.border-dashed.border-red-500:hover {
    background-color: #fef2f2 !important;
}

/* 超出数量标记样式 */
.absolute.inset-0.bg-black\/50 {
    background-color: rgba(0, 0, 0, 0.5) !important;
}

/* 无收藏内容提示样式 */
.py-16.flex.flex-col.items-center {
    padding: 4rem 1rem !important;
}

/* 为文本收藏容器添加标识 */
[data-collection-type="text"] {
    min-height: 100px;
}
</style>