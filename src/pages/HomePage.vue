<template>
  <div id="page-content">
    <!-- 引入登录弹窗组件 -->
    <Login ref="loginModal"
    @showRegister="handleShowRegister"
     />
    <Register
      ref="registerModal"
      @registerSuccess="handleRegisterSuccess"
      @showLogin="handleShowLogin"
    />
    <!-- 导航栏 -->
    <nav id="main-nav" class="fixed top-0 left-0 w-full py-4 px-6 md:px-12 z-50 transition-all duration-300" :class="{ 'bg-ink-dark/90 backdrop-blur-md shadow-lg': isNavSolid }">
      <div class="container mx-auto flex justify-between items-center">
        <div class="flex items-center">
          <div class="w-10 h-10 mr-3">
           
          </div>
          <h1 class="text-xl md:text-2xl font-serif font-bold text-gold-light">飞文</h1>
        </div>
        
        <!-- 桌面导航 -->
        <div class="hidden md:flex items-center space-x-8">
          <a href="#" class="text-gray-300 hover:text-gold-light transition-colors duration-300">首页</a>
          <a href="#discover" class=" text-gray-300 hover:text-gold-light transition-colors duration-300">发现</a>
          <a href="#categories" class="text-gray-300 hover:text-gold-light transition-colors duration-300">分类</a>
          <a href="#about" class="text-gray-300 hover:text-gold-light transition-colors duration-300">关于</a>
        </div>
        
        <div class="flex items-center space-x-4">
          <!-- 未登录状态显示登录注册按钮 -->
          <template v-if="!user">
            <button @click="openLoginModal" class="login-btn hidden md:block px-5 py-2 rounded-full border border-gold-light text-gold-light hover:bg-gold-light hover:text-deep-cyan transition-all duration-300">
              登录
            </button>
            <button @click="openRegisterModal" class="px-5 py-2 rounded-full bg-gold-light text-deep-cyan font-medium hover:bg-gold-dark transition-all duration-300">
              注册
            </button>
          </template>
          
          <!-- 已登录状态显示用户信息 -->
          <template v-else>
            <div class="relative group">
              <button class="flex items-center space-x-2 focus:outline-none">
                <img 
                  :src="user.avatar || 'https://picsum.photos/id/1005/100'" 
                  :alt="user.nickname || '用户头像'" 
                  class="w-10 h-10 rounded-full border-2 border-gold-light object-cover"
                >
                <span class="hidden md:inline-block text-gray-300">{{ user.nickname || '用户' }}</span>
                <i class="fa fa-angle-down text-gray-400 group-hover:text-gold-light transition-colors"></i>
              </button>
              
              <!-- 用户下拉菜单 -->
              <div class="absolute right-0 mt-2 w-48 bg-ink-dark/95 backdrop-blur-md rounded-lg shadow-xl py-2 z-50 transform opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 origin-top-right">
                <!-- <a href="/profile" class="block px-4 py-2 text-sm text-gray-300 hover:bg-gold-light/20 hover:text-gold-light transition-colors">
                  <i class="fa fa-user-o mr-2"></i>个人中心
                </a> -->
                <!-- <a href="/my-collections" class="block px-4 py-2 text-sm text-gray-300 hover:bg-gold-light/20 hover:text-gold-light transition-colors">
                  <i class="fa fa-bookmark-o mr-2"></i>我的收藏
                </a>
                <a href="/my-posts" class="block px-4 py-2 text-sm text-gray-300 hover:bg-gold-light/20 hover:text-gold-light transition-colors">
                  <i class="fa fa-pencil mr-2"></i>我的发布
                </a> -->
                <div class="border-t border-gray-700 my-1"></div>
                <button @click="logout" class="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gold-light/20 hover:text-gold-light transition-colors">
                  <i class="fa fa-sign-out mr-2"></i>退出登录
                </button>
              </div>
            </div>
          </template>
          
          <!-- 移动端菜单按钮 -->
          <button class="md:hidden text-2xl text-gray-300" @click="toggleMobileMenu">
            <i class="fa fa-bars"></i>
          </button>
        </div>
      </div>
      
      <!-- 移动端导航菜单 -->
      <div id="mobile-menu" class="md:hidden mt-4" :class="{ 'hidden': !isMobileMenuOpen }">
        <div class="bg-ink-dark/90 backdrop-blur-md rounded-lg p-4">
          <div class="flex flex-col space-y-4">
            <a href="#" class="hover:text-gold-light transition-colors duration-300">首页</a>
            <a href="#discover" class="hover:text-gold-light transition-colors duration-300">发现</a>
            <a href="#categories" class="hover:text-gold-light transition-colors duration-300">分类</a>
            <a href="#about" class="hover:text-gold-light transition-colors duration-300">关于</a>
            
            <!-- 移动端登录状态显示 -->
            <template v-if="!user">
              <button @click="openLoginModal" class="px-5 py-2 rounded-full border border-gold-light text-gold-light hover:bg-gold-light hover:text-deep-cyan transition-all duration-300">
                登录
              </button>
              <!-- 移动端注册按钮点击事件改为打开注册弹窗 -->
              <button @click="openRegisterModal" class="px-5 py-2 rounded-full bg-gold-light text-deep-cyan font-medium hover:bg-gold-dark transition-all duration-300">
                注册
              </button>
            </template>
            
            <!-- 移动端已登录状态菜单 -->
            <template v-else>
              <div class="flex items-center space-x-3 p-2 border-t border-gray-700">
                <img 
                  :src="user.avatar || 'https://picsum.photos/id/1005/100'" 
                  :alt="user.nickname || '用户头像'" 
                  class="w-10 h-10 rounded-full border-2 border-gold-light"
                >
                <span class="text-gray-300">{{ user.nickname || '用户' }}</span>
              </div>
              <!-- <a href="/profile" class="hover:text-gold-light transition-colors pl-2">
                <i class="fa fa-user-o mr-2"></i>个人中心
              </a>
              <a href="/my-collections" class="hover:text-gold-light transition-colors pl-2">
                <i class="fa fa-bookmark-o mr-2"></i>我的收藏
              </a>
              <a href="/my-posts" class="hover:text-gold-light transition-colors pl-2">
                <i class="fa fa-pencil mr-2"></i>我的发布
              </a> -->
              <button @click="logout" class="text-left hover:text-gold-light transition-colors pl-2">
                <i class="fa fa-sign-out mr-2"></i>退出登录
              </button>
            </template>
          </div>
        </div>
      </div>
    </nav>

    <!-- 英雄区 -->
    <header class="pt-32 pb-20 px-6 md:px-12 relative overflow-hidden">
      <div class="absolute inset-0 z-0 opacity-30">
        <div class="absolute w-64 h-64 rounded-full bg-cyan-light/50 blur-3xl -top-20 -left-20"></div>
        <div class="absolute w-96 h-96 rounded-full bg-gold-light/20 blur-3xl bottom-10 right-10"></div>
      </div>
      
      <div class="container mx-auto relative z-10">
        <div class="max-w-3xl mx-auto text-center">
          <h1 class="text-gray-300 text-[clamp(2.5rem,6vw,4rem)] font-serif font-bold leading-tight mb-6">
            用文字 <span class="text-gold-light">触动</span> 心灵
          </h1>
          <p class="text-[clamp(1rem,2vw,1.25rem)] text-gray-200 mb-10 leading-relaxed">
            发现、分享、收藏那些直击灵魂的文案，让每一个字都充满力量与温度
          </p>
          
          <div class="flex flex-col sm:flex-row justify-center gap-4 mb-12">
            <button @click="moreQuote" class="px-8 py-3 bg-gold-light text-deep-cyan font-medium rounded-full hover:bg-gold-dark transform hover:scale-105 transition-all duration-300">
              开始探索
            </button>
           
          </div>
          
          <div class="flex justify-center items-center gap-2 text-gray-300">
            <div class="flex -space-x-2">
              <img src="/images/default-avatar.jpg" alt="用户头像" class="w-8 h-8 rounded-full border-2 border-cyan-light">
              <img src="/images/default-avatar.jpg" alt="用户头像" class="w-8 h-8 rounded-full border-2 border-cyan-light">
              <img src="/images/default-avatar.jpg" alt="用户头像" class="w-8 h-8 rounded-full border-2 border-cyan-light">
              <img src="/images/default-avatar.jpg" alt="用户头像" class="w-8 h-8 rounded-full border-2 border-cyan-light">
              <div class="w-8 h-8 rounded-full bg-cyan-light/50 border-2 border-cyan-light flex items-center justify-center text-xs">+2k</div>
            </div>
            <span>加入我们的创作者社区</span>
          </div>
        </div>
      </div>
    </header>

    <!-- 发现区域 -->
    <section id="discover" class="py-20 px-6 md:px-12 bg-ink-dark/40">
      <div class="container mx-auto">
        <div class="text-center mb-16">
          <h2 class="text-gray-300 text-[clamp(1.5rem,3vw,2.5rem)] font-serif font-bold mb-4">发现精彩文案</h2>
          <p class="text-gray-300 max-w-2xl mx-auto">探索由社区精选的优质文案，找到能表达你心声的那一句</p>
        </div>
        
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <!-- 文案卡片 1 -->
          <div class="bg-ink-dark/60 backdrop-blur-sm rounded-xl p-6 hover:bg-ink-dark/80 transition-all duration-300 transform hover:-translate-y-1">
            <div class="flex justify-between items-start mb-4">
              <div class="flex items-center">
                <img src="/images/default-avatar.jpg" alt="用户头像" class="w-10 h-10 rounded-full mr-3">
                <div>
                  <h3 class="text-gray-300 font-medium">林深见鹿</h3>
                  <p class="text-xs text-gray-400">2小时前</p>
                </div>
              </div>
              <span class="px-3 py-1 bg-cyan-light/30 text-cyan-light text-xs rounded-full">生活</span>
            </div>
            
            <p class="text-gray-300 text-lg mb-6 italic">"人生忽如寄，莫辜负茶、汤、好天气。"</p>
            
            <div class="flex justify-between items-center">
              <div class="flex space-x-4">
                <button class="flex items-center gap-1 text-gray-400 hover:text-gold-light transition-colors">
                  <i class="fa fa-heart-o"></i>
                  <span>128</span>
                </button>
                <button class="flex items-center gap-1 text-gray-400 hover:text-gold-light transition-colors">
                  <i class="fa fa-bookmark-o"></i>
                  <span>36</span>
                </button>
              </div>
              <button class="text-gray-400 hover:text-gold-light transition-colors">
                <i class="fa fa-share-alt"></i>
              </button>
            </div>
          </div>
          
          <!-- 文案卡片 2 -->
          <div class="bg-ink-dark/60 backdrop-blur-sm rounded-xl p-6 hover:bg-ink-dark/80 transition-all duration-300 transform hover:-translate-y-1" style="transition-delay: 0.2s">
            <div class="flex justify-between items-start mb-4">
              <div class="flex items-center">
                <img src="/images/default-avatar.jpg" alt="用户头像" class="w-10 h-10 rounded-full mr-3">
                <div>
                  <h3 class="text-gray-300 font-medium">南风知我意</h3>
                  <p class="text-xs text-gray-400">昨天</p>
                </div>
              </div>
              <span class="px-3 py-1 bg-cyan-light/30 text-cyan-light text-xs rounded-full">情感</span>
            </div>
            
            <p class="text-gray-300 text-lg mb-6 italic">"喜欢是声色犬马，一晌贪欢。而爱是过尽千帆，温酒煮茶共杯盏。"</p>
            
            <div class="flex justify-between items-center">
              <div class="flex space-x-4">
                <button class="flex items-center gap-1 text-gray-400 hover:text-gold-light transition-colors">
                  <i class="fa fa-heart-o"></i>
                  <span>356</span>
                </button>
                <button class="flex items-center gap-1 text-gray-400 hover:text-gold-light transition-colors">
                  <i class="fa fa-bookmark-o"></i>
                  <span>89</span>
                </button>
              </div>
              <button class="text-gray-400 hover:text-gold-light transition-colors">
                <i class="fa fa-share-alt"></i>
              </button>
            </div>
          </div>
          
          <!-- 文案卡片 3 -->
          <div class="bg-ink-dark/60 backdrop-blur-sm rounded-xl p-6 hover:bg-ink-dark/80 transition-all duration-300 transform hover:-translate-y-1" style="transition-delay: 0.4s">
            <div class="flex justify-between items-start mb-4">
              <div class="flex items-center">
                <img src="/images/default-avatar.jpg" alt="用户头像" class="w-10 h-10 rounded-full mr-3">
                <div>
                  <h3 class="text-gray-300 font-medium">北岛余音</h3>
                  <p class="text-xs text-gray-400">3天前</p>
                </div>
              </div>
              <span class="px-3 py-1 bg-cyan-light/30 text-cyan-light text-xs rounded-full">哲理</span>
            </div>
            
            <p class="text-gray-300 text-lg mb-6 italic">"我们这一生，都在学着与自己和解，与世界温柔相处。"</p>
            
            <div class="flex justify-between items-center">
              <div class="flex space-x-4">
                <button class="flex items-center gap-1 text-gray-400 hover:text-gold-light transition-colors">
                  <i class="fa fa-heart-o"></i>
                  <span>247</span>
                </button>
                <button class="flex items-center gap-1 text-gray-400 hover:text-gold-light transition-colors">
                  <i class="fa fa-bookmark-o"></i>
                  <span>63</span>
                </button>
              </div>
              <button class="text-gray-400 hover:text-gold-light transition-colors">
                <i class="fa fa-share-alt"></i>
              </button>
            </div>
          </div>
        </div>
        
        <div class="text-center mt-12">
          <button @click="moreQuote" class="px-6 py-3 border border-gold-light text-gold-light rounded-full hover:bg-gold-light hover:text-deep-cyan transition-all duration-300">
            查看更多
          </button>
        </div>
      </div>
    </section>
    
    <!-- 分类区域 -->
    <section id="categories" class="py-20 px-6 md:px-12">
      <div class="container mx-auto">
        <div class="text-center mb-16">
          <h2 class="text-gray-300 text-[clamp(1.5rem,3vw,2.5rem)] font-serif font-bold mb-4">按分类浏览</h2>
          <p class="text-gray-300 max-w-2xl mx-auto">探索不同主题的文案，找到最贴合你当下心境的表达</p>
        </div>
        
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          <!-- 分类项 1 -->
          <div class="bg-ink-dark/60 backdrop-blur-sm rounded-xl p-6 text-center hover:bg-ink-dark/80 transition-all duration-300 transform hover:-translate-y-1">
            <div class="w-14 h-14 bg-cyan-light/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <i class="fa fa-heart text-2xl text-gold-light"></i>
            </div>
            <h3 class="text-gray-300 font-medium">情感</h3>
            <p class="text-xs text-gray-400 mt-1">1,243 条文案</p>
          </div>
          
          <!-- 分类项 2 -->
          <div class="bg-ink-dark/60 backdrop-blur-sm rounded-xl p-6 text-center hover:bg-ink-dark/80 transition-all duration-300 transform hover:-translate-y-1" style="transition-delay: 0.1s">
            <div class="w-14 h-14 bg-cyan-light/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <i class="fa fa-leaf text-2xl text-gold-light"></i>
            </div>
            <h3 class="text-gray-300 font-medium">生活</h3>
            <p class="text-xs text-gray-400 mt-1">987 条文案</p>
          </div>
          
          <!-- 分类项 3 -->
          <div class="bg-ink-dark/60 backdrop-blur-sm rounded-xl p-6 text-center hover:bg-ink-dark/80 transition-all duration-300 transform hover:-translate-y-1" style="transition-delay: 0.2s">
            <div class="w-14 h-14 bg-cyan-light/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <i class="fa fa-lightbulb-o text-2xl text-gold-light"></i>
            </div>
            <h3 class="text-gray-300 font-medium">哲理</h3>
            <p class="text-xs text-gray-400 mt-1">756 条文案</p>
          </div>
          
          <!-- 分类项 4 -->
          <div class="bg-ink-dark/60 backdrop-blur-sm rounded-xl p-6 text-center hover:bg-ink-dark/80 transition-all duration-300 transform hover:-translate-y-1" style="transition-delay: 0.3s">
            <div class="w-14 h-14 bg-cyan-light/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <i class="fa fa-tree text-2xl text-gold-light"></i>
            </div>
            <h3 class="text-gray-300 font-medium">自然</h3>
            <p class="text-xs text-gray-400 mt-1">542 条文案</p>
          </div>
          
          <!-- 分类项 5 -->
          <div class="bg-ink-dark/60 backdrop-blur-sm rounded-xl p-6 text-center hover:bg-ink-dark/80 transition-all duration-300 transform hover:-translate-y-1" style="transition-delay: 0.4s">
            <div class="w-14 h-14 bg-cyan-light/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <i class="fa fa-quote-left text-2xl text-gold-light"></i>
            </div>
            <h3 class="text-gray-300 font-medium">诗词</h3>
            <p class="text-xs text-gray-400 mt-1">893 条文案</p>
          </div>
          
          <!-- 分类项 6 -->
          <div class="bg-ink-dark/60 backdrop-blur-sm rounded-xl p-6 text-center hover:bg-ink-dark/80 transition-all duration-300 transform hover:-translate-y-1" style="transition-delay: 0.5s">
            <div class="w-14 h-14 bg-cyan-light/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <i class="fa fa-film text-2xl text-gold-light"></i>
            </div>
            <h3 class="text-gray-300 font-medium">影视</h3>
            <p class="text-xs text-gray-400 mt-1">632 条文案</p>
          </div>
        </div>
      </div>
    </section>
    
    <!-- 关于区域 -->
    <section id="about" class="py-20 px-6 md:px-12 bg-ink-dark/40 relative overflow-hidden">
      <div class="absolute inset-0 z-0 opacity-20">
        <div class="absolute w-96 h-96 rounded-full bg-gold-light/20 blur-3xl -bottom-40 -left-40"></div>
      </div>
      
      <div class="container mx-auto relative z-10">
        <div class="max-w-4xl mx-auto bg-ink-dark/70 backdrop-blur-md rounded-2xl p-8 md:p-12 shadow-xl">
          <div class="text-center mb-10">
            <h2 class="text-gray-300 text-[clamp(1.5rem,3vw,2.5rem)] font-serif font-bold mb-4">关于渊墨飞翎阁</h2>
            <div class="w-20 h-1 bg-gold-light mx-auto"></div>
          </div>
          
          <div class="prose prose-invert max-w-none">
            <p class="text-gray-300 mb-6">渊墨飞翎阁是一个专注于文案分享的社区平台，我们相信文字的力量能够跨越时空，触动心灵。</p>
            
            <p class="text-gray-300 mb-6">在这里，你可以发现那些直击人心的句子，分享你喜欢的文案，也可以记录下自己的灵感瞬间。无论是生活感悟、情感表达，还是哲理思考，每一段文字都值得被看见。</p>
            
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 my-10">
              <div class="text-center">
                <div class="text-4xl font-serif font-bold text-gold-light mb-2">10k+</div>
                <p class="text-gray-400">优质文案</p>
              </div>
              <div class="text-center">
                <div class="text-4xl font-serif font-bold text-gold-light mb-2">5k+</div>
                <p class="text-gray-400">活跃用户</p>
              </div>
              <div class="text-center">
                <div class="text-4xl font-serif font-bold text-gold-light mb-2">20+</div>
                <p class="text-gray-400">文案分类</p>
              </div>
            </div>
            
            <p class="text-gray-300">加入我们，一起用文字连接彼此，让每一个字都闪耀光芒。</p>
          </div>
          
          <div class="text-center mt-10">
            <button @click="gotoRegister" class="px-8 py-3 bg-gold-light text-deep-cyan font-medium rounded-full hover:bg-gold-dark transform hover:scale-105 transition-all duration-300">
              加入社区
            </button>
          </div>
        </div>
      </div>
    </section>
    
    <!-- 订阅区域 -->
    <section class="py-20 px-6 md:px-12">
      <div class="container mx-auto">
        <div class="max-w-3xl mx-auto text-center">
          <h2 class="text-gray-300 text-[clamp(1.5rem,3vw,2.5rem)] font-serif font-bold mb-4">获取每日精选</h2>
          <p class="text-gray-300 mb-8">订阅我们的推送，每日为你精选最优质的文案内容</p>
          
          <div class="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto">
            <input type="email" placeholder="输入你的邮箱" class="text-gray-300 flex-1 px-5 py-3 rounded-full bg-ink-dark/60 border border-gray-600 focus:border-gold-light focus:outline-none transition-colors" v-model="email">
            <button class="px-6 py-3 bg-gold-light text-deep-cyan font-medium rounded-full hover:bg-gold-dark transition-all duration-300 whitespace-nowrap" @click="subscribe">
              立即订阅
            </button>
          </div>
          
          <p class="text-xs text-gray-400 mt-4">我们尊重你的隐私，不会向第三方分享你的信息</p>
        </div>
      </div>
    </section>
    
    <!-- 页脚 -->
    <footer class="bg-ink-dark py-12 px-6 md:px-12">
      <div class="container mx-auto">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div>
            <div class="flex items-center mb-6">
              <div class="w-10 h-10 mr-3">
                <svg viewBox="0 0 100 100" class="w-full h-full">
                  <path d="M50,10 L90,50 L50,90 L10,50 Z" fill="#FFD700" />
                </svg>
              </div>
              <h2 class="text-xl font-serif font-bold text-gold-light">飞文</h2>
            </div>
            
            <p class="text-gray-400 mb-6">用文字触动心灵，让每一个字都充满力量与温度。</p>
            
            <div class="flex space-x-4">
              <a href="#" class="text-gray-300 w-10 h-10 rounded-full bg-cyan-light/20 flex items-center justify-center hover:bg-gold-light hover:text-deep-cyan transition-all duration-300">
                <i class="fa fa-weibo"></i>
              </a>
              <a href="#" class="text-gray-300 w-10 h-10 rounded-full bg-cyan-light/20 flex items-center justify-center hover:bg-gold-light hover:text-deep-cyan transition-all duration-300">
                <i class="fa fa-wechat"></i>
              </a>
              <a href="#" class="text-gray-300 w-10 h-10 rounded-full bg-cyan-light/20 flex items-center justify-center hover:bg-gold-light hover:text-deep-cyan transition-all duration-300">
                <i class="fa fa-instagram"></i>
              </a>
            </div>
          </div>
          
          <div>
            <h3 class="text-gray-300 text-lg font-medium mb-6">快速链接</h3>
            <ul class="space-y-3">
              <li><a href="#" class="text-gray-400 hover:text-gold-light transition-colors">首页</a></li>
              <li><a href="#discover" class="text-gray-400 hover:text-gold-light transition-colors">发现</a></li>
              <li><a href="#categories" class="text-gray-400 hover:text-gold-light transition-colors">分类</a></li>
              <li><a href="#about" class="text-gray-400 hover:text-gold-light transition-colors">关于我们</a></li>
              <li><a href="#" class="text-gray-400 hover:text-gold-light transition-colors">联系我们</a></li>
            </ul>
          </div>
          
          <div>
            <h3 class="text-gray-300 text-lg font-medium mb-6">热门分类</h3>
            <ul class="space-y-3">
              <li><a href="#" class="text-gray-400 hover:text-gold-light transition-colors">情感文案</a></li>
              <li><a href="#" class="text-gray-400 hover:text-gold-light transition-colors">生活感悟</a></li>
              <li><a href="#" class="text-gray-400 hover:text-gold-light transition-colors">哲理名言</a></li>
              <li><a href="#" class="text-gray-400 hover:text-gold-light transition-colors">诗词名句</a></li>
              <li><a href="#" class="text-gray-400 hover:text-gold-light transition-colors">影视台词</a></li>
            </ul>
          </div>
          
          <div>
            <h3 class="text-gray-300 text-lg font-medium mb-6">联系我们</h3>
            <ul class="space-y-3">
              <li class="flex items-start">
                <i class="fa fa-envelope-o text-gold-light mt-1 mr-3"></i>
                <span class="text-gray-400"></span>
              </li>
              <li class="flex items-start">
                <i class="fa fa-map-marker text-gold-light mt-1 mr-3"></i>
                <span class="text-gray-400"></span>
              </li>
            </ul>
          </div>
        </div>
        
        <div class="border-t border-gray-800 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p class="text-gray-500 text-sm">© 2023 渊墨飞翎阁文案. 保留所有权利.</p>
          
          <div class="flex space-x-6 mt-4 md:mt-0">
            <a href="#" class="text-gray-500 hover:text-gold-light text-sm transition-colors">隐私政策</a>
            <a href="#" class="text-gray-500 hover:text-gold-light text-sm transition-colors">使用条款</a>
            <a href="#" class="text-gray-500 hover:text-gold-light text-sm transition-colors">帮助中心</a>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount,computed } from 'vue';
import { useRouter } from 'vue-router';
import { useStore } from 'vuex'
import axios from '@/api'
import Login from './Login.vue';
import Register from './Register.vue';

// 获取登录弹窗组件的引用
const loginModal = ref(null)
const registerModal = ref(null)
const router = useRouter();
const store = useStore()

// 响应式数据
const isMobileMenuOpen = ref(false);
const isNavSolid = ref(false);
const email = ref('');
// 从store中获取用户信息
const user = computed(() => store.state.user);

// 修改为打开登录弹窗而非跳转路由
const openLoginModal = () => {
  // 关闭移动菜单（如果打开）
  isMobileMenuOpen.value = false;
  // 调用弹窗组件的打开方法
  loginModal.value?.openModal();
};

// 打开注册弹窗
const openRegisterModal = () => {
  // 关闭移动菜单（如果打开）
  isMobileMenuOpen.value = false;
  // 关闭登录弹窗（如果打开）
  loginModal.value?.closeModal();
  // 打开注册弹窗
  registerModal.value?.openModal();
};
// 注册成功后打开登录弹窗
const handleRegisterSuccess = () => {
  openLoginModal();
  // 可以添加注册成功提示
  alert('注册成功，请登录');
};
// 显示登录弹窗（从注册弹窗触发）
const handleShowLogin = () => {
  openLoginModal();
};

// 退出登录
const logout = async () => {
  try {
    // 调用后端退出接口
    await axios.post('/user/logout')
    
    // 清除本地存储
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    localStorage.removeItem('refreshToken')
    
    // 重置axios请求头
    delete axios.defaults.headers.common['Authorization']
    delete axios.defaults.headers.common['X-User-Id']
    delete axios.defaults.headers.common['X-User-Role']
    
    // 重置Vuex状态
    store.dispatch('logout')
    
    // 关闭移动菜单（如果打开）
    isMobileMenuOpen.value = false;
    
    // 跳转到登录页
    router.push('/')
    
  } catch (error) {
    console.error('退出登录失败:', error)
    // 即使API调用失败，也要清除本地状态
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    localStorage.removeItem('refreshToken')
    store.dispatch('logout')
    router.push('/login')
  }
}

const gotoRegister = () => {
  console.log('gotoRegister');
  openRegisterModal()
};

const moreQuote = () => {
  console.log('moreQuote');
  openLoginModal()
};


const toggleMobileMenu = () => {
  isMobileMenuOpen.value = !isMobileMenuOpen.value;
};

const handleScroll = () => {
  isNavSolid.value = window.scrollY > 100;
};

const subscribe = () => {
  if (email.value) {
    alert(`感谢订阅！我们将向 ${email.value} 发送精选内容。`);
    email.value = '';
  } else {
    alert('请输入您的邮箱地址');
  }
};

// 处理从登录弹窗触发的显示注册弹窗事件
const handleShowRegister = () => {
  // 确保登录弹窗已关闭
  loginModal.value?.closeModal()
  // 打开注册弹窗
  registerModal.value?.openModal()
}

// 生命周期钩子
onMounted(() => {
  window.addEventListener('scroll', handleScroll);
  
  const animateOnScroll = () => {
    const elements = document.querySelectorAll('.hover\\:bg-ink-dark\\/80');
    elements.forEach(element => {
      const position = element.getBoundingClientRect();
      if (position.top < window.innerHeight && position.bottom >= 0) {
        element.style.opacity = '1';
        element.style.transform = 'translateY(0)';
      }
    });
  };
  
  animateOnScroll();
  window.addEventListener('scroll', animateOnScroll);
});

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleScroll);
});
</script>

<style scoped>

/* 全局青色背景 */
#page-content {
  background-color: #0F3460; /* 青色背景 */
  background-image: 
    radial-gradient(circle at 20% 20%, rgba(44, 95, 143, 0.1) 0%, transparent 40%),
    radial-gradient(circle at 80% 80%, rgba(44, 95, 143, 0.1) 0%, transparent 40%);
  min-height: 100vh;
}

/* 自定义动画和工具类 */
@keyframes float {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}
/* 用户菜单动画 */
.group {
  position: relative;
}
/* 卡片悬停动画 */
.hover\:bg-ink-dark\/80 {
  opacity: 0;
  transform: translateY(20px);
  transition: opacity 0.6s ease-out, transform 0.6s ease-out, background-color 0.3s ease;
}

/* 平滑滚动 */
html {
  scroll-behavior: smooth;
}

/* 金色文字阴影 */
.text-shadow-gold {
  text-shadow: 0 0 10px rgba(255, 215, 0, 0.5);
}
</style>
    