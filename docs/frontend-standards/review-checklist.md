# 评审 Checklist 与开发完成定义

## 1. 设计评审 Checklist
- 页面是否已明确归类为 `content` 或 `workspace`
- 页面是否使用统一模板，而不是自由拼装
- 是否使用 design token，而不是硬编码视觉参数
- 状态色是否符合语义，不滥用品牌色
- 移动端是否有明确策略
- 文本层级、按钮主次、信息分组是否清晰

## 2. 前端实现 Checklist
- 新组件是否明确所属层级：primitives / patterns / widgets / pages
- 新状态是否正确归属到局部状态、Pinia 或 Vuex 遗留层
- 页面是否避免直接操作底层 Axios client
- 组件是否支持必要状态：loading / disabled / error
- 是否避免重复复制大段 class 串
- 是否避免新增无语义文件命名

## 3. 页面完成定义
每个页面上线前必须满足：
1. 有模板归属
2. 有完整加载状态
3. 有空态
4. 有错误态
5. 有无权限态或权限处理逻辑
6. 有移动端适配策略
7. 有成功/失败操作反馈
8. API 调用不直接裸露在模板层

## 4. 新组件完成定义
每个新公共组件必须满足：
1. 说明所属层级
2. 说明复用范围
3. 使用 token 驱动
4. 支持基础状态
5. 有示例代码或演示清单说明

## 5. 代码评审特别关注
- 是否把页面逻辑继续堆进 `pages`
- 是否直接新增 Vuex 模块
- 是否在用户端页面直接裸用 Element Plus 作为最终视觉
- 是否又引入了新的局部色系
- 是否破坏 PC / Mobile 既有体验

## 6. 智能体执行 Checklist
智能体提交 UI 相关改动时，说明中必须包含：
- 页面模板选型
- 组件新增/复用清单
- 状态归属
- API 归属
- 是否新增 token
- 是否涉及旧组件迁移

## 7. Stage 6 Override
- 新状态是否正确归属到局部状态或 Pinia；Vuex 不再是允许的默认选项。
- 是否重新引入了 `vuex`、`vuex-persistedstate`、`useLegacyChatStore` 或根 `@/store` 默认 store。
- 聊天相关改动是否继续落在 `features/chat-session/useDialogChatStore.ts`，而不是重新分散到页面或遗留桥接层。
