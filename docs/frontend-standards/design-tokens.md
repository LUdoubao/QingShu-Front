# Design Token 规范

## 1. 目标
所有后续 UI 优化和新需求开发，必须优先基于 token 体系，而不是在页面里继续散落硬编码色值、圆角、阴影、间距和动效参数。

## 2. 命名规则
- 命名前缀统一：`--ds-`
- 层次结构：
  - 基础 token：`--ds-space-4`
  - 语义 token：`--ds-color-bg-surface`
  - 组件消费 token：由组件内部映射，不直接扩散到业务页面
- 主题切换方式：
  - `data-ui-theme="content"`
  - `data-ui-theme="workspace"`

## 3. 颜色 token

### 3.1 语义色命名

| 分类 | Token |
| --- | --- |
| 背景 | `--ds-color-bg-app`、`--ds-color-bg-surface`、`--ds-color-bg-elevated`、`--ds-color-bg-muted`、`--ds-color-bg-overlay` |
| 文本 | `--ds-color-text-primary`、`--ds-color-text-secondary`、`--ds-color-text-muted`、`--ds-color-text-inverse` |
| 边框 | `--ds-color-border-default`、`--ds-color-border-strong` |
| 品牌 | `--ds-color-brand-primary`、`--ds-color-brand-primary-hover`、`--ds-color-brand-secondary`、`--ds-color-brand-secondary-hover` |
| 状态 | `--ds-color-success`、`--ds-color-warning`、`--ds-color-danger`、`--ds-color-info` |
| 焦点 | `--ds-color-focus-ring` |

### 3.2 `content` 主题基准

| Token | 建议值 |
| --- | --- |
| `--ds-color-bg-app` | `#f7f5ef` |
| `--ds-color-bg-surface` | `#ffffff` |
| `--ds-color-text-primary` | `#172033` |
| `--ds-color-text-secondary` | `#42506a` |
| `--ds-color-border-default` | `#dfd7c8` |
| `--ds-color-brand-primary` | `#234f7d` |
| `--ds-color-brand-secondary` | `#b07b2d` |

### 3.3 `workspace` 主题基准

| Token | 建议值 |
| --- | --- |
| `--ds-color-bg-app` | `#f4f7fb` |
| `--ds-color-bg-surface` | `#ffffff` |
| `--ds-color-text-primary` | `#0f172a` |
| `--ds-color-text-secondary` | `#334155` |
| `--ds-color-border-default` | `#d9e2ec` |
| `--ds-color-brand-primary` | `#2563eb` |
| `--ds-color-brand-secondary` | `#0f3d73` |

## 4. 字体与排版 token

### 4.1 字体策略

| Token | 角色 |
| --- | --- |
| `--ds-font-family-body` | 页面正文、表单、列表、导航 |
| `--ds-font-family-display` | 首页、专题标题、品牌标题 |
| `--ds-font-family-mono` | 编号、统计数值、代码示例 |

### 4.2 字号阶梯

| Token | 建议尺寸 | 用途 |
| --- | --- | --- |
| `--ds-font-size-xs` | 12px | 辅助文案、标签 |
| `--ds-font-size-sm` | 14px | 表单说明、按钮、小标题 |
| `--ds-font-size-md` | 16px | 正文默认字号 |
| `--ds-font-size-lg` | 18px | 卡片标题、次级页标题 |
| `--ds-font-size-xl` | 20px | 页面标题 |
| `--ds-font-size-2xl` | 24px | 重点标题 |
| `--ds-font-size-3xl` | 30px | 数据大数字、模块大标题 |
| `--ds-font-size-4xl` | 36px | 品牌页主标题 |

### 4.3 行高

| Token | 建议值 | 用途 |
| --- | --- | --- |
| `--ds-line-height-sm` | 1.4 | 标签、辅助文本 |
| `--ds-line-height-md` | 1.6 | 默认正文和表单说明 |
| `--ds-line-height-lg` | 1.8 | 内容正文、详情阅读区 |

## 5. 间距 token

| Token | 尺寸 |
| --- | --- |
| `--ds-space-1` | 4px |
| `--ds-space-2` | 8px |
| `--ds-space-3` | 12px |
| `--ds-space-4` | 16px |
| `--ds-space-5` | 20px |
| `--ds-space-6` | 24px |
| `--ds-space-8` | 32px |
| `--ds-space-10` | 40px |
| `--ds-space-12` | 48px |
| `--ds-space-16` | 64px |

使用规则：
- 页面区块默认使用 `24 / 32 / 48` 这三档。
- 卡片内部默认使用 `12 / 16 / 20`。
- 表单项垂直间距默认使用 `12 / 16`。
- 列表项紧凑版允许 `8 / 12`。

## 6. 圆角 token

| Token | 尺寸 | 用途 |
| --- | --- | --- |
| `--ds-radius-sm` | 8px | 小标签、小控件 |
| `--ds-radius-md` | 12px | 输入框、小卡片 |
| `--ds-radius-lg` | 16px | 普通卡片、面板 |
| `--ds-radius-xl` | 24px | 主卡片、首页模块 |
| `--ds-radius-2xl` | 32px | 品牌感容器 |
| `--ds-radius-pill` | 999px | 按钮、筛选标签、胶囊标签 |

## 7. 阴影 token

| Token | 用途 |
| --- | --- |
| `--ds-shadow-sm` | 默认卡片、轻浮层 |
| `--ds-shadow-md` | hover 卡片、抽屉、搜索面板 |
| `--ds-shadow-lg` | 对话框、品牌型重点模块 |

## 8. 动效 token

| Token | 建议值 |
| --- | --- |
| `--ds-motion-fast` | `120ms` |
| `--ds-motion-normal` | `180ms` |
| `--ds-motion-slow` | `280ms` |
| `--ds-ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` |

## 9. 断点 token

| Token | 宽度 | 用途 |
| --- | --- | --- |
| `sm` | 640 | 大屏手机 / 小平板 |
| `md` | 768 | 平板与桌面临界 |
| `lg` | 1024 | 标准桌面布局起点 |
| `xl` | 1280 | 大桌面 |
| `xxl` | 1440 | 工作台宽屏布局 |

策略：
- `content` 模板以 `md / lg` 为主要切换点。
- `workspace` 模板以 `lg` 为桌面壳层开启点。

## 10. z-index 规则

| 层级 | 建议值 | 说明 |
| --- | --- | --- |
| nav | 40 | 顶部导航、底部导航 |
| dropdown | 50 | 下拉、搜索面板 |
| drawer | 60 | 抽屉与侧滑层 |
| modal | 70 | 模态框 |
| toast | 80 | 顶层提示 |

## 11. 状态色使用规则
- 成功：仅用于成功反馈、完成状态、增长正向态。
- 警告：用于待处理、草稿、审核中、弱提示。
- 危险：用于删除、不可逆操作、错误、驳回。
- 信息：用于搜索、筛选、默认功能强调。

禁止：
- 同一页面同时出现 5 种以上高饱和状态色。
- 使用状态色承担品牌色职责。

## 12. 使用禁令
- 禁止在新页面中继续大量使用硬编码色值作为视觉基线。
- 禁止每个组件自己定义一套按钮、输入框、卡片阴影标准。
- 禁止一个页面内同时混用多套圆角和阴影风格。
