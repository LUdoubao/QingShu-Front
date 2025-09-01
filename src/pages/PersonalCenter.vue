<template>
    <div class="min-h-screen bg-gray-50 flex flex-col">
        <!-- 顶部导航栏 -->
        <NavBar />

        <!-- 个人资料头部 -->
        <div class="bg-white border-b border-gray-100 mt-16">
            <div class="max-w-6xl mx-auto px-4 py-6">
                <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <!-- 头像和基本信息 -->
                    <div class="flex items-center gap-6">
                        <div class="avatar-container relative w-24 h-24 md:w-32 md:h-32">
                            <img :src="avatarUrl" :alt="displayName" class="w-full h-full rounded-full object-cover border-4 border-white shadow-sm">
                            <!-- 只有自己可以看到编辑头像按钮 -->
                            <button
                                v-if="isCurrentUser"
                                class="edit-avatar absolute bottom-0 right-0 w-8 h-8 md:w-10 md:h-10 rounded-full bg-amber-500 text-white flex items-center justify-center cursor-pointer shadow-md hover:bg-amber-600 transition-colors"
                                @click="openAvatarModal"
                            >
                                <i class="iconfont icon-icon_camera text-sm"></i>
                            </button>
                        </div>

                        <div class="profile-basic">
                            <h1 class="text-2xl md:text-3xl font-bold text-gray-900">{{ displayName }}</h1>
                            <p class="text-gray-500 mt-1">{{ user.signature || '暂无个性签名' }}</p>

                            <!-- 他人主页显示关注按钮 -->
                            <button
                                v-if="!isCurrentUser && store.state.user"
                                class="mt-3 text-sm px-4 py-2 rounded-full transition-all text-white font-medium"
                                :class="isFollowing
                  ? 'bg-gray-400 hover:bg-gray-500'
                  : 'bg-amber-500 hover:bg-amber-600'"
                                @click="toggleFollow"
                                :disabled="followLoading"
                            >
                <span v-if="followLoading">
                  <i class="iconfont icon-jiazai animate-spin mr-1"></i>处理中
                </span>
                                <span v-else>{{ isFollowing ? '已关注' : '关注' }}</span>
                            </button>
                        </div>
                    </div>

                    <!-- 数据统计卡片 -->
                    <div class="grid grid-cols-3 gap-4 w-full md:w-auto text-center">
                        <div class="stats-item">
                            <div class="stats-value text-xl md:text-2xl font-bold text-gray-900 cursor-pointer hover:text-amber-500 transition-colors" @click="activeTab = 'works'">
                                {{ workCount }}
                            </div>
                            <div class="stats-label text-gray-500 text-sm mt-1">作品</div>
                        </div>
                        <div class="stats-item">
                            <div class="stats-value text-xl md:text-2xl font-bold text-gray-900 cursor-pointer hover:text-amber-500 transition-colors" @click="activeTab = 'following'">
                                {{ followingCount }}
                            </div>
                            <div class="stats-label text-gray-500 text-sm mt-1">关注</div>
                        </div>
                        <div class="stats-item">
                            <div class="stats-value text-xl md:text-2xl font-bold text-gray-900 cursor-pointer hover:text-amber-500 transition-colors" @click="activeTab = 'followers'">
                                {{ followerCount }}
                            </div>
                            <div class="stats-label text-gray-500 text-sm mt-1">粉丝</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- 主要内容区 -->
        <div class="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
            <!-- 标签页导航 - 根据是否为当前用户显示不同标签 -->
            <div class="bg-white rounded-t-xl shadow-sm overflow-hidden">
                <div class="flex border-b border-gray-100">
                    <button
                        v-if="isCurrentUser"
                        class="tab-button flex-1 py-4 px-6 text-center font-medium transition-colors"
                        :class="activeTab === 'info' ? 'text-amber-500 border-b-2 border-amber-500' : 'text-gray-500 hover:text-gray-700'"
                        @click="activeTab = 'info'"
                    >
                        信息
                    </button>
                    <button
                        class="tab-button flex-1 py-4 px-6 text-center font-medium transition-colors"
                        :class="activeTab === 'works' ? 'text-amber-500 border-b-2 border-amber-500' : 'text-gray-500 hover:text-gray-700'"
                        @click="activeTab = 'works'"
                    >
                        作品
                    </button>
                    <button
                        v-if="isCurrentUser"
                        class="tab-button flex-1 py-4 px-6 text-center font-medium transition-colors"
                        :class="activeTab === 'favorite' ? 'text-amber-500 border-b-2 border-amber-500' : 'text-gray-500 hover:text-gray-700'"
                        @click="activeTab = 'favorite'"
                    >
                        收藏
                    </button>
                    <button
                        class="tab-button flex-1 py-4 px-6 text-center font-medium transition-colors"
                        :class="activeTab === 'following' ? 'text-amber-500 border-b-2 border-amber-500' : 'text-gray-500 hover:text-gray-700'"
                        @click="activeTab = 'following'"
                    >
                        关注
                    </button>
                    <button
                        class="tab-button flex-1 py-4 px-6 text-center font-medium transition-colors"
                        :class="activeTab === 'followers' ? 'text-amber-500 border-b-2 border-amber-500' : 'text-gray-500 hover:text-gray-700'"
                        @click="activeTab = 'followers'"
                    >
                        粉丝
                    </button>
                    <!-- 只有自己能看到隐私设置标签 -->
                    <button
                        v-if="isCurrentUser"
                        class="tab-button flex-1 py-4 px-6 text-center font-medium transition-colors"
                        :class="activeTab === 'privacy' ? 'text-amber-500 border-b-2 border-amber-500' : 'text-gray-500 hover:text-gray-700'"
                        @click="activeTab = 'privacy'"
                    >
                        隐私
                    </button>
                </div>
            </div>

            <!-- 标签页内容 -->
            <div class="bg-white rounded-b-xl shadow-sm p-6 mt-[-1px] min-h-[500px]">
                <!-- 加载状态 -->
                <div v-if="loading" class="flex flex-col items-center justify-center min-h-[400px]">
                    <div class="w-12 h-12 border-4 border-gray-100 border-t-amber-500 rounded-full animate-spin mb-4"></div>
                    <p class="text-gray-500">加载中，请稍候...</p>
                </div>

                <!-- 内容区域 - 只有有权限才显示 -->
                <div v-if="!loading">
                    <!-- 个人信息标签页 -->
                    <div v-if="activeTab === 'info' && isCurrentUser" >
                        <!-- 加载状态 -->
                        <div v-if="loading" class="flex flex-col items-center justify-center min-h-[400px]">
                            <div class="w-12 h-12 border-4 border-gray-100 border-t-amber-500 rounded-full animate-spin mb-4"></div>
                            <p class="text-gray-500">加载中，请稍候...</p>
                        </div>

                        <!-- 个人信息内容 -->
                        <div v-else class="space-y-6">
                            <!-- 基本信息卡片 -->
                            <div class="bg-gray-50 rounded-xl p-6">
                                <h2 class="text-xl font-semibold text-gray-900 mb-5">基本信息</h2>

                                <div class="space-y-4">
                                    <div class="info-row flex flex-col md:flex-row md:items-center py-4 border-b border-gray-100 last:border-0">
                                        <span class="info-label text-gray-500 mb-2 md:mb-0 md:w-24">用户名</span>
                                        <span class="info-value text-gray-900">{{ user.username }}</span>
                                    </div>

                                    <div class="info-row flex flex-col md:flex-row md:items-center py-4 border-b border-gray-100 last:border-0">
                                        <span class="info-label text-gray-500 mb-2 md:mb-0 md:w-24">昵称</span>
                                        <div class="editable-field flex-1 flex items-center gap-3">
                                            <span v-if="!editingNickname" class="text-gray-900">{{ user.nickname || '未设置' }}</span>
                                            <input
                                                v-else
                                                v-model="editedNickname"
                                                type="text"
                                                placeholder="输入新昵称"

                                                class="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-500"
                                            >
                                            <button
                                                class="edit-btn bg-transparent border-none text-amber-500 cursor-pointer p-1.5 rounded hover:bg-amber-50 transition-colors"
                                                @click="toggleEditNickname"
                                            >
                                                <i :class="['iconfont', editingNickname ? 'icon-icon-check' : 'icon-bianji']"></i>
                                            </button>
                                        </div>
                                    </div>

                                    <div class="info-row flex flex-col md:flex-row md:items-center py-4 border-b border-gray-100 last:border-0">
                                        <span class="info-label text-gray-500 mb-2 md:mb-0 md:w-24">角色</span>
                                        <span class="info-value">
                                        <span class="role-badge px-2.5 py-1 rounded text-xs font-medium"
                                            :class="user.role.toLowerCase() === 'admin' ? 'bg-red-100 text-red-800' :
                                                    user.role.toLowerCase() === 'editor' ? 'bg-green-100 text-green-800' :
                                                    'bg-blue-100 text-blue-800'">
                                        {{ formatRole(user.role) }}
                                      </span>
                                    </span>
                                    </div>

                                    <div class="info-row flex flex-col md:flex-row md:items-center py-4 border-b border-gray-100 last:border-0">
                                        <span class="info-label text-gray-500 mb-2 md:mb-0 md:w-24">加入时间</span>
                                        <span class="info-value text-gray-900">{{ formatDate(user.createdTime) }}</span>
                                    </div>
                                </div>
                            </div>

                            <!-- 联系信息卡片 -->
                            <div class="bg-gray-50 rounded-xl p-6">
                                <h2 class="text-xl font-semibold text-gray-900 mb-5">联系信息</h2>

                                <div class="space-y-4">
                                    <div class="info-row flex flex-col md:flex-row md:items-center py-4 border-b border-gray-100 last:border-0">
                                        <span class="info-label text-gray-500 mb-2 md:mb-0 md:w-24">电子邮箱</span>
                                        <div class="editable-field flex-1 flex items-center gap-3">
                                            <span class="text-gray-900">{{ user.email }}</span>
                                            <button class="edit-btn bg-transparent border-none text-amber-500 cursor-pointer p-1.5 rounded hover:bg-amber-50 transition-colors" @click="showEmailModal = true">
                                                <i class="iconfont icon-bianji"></i>
                                            </button>
                                        </div>
                                    </div>

                                    <div class="info-row flex flex-col md:flex-row md:items-start py-4 border-b border-gray-100 last:border-0">
                                        <span class="info-label text-gray-500 mb-2 md:mb-0 md:w-24">个性签名</span>
                                        <div class="editable-field flex-1 flex flex-col sm:flex-row gap-3">
                                            <span v-if="!editingSignature" class="text-gray-900">{{ user.signature || '未设置' }}</span>
                                            <textarea
                                                v-else
                                                v-model="editedSignature"
                                                placeholder="输入个性签名"
                                                rows="3"
                                                class="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-500"
                                            ></textarea>
                                            <button
                                                class="edit-btn bg-transparent border-none text-amber-500 cursor-pointer p-1.5 rounded hover:bg-amber-50 transition-colors self-start"
                                                @click="toggleEditSignature"
                                            >
                                                <i :class="['iconfont', editingSignature ? 'icon-icon-check' : 'icon-bianji']"></i>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- 作品标签页 -->
                    <div v-if="activeTab === 'works'">
                        <!-- 作品列表内容 -->
                        <div class="space-y-6">
                            <!-- 加载状态 -->
                            <div v-if="workLoading" class="p-12 flex flex-col items-center justify-center">
                                <div class="w-10 h-10 border-4 border-gray-100 border-t-amber-500 rounded-full animate-spin mb-4"></div>
                                <p class="text-gray-500">加载中...</p>
                            </div>

                            <!-- 无权限查看 -->
                            <div v-if="!workLoading && !workpermission">
                                <div class="p-16 flex flex-col items-center justify-center text-center">
                                    <div class="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                        <i class="iconfont icon-suo text-gray-400 text-3xl"></i>
                                    </div>
                                    <h3 class="text-lg font-medium text-gray-900">无法查看作品列表</h3>
                                    <p class="text-gray-500 mt-2 max-w-xs">该用户的作品列表未公开</p>
                                </div>
                            </div>
                            <!-- 作品内容 -->
                            <div v-if="!workLoading && workpermission &&works.length > 0" class="divide-y divide-gray-100">
                                <div v-for="work in works" :key="work.id" class="py-4">
                                    <!-- 作品内容根据实际数据结构展示 -->
                                    <div class="italic text-gray-800 mb-2">{{ work.content }}</div>
                                    <div class="flex justify-between items-center">
                                        <div class="text-sm text-gray-500">
                                            {{ formatDateTime(work.createdTime) }}
                                        </div>
                                        <div class="flex gap-4">
                      <span class="text-sm text-gray-500 flex items-center gap-1">
                        <i class="iconfont icon-icon"></i>
                        {{ work.likeCount || 0 }}
                      </span>
                                            <span class="text-sm text-gray-500 flex items-center gap-1">
                        <i class="iconfont icon-shoucang1"></i>
                        {{ work.favoriteCount || 0 }}
                      </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- 空状态 -->
                            <div v-if="!workLoading  && workpermission &&works.length === 0" class="p-16 flex flex-col items-center justify-center text-center">
                                <div class="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                    <i class="iconfont icon-wenzhang text-gray-400 text-3xl"></i>
                                </div>
                                <h3 class="text-lg font-medium text-gray-900">暂无作品</h3>
                                <p class="text-gray-500 mt-2 max-w-xs">
                                    {{ isCurrentUser ? '快去发布你的第一条作品吧' : '该用户尚未发布任何作品' }}
                                </p>
                                <button
                                    v-if="isCurrentUser"
                                    class="mt-4 px-4 py-2 bg-amber-500 text-white rounded-full text-sm font-medium hover:bg-amber-600 transition-colors"
                                >
                                    发布作品
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- 收藏列表标签页 -->
                    <div v-if="activeTab === 'favorite' && isCurrentUser">
                        <div class="space-y-6">
                            <FavoriteList />
                        </div>
                    </div>

                    <!-- 关注列表标签页 -->
                    <div v-if="activeTab === 'following'">
                        <!-- 加载状态 -->
                        <div v-if="followingLoading" class="p-12 flex flex-col items-center justify-center">
                            <div class="w-10 h-10 border-4 border-gray-100 border-t-amber-500 rounded-full animate-spin mb-4"></div>
                            <p class="text-gray-500">加载中...</p>
                        </div>

                        <!-- 无权限查看 -->
                        <div v-if="!followingLoading && !followingpermission">
                            <div class="p-16 flex flex-col items-center justify-center text-center">
                                <div class="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                    <i class="iconfont icon-suo text-gray-400 text-3xl"></i>
                                </div>
                                <h3 class="text-lg font-medium text-gray-900">无法查看关注列表</h3>
                                <p class="text-gray-500 mt-2 max-w-xs">该用户的关注列表未公开</p>
                            </div>
                        </div>

                        <!-- 空状态 -->
                        <div v-if="!followingLoading && followingpermission && followingList.length === 0" class="p-16 flex flex-col items-center justify-center text-center">
                            <div class="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                <i class="iconfont icon-guanzhu text-gray-400 text-3xl"></i>
                            </div>
                            <h3 class="text-lg font-medium text-gray-900">
                                {{ isCurrentUser ? '还没有关注任何人' : '该用户还没有关注任何人' }}
                            </h3>
                            <p class="text-gray-500 mt-2 max-w-xs">
                                {{ isCurrentUser ? '关注感兴趣的人，及时获取他们的最新动态' : '该用户暂时没有关注任何人' }}
                            </p>
                            <button
                                v-if="isCurrentUser"
                                class="mt-4 px-4 py-2 bg-amber-500 text-white rounded-full text-sm font-medium hover:bg-amber-600 transition-colors"
                            >
                                去发现
                            </button>
                        </div>

                        <!-- 关注列表 -->
                        <div v-if="!followingLoading && followingpermission && followingList.length > 0" class="divide-y divide-gray-100">
                            <div v-for="user in followingList" :key="user.id" class="p-4 hover:bg-gray-50 transition-colors">
                                <div class="flex items-center justify-between">
                                    <div class="flex items-center gap-4" @click.stop="navigateToUserProfile(user.id)">
                                        <img :src="user.avatarUrl || '/images/default-avatar.jpg'" :alt="user.nickname" class="w-12 h-12 rounded-full object-cover cursor-pointer">
                                        <div class="cursor-pointer">
                                            <h3 class="font-medium text-gray-900">{{ user.nickname || user.username }}</h3>
                                            <p class="text-sm text-gray-500 mt-0.5">{{ user.signature || '暂无签名' }}</p>
                                        </div>
                                    </div>

                                    <!-- 只有自己能取消关注 -->
                                    <button
                                        v-if="isCurrentUser"
                                        class="px-3 py-1 border border-gray-300 text-gray-700 rounded-full text-sm font-medium hover:bg-gray-100 transition-colors"
                                        @click="handleUnfollow(user.id)"
                                    >
                                        已关注
                                    </button>
                                </div>
                            </div>
                        </div>


                    </div>

                    <!-- 粉丝列表标签页 -->
                    <div v-if="activeTab === 'followers'">
                        <!-- 加载状态 -->
                        <div v-if="followersLoading" class="p-12 flex flex-col items-center justify-center">
                            <div class="w-10 h-10 border-4 border-gray-100 border-t-amber-500 rounded-full animate-spin mb-4"></div>
                            <p class="text-gray-500">加载中...</p>
                        </div>

                        <!-- 无权限查看 -->
                        <div v-if="!followersLoading && !followersPermission">
                            <div class="p-16 flex flex-col items-center justify-center text-center">
                                <div class="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                    <i class="iconfont icon-suo text-gray-400 text-3xl"></i>
                                </div>
                                <h3 class="text-lg font-medium text-gray-900">无法查看粉丝列表</h3>
                                <p class="text-gray-500 mt-2 max-w-xs">该用户的粉丝列表未公开</p>
                            </div>
                        </div>

                        <!-- 空状态 -->
                        <div v-if="!followersLoading && followersPermission && followersList.length === 0" class="p-16 flex flex-col items-center justify-center text-center">
                            <div class="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                <i class="iconfont icon-fensi text-gray-400 text-3xl"></i>
                            </div>
                            <h3 class="text-lg font-medium text-gray-900">
                                {{ isCurrentUser ? '还没有粉丝' : '该用户还没有粉丝' }}
                            </h3>
                            <p class="text-gray-500 mt-2 max-w-xs">
                                {{ isCurrentUser ? '发布优质内容，吸引更多粉丝关注你' : '该用户暂时没有粉丝' }}
                            </p>
                            <button
                                v-if="isCurrentUser"
                                class="mt-4 px-4 py-2 bg-amber-500 text-white rounded-full text-sm font-medium hover:bg-amber-600 transition-colors"
                            >
                                去发布
                            </button>
                        </div>

                        <!-- 粉丝列表 -->
                        <div v-if="!followersLoading && followersPermission  && followersList.length > 0" class="divide-y divide-gray-100">
                            <div v-for="user in followersList" :key="user.id" class="p-4 hover:bg-gray-50 transition-colors">
                                <div class="flex items-center justify-between">
                                    <div class="flex items-center gap-4" @click.stop="navigateToUserProfile(user.id)">
                                        <img :src="user.avatarUrl || '/images/default-avatar.jpg'" :alt="user.nickname" class="w-12 h-12 rounded-full object-cover cursor-pointer">
                                        <div class="cursor-pointer">
                                            <h3 class="font-medium text-gray-900">{{ user.nickname || user.username }}</h3>
                                            <p class="text-sm text-gray-500 mt-0.5">{{ user.signature || '暂无签名' }}</p>
                                            <div v-if="user.follow && isCurrentUser" class="mt-1">
                                                <span class="inline-block px-2 py-0.5 bg-amber-100 text-black text-xs rounded-full">互相关注</span>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- 只有自己能操作关注/取消关注粉丝 -->
                                    <button
                                        v-if="isCurrentUser"
                                        class="px-3 py-1"
                                        :class="user.follow ?
                      'border border-gray-300 text-gray-700 rounded-full text-sm font-medium hover:bg-gray-100' :
                      'bg-amber-500 text-white rounded-full text-sm font-medium hover:bg-amber-600'"
                                        @click="user.follow ? handleUnfollow(user.id) : handleFollow(user.id)"
                                    >
                                        {{ user.follow ? '已关注' : '关注' }}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <!-- 分页 -->
                        <div v-if="!followersLoading && followersTotal > followersPageSize" class="p-4 flex justify-center border-t border-gray-100 mt-4">
                            <div class="flex items-center gap-2">
                                <button
                                    class="w-8 h-8 flex items-center justify-center rounded-full border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
                                    :disabled="followersCurrentPage === 1"
                                    @click="changeFollowersPage(followersCurrentPage - 1)"
                                >
                                    <i class="iconfont icon-left"></i>
                                </button>

                                <button
                                    v-for="page in followersPageCount"
                                    :key="page"
                                    class="w-8 h-8 flex items-center justify-center rounded-full text-sm"
                                    :class="followersCurrentPage === page ? 'bg-amber-500 text-white' : 'border border-gray-200 text-gray-600 hover:bg-gray-50'"
                                    @click="changeFollowersPage(page)"
                                >
                                    {{ page }}
                                </button>

                                <button
                                    class="w-8 h-8 flex items-center justify-center rounded-full border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
                                    :disabled="followersCurrentPage === followersPageCount"
                                    @click="changeFollowersPage(followersCurrentPage + 1)"
                                >
                                    <i class="iconfont icon-right"></i>
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- 隐私设置标签页 - 只有自己能看到 -->
                    <div v-if="activeTab === 'privacy' && isCurrentUser">
                        <div class="space-y-8">
                            <!-- 个人主页可见性设置 -->
                            <div class="privacy-section">
                                <h3 class="text-lg font-medium text-gray-800 mb-4">个人主页可见性</h3>
                                <div class="space-y-3">
                                    <label class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                                        <input type="radio" v-model.number="profileVisibility" value="1" class="w-4 h-4 text-amber-500 focus:ring-amber-500">
                                        <div class="ml-3">
                                            <div class="font-medium text-gray-900">公开</div>
                                            <div class="text-sm text-gray-500 mt-0.5">所有人可以查看你的个人主页</div>
                                        </div>
                                    </label>

                                    <label class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                                        <input type="radio" v-model.number="profileVisibility" value="2" class="w-4 h-4 text-amber-500 focus:ring-amber-500">
                                        <div class="ml-3">
                                            <div class="font-medium text-gray-900">仅互关可见</div>
                                            <div class="text-sm text-gray-500 mt-0.5">只有与你相互关注的人可以查看</div>
                                        </div>
                                    </label>

                                    <label class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                                        <input type="radio" v-model.number="profileVisibility" value="3" class="w-4 h-4 text-amber-500 focus:ring-amber-500">
                                        <div class="ml-3">
                                            <div class="font-medium text-gray-900">私密</div>
                                            <div class="text-sm text-gray-500 mt-0.5">只有你自己可以查看</div>
                                        </div>
                                    </label>
                                </div>
                            </div>

                            <!-- 作品列表可见性设置 -->
                            <div class="privacy-section">
                                <h3 class="text-lg font-medium text-gray-800 mb-4">作品列表可见性</h3>
                                <div class="space-y-3">
                                    <label class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                                        <input type="radio" v-model.number="workVisibility" value="1" class="w-4 h-4 text-amber-500 focus:ring-amber-500">
                                        <div class="ml-3">
                                            <div class="font-medium text-gray-900">公开</div>
                                            <div class="text-sm text-gray-500 mt-0.5">所有人可以查看你的作品列表</div>
                                        </div>
                                    </label>

                                    <label class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                                        <input type="radio" v-model.number="workVisibility" value="2" class="w-4 h-4 text-amber-500 focus:ring-amber-500">
                                        <div class="ml-3">
                                            <div class="font-medium text-gray-900">仅互关可见</div>
                                            <div class="text-sm text-gray-500 mt-0.5">只有与你相互关注的人可以查看</div>
                                        </div>
                                    </label>

                                    <label class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                                        <input type="radio" v-model.number="workVisibility" value="3" class="w-4 h-4 text-amber-500 focus:ring-amber-500">
                                        <div class="ml-3">
                                            <div class="font-medium text-gray-900">私密</div>
                                            <div class="text-sm text-gray-500 mt-0.5">只有你自己可以查看</div>
                                        </div>
                                    </label>
                                </div>
                            </div>
                            <!-- 关注列表可见性设置 -->
                            <div class="privacy-section">
                                <h3 class="text-lg font-medium text-gray-800 mb-4">关注列表可见性</h3>
                                <div class="space-y-3">
                                    <label class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                                        <input type="radio" v-model.number="followingVisibility" value="1" class="w-4 h-4 text-amber-500 focus:ring-amber-500">
                                        <div class="ml-3">
                                            <div class="font-medium text-gray-900">公开</div>
                                            <div class="text-sm text-gray-500 mt-0.5">所有人可以查看你的关注列表</div>
                                        </div>
                                    </label>

                                    <label class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                                        <input type="radio" v-model.number="followingVisibility" value="2" class="w-4 h-4 text-amber-500 focus:ring-amber-500">
                                        <div class="ml-3">
                                            <div class="font-medium text-gray-900">仅互关可见</div>
                                            <div class="text-sm text-gray-500 mt-0.5">只有与你相互关注的人可以查看</div>
                                        </div>
                                    </label>

                                    <label class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                                        <input type="radio" v-model.number="followingVisibility" value="3" class="w-4 h-4 text-amber-500 focus:ring-amber-500">
                                        <div class="ml-3">
                                            <div class="font-medium text-gray-900">私密</div>
                                            <div class="text-sm text-gray-500 mt-0.5">只有你自己可以查看</div>
                                        </div>
                                    </label>
                                </div>
                            </div>

                            <!-- 粉丝列表可见性设置 -->
                            <div class="privacy-section">
                                <h3 class="text-lg font-medium text-gray-800 mb-4">粉丝列表可见性</h3>
                                <div class="space-y-3">
                                    <label class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                                        <input type="radio" v-model.number="followerVisibility" value="1" class="w-4 h-4 text-amber-500 focus:ring-amber-500">
                                        <div class="ml-3">
                                            <div class="font-medium text-gray-900">公开</div>
                                            <div class="text-sm text-gray-500 mt-0.5">所有人可以查看你的粉丝列表</div>
                                        </div>
                                    </label>

                                    <label class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                                        <input type="radio" v-model.number="followerVisibility" value="2" class="w-4 h-4 text-amber-500 focus:ring-amber-500">
                                        <div class="ml-3">
                                            <div class="font-medium text-gray-900">仅互关可见</div>
                                            <div class="text-sm text-gray-500 mt-0.5">只有与你相互关注的人可以查看</div>
                                        </div>
                                    </label>

                                    <label class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                                        <input type="radio" v-model.number="followerVisibility" value="3" class="w-4 h-4 text-amber-500 focus:ring-amber-500">
                                        <div class="ml-3">
                                            <div class="font-medium text-gray-900">私密</div>
                                            <div class="text-sm text-gray-500 mt-0.5">只有你自己可以查看</div>
                                        </div>
                                    </label>
                                </div>
                            </div>

                            <!-- 保存按钮 -->
                            <button
                                class="w-full bg-amber-500 text-white py-3 px-4 rounded-lg font-medium hover:bg-amber-600 transition-colors mt-4"
                                @click="savePrivacySettings"
                                :disabled="privacyLoading"
                            >
                                <span v-if="privacyLoading">保存中...</span>
                                <span v-else>保存设置</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- 移动端底部导航 -->
        <MobileBottomNav />

        <!-- 修改头像模态框 -->
        <Modal v-model="showAvatarModal" title="修改头像" @close="showAvatarModal = false">
            <AvatarUploader :userId="user.id"
                            @upload-success="handleAvatarUpload"
                            @close="showAvatarModal = false"/>
        </Modal>
        <!-- 修改邮箱模态框 -->
        <Modal v-model="showEmailModal" title="修改邮箱" @close="showEmailModal = false">
            <EmailForm :email="user.email" @submit="handleEmailUpdate" @cancel="showEmailModal = false" />
        </Modal>
    </div>
</template>

<script setup>
import NavBar from '@/components/NavBar.vue'
import MobileBottomNav from '@/components/MobileBottomNav.vue'
import FavoriteList from '@/components/FavoriteList.vue'
import Modal from '@/components/Modal.vue'
import AvatarUploader from '@/components/AvatarUploader.vue'
import { ref, computed, onMounted, watch} from 'vue'
import { useStore } from 'vuex'
import { useRoute,useRouter } from 'vue-router'
import axios from '@/api'
import { showToast } from '@/utils/toast'
import EmailForm from '@/components/EmailForm.vue'

const router = useRouter()
const store = useStore()
const route = useRoute()

// 编辑状态
const editingNickname = ref(false)
const editedNickname = ref('')
const editingSignature = ref(false)
const editedSignature = ref('')

// 模态框状态
const showAvatarModal = ref(false)
const showEmailModal = ref(false)
// 用户数据
const user = ref({
    id: null,
    username: '',
    nickname: '',
    email: '',
    signature: '',
    avatarUrl: '',
    createdTime: '',
    role: 'USER'
})


// 关注数和粉丝数
const followingCount = ref(0)
const followerCount = ref(0)

// 加载状态
const loading = ref(true)

// 头像URL计算属性
const avatarUrl = computed(() => {
    return user.value.avatarUrl || '/images/default-avatar.jpg'
})

// 是否为当前登录用户查看自己的主页
const isCurrentUser = computed(() => {
    console.log('isCurrentUser', store.state.user?.id == route.params.userId)
    return store.state.user?.id == route.params.userId
})

// 当前激活的标签页
const activeTab = ref(isCurrentUser.value ? 'info' : "works")

// 显示名称（优先昵称，其次用户名）
const displayName = computed(() => {
    return user.value.nickname || user.value.username || '用户'
})

// 关注相关状态
const isFollowing = ref(false)
const followLoading = ref(false)

// 作品数据
const works = ref([])
const workCount = ref(0)
const workLoading = ref(false)
const workCurrentPage = ref(1)
const workPageSize = ref(20)
const workpermission = ref(true)

// 关注列表相关
const followingList = ref([])
const followingTotal = ref(0)
const followingLoading = ref(false)
const followingpermission = ref(true)
const followingCurrentPage = ref(1)
const followingPageSize = ref(20)
const followingPageCount = computed(() => Math.ceil(followingTotal.value / followingPageSize.value) || 1)

// 粉丝列表相关
const followersList = ref([])
const followersTotal = ref(0)
const followersLoading = ref(false)
const followersPermission = ref(true)
const followersCurrentPage = ref(1)
const followersPageSize = ref(20)
const followersPageCount = computed(() => Math.ceil(followersTotal.value / followersPageSize.value) || 1)

// 隐私设置相关
const followingVisibility = ref(1)
const followerVisibility = ref(1)
const profileVisibility = ref(1)
const workVisibility = ref(1)
const privacyLoading = ref(false)

// 切换昵称编辑状态
const toggleEditNickname = async () => {
    if (!editingNickname.value) {
        // 进入编辑模式时，将当前昵称赋值给编辑变量
        editedNickname.value = user.value.nickname || '';
    }
    if (editingNickname.value) {
        try {
            const response = await axios.put('/user/updateInfo', {
                userId: store.state.user?.id,
                nickname: editedNickname.value
            })
            if (response.data.code === 200) {
                user.value.nickname = editedNickname.value
                store.commit('updateUser', { nickname: editedNickname.value })
                showToast('更新昵称成功')
            }
        } catch (error) {
            showToast('更新昵称失败，请稍后再试')
            console.error('更新昵称失败:', error)
        }
    }
    editingNickname.value = !editingNickname.value
}

// 切换签名编辑状态
const toggleEditSignature = async () => {
    if (!editingSignature.value) {
        // 进入编辑模式时，将当前昵称赋值给编辑变量
        editedSignature.value = user.value.signature || '';
    }
    if (editingSignature.value) {
        try {
            const response = await axios.put('/user/updateInfo', {
                userId: store.state.user?.id,
                signature: editedSignature.value
            })
            if (response.data.code === 200) {
                user.value.signature = editedSignature.value
                store.commit('updateUser', { signature: editedSignature.value })
                showToast('更新签名成功')
            }
        } catch (error) {
            showToast('更新签名失败，请稍后再试')
            console.error('更新签名失败:', error)
        }
    }
    editingSignature.value = !editingSignature.value
}

// 处理邮箱更新
const handleEmailUpdate = (newEmail) => {
    user.value.email = newEmail
    store.commit('updateUser', { email: newEmail })
    showEmailModal.value = false
}
// 打开头像模态框
const openAvatarModal = () => {
    showAvatarModal.value = true
}
// 格式化角色显示
const formatRole = (role) => {
    const roles = {
        'ADMIN': '管理员',
        'USER': '普通用户'
    }
    return roles[role] || role
}
// 导航到其他用户的个人主页
const navigateToUserProfile = (userId) => {
    if (userId === route.params.userId) return // 已经在当前用户主页
    router.push(`/user/profile/${userId}`)
}
const checkUserProfilePermission = (targetUserId) => {
    try {
        // 如果是访问自己的主页，直接通过
        if (store.state.user.id == targetUserId) {
            return true
        }

        // 2. 非本人主页，同步调用接口检查权限
        const xhr = new XMLHttpRequest()
        // 注意：接口地址需根据实际后端路径调整，确保同步请求（第三个参数为false）
        xhr.open('GET', `/api/user/privacy/profile?targetUserId=${targetUserId}`, false)

        // 设置请求头（如携带Token）
        const token = localStorage.getItem('token')
        if (token) {
            xhr.setRequestHeader('Authorization', `Bearer ${token}`)
        }

        // 同步发送请求（会阻塞这里直到响应返回）
        xhr.send()

        // 处理响应结果
        if (xhr.status === 200) {
            const response = JSON.parse(xhr.responseText)
            return response.code === 200 && response.data // 根据后端返回格式调整
        } else {
            console.error('权限检查失败，状态码:', xhr.status)
            return false
        }
    } catch (error) {
        console.error('检查个人主页权限失败:', error)
        return false
    }
}
// 获取用户信息
const fetchUserProfile = async () => {
    loading.value = true
    try {

        // 获取路由参数中的用户ID
        const targetUserId = route.params.userId

        // 获取用户基本信息
        const userResponse = await axios.get(`/user/get/${targetUserId}`)
        if (userResponse.data.code === 200) {
            user.value = userResponse.data.data
        } else {
            return
        }


        if (!isCurrentUser.value) {
            // 不是本人，获取登录人与被访问人的关注关系
            const followResponse = await axios.get(`/user/relations/existsFollowRelation?targetUserId=${targetUserId}`)
            if (followResponse.data.code === 200) {
                isFollowing.value = followResponse.data.data
            }
        }

        // 获取关注数和粉丝数
        const countsResponse = await axios.get(`/user/relations/counts?userId=${targetUserId}`)
        if (countsResponse.data.code === 200) {
            followingCount.value = countsResponse.data.data.followingCount || 0
            followerCount.value = countsResponse.data.data.followerCount || 0
        }

        // 如果是自己，获取隐私设置
        if (isCurrentUser.value) {
            const privacyResponse = await axios.get(`/user/privacy/settings`)
            if (privacyResponse.data.code === 200) {
                const data = privacyResponse.data.data
                followingVisibility.value = data.followingVisibility || 1
                followerVisibility.value = data.followerVisibility || 1
                profileVisibility.value = data.profileVisibility || 1
                workVisibility.value = data.workVisibility || 1
            }
        }

        // 如果默认打开的是其他标签，预先加载数据
        if (activeTab.value === 'following') {
            fetchFollowingList()
        } else if (activeTab.value === 'followers') {
            fetchFollowersList()
        } else if (activeTab.value === 'works') {
            fetchWorkList()
        }
    } catch (error) {
        console.error('获取用户信息失败:', error)
        showToast('获取用户信息失败，请稍后再试')

    } finally {
        loading.value = false
    }
}

// 处理头像上传成功
const handleAvatarUpload = (newAvatarUrl) => {
    user.value.avatarUrl = newAvatarUrl
    store.commit('updateUser', { avatarUrl: newAvatarUrl })
    showAvatarModal.value = false
    showToast('头像上传成功')
}

// 格式化日期
const formatDate = (dateString) => {
    if (!dateString) return '未知'
    const options = { year: 'numeric', month: 'long', day: 'numeric' }
    return new Date(dateString).toLocaleDateString('zh-CN', options)
}

// 格式化日期时间
const formatDateTime = (dateString) => {
    if (!dateString) return '未知'
    const options = {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    }
    return new Date(dateString).toLocaleString('zh-CN', options)
}

// 获取关注列表
const fetchFollowingList = async () => {
    followingLoading.value = true
    try {
        const userId = route.params.userId

        const response = await axios.get(`/user/relations/following`, {
            params: {
                userId,
                page: followingCurrentPage.value,
                size: followingPageSize.value
            }
        })

        if (response.data.code === 200) {
            followingpermission.value = true
            followingList.value = response.data.data.list || []
            followingTotal.value = response.data.data.total || 0
        }
    } catch (error) {
        followingpermission.value = false
        console.error('获取关注列表失败:', error)
    } finally {
        followingLoading.value = false
    }
}

const fetchWorkList = async () => {
    workLoading.value = true
    try {
        const targetUserId = route.params.userId

        // 获取原创作品列表和数量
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
        fetchLikeStatus()
        fetchFavoriteCounts()
    } catch (error) {
        workpermission.value = false
        console.error('获取作品列表失败:', error)
    } finally {
        workLoading.value = false
    }
}

const fetchLikeStatus = async () => {
    try {
        const contentIds = works.value.map(q => q.id)
        if (contentIds.length === 0) return
        const operatorUserId = store.state.user?.id
        console.log('当前用户ID:', operatorUserId)
        const response = await axios.post('/like/status', {
            userId: operatorUserId,
            entities: contentIds.map(id => ({
                entityType: 0, // 0表示文案
                entityId: String(id)
            }))
        })
        if (response.data.code === 200) {
            // 创建快速查找映射
            const statusMap = new Map(
                response.data.data.results.map(item => [
                    item.entityId,
                    { liked: item.liked, count: item.count }
                ])
            )
            console.log('获取到的点赞状态:', Array.from(statusMap.entries()))
            // 更新引文数据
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
const fetchFavoriteCounts = async () => {
    try {
        const quoteIds = works.value.map(q => q.id)
        if (quoteIds.length === 0) return

        const response = await axios.post('/favorite/quote/count', quoteIds)

        if (response.data.code === 200) {
            // 创建快速查找映射
            const countsMap = new Map(
                Object.entries(response.data.data).map(([quoteId, count]) => [
                    Number(quoteId),
                    Number(count)
                ])
            )

            // 更新引文数据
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
            params: {
                targetUserId: userId,
                page: followersCurrentPage.value,
                size: followersPageSize.value
            }
        })

        if (response.data.code === 200) {
            followersPermission.value = true
            followersList.value = response.data.data.list || []
            followersTotal.value = response.data.data.total || 0
        }
    } catch (error) {
        followersPermission.value = false
        console.error('获取粉丝列表失败:', error)
    } finally {
        followersLoading.value = false
    }
}

// 关注用户
const handleFollow = async (targetUserId) => {
    try {
        const userId = store.state.user?.id
        if (!userId) return

        await axios.post(`/user/relations/follow?targetUserId=${targetUserId}`)

        // 更新列表中用户的关注状态
        const user = followersList.value.find(u => u.id === targetUserId)
        if (user) {
            user.follow = true
        }

        // 如果是在粉丝页面关注了粉丝，更新当前用户的关注数
        if (isCurrentUser.value) {
            followingCount.value += 1

        } else if (targetUserId === route.params.userId) {
            // 如果是在他人主页关注了该用户，更新关注状态
            isFollowing.value = true
            followerCount.value += 1
            if(activeTab.value === 'followers') {
                fetchFollowersList()
            }
        }

        showToast('关注成功')
    } catch (error) {
        showToast('关注失败，请稍后再试')
        console.error('关注失败:', error)
    }
}

// 取消关注
const handleUnfollow = async (targetUserId) => {
    try {
        const userId = store.state.user?.id
        if (!userId) return

        await axios.post(`/user/relations/unfollow?targetUserId=${targetUserId}`)


        // 更新关注列表
        followingList.value = followingList.value.filter(u => u.id !== targetUserId)
        followingTotal.value -= 1

        // 更新粉丝列表中用户的状态
        const user = followersList.value.find(u => u.id === targetUserId)
        if (user) {
            user.follow = false
        }
        if(isCurrentUser.value) {
            followingCount.value -= 1
        }

        // 如果是在他人主页取消关注该用户
        if (!isCurrentUser.value && targetUserId === route.params.userId) {
            isFollowing.value = false
            followerCount.value -= 1
            if(activeTab.value === 'followers') {
                fetchFollowersList()
            }
        }

        showToast('取消关注成功')
    } catch (error) {
        showToast('取消关注失败', error.response?.data?.message || '操作失败，请重试')
        console.error('取消关注失败:', error)
    }
}

// 切换对当前查看用户的关注状态
const toggleFollow = async () => {
    followLoading.value = true
    try {
        if (isFollowing.value) {
            await handleUnfollow(route.params.userId)
        } else {
            await handleFollow(route.params.userId)
        }
    } catch (error) {
        console.error('切换关注状态失败:', error)
    } finally {
        followLoading.value = false
    }
}

// 保存隐私设置
const savePrivacySettings = async () => {
    privacyLoading.value = true
    try {
        const userId = store.state.user?.id
        if (!userId) return

        const response = await axios.post('/user/privacy/update', {
            followingVisibility: Number(followingVisibility.value),
            followerVisibility: Number(followerVisibility.value),
            profileVisibility: Number(profileVisibility.value),
            workVisibility: Number(workVisibility.value)
        })

        if (response.data.code === 200) {
            showToast('隐私设置保存成功')
        } else {
            showToast('隐私设置保存失败')
        }
    } catch (error) {
        console.error('保存隐私设置失败:', error)
        showToast('保存隐私设置失败，请重试')
    } finally {
        privacyLoading.value = false
    }
}

// 监听标签页变化，加载对应数据
watch(activeTab, (newTab) => {
    if (newTab === 'following') {
        fetchFollowingList()
    } else if (newTab === 'followers') {
        fetchFollowersList()
    } else if (newTab === 'works') {
        fetchWorkList()
    }
})

// 监听路由参数变化，重新加载数据
watch(() => route.params.userId, () => {
    // 重置状态
    loading.value = true
    works.value = []
    followingList.value = []
    followersList.value = []
    followingCurrentPage.value = 1
    followersCurrentPage.value = 1
    // 同步校验个人主页权限
    const hasPermission =  checkUserProfilePermission(route.params.userId)
    console.log('hasPermission', !hasPermission)
    if (!hasPermission) {
        console.log('无访问权限')
        // 无权限访问，返回
        showToast('无权限访问该用户主页')
        router.push(`/quotes`)
        return
    }
    // 重新加载数据
    fetchUserProfile()
})

// 初始化获取数据
onMounted(() => {
    // 同步校验个人主页权限
    const hasPermission =  checkUserProfilePermission(route.params.userId)
    console.log('hasPermission', !hasPermission)
    if (!hasPermission) {
        console.log('无访问权限')
        // 无权限访问，返回
        showToast('无权限访问该用户主页')
        router.push(`/quotes`)
        return
    }
    fetchUserProfile()
})
</script>

<style scoped>
@keyframes spin {
    to { transform: rotate(360deg); }
}

.animate-spin {
    animation: spin 1s linear infinite;
}

.stats-value {
    transition: transform 0.2s ease;
}

.stats-value:hover {
    transform: scale(1.05);
}

/* 标签页样式 */
.tab-button {
    position: relative;
}

/* 隐私设置样式 */
input[type="radio"]:checked + div .font-medium {
    color: #f59e0b;
}

/* 移动端适配 */
@media (max-width: 768px) {
    .tab-button {
        font-size: 14px;
        padding: 12px 8px;
    }
}
</style>
