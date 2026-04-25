# 青书首页重构 - 快速验证指南

## 🚀 如何查看效果

### 1. 启动开发服务器
```bash
cd d:/workspace/doubao/QingShu-All/quote-front
npm run dev
# 或
yarn dev
```

### 2. 访问首页
打开浏览器访问: `http://localhost:5173/` (端口可能不同，以终端输出为准)

---

## 👀 重点观察区域

### ✅ 导航栏玻璃态效果
- **初始状态**: 顶部悬浮，半透明背景 + 模糊效果
- **滚动后**: 向上收缩，阴影加深
- **交互**: 导航菜单 hover 时下划线从中心展开

### ✅ Hero 区双列布局（桌面端）
- **左侧**: 大标题使用宋体 Display Font，数据展示带分隔线
- **右侧**: 三层叠加卡片，深墨蓝背景，引用文本醒目
- **悬浮效果**: 卡片轻微上浮 + 阴影加深

### ✅ 三大内容线索卡片
- **Warm 风格**: 暖金色渐变点缀
- **Light 风格**: 淡蓝色渐变点缀  
- **Deep 风格**: 深墨蓝纯色背景，白色文字
- **悬浮效果**: 统一上移 6px，阴影增强

### ✅ 品牌理念区
- 深色背景（深蓝渐变）
- 三个原则卡片横向排列
- Hover 时轻微上浮

### ✅ 行动入口区
- 深色背景 + 暖金渐变装饰
- 主次按钮清晰区分
- CTA 文案简洁有力

---

## 📱 响应式测试

### 移动端模拟（< 960px）
1. 打开浏览器开发者工具（F12）
2. 切换到设备模拟模式
3. 选择 iPhone 12 Pro 或类似设备

**预期效果**:
- 单列堆叠布局
- 导航栏宽度自适应
- Hero 标题字号缩小
- 策展说明标签隐藏
- 所有卡片变为单列

### 桌面端测试（≥ 960px）
- 双列 Hero 布局
- 三列内容卡片网格
- 品牌理念区左右分栏
- 行动入口区左右对齐

---

## 🎨 视觉检查清单

### 色彩一致性
- [ ] 主按钮使用深墨蓝 `#234f7d`
- [ ] 次级按钮使用白色背景 + 边框
- [ ] 背景色为纸白 `#f7f5ef`
- [ ] 深色区块文字为白色或浅灰

### 排版层级
- [ ] Eyebrow 小字使用 uppercase + 宽字距
- [ ] 主标题使用宋体 Display Font
- [ ] 正文行高 1.8，保证可读性
- [ ] 描述文本最大宽度 60ch

### 圆角系统
- [ ] Hero 容器和卡片使用 32px 圆角
- [ ] 普通卡片使用 24px 圆角
- [ ] 按钮和标签使用胶囊形（999px）

### 动效流畅度
- [ ] 页面加载时区块依次淡入
- [ ] Hover 效果平滑无卡顿
- [ ] 滚动时导航栏过渡自然
- [ ] 减少动画模式下无闪烁

---

## 🔍 技术验证点

### CSS Token 使用
在浏览器开发者工具中检查：
```css
/* 应该看到这些变量被正确使用 */
--ds-color-brand-primary: #234f7d;
--ds-radius-2xl: 32px;
--ds-shadow-lg: 0 24px 56px rgba(15, 23, 42, 0.18);
--ds-motion-normal: 180ms;
```

### HTML 语义化
```html
<!-- 应该看到这些语义标签 -->
<nav aria-label="主导航">
<article class="home-page__poster-card">
<blockquote class="home-page__poster-quote">
<header class="home-page__section-head">
```

### 无障碍支持
1. 按 Tab 键遍历所有可聚焦元素
2. 检查 Focus 环是否清晰可见（4px 蓝色光环）
3. 屏幕阅读器应能正确朗读导航和按钮

---

## ⚠️ 常见问题排查

### 问题1: 样式未生效
**原因**: CSS 缓存或构建未完成  
**解决**: 
```bash
# 清除缓存并重启
rm -rf node_modules/.vite
npm run dev
```

### 问题2: 字体显示异常
**原因**: 宋体未正确加载  
**解决**: 检查 `tokens.css` 中 `--ds-font-family-display` 定义

### 问题3: 移动端布局错乱
**原因**: 媒体查询断点未触发  
**解决**: 确认浏览器窗口宽度 < 960px

### 问题4: 动画卡顿
**原因**: GPU 加速未启用  
**解决**: 检查 `will-change: transform` 是否正确应用

---

## 📊 性能指标参考

### Lighthouse 评分目标
- **Performance**: ≥ 90
- **Accessibility**: ≥ 95
- **Best Practices**: ≥ 90
- **SEO**: ≥ 90

### 关键指标
- **FCP (First Contentful Paint)**: < 1.5s
- **LCP (Largest Contentful Paint)**: < 2.5s
- **CLS (Cumulative Layout Shift)**: < 0.1
- **TBT (Total Blocking Time)**: < 200ms

---

## 🎯 A/B 测试建议

### 测试变量
1. **CTA 按钮文案**
   - A: "立即注册" / "账号登录"
   - B: "开始创作" / "已有账号"

2. **Hero 卡片内容**
   - A: 固定策展内容
   - B: 动态推荐内容

3. **数据展示位置**
   - A: Hero 区底部
   - B: 独立统计区块

### 追踪指标
- 注册转化率
- 平均停留时间
- 滚动深度（到达行动入口区的用户比例）
- 点击热力图分布

---

## 📝 反馈收集

如果发现以下问题，请记录并反馈：

### 视觉问题
- [ ] 颜色对比度不足
- [ ] 间距不一致
- [ ] 字体渲染模糊
- [ ] 图标缺失或错位

### 交互问题
- [ ] Hover 效果不流畅
- [ ] 点击无反馈
- [ ] 滚动卡顿
- [ ] 移动端手势冲突

### 内容问题
- [ ] 文案表述不清
- [ ] 信息层级混乱
- [ ] 缺少关键说明
- [ ] 翻译错误

---

## 🔗 相关资源

- **设计规范文档**: `quote-front/docs/frontend-standards/`
- **Design Tokens**: `src/design-system/tokens.css`
- **组件库**: `src/design-system/primitives/`
- **重构说明**: `docs/frontend-standards/homepage-redesign-notes.md`

---

**验证完成后**，请将测试结果记录在项目看板中，并标记为"✅ 视觉验收通过"或"❌ 需要调整"。
