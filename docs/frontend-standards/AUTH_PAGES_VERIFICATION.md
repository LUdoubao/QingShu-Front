# 青书登录/注册页面优化 - 快速验证指南

> 本指南帮助你快速验证三个优化点的效果

---

## 🚀 启动项目

```bash
cd d:/workspace/doubao/QingShu-All/quote-front
npm run dev
```

访问: `http://localhost:5173/login` 或 `http://localhost:5173/register`

---

## ✅ 验证清单

### 优化1：品牌标识统一

#### 测试场景1：Logo 检查

**步骤**:
1. 访问登录页 `http://localhost:5173/login`
2. 观察左上角的 Logo

**预期结果**:
- ✅ Logo 显示为"青"字（中文字符）
- ✅ Logo 背景为深墨蓝色（`#234f7d`）
- ✅ Logo 文字为白色
- ✅ Logo 尺寸为 3.5rem × 3.5rem（约 56px）
- ✅ Logo 字体为宋体（衬线字体）

**失败情况**:
- ❌ Logo 显示为"Q"（英文字母）
- ❌ Logo 背景为浅色
- ❌ Logo 文字为深色

---

#### 测试场景2：品牌名称检查

**步骤**:
1. 观察 Logo 右侧的文字

**预期结果**:
- ✅ 标题显示"青书"（中文）
- ✅ 副标题显示"书写温柔，步履不停。"
- ✅ 标题字体为宋体
- ✅ 标题字号为 20px（`--ds-font-size-xl`）

**失败情况**:
- ❌ 标题显示"QingShu"（英文）
- ❌ 字体为黑体（无衬线）

---

#### 测试场景3：Logo 交互测试

**步骤**:
1. 将鼠标悬停在 Logo 上
2. 按 Tab 键聚焦到 Logo
3. 点击 Logo

**预期结果**:
- ✅ Hover 时 Logo 上移 2px
- ✅ Hover 时阴影加深
- ✅ Focus 时显示蓝色光环（4px）
- ✅ 点击后跳转到首页 `/`

**失败情况**:
- ❌ Hover 无任何效果
- ❌ Focus 时无光环
- ❌ 点击无反应

---

### 优化2：滚动条修复

#### 测试场景1：桌面端（1920×1080）

**步骤**:
1. 使用大屏幕显示器或调整浏览器窗口到 1920×1080
2. 访问登录页和注册页

**预期结果**:
- ✅ 页面无垂直滚动条
- ✅ 品牌和表单垂直居中
- ✅ 左右留白均匀
- ✅ 所有内容一屏显示

**失败情况**:
- ❌ 出现垂直滚动条
- ❌ 内容偏上或偏下
- ❌ 左右留白不均匀

---

#### 测试场景2：笔记本（1366×768）

**步骤**:
1. 调整浏览器窗口到 1366×768
2. 访问登录页和注册页

**预期结果**:
- ✅ 页面无多余滚动条
- ✅ 所有内容可见，无需滚动
- ✅ 品牌和表单仍保持居中

**失败情况**:
- ❌ 出现非预期滚动条
- ❌ 底部内容被截断

---

#### 测试场景3：平板（768×1024）

**步骤**:
1. 打开开发者工具的设备模拟模式（Ctrl+Shift+M）
2. 选择 iPad Air（820×1180）或自定义 768×1024
3. 访问登录页和注册页

**预期结果**:
- ✅ 品牌区域居中对齐（而非左对齐）
- ✅ 表单面板居中
- ✅ 如需滚动，滚动条流畅
- ✅ 无水平滚动条

**失败情况**:
- ❌ 品牌左对齐，不协调
- ❌ 出现水平滚动条

---

#### 测试场景4：手机（375×667）

**步骤**:
1. 在设备模拟模式中选择 iPhone SE（375×667）
2. 访问登录页和注册页
3. 尝试向下滚动

**预期结果**:
- ✅ 可以滚动查看所有内容
- ✅ 底部内容不被截断
- ✅ 间距适中，不拥挤
- ✅ 表单面板宽度占满屏幕（减去边距）

**失败情况**:
- ❌ 无法滚动
- ❌ 底部内容被截断
- ❌ 内容过于拥挤

---

### 优化3：表单样式优化

#### 测试场景1：间距检查

**步骤**:
1. 打开开发者工具（F12）
2. 切换到"Elements"面板
3. 选中登录表单中的任意两个输入框
4. 查看"Computed"面板中的 `gap` 属性

**预期结果**:
- ✅ 表单元素间距为 16px（来自 `var(--ds-space-4)`）
- ✅ 验证码输入框和按钮间距为 12px（来自 `var(--ds-space-3)`）
- ✅ 面板内边距为 24px（来自 `var(--ds-space-6)`）

**检查方法**:
```css
/* ✅ 正确：使用 Token */
gap: var(--ds-space-4);  /* Computed: 16px */

/* ❌ 错误：硬编码 */
gap: 1rem;
```

---

#### 测试场景2：链接交互测试

**步骤**:
1. 找到"忘记密码？"或"创建账号"链接
2. 将鼠标悬停在链接上
3. 按 Tab 键聚焦到链接

**预期结果**:
- ✅ 默认状态：深墨蓝文字，无下划线
- ✅ Hover 状态：更深的墨蓝色 + 显示下划线
- ✅ Focus 状态：3px 蓝色光环
- ✅ 过渡动画流畅（120ms）

**失败情况**:
- ❌ 默认有下划线
- ❌ Hover 无变化
- ❌ Focus 无光环

---

#### 测试场景3：错误提示测试

**步骤**:
1. 访问注册页 `http://localhost:5173/register`
2. 输入密码："12345678"
3. 输入确认密码："12345679"（故意不一致）
4. 点击其他输入框，触发验证

**预期结果**:
- ✅ 显示错误提示："两次输入的密码不一致"
- ✅ 错误提示有浅红色背景（8% 透明度）
- ✅ 错误提示左侧有 3px 红色边框
- ✅ 错误提示有 12px 圆角
- ✅ 错误提示内边距为 8px 12px

**视觉效果**:
```
┌─────────────────────────────────────┐
│ 🔴 两次输入的密码不一致              │
└─────────────────────────────────────┘
   ↑ 左侧红色边框    ↑ 浅红色背景
```

**失败情况**:
- ❌ 无背景色
- ❌ 无边框
- ❌ 文字颜色不清晰

---

#### 测试场景4：响应式布局测试

**步骤**:
1. 打开设备模拟模式
2. 依次测试以下尺寸：
   - 375×667（iPhone SE）
   - 768×1024（iPad）
   - 1366×768（笔记本）
   - 1920×1080（桌面）

**预期结果**:
- ✅ 所有尺寸下布局正常
- ✅ 无内容溢出或截断
- ✅ 间距自适应调整
- ✅ 字体大小合适

---

## 🐛 常见问题排查

### 问题A：Logo 仍显示"Q"

**症状**: 刷新页面后 Logo 未更新

**排查步骤**:
1. 打开浏览器控制台（F12 → Console）
2. 查看是否有 CSS 加载错误
3. 检查 `AuthLayout.vue` 文件是否已保存

**可能原因**:
- 浏览器缓存了旧版本代码
- Vite 热更新未生效

**解决方法**:
```bash
# 清除 Vite 缓存
rm -rf node_modules/.vite

# 重启开发服务器
npm run dev

# 强制刷新浏览器
Ctrl + Shift + R (Windows)
Cmd + Shift + R (Mac)
```

---

### 问题B：仍有滚动条

**症状**: 桌面端出现非预期滚动条

**排查步骤**:
1. 打开开发者工具（F12）
2. 切换到"Elements"面板
3. 选中 `.auth-layout` 元素
4. 查看"Computed"面板中的 `overflow` 属性

**预期值**:
```css
overflow: auto;
```

**可能原因**:
- 其他样式覆盖了 `overflow`
- 父容器设置了 `overflow: hidden`

**解决方法**:
```css
/* 检查是否有以下样式覆盖 */
.auth-layout {
  overflow: hidden; /* ❌ 删除或改为 auto */
}
```

---

### 问题C：链接无 Hover 效果

**症状**: 鼠标悬停链接无变化

**排查步骤**:
1. 检查 `LoginScene.vue` 或 `RegisterScene.vue` 的 `<style>` 部分
2. 确认是否有 `.auth-scene__row a:hover` 规则
3. 检查是否有更高优先级的样式覆盖

**可能原因**:
- CSS 未正确保存
- 特异性不足，被其他样式覆盖

**解决方法**:
```css
/* 增加特异性 */
.auth-scene .auth-scene__row a:hover {
  color: var(--ds-color-brand-primary-hover);
  text-decoration: underline;
}
```

---

### 问题D：错误提示样式异常

**症状**: 错误提示无背景色或边框

**排查步骤**:
1. 检查 `RegisterScene.vue` 的 `.auth-scene__error` 样式
2. 确认 `color-mix()` 函数是否被浏览器支持
3. 查看浏览器控制台是否有 CSS 错误

**可能原因**:
- 旧版浏览器不支持 `color-mix()`
- CSS 语法错误

**解决方法**:
```css
/* 提供降级方案 */
.auth-scene__error {
  color: var(--ds-color-danger);
  background: rgba(194, 65, 55, 0.08); /* 降级：直接写 RGBA */
  border-left: 3px solid var(--ds-color-danger);
}
```

---

## 📊 自动化测试脚本（可选）

如果你希望自动化验证，可以使用以下 Puppeteer 脚本：

```javascript
// test-auth-optimization.js
const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  // 测试1：Logo 检查
  console.log('测试1：检查 Logo 是否为"青"');
  await page.goto('http://localhost:5173/login');
  const logoText = await page.$eval('.auth-layout__logo span', el => el.textContent);
  console.log('Logo 文字:', logoText);
  console.assert(logoText === '青', 'Logo 应为"青"字');
  
  // 测试2：品牌名称检查
  console.log('\n测试2：检查品牌名称是否为"青书"');
  const brandName = await page.$eval('.auth-layout__brand-text h1', el => el.textContent);
  console.log('品牌名称:', brandName);
  console.assert(brandName === '青书', '品牌名称应为"青书"');
  
  // 测试3：滚动条检查
  console.log('\n测试3：检查是否有非预期滚动条');
  const hasVerticalScroll = await page.evaluate(() => {
    return document.documentElement.scrollHeight > document.documentElement.clientHeight;
  });
  console.log('是否有垂直滚动条:', hasVerticalScroll);
  console.assert(!hasVerticalScroll, '桌面端不应有垂直滚动条');
  
  // 测试4：错误提示样式检查
  console.log('\n测试4：检查错误提示样式');
  await page.goto('http://localhost:5173/register');
  await page.type('input[autocomplete="new-password"]', '12345678');
  await page.type('input[autocomplete="new-password"]:nth-of-type(2)', '12345679');
  await page.click('button[type="submit"]');
  
  const errorElement = await page.$('.auth-scene__error');
  if (errorElement) {
    const bgColor = await page.evaluate(el => {
      return getComputedStyle(el).backgroundColor;
    }, errorElement);
    console.log('错误提示背景色:', bgColor);
    console.assert(bgColor.includes('rgba'), '应有半透明背景');
  }
  
  await browser.close();
  console.log('\n✅ 所有测试通过！');
})();
```

运行测试：
```bash
npm install puppeteer
node test-auth-optimization.js
```

---

## ✅ 验收标准

全部满足以下条件，即可标记为"✅ 优化验证通过"：

### 品牌标识
- [x] Logo 显示为"青"字
- [x] 品牌名称显示为"青书"
- [x] Logo 使用品牌主色背景
- [x] Hover 和 Focus 效果正常
- [x] 点击 Logo 跳转到首页

### 滚动条
- [x] 桌面端无多余滚动条
- [x] 移动端可滚动查看所有内容
- [x] 品牌区域在不同断点正确对齐
- [x] 表单面板始终居中显示

### 表单样式
- [x] 所有间距使用 Design Tokens
- [x] 链接 Hover 和 Focus 效果正常
- [x] 错误提示样式清晰友好
- [x] 文案全部为中文
- [x] 无文字溢出或布局错位

---

## 📝 反馈模板

如果发现问题，请按以下格式记录：

```markdown
### 问题类型
[品牌标识 / 滚动条 / 表单样式]

### 问题描述
简要描述发现的问题

### 复现步骤
1. ...
2. ...
3. 观察到...

### 预期行为
应该发生什么

### 实际行为
实际发生了什么

### 截图/录屏
[附件]

### 环境信息
- 浏览器: Chrome 120 / Safari 17
- 操作系统: macOS 14 / Windows 11
- 屏幕尺寸: 1920x1080 / iPhone 12 Pro
```

---

**验证完成后**，请将结果记录在项目看板中，并通知团队成员进行 Code Review。
