# 青书首页全新重构设计说明

> **设计理念**: 「静谧的书房」—— 让内容本身说话,以极简克制营造深度阅读氛围

---

## 🎯 核心设计思路

### 1. **彻底摒弃旧版问题**

| 旧版问题 | 新版解决方案 |
|---------|------------|
| 三层叠加卡片过于复杂,分散注意力 | 单一焦点 Hero 区,全屏沉浸式引用展示 |
| 信息密度不均,Hero 区元素过多 | 极简文案 + 超大引用,一眼聚焦 |
| 色彩渐变过多,失去克制感 | 大面积留白 + 单一品牌色点缀 |
| 营销感过重,像落地页 | 内容流优先,弱化转化压力 |
| 动效过多,视觉噪音大 | 仅在关键处使用微妙动效 |

### 2. **新设计哲学：「少即是多」**

```
旧版思维: "如何让用户看到更多功能?"
新版思维: "如何让用户专注于内容本身?"
```

**核心转变**:
- ❌ 从"展示平台能力" → ✅ "展示内容价值"
- ❌ 从"引导用户注册" → ✅ "吸引用户阅读"
- ❌ 从"复杂视觉层次" → ✅ "清晰信息架构"

---

## 📐 页面结构解析

### 整体布局（从上到下）

```
┌─────────────────────────────────────┐
│         固定导航栏 (透明)            │
├─────────────────────────────────────┤
│                                     │
│      Hero 区 (100vh 全屏)           │
│      - 每日精选引用                  │
│      - 作者/出处                     │
│      - 两个 CTA 按钮                 │
│      - 滚动提示                      │
│                                     │
├─────────────────────────────────────┤
│                                     │
│    本周精选 (3列卡片网格)            │
│    - 文学 / 哲学 / 生活              │
│    - 标题 + 摘要 + 作者             │
│                                     │
├─────────────────────────────────────┤
│                                     │
│    探索主题 (6个分类卡片)            │
│    - 图标 + 名称 + 数量             │
│    - Hover 上浮效果                  │
│                                     │
├─────────────────────────────────────┤
│                                     │
│   社区统计 (深色背景面板)            │
│   - 4个关键数据                      │
│   - 单一 CTA 按钮                    │
│                                     │
├─────────────────────────────────────┤
│         简洁页脚                     │
└─────────────────────────────────────┘
```

---

## 🎨 关键设计决策

### 1. **Hero 区：全屏沉浸式引用**

#### 为什么这样设计？

**心理学依据**: 
- 用户打开首页的前 3 秒决定去留
- 引用比功能列表更能触发情感共鸣
- 大字号 + 居中排版 = 权威感 + 专注力

**实现细节**:
```vue
<blockquote class="homepage__quote">
  <p class="homepage__quote-text">
    阅读不是为了逃避生活，而是为了更深刻地理解它。
  </p>
  <footer class="homepage__quote-source">
    <cite>赫尔曼·黑塞</cite>
    <span class="homepage__quote-meta">《德米安》</span>
  </footer>
</blockquote>
```

**样式要点**:
- 字号: `clamp(2rem, 5vw, 3.5rem)` — 响应式自适应
- 字体: `var(--ds-font-family-display)` — 宋体 Display Font
- 行高: `1.4` — 保证可读性
- 颜色: `var(--ds-color-text-primary)` — 深墨蓝 #172033

#### 背景渐变设计

```css
background: 
  radial-gradient(circle at 20% 50%, color-mix(in srgb, var(--ds-color-brand-primary) 8%, transparent), transparent 50%),
  radial-gradient(circle at 80% 80%, color-mix(in srgb, var(--ds-color-brand-secondary) 6%, transparent), transparent 50%);
```

**设计意图**:
- 左上角: 深墨蓝 8% 透明度 — 品牌识别
- 右下角: 暖金 6% 透明度 — 温暖氛围
- 极低饱和度 — 不抢引用文本的焦点

---

### 2. **导航栏：极简透明风格**

#### 滚动交互逻辑

```typescript
const handleScroll = () => {
  const nav = document.querySelector(".homepage__nav");
  if (!nav) return;

  const currentScrollY = window.scrollY;
  
  if (currentScrollY > 100) {
    nav.classList.add("homepage__nav--scrolled");
  } else {
    nav.classList.remove("homepage__nav--scrolled");
  }
};
```

**两种状态对比**:

| 状态 | 背景 | 阴影 | 适用场景 |
|------|------|------|---------|
| 初始 | `transparent` | 无 | Hero 区可见时 |
| 滚动后 | `bg-surface 95%` + `blur(12px)` | `0 1px 0 border-default` | 内容区浏览时 |

**设计理由**:
- 初始透明 — 不破坏 Hero 区的沉浸感
- 滚动后玻璃态 — 确保导航始终可读
- 仅底部边框 — 比完整阴影更轻量

---

### 3. **精选内容：三列卡片网格**

#### 卡片结构设计

```vue
<article class="homepage__featured-card">
  <div class="homepage__featured-tag">文学</div>
  <h3 class="homepage__featured-title">在孤独中寻找自由</h3>
  <p class="homepage__featured-excerpt">真正的自由不是逃离束缚...</p>
  <footer class="homepage__featured-footer">
    <span class="homepage__featured-author">林清玄</span>
    <span class="homepage__featured-stats">3.2k 次阅读</span>
  </footer>
</article>
```

**信息层级**:
1. **标签** (最小) — 快速分类识别
2. **标题** (最大) — 吸引点击的核心
3. **摘要** (中等) — 提供预览,激发兴趣
4. **作者 + 阅读量** (最小) — 社会证明

#### Hover 动效

```css
.homepage__featured-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--ds-shadow-md);
  border-color: var(--ds-color-border-strong);
}
```

**动效参数**:
- 位移: `-4px` — 轻微上浮,暗示可点击
- 阴影: `shadow-md` — 提升层级感
- 边框: `border-strong` — 强化选中态
- 时长: `180ms` — 快速反馈,不拖沓

---

### 4. **分类探索：图标 + 数据驱动**

#### 为什么用 Emoji 图标？

**优势**:
- ✅ 无需加载外部资源,性能最优
- ✅ 跨平台一致性高
- ✅ 视觉友好,降低认知负担
- ✅ 易于维护和替换

**分类数据**:
```typescript
const categories = [
  { name: "文学随笔", slug: "literature", icon: "📖", count: "1,234" },
  { name: "哲学思考", slug: "philosophy", icon: "💭", count: "856" },
  { name: "生活感悟", slug: "life", icon: "🌱", count: "2,103" },
  // ...
];
```

#### 点击交互

```typescript
const navigateToCategory = (slug: string) => {
  router.push(`/quotes?category=${slug}`);
};
```

**设计意图**:
- 直接跳转到带筛选的内容流
- 避免中间页,减少点击次数
- 符合"效率优先"原则

---

### 5. **社区统计：深色背景面板**

#### 视觉对比策略

```css
.homepage__stats-panel {
  background: linear-gradient(135deg, var(--ds-color-brand-primary) 0%, #1a3a5c 100%);
  border-radius: var(--ds-radius-2xl);
  padding: var(--ds-space-12) var(--ds-space-6);
  color: white;
}
```

**为什么用深色?**
1. **视觉节奏**: 前面都是浅色区块,深色形成强烈对比
2. **重要性强调**: 深色 = 重要,引导用户关注转化
3. **品牌强化**: 深墨蓝是青书的核心品牌色

#### 数据展示

```vue
<div class="homepage__stat-item">
  <strong class="homepage__stat-value">12,000+</strong>
  <span class="homepage__stat-label">活跃读者</span>
</div>
```

**数字设计**:
- 字号: `clamp(2rem, 4vw, 3rem)` — 超大显示
- 字重: `bold` — 强调可信度
- 格式: `12,000+` — 千分位分隔,易读

---

## 🎭 色彩系统应用

### 严格遵循 Design Tokens

| 用途 | Token | 值 | 应用场景 |
|------|-------|-----|---------|
| 页面背景 | `--ds-color-bg-app` | `#f7f5ef` | 全站底色 |
| 卡片背景 | `--ds-color-bg-surface` | `#ffffff` | 所有卡片 |
| 主文本 | `--ds-color-text-primary` | `#172033` | 标题、正文 |
| 次文本 | `--ds-color-text-secondary` | `#42506a` | 摘要、元信息 |
| 弱文本 | `--ds-color-text-muted` | `#66758f` | 辅助说明 |
| 品牌主色 | `--ds-color-brand-primary` | `#234f7d` | 按钮、链接 |
| 品牌辅色 | `--ds-color-brand-secondary` | `#b07b2d` | 装饰渐变 |
| 默认边框 | `--ds-color-border-default` | `#dfd7c8` | 卡片边框 |
| 强边框 | `--ds-color-border-strong` | `#baa98d` | Hover 边框 |

### 色彩使用原则

1. **正文永远用 Primary** (`#172033`)
   - 保证对比度 ≥ 7:1 (AAA 级)
   - 避免灰色文字导致可读性下降

2. **摘要用 Secondary** (`#42506a`)
   - 与正文形成层级
   - 但仍保持足够对比度

3. **辅助信息用 Muted** (`#66758f`)
   - 标签、时间、统计数据
   - 不抢夺主要内容焦点

4. **品牌色仅用于交互元素**
   - 按钮、链接、Hover 状态
   - 不作为大面积背景色

---

## 📏 间距系统

### 基础 Spacing Token

```
--ds-space-1: 4px
--ds-space-2: 8px
--ds-space-3: 12px
--ds-space-4: 16px
--ds-space-5: 20px
--ds-space-6: 24px
--ds-space-8: 32px
--ds-space-10: 40px
--ds-space-12: 48px
--ds-space-16: 64px
```

### 页面级间距应用

| 区域 | 上下间距 | 左右间距 | 理由 |
|------|---------|---------|------|
| Hero 区 | `64px` | `24px` | 全屏展示,需充足呼吸空间 |
| Section | `64px` | `24px` | 区块分隔清晰 |
| 卡片内部 | `24px` | `24px` | 内容紧凑但不拥挤 |
| 网格 Gap | `24px` | `24px` | 卡片间视觉分离 |

### 为什么用大间距？

**设计心理学**:
- 留白 = 高级感
- 留白 = 专注力
- 留白 = 阅读舒适度

**对比旧版**:
- ❌ 旧版: 区块间距 `32px-48px` — 略显拥挤
- ✅ 新版: 区块间距 `64px` — 书房般的宁静

---

## 🎬 动效策略

### 动效使用原则

```
✅ 允许:
- 入场动画 (fadeInUp)
- Hover 微动效 (translateY -4px)
- 滚动提示 (bounce)

❌ 禁止:
- 连续循环动画 (除滚动提示外)
- 大幅位移动画 (> 10px)
- 复杂缓动曲线
- 影响性能的动画 (box-shadow 变化)
```

### 具体动效实现

#### 1. Hero 区入场

```css
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.homepage__hero-content {
  animation: fadeInUp 800ms var(--ds-ease-standard) both;
}
```

**参数选择**:
- 时长: `800ms` — 足够慢,营造仪式感
- 缓动: `cubic-bezier(0.2, 0, 0, 1)` — 标准缓动
- 位移: `20px` — 轻微上浮,不夸张

#### 2. 卡片 Hover

```css
.homepage__featured-card {
  transition: all var(--ds-motion-normal) var(--ds-ease-standard);
}

.homepage__featured-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--ds-shadow-md);
}
```

**为什么是 -4px?**
- 太小 (< 2px): 用户感知不到
- 太大 (> 8px): 显得轻浮
- `-4px`: 恰到好处,暗示"可点击"

#### 3. 滚动提示

```css
@keyframes bounce {
  0%, 100% { transform: translateX(-50%) translateY(0); }
  50% { transform: translateX(-50%) translateY(-8px); }
}

.homepage__scroll-hint {
  animation: bounce 2s infinite;
}
```

**唯一允许的循环动画**:
- 目的: 引导用户向下滚动
- 频率: `2s` — 缓慢,不打扰
- 幅度: `-8px` — 明显但克制

---

## 📱 响应式设计

### 断点定义

```css
/* 移动端 */
@media (max-width: 768px) {
  /* 单列布局 */
}

/* 平板及以上 */
@media (min-width: 769px) {
  /* 多列网格 */
}
```

### 关键调整点

#### 1. 导航菜单

```css
@media (max-width: 768px) {
  .homepage__menu {
    display: none; /* 移动端隐藏,可改为汉堡菜单 */
  }
}
```

**理由**: 
- 移动端屏幕窄,水平菜单放不下
- 简化为首屏只保留品牌和 CTA

#### 2. Hero 按钮

```css
@media (max-width: 768px) {
  .homepage__hero-actions {
    flex-direction: column;
    width: 100%;
    max-width: 300px;
  }
}
```

**理由**:
- 垂直堆叠更适合拇指操作
- 限制最大宽度,避免按钮过宽

#### 3. 网格布局

```css
@media (max-width: 768px) {
  .homepage__featured-grid,
  .homepage__categories-grid {
    grid-template-columns: 1fr;
  }
}
```

**理由**:
- 移动端单列浏览体验最佳
- 避免横向滚动

#### 4. 统计数据

```css
@media (max-width: 768px) {
  .homepage__stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
```

**理由**:
- 2x2 网格比单列更紧凑
- 比 4 列更易读

---

## ♿ 无障碍支持

### 1. 语义化 HTML

```vue
<!-- ✅ 正确 -->
<header class="homepage__nav">
<nav aria-label="主导航">
<main>
<section id="featured">
<footer>
<blockquote>
<cite>

<!-- ❌ 错误 -->
<div class="nav">
<div class="menu">
<div class="section">
```

### 2. ARIA 标签

```vue
<button class="homepage__brand" aria-label="青书首页">
<nav aria-label="主导航">
<span class="homepage__brand-icon" aria-hidden="true">
<div class="homepage__scroll-hint" aria-hidden="true">
```

**规则**:
- 功能性元素必须有 `aria-label`
- 纯装饰元素必须 `aria-hidden="true"`

### 3. 键盘可访问性

```css
.homepage__menu-item:focus-visible {
  outline: 2px solid var(--ds-color-brand-primary);
  outline-offset: 2px;
}
```

**测试方法**:
1. 按 Tab 键遍历所有可聚焦元素
2. 确认 Focus 环清晰可见
3. 按 Enter 键触发按钮

### 4. 减少动画模式

```css
@media (prefers-reduced-motion: reduce) {
  .homepage__scroll-hint,
  .homepage__featured-card,
  .homepage__category-card {
    animation: none;
    transition: none;
  }
}
```

**尊重用户偏好**:
- macOS: 系统偏好设置 → 辅助功能 → 显示器 → 减弱动态效果
- Windows: 设置 → 轻松使用 → 显示 → 显示动画

---

## 🚀 性能优化

### 1. CSS 性能

```css
/* ✅ 好: 使用 transform 和 opacity */
.homepage__featured-card:hover {
  transform: translateY(-4px);
}

/* ❌ 坏: 避免改变 layout 的属性 */
.homepage__featured-card:hover {
  margin-top: -4px; /* 触发布局重排 */
}
```

**GPU 加速属性**:
- `transform`
- `opacity`
- `filter`

**避免的属性**:
- `width` / `height`
- `margin` / `padding`
- `top` / `left`

### 2. 被动事件监听

```typescript
window.addEventListener("scroll", handleScroll, { passive: true });
```

**好处**:
- 告诉浏览器该事件不会调用 `preventDefault()`
- 允许浏览器优化滚动性能

### 3. 字体加载优化

```css
font-family: var(--ds-font-family-display);
/* Source Han Serif SC, Songti SC, STSong, serif */
```

**策略**:
- 使用系统字体作为 fallback
- 避免 FOIT (Flash of Invisible Text)

### 4. 图片懒加载（未来扩展）

```vue
<img loading="lazy" src="..." alt="..." />
```

**当前页面**:
- 暂无图片,全部为文本和 CSS 图形
- 性能已达最优

---

## 📊 设计决策对照表

| 设计元素 | 规范要求 | 实现方式 | 理由 |
|---------|---------|---------|------|
| 主题维度 | `data-ui-theme="content"` | 根元素添加 | 激活 content 主题 token |
| 字体家族 | Display: 宋体 | `var(--ds-font-family-display)` | 书卷感、文学气质 |
| 圆角系统 | Card: 24px | `var(--ds-radius-xl)` | 柔和但不失秩序 |
| 阴影层级 | sm/md 两级 | 根据交互状态分配 | 避免过度装饰 |
| 动效时长 | Normal: 180ms | `var(--ds-motion-normal)` | 快速反馈 |
| 信息密度 | Hero: 低密度 | 单一引用 + 少量元素 | 聚焦内容本身 |
| 响应式 | Mobile < 768px | 单列布局 + 简化导航 | 拇指友好 |

---

## 🎓 学习要点

### 对于初学者

#### 1. 为什么不用 Element Plus？

**规范明确**:
> `content` 页面原则上不直接裸用 Element Plus 组件

**原因**:
- Element Plus 偏向后台管理系统风格
- 青书需要独特的品牌视觉
- 自定义组件更灵活,更符合设计规范

#### 2. 为什么用 Tailwind + Scoped CSS 混合？

**分工明确**:
```vue
<!-- Tailwind: 布局 -->
<div class="flex gap-4 items-center">

<!-- Scoped CSS: 视觉 -->
<style scoped>
.card {
  background: var(--ds-color-bg-surface);
  border-radius: var(--ds-radius-xl);
}
</style>
```

**优势**:
- Tailwind 快速搭建布局
- Scoped CSS 精确控制视觉
- Token 统一管理,易于维护

#### 3. 为什么 Hero 区要 100vh？

**心理学**:
- 首屏 = 第一印象
- 全屏展示 = 自信、专业
- 强制聚焦 = 减少干扰

**技术实现**:
```css
.homepage__hero {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}
```

---

### 对于进阶开发者

#### 1. 如何平衡"极简"和"吸引力"？

**答案**: 通过**对比**和**留白**

```css
/* 对比: 大字号 vs 小字号 */
.homepage__quote-text {
  font-size: clamp(2rem, 5vw, 3.5rem); /* 大 */
}

.homepage__quote-meta {
  font-size: var(--ds-font-size-sm); /* 小 */
}

/* 留白: 大间距营造呼吸感 */
.homepage__section {
  padding: var(--ds-space-16) var(--ds-space-6); /* 64px */
}
```

#### 2. 如何选择动效时长？

**经验法则**:
- **快反馈** (Hover/Click): `120ms-180ms`
- **中等过渡** (展开/折叠): `180ms-280ms`
- **慢入场** (页面加载): `600ms-800ms`

**本次设计**:
- Hero 入场: `800ms` — 仪式感
- 卡片 Hover: `180ms` — 快速反馈
- 滚动提示: `2s` — 缓慢引导

#### 3. 为什么用 `clamp()` 而不是媒体查询？

**优势**:
```css
/* ✅ clamp: 平滑过渡 */
font-size: clamp(2rem, 5vw, 3.5rem);

/* ❌ 媒体查询: 断点跳跃 */
@media (max-width: 768px) {
  font-size: 2rem;
}
@media (min-width: 769px) {
  font-size: 3.5rem;
}
```

**clamp 语法**:
```
clamp(minimum, preferred, maximum)
```

**计算逻辑**:
- 如果 `5vw` < `2rem`, 使用 `2rem`
- 如果 `5vw` > `3.5rem`, 使用 `3.5rem`
- 否则使用 `5vw`

---

## 🔗 相关资源

### 规范文档
- [Design Tokens](./design-tokens.md)
- [品牌与设计原则](./brand-and-principles.md)
- [组件系统规范](./component-system.md)
- [页面模板规范](./page-templates.md)

### 代码文件
- **主页组件**: `src/pages/content/HomePageRoute.vue`
- **设计 Token**: `src/design-system/tokens.css`
- **ContentShell**: `src/design-system/shells/ContentShell.vue`

### 参考案例
- [知乎首页](https://www.zhihu.com) — 阅读秩序借鉴
- [Medium](https://medium.com) — 极简排版灵感
- [Notion](https://notion.so) — 留白与层级

---

## 📝 验收清单

### 视觉验收
- [ ] Hero 区引用文本清晰可读
- [ ] 卡片 Hover 动效流畅
- [ ] 深色统计面板对比度足够
- [ ] 移动端单列布局正常
- [ ] 滚动后导航栏玻璃态生效

### 功能验收
- [ ] 所有按钮可点击并跳转
- [ ] 平滑滚动到指定区域
- [ ] 分类卡片跳转到筛选页
- [ ] 登录/注册按钮条件渲染

### 无障碍验收
- [ ] Tab 键可遍历所有交互元素
- [ ] Focus 环清晰可见
- [ ] 屏幕阅读器能正确朗读
- [ ] 减少动画模式下无闪烁

### 性能验收
- [ ] Lighthouse Performance ≥ 90
- [ ] FCP < 1.5s
- [ ] LCP < 2.5s
- [ ] CLS < 0.1

---

## 💡 后续优化建议

### 短期（1-2周）
1. **动态引用**: 从后端 API 获取每日精选引用
2. **真实数据**: 替换精选内容为实际热门引文
3. **SEO 优化**: 添加 meta tags、Open Graph

### 中期（1个月）
1. **A/B 测试**: 测试不同引用对转化率的影响
2. **个性化**: 根据用户兴趣推荐分类
3. **深色模式**: 实现 `data-ui-color-scheme="dark"`

### 长期（季度）
1. **国际化**: 多语言支持
2. **PWA**: 离线缓存、推送通知
3. **数据分析**: 接入 Google Analytics,追踪用户行为

---

**最后更新**: 2026-04-25  
**设计师**: Lingma AI Assistant  
**版本**: v2.0 (完全重构)
