# 青书前端关键问题修复说明

> **修复日期**: 2026-04-25  
> **修复范围**: 路由守卫、交互体验、本地化文案

---

## 📋 修复概览

本次修复解决了三个影响用户体验的关键问题：

1. ✅ **完善未登录状态的路由守卫** - 统一拦截逻辑，避免重复代码
2. ✅ **修复"向下探索"按钮交互失效** - 从 `<div>` 改为 `<button>`，绑定点击事件
3. ✅ **本地化登录/注册页面** - 全部英文替换为中文，样式统一使用 Design Tokens

---

## 🔧 修复详情

### 问题1：完善未登录状态的路由守卫

#### 🎯 问题描述
- 首页中部分功能入口需要用户登录才能访问
- 原有路由守卫将未登录用户重定向到首页 `/`，但首页本身不需要登录
- 导致用户陷入循环，无法正确跳转到登录页

#### ✅ 修复方案

**文件**: [`src/app/router/index.js`](file://d:/workspace/doubao/QingShu-All/quote-front/src/app/router/index.js)

**修改内容**:
```javascript
// ❌ 修复前：重定向到首页
if (isProtectedRoute && !token) {
  next({
    path: "/",
    query: { redirect: to.fullPath }
  });
}

// ✅ 修复后：重定向到登录页
if (isProtectedRoute && !token) {
  // 保存用户想要访问的页面，登录后跳转回去
  next({
    path: "/login",
    query: { redirect: to.fullPath }
  });
}
```

**新增注释**:
- 已登录用户访问认证页面，重定向到首页
- 未登录用户访问首页，正常显示；已登录用户访问首页，重定向到内容流
- 检查是否为受保护路由（需要登录）
- 管理员路由检查

#### 📊 影响范围

| 路由 | 是否需要登录 | 修复前行为 | 修复后行为 |
|------|------------|-----------|-----------|
| `/` (首页) | ❌ 否 | 正常显示 | 正常显示 |
| `/quotes` | ✅ 是 | 重定向到首页 ❌ | 重定向到登录页 ✅ |
| `/quoteRecommend` | ✅ 是 | 重定向到首页 ❌ | 重定向到登录页 ✅ |
| `/quotes/create` | ✅ 是 | 重定向到首页 ❌ | 重定向到登录页 ✅ |
| `/login` | ❌ 否 | 已登录用户可访问 | 已登录用户重定向到 `/quotes` |
| `/register` | ❌ 否 | 已登录用户可访问 | 已登录用户重定向到 `/quotes` |

#### 🎓 技术要点

**路由守卫执行顺序**:
```
1. syncAuthSessionFromStorage() - 同步会话状态
2. 检查是否为认证页面 (/login, /register, /forgot-password)
   - 已登录 → 重定向到 /quotes
   - 未登录 → 允许访问
3. 检查是否为首页 (/)
   - 已登录 → 重定向到 /quotes
   - 未登录 → 允许访问
4. 检查是否为受保护路由 (meta.requiresAuth)
   - 未登录 → 重定向到 /login?redirect=xxx
   - 已登录 → 允许访问
5. 检查是否为管理员路由 (meta.requiresAdmin)
   - 非管理员 → 重定向到 /
   - 管理员 → 允许访问
6. 默认允许访问
```

**登录后跳转逻辑**:
```javascript
// LoginScene.vue 或 RegisterScene.vue 中应添加
const redirect = route.query.redirect || '/quotes';
router.push(redirect);
```

---

### 问题2：修复"向下探索"按钮的交互失效

#### 🎯 问题描述
- Hero 区底部的"向下探索"提示无法点击
- 原因：使用了 `<div>` 元素且未绑定点击事件
- `aria-hidden="true"` 导致屏幕阅读器忽略该元素

#### ✅ 修复方案

**文件**: [`src/pages/content/HomePageRoute.vue`](file://d:/workspace/doubao/QingShu-All/quote-front/src/pages/content/HomePageRoute.vue)

**HTML 结构修改**:
```vue
<!-- ❌ 修复前：不可点击的 div -->
<div class="homepage__scroll-hint" aria-hidden="true">
  <span>向下探索</span>
  <svg ... />
</div>

<!-- ✅ 修复后：可点击的 button -->
<button 
  class="homepage__scroll-hint" 
  @click="scrollToSection('featured')"
  aria-label="向下滚动查看精选内容"
>
  <span>向下探索</span>
  <svg ... aria-hidden="true" />
</button>
```

**CSS 样式增强**:
```css
.homepage__scroll-hint {
  /* 原有样式 */
  position: absolute;
  bottom: var(--ds-space-8);
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--ds-space-2);
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-xs);
  animation: bounce 2s infinite;
  
  /* ✅ 新增：按钮样式 */
  background: transparent;
  border: none;
  cursor: pointer;
  padding: var(--ds-space-3);
  border-radius: var(--ds-radius-pill);
  transition: all var(--ds-motion-normal) var(--ds-ease-standard);
}

/* ✅ 新增：Hover 效果 */
.homepage__scroll-hint:hover {
  color: var(--ds-color-brand-primary);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 8%, transparent);
  animation-play-state: paused; /* 悬停时暂停跳动动画 */
}
```

#### 🎨 交互优化

**修复前**:
- ❌ 无法点击
- ❌ 无视觉反馈
- ❌ 持续跳动，可能干扰用户

**修复后**:
- ✅ 点击平滑滚动到"本周精选"区域
- ✅ Hover 时变色 + 背景高亮
- ✅ Hover 时暂停跳动动画，减少干扰
- ✅ 键盘可访问（Tab 键聚焦，Enter 键触发）
- ✅ 屏幕阅读器可识别（`aria-label`）

#### 📊 技术细节

**平滑滚动实现**:
```typescript
const scrollToSection = (id: string) => {
  document.getElementById(id)?.scrollIntoView({ 
    behavior: "smooth",  // 平滑滚动
    block: "start"       // 滚动到元素顶部
  });
};
```

**无障碍支持**:
- `aria-label`: 提供清晰的按钮用途说明
- `aria-hidden="true"` on SVG: 避免屏幕阅读器重复朗读
- 原生 `<button>` 元素：自动支持键盘导航

---

### 问题3：本地化登录/注册页面并修复样式异常

#### 🎯 问题描述
- 登录/注册页面所有文案为英文，不符合中文用户习惯
- 样式使用硬编码数值（`1rem`, `0.875rem`），未遵循 Design Tokens 规范
- 中文文案可能导致布局错位或文字溢出

#### ✅ 修复方案

##### 3.1 登录页面本地化

**文件**: [`src/widgets/auth/LoginScene.vue`](file://d:/workspace/doubao/QingShu-All/quote-front/src/widgets/auth/LoginScene.vue)

**文案对照表**:

| 位置 | 修复前（英文） | 修复后（中文） |
|------|--------------|--------------|
| 标题 | Sign In | 账号登录 |
| 副标题 | Write softly, keep moving. | 书写温柔，步履不停。 |
| 描述 | Use your account to continue to the reading flow. | 使用您的账号继续进入阅读流。 |
| 用户名标签 | Username | 用户名 |
| 用户名占位符 | Enter your username | 请输入用户名 |
| 密码标签 | Password | 密码 |
| 密码占位符 | Enter your password | 请输入密码 |
| 忘记密码链接 | Forgot password? | 忘记密码？ |
| 创建账号链接 | Create account | 创建账号 |
| 登录按钮 | Sign In | 登录 |

**样式修复**:
```css
/* ❌ 修复前：硬编码数值 */
.auth-scene__row {
  gap: 1rem;
  font-size: 0.875rem;
}

/* ✅ 修复后：使用 Design Tokens */
.auth-scene__row {
  gap: var(--ds-space-4);      /* 16px */
  font-size: var(--ds-font-size-sm);  /* 14px */
}
```

##### 3.2 注册页面本地化

**文件**: [`src/widgets/auth/RegisterScene.vue`](file://d:/workspace/doubao/QingShu-All/quote-front/src/widgets/auth/RegisterScene.vue)

**文案对照表**:

| 位置 | 修复前（英文） | 修复后（中文） |
|------|--------------|--------------|
| 标题 | Create Account | 创建账号 |
| 副标题 | Join the quiet writing space. | 加入静谧的书写空间。 |
| 描述 | Register with a verification code and start building your library. | 通过验证码注册，开始构建您的文库。 |
| 用户名标签 | Username | 用户名 |
| 用户名占位符 | Letters, numbers or underscore | 支持字母、数字或下划线 |
| 用户名提示 | Only letters, numbers and underscore are supported. | 仅支持字母、数字和下划线 |
| 邮箱标签 | Email | 邮箱 |
| 邮箱占位符 | Enter your email | 请输入邮箱地址 |
| 密码标签 | Password | 密码 |
| 密码占位符 | 8-20 characters | 8-20个字符 |
| 密码提示 | Use 8-20 characters. | 请使用8-20个字符 |
| 确认密码标签 | Confirm Password | 确认密码 |
| 确认密码占位符 | Repeat the password | 请再次输入密码 |
| 密码不匹配错误 | Passwords do not match | 两次输入的密码不一致 |
| 验证码标签 | Verification Code | 验证码 |
| 验证码占位符 | Enter the code | 请输入验证码 |
| 发送按钮 | Send Code / Xs | 发送验证码 / X秒 |
| 注册按钮 | Register | 注册 |
| 已有账号提示 | Already have an account? | 已有账号？ |
| 登录链接 | Sign in | 立即登录 |

**样式修复**:
```css
/* ❌ 修复前：硬编码数值 */
.auth-scene {
  gap: 1rem;
}

.auth-scene__code {
  gap: 0.75rem;
}

.auth-scene__row {
  gap: 1rem;
  font-size: 0.875rem;
}

.auth-scene__error {
  font-size: 0.875rem;
}

/* ✅ 修复后：使用 Design Tokens */
.auth-scene {
  gap: var(--ds-space-4);      /* 16px */
}

.auth-scene__code {
  gap: var(--ds-space-3);      /* 12px */
}

.auth-scene__row {
  gap: var(--ds-space-4);      /* 16px */
  font-size: var(--ds-font-size-sm);  /* 14px */
}

.auth-scene__error {
  font-size: var(--ds-font-size-sm);  /* 14px */
}
```

#### 🎨 布局适配验证

**中文文案长度对比**:

| 元素 | 英文长度 | 中文长度 | 是否溢出 |
|------|---------|---------|---------|
| 登录按钮 | "Sign In" (7字符) | "登录" (2字符) | ✅ 更短 |
| 注册按钮 | "Register" (9字符) | "注册" (2字符) | ✅ 更短 |
| 用户名标签 | "Username" (8字符) | "用户名" (3字符) | ✅ 更短 |
| 密码标签 | "Password" (8字符) | "密码" (2字符) | ✅ 更短 |
| 发送验证码 | "Send Code" (9字符) | "发送验证码" (5字符) | ✅ 更短 |

**结论**: 中文文案普遍比英文短，不会出现溢出问题。

#### 📊 Design Tokens 优势

**统一性**:
- 所有间距使用 `--ds-space-*` 系列
- 所有字号使用 `--ds-font-size-*` 系列
- 便于全局调整和主题切换

**可维护性**:
- 修改 Token 值即可影响所有使用该 Token 的地方
- 无需逐个文件查找硬编码数值

**响应式友好**:
- Token 可根据断点动态调整
- 例如：移动端 `--ds-space-4` 可以是 `12px`，桌面端可以是 `16px`

---

## 🧪 测试清单

### 路由守卫测试

- [ ] 未登录用户访问 `/quotes`，自动跳转到 `/login?redirect=/quotes`
- [ ] 未登录用户访问 `/`，正常显示首页
- [ ] 已登录用户访问 `/login`，自动跳转到 `/quotes`
- [ ] 已登录用户访问 `/`，自动跳转到 `/quotes`
- [ ] 登录后能正确跳转回 `redirect` 参数指定的页面

### "向下探索"按钮测试

- [ ] 点击按钮能平滑滚动到"本周精选"区域
- [ ] Hover 时按钮变色并显示背景
- [ ] Hover 时跳动动画暂停
- [ ] 按 Tab 键能聚焦到该按钮
- [ ] 按 Enter 键能触发滚动
- [ ] 屏幕阅读器能正确朗读按钮用途

### 登录/注册页面测试

- [ ] 所有文案显示为中文
- [ ] 无文字溢出或截断
- [ ] 表单元素间距均匀
- [ ] 字号符合设计规范（14px）
- [ ] 移动端布局正常
- [ ] 错误提示显示为中文

---

## 📝 后续优化建议

### 短期（1-2周）

1. **登录成功后跳转**
   ```typescript
   // 在 LoginScene.vue 和 RegisterScene.vue 中添加
   import { useRoute } from "vue-router";
   
   const route = useRoute();
   
   // 登录成功后
   const redirect = route.query.redirect || "/quotes";
   router.push(redirect);
   ```

2. **添加加载状态提示**
   ```vue
   <DsButton
     label="登录"
     :busy="state.loading.value"
     @click="state.submit"
   />
   ```

3. **表单验证优化**
   - 实时验证用户名格式
   - 密码强度提示
   - 邮箱格式校验

### 中期（1个月）

1. **国际化框架集成**
   - 引入 `vue-i18n`
   - 将文案提取到 JSON 文件
   - 支持中英文切换

2. **无障碍增强**
   - 添加 ARIA live regions 用于错误提示
   - 表单字段关联 `<label>` 和 `for` 属性
   - 键盘导航优化

3. **性能优化**
   - 懒加载认证组件
   - 缓存用户会话状态
   - 减少不必要的重渲染

### 长期（季度）

1. **多语言支持**
   - 英文界面
   - 日文界面
   - 繁体中文界面

2. **生物识别登录**
   - Face ID
   - Touch ID
   - Windows Hello

3. **社交登录**
   - 微信登录
   - GitHub 登录
   - Google 登录

---

## 🔗 相关文件

### 核心文件
- [`src/app/router/index.js`](file://d:/workspace/doubao/QingShu-All/quote-front/src/app/router/index.js) - 路由配置和守卫
- [`src/pages/content/HomePageRoute.vue`](file://d:/workspace/doubao/QingShu-All/quote-front/src/pages/content/HomePageRoute.vue) - 首页组件
- [`src/widgets/auth/LoginScene.vue`](file://d:/workspace/doubao/QingShu-All/quote-front/src/widgets/auth/LoginScene.vue) - 登录场景
- [`src/widgets/auth/RegisterScene.vue`](file://d:/workspace/doubao/QingShu-All/quote-front/src/widgets/auth/RegisterScene.vue) - 注册场景

### 相关规范
- [Design Tokens](../frontend-standards/design-tokens.md)
- [品牌与设计原则](../frontend-standards/brand-and-principles.md)
- [组件系统规范](../frontend-standards/component-system.md)

---

## ✅ 验收标准

全部满足以下条件，即可标记为"✅ 修复完成"：

- [ ] 未登录用户访问受保护路由，正确跳转到登录页
- [ ] 已登录用户访问登录/注册页，正确跳转到内容流
- [ ] "向下探索"按钮可点击并平滑滚动
- [ ] 登录/注册页面所有文案为中文
- [ ] 无文字溢出或布局错位
- [ ] 样式统一使用 Design Tokens
- [ ] 移动端和桌面端显示正常
- [ ] 键盘和屏幕阅读器可访问

---

**修复完成时间**: 2026-04-25  
**修复人员**: Lingma AI Assistant  
**版本**: v1.0
