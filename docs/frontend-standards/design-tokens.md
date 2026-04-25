# Design Tokens 规范

## 1. 文档角色
- 本文档维护 QingShu UI 的 token 字典、命名方式、运行时载体与使用边界。
- 组件状态、页面模式和完整视觉决策以 [ui-engineering-standard.md](./ui-engineering-standard.md) 为准；本文件只提供 token 层面的“字典 + 数值基线”。
- 运行时源文件：
  - `src/design-system/tokens.css`
  - `src/design-system/tokens.ts`

## 2. 主题与色彩方案维度
- 主题维度：
  - `data-ui-theme="content"`
  - `data-ui-theme="workspace"`
- 色彩方案维度：
  - `data-ui-color-scheme="light"`
  - `data-ui-color-scheme="dark"`（预留）

规则：
- 主题切换和深色模式都必须复用同一套语义 token 名称。
- 禁止页面自行声明 `--content-*`、`--workspace-*` 私有变量。
- dark mode 本轮只做 token 预留与使用规则，不要求产品立即提供深色主题开关。

## 3. 命名规则
- 前缀统一：`--ds-`
- 基础 token：
  - `--ds-space-*`
  - `--ds-radius-*`
  - `--ds-motion-*`
- 语义 token：
  - `--ds-color-bg-*`
  - `--ds-color-text-*`
  - `--ds-color-border-*`
  - `--ds-color-brand-*`
- 布局 token：
  - `--ds-layout-*`
  - `--ds-grid-*`

## 4. 色彩字典

### 4.1 语义色命名
| 分类 | Token |
| --- | --- |
| 背景 | `--ds-color-bg-app`、`--ds-color-bg-surface`、`--ds-color-bg-elevated`、`--ds-color-bg-muted`、`--ds-color-bg-overlay` |
| 文本 | `--ds-color-text-primary`、`--ds-color-text-secondary`、`--ds-color-text-muted`、`--ds-color-text-inverse` |
| 边框 | `--ds-color-border-default`、`--ds-color-border-strong` |
| 品牌 | `--ds-color-brand-primary`、`--ds-color-brand-primary-hover`、`--ds-color-brand-secondary`、`--ds-color-brand-secondary-hover` |
| 状态 | `--ds-color-success`、`--ds-color-warning`、`--ds-color-danger`、`--ds-color-info` |
| 焦点 | `--ds-color-focus-ring` |

### 4.2 `content` / `workspace` light 基线
| Token | `content` | `workspace` | 用法 |
| --- | --- | --- | --- |
| `--ds-color-bg-app` | `#f7f5ef` | `#f4f7fb` | 页面大底 |
| `--ds-color-bg-surface` | `#ffffff` | `#ffffff` | 主卡片 / 面板 |
| `--ds-color-bg-muted` | `#f2ede3` | `#eef3f9` | tags / toolbar / chips |
| `--ds-color-text-primary` | `#172033` | `#0f172a` | 标题 / 正文 |
| `--ds-color-text-secondary` | `#42506a` | `#334155` | 元信息 / 摘要 |
| `--ds-color-text-muted` | `#66758f` | `#64748b` | 辅助说明 / placeholder |
| `--ds-color-border-default` | `#dfd7c8` | `#d9e2ec` | 输入框 / 卡片边框 |
| `--ds-color-border-strong` | `#baa98d` | `#94a3b8` | hover / 选中态 |
| `--ds-color-brand-primary` | `#234f7d` | `#2563eb` | 主按钮 / 主要操作 |
| `--ds-color-brand-secondary` | `#b07b2d` | `#0f3d73` | 品牌强调 / workspace 摘要块 |

### 4.3 dark mode 预留
dark mode 继续使用同一套语义 token，只在 `[data-ui-color-scheme="dark"]` 上覆写。

最低要求：
- `content` dark：保留深墨蓝 + 暖金品牌逻辑，正文不可灰化
- `workspace` dark：保留冷静 slate / blue 功能逻辑，状态色仍需可区分
- 正文与背景对比度至少 `4.5:1`
- 边框与背景至少要有可感知层级，不能仅靠阴影分隔

## 5. 字体与排版字典

### 5.1 字体家族
| Token | 值 | 用法 |
| --- | --- | --- |
| `--ds-font-family-body` | `"PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif` | 页面正文、表单、导航、列表 |
| `--ds-font-family-display` | `"Source Han Serif SC", "Songti SC", "STSong", serif` | 首页 Hero、专题标题、品牌标题 |
| `--ds-font-family-mono` | `"JetBrains Mono", "Cascadia Code", monospace` | 数据、编号、代码 |

### 5.2 字重与字距
| Token | 值 | 用法 |
| --- | --- | --- |
| `--ds-font-weight-regular` | `400` | 正文、元信息 |
| `--ds-font-weight-medium` | `500` | 次级标题 |
| `--ds-font-weight-semibold` | `600` | 按钮、卡片标题、导航当前态 |
| `--ds-font-weight-bold` | `700` | 页面主标题、数据大数 |
| `--ds-letter-spacing-tight` | `-0.01em` | 大标题 |
| `--ds-letter-spacing-base` | `0` | 默认文本 |
| `--ds-letter-spacing-wide` | `0.08em` | 中弱强调 |
| `--ds-letter-spacing-eyebrow` | `0.28em` | Eyebrow / Section label |

### 5.3 字号与行高
| Token | 值 | 用法 |
| --- | --- | --- |
| `--ds-font-size-xs` | `12px` | 标签、辅助文案 |
| `--ds-font-size-sm` | `14px` | 表单说明、按钮、小标题 |
| `--ds-font-size-md` | `16px` | 正文、默认 UI 文本 |
| `--ds-font-size-lg` | `18px` | 卡片标题 |
| `--ds-font-size-xl` | `20px` | 页面标题 |
| `--ds-font-size-2xl` | `24px` | 模块标题 |
| `--ds-font-size-3xl` | `30px` | 数据大数字 |
| `--ds-font-size-4xl` | `36px` | 首页 / 专题主标题 |
| `--ds-line-height-sm` | `1.4` | 标签、按钮、小说明 |
| `--ds-line-height-md` | `1.6` | 默认正文和说明 |
| `--ds-line-height-lg` | `1.8` | 阅读正文 |

## 6. 间距、布局与栅格

### 6.1 Spacing
| Token | 值 |
| --- | --- |
| `--ds-space-1` | `4px` |
| `--ds-space-2` | `8px` |
| `--ds-space-3` | `12px` |
| `--ds-space-4` | `16px` |
| `--ds-space-5` | `20px` |
| `--ds-space-6` | `24px` |
| `--ds-space-8` | `32px` |
| `--ds-space-10` | `40px` |
| `--ds-space-12` | `48px` |
| `--ds-space-16` | `64px` |

默认节奏：
- 页面 section：`24 / 32 / 48`
- 卡片内部：`12 / 16 / 20`
- 工具栏：`12 / 16`
- 紧凑列表：`8 / 12`

### 6.2 布局 token
| Token | 值 | 用法 |
| --- | --- | --- |
| `--ds-layout-gutter-mobile` | `1rem` | 手机页左右 gutter |
| `--ds-layout-gutter-tablet` | `1.5rem` | 平板 gutter |
| `--ds-layout-gutter-desktop` | `2rem` | 桌面 gutter |
| `--ds-layout-container-content` | `72rem` | 内容页主容器 |
| `--ds-layout-container-content-wide` | `80rem` | 宽版内容页 |
| `--ds-layout-container-workspace` | `90rem` | 工作台容器 |
| `--ds-layout-sidebar-content` | `17.5rem` | 内容页侧栏 |
| `--ds-layout-sidebar-workspace` | `16rem` | 工作台侧栏 |

### 6.3 栅格与断点
| Token | 值 | 用法 |
| --- | --- | --- |
| `--ds-grid-columns-mobile` | `4` | 手机栅格 |
| `--ds-grid-columns-tablet` | `8` | 平板栅格 |
| `--ds-grid-columns-desktop` | `12` | 桌面栅格 |

| Breakpoint | 宽度 | 规则 |
| --- | --- | --- |
| `sm` | `640px` | 大屏手机 / 小平板 |
| `md` | `768px` | 平板与桌面临界 |
| `lg` | `1024px` | 桌面壳层开启点 |
| `xl` | `1280px` | 大桌面 |
| `xxl` | `1440px` | 宽屏工作台 |

## 7. 圆角、阴影、动效与层级
| Token | 值 | 用法 |
| --- | --- | --- |
| `--ds-radius-sm` | `8px` | 小标签 / 小控件 |
| `--ds-radius-md` | `12px` | Input / Select / Textarea |
| `--ds-radius-lg` | `16px` | 普通卡片 / workspace 面板 |
| `--ds-radius-xl` | `24px` | 主卡片 / 搜索结果 / content 模块 |
| `--ds-radius-2xl` | `32px` | Hero / 品牌大容器 |
| `--ds-radius-pill` | `999px` | Button / Chips / Tag |
| `--ds-shadow-sm` | `0 4px 12px rgba(15, 23, 42, 0.06)` | 默认卡片 |
| `--ds-shadow-md` | `0 10px 30px rgba(15, 23, 42, 0.1)` | hover / panel |
| `--ds-shadow-lg` | `0 24px 56px rgba(15, 23, 42, 0.18)` | dialog / 品牌重点块 |
| `--ds-motion-fast` | `120ms` | hover / active |
| `--ds-motion-normal` | `180ms` | focus / expand / fade |
| `--ds-motion-slow` | `280ms` | panel / drawer / modal |
| `--ds-ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` | 标准缓动 |

z-index：
- `--ds-z-nav`: `40`
- `--ds-z-dropdown`: `50`
- `--ds-z-drawer`: `60`
- `--ds-z-modal`: `70`
- `--ds-z-toast`: `80`

## 8. 工程使用方式

### 8.1 Tailwind
Tailwind 负责：
- 布局、栅格、响应式、间距拼装
- 少量原子排版，如 `text-sm`、`font-semibold`

禁止：
- 在页面内长期复制整套颜色、阴影、圆角 class 串形成“隐形组件”
- 用 Tailwind 写出与 token 冲突的私有视觉体系

### 8.2 Scoped CSS
Scoped CSS 负责：
- 语义色、焦点环、阴影、圆角、组件状态
- 过渡与交互动效

### 8.3 示例
```vue
<section class="mx-auto max-w-[var(--ds-layout-container-content)] px-[var(--ds-layout-gutter-mobile)] lg:px-[var(--ds-layout-gutter-desktop)]">
  <div class="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
    <aside class="hidden lg:block"></aside>
    <main class="min-w-0"></main>
  </div>
</section>
```

```css
.card-surface {
  background: var(--ds-color-bg-surface);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-xl);
  box-shadow: var(--ds-shadow-sm);
  transition:
    box-shadow var(--ds-motion-normal) var(--ds-ease-standard),
    border-color var(--ds-motion-normal) var(--ds-ease-standard);
}
```
