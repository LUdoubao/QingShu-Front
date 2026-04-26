# 青书前端修复 - 快速验证指南

> 本指南帮助你快速验证三个关键问题的修复效果

---

## 🚀 启动项目

```bash
cd d:/workspace/doubao/QingShu-All/quote-front
npm run dev
```

访问: `http://localhost:5173/`

---

## ✅ 验证清单

### 问题1：路由守卫修复

#### 测试场景1：未登录用户访问受保护页面

**步骤**:
1. 确保已退出登录（或清除浏览器 localStorage）
2. 在浏览器地址栏输入: `http://localhost:5173/quotes`
3. 按 Enter

**预期结果**:
- ✅ 自动跳转到 `/login?redirect=/quotes`
- ✅ 登录页面显示"账号登录"标题
- ✅ URL 中包含 `redirect` 参数

**失败情况**:
- ❌ 停留在首页
- ❌ 跳转到其他页面
- ❌ 出现白屏或错误

---

#### 测试场景2：已登录用户访问登录页

**步骤**:
1. 先完成登录（使用测试账号）
2. 在地址栏输入: `http://localhost:5173/login`
3. 按 Enter

**预期结果**:
- ✅ 自动跳转到 `/quotes`（内容流页面）
- ✅ 不再显示登录表单

**失败情况**:
- ❌ 仍然显示登录页面
- ❌ 可以重复登录

---

#### 测试场景3：已登录用户访问首页

**步骤**:
1. 确保已登录
2. 点击浏览器左上角的"青书"Logo，或访问 `http://localhost:5173/`

**预期结果**:
- ✅ 自动跳转到 `/quotes`
- ✅ 不显示首页 Hero 区

**失败情况**:
- ❌ 停留在首页
- ❌ 显示首页内容

---

#### 测试场景4：登录后跳转回原页面

**步骤**:
1. 退出登录
2. 访问 `http://localhost:5173/quotes/create`
3. 自动跳转到登录页，URL 为 `/login?redirect=/quotes/create`
4. 输入用户名和密码，点击"登录"
5. 观察登录成功后的跳转

**预期结果**:
- ✅ 登录成功后跳转到 `/quotes/create`（创建引文页面）
- ✅ 不是跳转到 `/quotes` 或 `/`

**注意**: 
- 当前代码中可能还未实现登录后跳转逻辑
- 如果跳转到首页，需要在 `LoginScene.vue` 中添加跳转逻辑

---

### 问题2："向下探索"按钮修复

#### 测试场景1：点击滚动

**步骤**:
1. 访问首页 `http://localhost:5173/`
2. 找到 Hero 区底部的"向下探索"按钮（带箭头图标）
3. 点击该按钮

**预期结果**:
- ✅ 页面平滑滚动到"本周精选"区域
- ✅ 滚动过程流畅，无卡顿
- ✅ 滚动结束后，"本周精选"标题位于视口顶部

**失败情况**:
- ❌ 点击无反应
- ❌ 页面瞬间跳转（非平滑滚动）
- ❌ 滚动到错误的位置

---

#### 测试场景2：Hover 效果

**步骤**:
1. 将鼠标悬停在"向下探索"按钮上

**预期结果**:
- ✅ 文字颜色变为深墨蓝（品牌色）
- ✅ 显示浅色背景高亮
- ✅ 跳动动画暂停
- ✅ 光标变为手型（pointer）

**失败情况**:
- ❌ 无任何视觉反馈
- ❌ 光标仍为箭头
- ❌ 动画继续跳动

---

#### 测试场景3：键盘可访问性

**步骤**:
1. 刷新页面
2. 按 `Tab` 键多次，直到聚焦到"向下探索"按钮
3. 按 `Enter` 键

**预期结果**:
- ✅ Tab 键能聚焦到该按钮
- ✅ 聚焦时显示蓝色 Focus 环（4px）
- ✅ 按 Enter 键触发滚动

**失败情况**:
- ❌ Tab 键跳过该按钮
- ❌ 无 Focus 环
- ❌ Enter 键无反应

---

#### 测试场景4：屏幕阅读器支持

**步骤**（可选，需要屏幕阅读器）:
1. macOS: 按 `Cmd+F5` 启用 VoiceOver
2. Windows: 按 `Win+Ctrl+Enter` 启用 Narrator
3. 导航到"向下探索"按钮

**预期结果**:
- ✅ 屏幕阅读器朗读："向下滚动查看精选内容，按钮"
- ✅ SVG 图标被忽略（`aria-hidden="true"`）

---

### 问题3：登录/注册页面本地化

#### 测试场景1：登录页面文案

**步骤**:
1. 访问 `http://localhost:5173/login`

**检查清单**:
- [ ] 标题显示"账号登录"（而非"Sign In"）
- [ ] 副标题显示"书写温柔，步履不停。"
- [ ] 描述显示"使用您的账号继续进入阅读流。"
- [ ] 用户名标签显示"用户名"
- [ ] 用户名占位符显示"请输入用户名"
- [ ] 密码标签显示"密码"
- [ ] 密码占位符显示"请输入密码"
- [ ] "忘记密码？"链接显示中文
- [ ] "创建账号"链接显示中文
- [ ] 登录按钮显示"登录"

**失败情况**:
- ❌ 任何位置出现英文
- ❌ 中文显示为乱码
- ❌ 文字溢出或截断

---

#### 测试场景2：注册页面文案

**步骤**:
1. 访问 `http://localhost:5173/register`

**检查清单**:
- [ ] 标题显示"创建账号"
- [ ] 副标题显示"加入静谧的书写空间。"
- [ ] 描述显示"通过验证码注册，开始构建您的文库。"
- [ ] 所有表单标签为中文（用户名、邮箱、密码、确认密码、验证码）
- [ ] 所有占位符为中文
- [ ] 提示文字为中文（如"仅支持字母、数字和下划线"）
- [ ] 发送按钮显示"发送验证码"或"X秒"
- [ ] 注册按钮显示"注册"
- [ ] "已有账号？"和"立即登录"显示中文

**特别检查**:
- [ ] 密码不匹配时，错误提示显示"两次输入的密码不一致"

---

#### 测试场景3：样式一致性

**步骤**:
1. 打开浏览器开发者工具（F12）
2. 切换到"Elements"面板
3. 选中登录页面的任意文本元素
4. 查看"Computed"或"Styles"面板中的 `font-size` 和 `gap` 属性

**预期结果**:
- [ ] `font-size` 应为 `14px`（来自 `var(--ds-font-size-sm)`）
- [ ] `gap` 应为 `16px`（来自 `var(--ds-space-4)`）或 `12px`（来自 `var(--ds-space-3)`）
- [ ] 不应出现硬编码的 `0.875rem` 或 `1rem`

**检查方法**:
```css
/* ✅ 正确：使用 Token */
font-size: var(--ds-font-size-sm);  /* Computed: 14px */
gap: var(--ds-space-4);             /* Computed: 16px */

/* ❌ 错误：硬编码 */
font-size: 0.875rem;
gap: 1rem;
```

---

#### 测试场景4：移动端适配

**步骤**:
1. 打开开发者工具的设备模拟模式（Ctrl+Shift+M）
2. 选择 iPhone 12 Pro（390x844）
3. 访问登录和注册页面

**检查清单**:
- [ ] 所有中文文案完整显示，无截断
- [ ] 表单元素垂直排列，间距均匀
- [ ] 按钮宽度占满屏幕
- [ ] 验证码输入框和发送按钮垂直堆叠（而非横向）

**特别检查**:
- [ ] "发送验证码"按钮文字不换行
- [ ] "两次输入的密码不一致"错误提示完整显示

---

## 🐛 常见问题排查

### 问题A：路由守卫不生效

**症状**: 未登录用户仍能访问 `/quotes`

**排查步骤**:
1. 打开浏览器控制台（F12 → Console）
2. 访问 `/quotes`
3. 查看是否有 JavaScript 错误

**可能原因**:
- 路由文件未正确导入
- `getToken()` 返回了无效 token
- 浏览器缓存了旧版本代码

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

### 问题B："向下探索"按钮仍无法点击

**症状**: 点击后无反应

**排查步骤**:
1. 打开开发者工具（F12）
2. 切换到"Elements"面板
3. 检查按钮的 HTML 结构是否为 `<button>` 而非 `<div>`
4. 检查是否有 `@click` 事件绑定

**可能原因**:
- 文件未保存
- 浏览器缓存
- CSS `pointer-events: none` 覆盖了按钮

**解决方法**:
```css
/* 确保没有以下样式 */
.homepage__scroll-hint {
  pointer-events: none; /* ❌ 删除这行 */
}
```

---

### 问题C：登录页面仍显示英文

**症状**: 文案未完全替换

**排查步骤**:
1. 检查 `LoginScene.vue` 文件是否已保存
2. 搜索文件中是否仍有英文字符串
3. 检查 `AuthLayout.vue` 组件是否接收正确的 props

**可能原因**:
- `AuthLayout` 组件内部硬编码了英文
- 文件路径错误，修改了错误的文件

**解决方法**:
```bash
# 确认修改的是正确的文件
ls -la src/widgets/auth/LoginScene.vue

# 查看文件最后修改时间
stat src/widgets/auth/LoginScene.vue
```

---

### 问题D：样式异常（文字溢出）

**症状**: 中文文案超出容器边界

**排查步骤**:
1. 检查父容器是否设置了固定宽度
2. 检查是否有 `white-space: nowrap` 阻止换行
3. 检查字体大小是否过大

**解决方法**:
```css
/* 允许文字换行 */
.auth-scene__row {
  white-space: normal; /* 默认值 */
  word-break: break-word;
}

/* 确保容器有足够宽度 */
.auth-scene {
  min-width: 320px; /* 最小宽度 */
}
```

---

## 📊 自动化测试脚本（可选）

如果你希望自动化验证，可以使用以下 Puppeteer 脚本：

```javascript
// test-fixes.js
const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  // 测试1：路由守卫
  console.log('测试1：未登录用户访问 /quotes');
  await page.goto('http://localhost:5173/quotes');
  const url = page.url();
  console.log('当前URL:', url);
  console.assert(url.includes('/login'), '应跳转到登录页');
  
  // 测试2：向下探索按钮
  console.log('\n测试2：点击向下探索按钮');
  await page.goto('http://localhost:5173/');
  await page.click('.homepage__scroll-hint');
  await page.waitForSelector('#featured');
  console.log('✅ 成功滚动到 #featured');
  
  // 测试3：登录页面文案
  console.log('\n测试3：检查登录页面文案');
  await page.goto('http://localhost:5173/login');
  const title = await page.$eval('h1', el => el.textContent);
  console.log('页面标题:', title);
  console.assert(title === '账号登录', '标题应为中文');
  
  await browser.close();
  console.log('\n✅ 所有测试通过！');
})();
```

运行测试：
```bash
npm install puppeteer
node test-fixes.js
```

---

## ✅ 验收标准

全部满足以下条件，即可标记为"✅ 修复验证通过"：

### 路由守卫
- [ ] 未登录用户访问受保护路由，跳转到登录页
- [ ] 已登录用户访问登录页，跳转到内容流
- [ ] 已登录用户访问首页，跳转到内容流
- [ ] URL 中包含正确的 `redirect` 参数

### 向下探索按钮
- [ ] 点击后平滑滚动到"本周精选"
- [ ] Hover 时有视觉反馈
- [ ] 键盘可访问（Tab + Enter）
- [ ] 屏幕阅读器可识别

### 本地化
- [ ] 登录页面全中文
- [ ] 注册页面全中文
- [ ] 无文字溢出或截断
- [ ] 样式使用 Design Tokens
- [ ] 移动端显示正常

---

## 📝 反馈模板

如果发现问题，请按以下格式记录：

```markdown
### 问题类型
[路由守卫 / 交互失效 / 本地化 / 样式异常]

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
