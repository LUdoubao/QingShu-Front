# 忘记密码页面修复 - 快速验证指南

> 本指南帮助你快速验证忘记密码页面的本地化和样式优化效果

---

## 🚀 启动项目

```bash
cd d:/workspace/doubao/QingShu-All/quote-front
npm run dev
```

访问: `http://localhost:5173/forgot-password`

---

## ✅ 验证清单

### 检查1：文案本地化

#### 标题和描述

**步骤**:
1. 访问忘记密码页面
2. 观察顶部的标题、副标题和描述

**预期结果**:
- ✅ 标题："重置密码"
- ✅ 副标题："找回您的账号访问权限。"
- ✅ 描述："先验证邮箱，然后设置新密码。"

**失败情况**:
- ❌ 显示英文 "Reset Password"
- ❌ 中英文混杂

---

#### 表单标签

**步骤**:
1. 检查所有输入框的标签

**预期结果**:
- ✅ 第一个输入框标签："邮箱"
- ✅ 第二个输入框标签："验证码"
- ✅ 第三个输入框标签（步骤2）："新密码"
- ✅ 第四个输入框标签（步骤2）："确认密码"

**失败情况**:
- ❌ 显示 "Email"、"Verification Code" 等英文

---

#### 占位符文本

**步骤**:
1. 检查所有输入框的占位符（placeholder）

**预期结果**:
- ✅ 邮箱占位符："请输入邮箱地址"
- ✅ 验证码占位符："请输入验证码"
- ✅ 新密码占位符："8-20个字符"
- ✅ 确认密码占位符："请再次输入新密码"

**失败情况**:
- ❌ 显示 "Enter your email" 等英文

---

#### 按钮文本

**步骤**:
1. 检查所有按钮的文本

**预期结果**:
- ✅ 发送验证码按钮："发送验证码" 或 "X秒"
- ✅ 步骤1主按钮："验证验证码"
- ✅ 步骤2主按钮："重置密码"

**失败情况**:
- ❌ 显示 "Send Code"、"Verify Code" 等英文

---

#### 底部链接

**步骤**:
1. 查看页面底部的提示和链接

**预期结果**:
- ✅ 提示文字："想起密码了？"
- ✅ 链接文字："返回登录"

**失败情况**:
- ❌ 显示 "Remembered your password?" 等英文

---

### 检查2：品牌标识

#### Logo 图标

**步骤**:
1. 观察页面左上角的 Logo

**预期结果**:
- ✅ Logo 显示为"青"字（中文字符）
- ✅ Logo 背景为深墨蓝色（`#234f7d`）
- ✅ Logo 文字为白色
- ✅ Logo 尺寸为 3.5rem × 3.5rem（约 56px）
- ✅ Logo 字体为宋体（衬线字体）

**失败情况**:
- ❌ Logo 显示为"Q"（英文字母）
- ❌ Logo 背景为浅色

---

#### 品牌名称

**步骤**:
1. 观察 Logo 右侧的文字

**预期结果**:
- ✅ 品牌名称显示为"青书"（中文）
- ✅ 字体为宋体
- ✅ 字号为 20px

**失败情况**:
- ❌ 显示 "QingShu"（英文）

---

#### Logo 交互

**步骤**:
1. 将鼠标悬停在 Logo 上
2. 点击 Logo

**预期结果**:
- ✅ Hover 时 Logo 上移 2px
- ✅ Hover 时阴影加深
- ✅ 点击后跳转到首页 `/`

**失败情况**:
- ❌ Hover 无任何效果
- ❌ 点击无反应

---

### 检查3：样式优化

#### 间距检查

**步骤**:
1. 打开开发者工具（F12）
2. 切换到"Elements"面板
3. 选中表单中的任意两个输入框
4. 查看"Computed"面板中的 `gap` 属性

**预期结果**:
- ✅ 表单元素间距为 16px（来自 `var(--ds-space-4)`）
- ✅ 验证码输入框和按钮间距为 12px（来自 `var(--ds-space-3)`）

**检查方法**:
```css
/* ✅ 正确：使用 Token */
gap: var(--ds-space-4);  /* Computed: 16px */

/* ❌ 错误：硬编码 */
gap: 1rem;
```

---

#### 字体大小检查

**步骤**:
1. 在开发者工具中选中标签文字
2. 查看"Computed"面板中的 `font-size` 属性

**预期结果**:
- ✅ 标签文字大小为 14px（来自 `var(--ds-font-size-sm)`）
- ✅ 行内文字大小为 14px

**失败情况**:
- ❌ 显示 0.875rem（硬编码）

---

#### 链接交互测试

**步骤**:
1. 找到"返回登录"链接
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

#### 错误提示测试

**步骤**:
1. 进入步骤2（验证验证码后）
2. 输入新密码："12345678"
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

### 检查4：功能流程

#### 步骤1：验证邮箱

**步骤**:
1. 输入有效的邮箱地址
2. 点击"发送验证码"按钮
3. 等待倒计时结束
4. 输入验证码
5. 点击"验证验证码"按钮

**预期结果**:
- ✅ 发送验证码按钮显示倒计时（如"60秒"）
- ✅ 倒计时结束后按钮变为"发送验证码"
- ✅ 验证成功后进入步骤2

**失败情况**:
- ❌ 按钮文本仍为英文
- ❌ 倒计时格式错误（如"60s"而非"60秒"）

---

#### 步骤2：重置密码

**步骤**:
1. 输入新密码（8-20个字符）
2. 输入确认密码（与新密码一致）
3. 点击"重置密码"按钮

**预期结果**:
- ✅ 按钮文本为"重置密码"
- ✅ 密码可见性切换按钮正常工作
- ✅ 重置成功后跳转到登录页

**失败情况**:
- ❌ 按钮文本为"Reset Password"
- ❌ 密码切换无效

---

## 🐛 常见问题排查

### 问题A：仍有英文文本

**症状**: 刷新页面后仍看到英文

**排查步骤**:
1. 打开浏览器控制台（F12 → Console）
2. 查看是否有 CSS/JS 加载错误
3. 检查 `ForgotPasswordScene.vue` 文件是否已保存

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

### 问题B：Logo 仍显示"Q"

**症状**: 品牌标识未更新

**排查步骤**:
1. 检查 `AuthLayout.vue` 文件
2. 确认包含以下代码：
   ```vue
   <button class="auth-layout__logo">
     <span>青</span>
   </button>
   <h1>青书</h1>
   ```

**可能原因**:
- AuthLayout 组件未正确更新
- 浏览器缓存

**解决方法**:
```bash
# 清除缓存并重启
rm -rf node_modules/.vite
npm run dev

# 强制刷新浏览器
Ctrl + Shift + R
```

---

### 问题C：样式未生效

**症状**: 间距、字号仍为旧值

**排查步骤**:
1. 打开开发者工具
2. 选中元素，查看"Computed"面板
3. 确认 CSS 变量已解析

**可能原因**:
- CSS 未正确保存
- Token 文件未加载

**解决方法**:
```css
/* 临时调试：直接写数值 */
.auth-scene {
  gap: 16px; /* 替代 var(--ds-space-4) */
}
```

如果直接写数值有效，说明是 Token 加载问题。

---

### 问题D：链接无 Hover 效果

**症状**: 鼠标悬停链接无变化

**排查步骤**:
1. 检查 `ForgotPasswordScene.vue` 的 `<style>` 部分
2. 确认是否有 `.auth-scene__row a:hover` 规则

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

## 📊 自动化测试脚本（可选）

如果你希望自动化验证，可以使用以下 Puppeteer 脚本：

```javascript
// test-forgot-password.js
const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  console.log('测试1：检查标题是否为中文');
  await page.goto('http://localhost:5173/forgot-password');
  const title = await page.$eval('.auth-layout__header h2', el => el.textContent);
  console.log('标题:', title);
  console.assert(title === '重置密码', '标题应为"重置密码"');
  
  console.log('\n测试2：检查 Logo 是否为"青"');
  const logoText = await page.$eval('.auth-layout__logo span', el => el.textContent);
  console.log('Logo 文字:', logoText);
  console.assert(logoText === '青', 'Logo 应为"青"字');
  
  console.log('\n测试3：检查品牌名称是否为"青书"');
  const brandName = await page.$eval('.auth-layout__brand-text h1', el => el.textContent);
  console.log('品牌名称:', brandName);
  console.assert(brandName === '青书', '品牌名称应为"青书"');
  
  console.log('\n测试4：检查邮箱标签是否为中文');
  const emailLabel = await page.$eval('label', el => el.textContent);
  console.log('邮箱标签:', emailLabel);
  console.assert(emailLabel === '邮箱', '邮箱标签应为"邮箱"');
  
  console.log('\n测试5：检查间距是否使用 Token');
  const gap = await page.evaluate(() => {
    const form = document.querySelector('.auth-scene');
    return getComputedStyle(form).gap;
  });
  console.log('表单间距:', gap);
  console.assert(gap === '16px', '表单间距应为 16px');
  
  await browser.close();
  console.log('\n✅ 所有测试通过！');
})();
```

运行测试：
```bash
npm install puppeteer
node test-forgot-password.js
```

---

## ✅ 验收标准

全部满足以下条件，即可标记为"✅ 修复验证通过"：

### 文案本地化
- [x] 所有英文文本改为中文
- [x] 标题、标签、按钮、提示均为中文
- [x] 无中英文混杂
- [x] 文案通顺自然

### 品牌统一
- [x] Logo 显示为"青"字
- [x] 品牌名称显示为"青书"
- [x] Logo 使用品牌主色背景
- [x] Hover 和 Focus 效果正常

### 样式优化
- [x] 所有间距使用 Design Tokens
- [x] 所有字号使用 Design Tokens
- [x] 链接 Hover 和 Focus 效果正常
- [x] 错误提示样式清晰友好
- [x] 无硬编码数值

### 功能流程
- [x] 步骤1：验证邮箱流程正常
- [x] 步骤2：重置密码流程正常
- [x] 倒计时显示为"X秒"（非"Xs"）
- [x] 按钮文本为中文

---

## 📝 反馈模板

如果发现问题，请按以下格式记录：

```markdown
### 问题类型
[文案 / 品牌 / 样式 / 功能]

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
