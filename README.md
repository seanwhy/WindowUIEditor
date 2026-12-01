# WindowUIEditor

一个独立、可复用的桌面窗口交互原型编辑器（UE Slate / Qt Layout / Figma Auto-Layout 风格结构化行/列流式布局）。

## 核心特性

- **结构化行/列流式布局**：支持从控件库拖拽插入到行间新建行或行内并排，画布内跨行重排、行内调序、配合 `Spacer` 拆分左右区域。
- **24 种桌面、媒体与布局控件**：
  - 布局与容器：`Row`、`Column`、`CollapsibleGroup`、`Tabs`、`Divider`、`Spacer`
  - 播放与媒体：`TransportBar`（播放控制栏）、`SeekBar`（播放进度条）、`VolumeControl`（音量与静音）、`PlaybackRate`（倍速切换）、`Timecode`（时间码/帧）、`Waveform/Progress`（波形/进度）
  - 桌面控件：`Text`、`Badge`、`Button`、`IconButton`、`Checkbox`、`Toggle`、`Input`、`NumberInput`、`Slider`、`Select`、`Segmented`、`FileRow`
- **高效原型编辑**：双击控件文字直接内联修改、完整 `Undo / Redo` 历史栈（`Ctrl+Z` / `Ctrl+Y` / `Ctrl+D` / `Delete`）。
- **交互批注与预览**：支持为整窗体和任意控件填写用户意图、交互行为、显示/禁用条件与数据联动规则；一键切换「交互预览」实操点击开关/下拉/滑块/页签/折叠组。
- **窗口壳子与主题**：一键切换浮层卡片（Popover）、模态对话框（Modal）、侧边栏面板（Sidebar），调节窗体宽度与明暗主题（Light / Dark）。
- **导出与复用**：
  - 一键复制「AI 结构化规格」（Markdown 树状布局 + 全量交互批注）
  - 导出 2x 高清窗体 PNG 截图
  - Versioned JSON 工程导入 / 导出（`window-ui-editor/v1`）
  - `localStorage` 本地模板库管理（内置 `CooSim 视口配乐弹窗（当前版）` 等模板）

## 本地开发

```bash
pnpm install
pnpm dev
```

## 类型检查与构建

```bash
pnpm build
```
