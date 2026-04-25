# QingShu Frontend Standards

## 1. 文档定位
这套规范面向 `quote-front` 当前仓库，目标不是输出泛化视觉稿，而是建立一套可直接指导后续 UI 优化、需求开发、组件沉淀与评审的工程标准。

适用对象：
- 设计师
- 前端工程师
- 智能体
- 代码评审者
- 后续接手维护人员

## 2. 当前规范状态
- QingShu 已形成 `content / workspace` 双子体系主题。
- `design-system`、`tokens.css`、`page templates` 和 `ui-optimization-plan.md` 已具备基础规范能力。
- 当前需要的是把分散规则统一到一份主规范里，使其成为真正可执行的工程级商业标准。

## 3. 核心结论
- 本项目采用双子体系：
  - `content`：用户端内容品牌体系，强调阅读体验、品牌气质、内容表达
  - `workspace`：创作者中心与管理体系，强调效率、密度、可扫描性与操作稳定性
- 两个体系共享：
  - design token
  - 基础交互状态
  - 组件层级规则
  - 工程结构与开发规范
- 技术落地方向固定：
  - Tailwind 负责布局和响应式
  - CSS Variables 承担 token 运行时载体
  - 业务页面通过包装组件统一视觉
  - TypeScript 继续渐进引入

## 4. 规范包目录
| 文档 | 用途 |
| --- | --- |
| [ui-engineering-standard.md](./ui-engineering-standard.md) | 主规范：工程级、商业标准 UI 设计与实现规则 |
| [brand-and-principles.md](./brand-and-principles.md) | 品牌定位、双子体系、对标边界与设计原则 |
| [design-tokens.md](./design-tokens.md) | token 字典、主题维度、布局与动效基线 |
| [component-system.md](./component-system.md) | 组件层级、目录归属、Tailwind / Element Plus 边界 |
| [page-templates.md](./page-templates.md) | 页面模板、布局模式、状态反馈与响应式策略 |
| [frontend-architecture.md](./frontend-architecture.md) | 前端分层架构、状态管理、API 分层、命名规范 |
| [migration-roadmap.md](./migration-roadmap.md) | 渐进迁移路线与历史映射 |
| [review-checklist.md](./review-checklist.md) | 评审 checklist 与完成定义 |
| [ui-optimization-plan.md](./ui-optimization-plan.md) | `content + workspace` UI 专题实施范围、顺序与验收 |
| [component-examples.md](./component-examples.md) | 组件示例和演示清单 |
| [page-template-examples.md](./page-template-examples.md) | 页面模板示例与推荐拼装方式 |

## 5. 代码资产
| 路径 | 用途 |
| --- | --- |
| `src/design-system/tokens.css` | 运行时 design tokens |
| `src/design-system/tokens.ts` | token 注册表 |
| `src/design-system/themes.ts` | 双主题上下文定义 |
| `src/design-system/primitives/*` | 基础组件骨架 |
| `src/design-system/patterns/*` | 场景模式组件骨架 |
| `src/design-system/shells/*` | 页面壳层骨架 |

## 6. 立即执行规则
1. 所有 UI 决策先看 `ui-engineering-standard.md`，再看专题计划。
2. 新页面先判断属于 `content` 还是 `workspace`，再选模板。
3. 所有颜色、间距、圆角、阴影、动效必须映射到 `--ds-*` token。
4. Tailwind 负责布局与响应式，不负责建立新的语义视觉体系。
5. 新公共组件不得脱离 `design-system / entities / features / widgets` 分层。
6. 页面必须定义加载、空态、错误、禁用和移动端表现。

## 7. 阅读顺序
建议阅读顺序：
1. `ui-engineering-standard.md`
2. `brand-and-principles.md`
3. `design-tokens.md`
4. `component-system.md`
5. `page-templates.md`
6. `frontend-architecture.md`
7. `ui-optimization-plan.md`
8. `review-checklist.md`
