import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Copy,
  CornerUpLeft,
  MessageSquareText,
  Plus,
  Space,
  Trash2,
} from 'lucide-react';
import { PALETTE_META_MAP } from '../data/palette';
import {
  AlignSelf,
  DesktopIconName,
  NodeAnnotation,
  UINode,
  WidthMode,
  WindowDocument,
  WindowShell,
  WindowTheme,
  countAnnotations,
} from '../types/schema';
import { createId } from '../utils/id';
import { findNodeLocation } from '../utils/tree';
import { DesktopActionIcon, NodeTypeIcon } from './DesktopIcon';

const ICON_OPTIONS: Array<{ name: DesktopIconName; label: string }> = [
  { name: 'Play', label: '播放' },
  { name: 'Pause', label: '暂停' },
  { name: 'Square', label: '停止' },
  { name: 'SkipBack', label: '上一曲' },
  { name: 'SkipForward', label: '下一曲' },
  { name: 'Rewind', label: '快退' },
  { name: 'FastForward', label: '快进' },
  { name: 'StepBack', label: '上一帧' },
  { name: 'StepForward', label: '下一帧' },
  { name: 'Repeat', label: '循环' },
  { name: 'Repeat1', label: '单曲循环' },
  { name: 'Shuffle', label: '随机' },
  { name: 'VolumeX', label: '静音' },
  { name: 'Volume1', label: '低音量' },
  { name: 'Volume2', label: '音量' },
  { name: 'ListMusic', label: '播放列表' },
  { name: 'Music', label: '音乐' },
  { name: 'Maximize2', label: '全屏' },
  { name: 'RotateCcw', label: '重置' },
  { name: 'Undo2', label: '还原' },
  { name: 'RefreshCw', label: '刷新' },
  { name: 'FolderOpen', label: '打开文件' },
  { name: 'Trash2', label: '删除/清除' },
  { name: 'Settings', label: '设置' },
  { name: 'Plus', label: '新增' },
  { name: 'Minus', label: '减少' },
  { name: 'Search', label: '搜索' },
  { name: 'X', label: '关闭' },
  { name: 'Check', label: '确认' },
  { name: 'Edit3', label: '编辑' },
  { name: 'Sliders', label: '调音/参数' },
  { name: 'ChevronRight', label: '展开' },
  { name: 'Eye', label: '预览' },
  { name: 'Copy', label: '复制' },
  { name: 'Download', label: '下载' },
];

interface RightInspectorProps {
  doc: WindowDocument;
  selectedId: string | null;
  isDarkStudio: boolean;
  onUpdateWindow: (patch: Partial<WindowDocument>) => void;
  onUpdateNode: (nodeId: string, updater: (node: UINode) => UINode) => void;
  onSelectNode: (id: string | null) => void;
  onDuplicateNode: (id: string) => void;
  onDeleteNode: (id: string) => void;
  onNudgeNode: (id: string, delta: -1 | 1) => void;
  onInsertSpacer: (id: string) => void;
}

export const RightInspector: React.FC<RightInspectorProps> = ({
  doc,
  selectedId,
  isDarkStudio,
  onUpdateWindow,
  onUpdateNode,
  onSelectNode,
  onDuplicateNode,
  onDeleteNode,
  onNudgeNode,
  onInsertSpacer,
}) => {
  const [iconQuery, setIconQuery] = useState('');
  const loc = selectedId ? findNodeLocation(doc.root, selectedId) : null;
  const node = loc?.node ?? null;

  const panelClass = isDarkStudio
    ? 'border-slate-800 bg-[#141923] text-slate-200'
    : 'border-slate-200 bg-white text-slate-800';

  const inputClass = isDarkStudio
    ? 'w-full rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[12px] text-slate-100 outline-none focus:border-blue-500'
    : 'w-full rounded border border-slate-300 bg-white px-2 py-1 text-[12px] text-slate-800 outline-none focus:border-blue-500';

  const sectionBorder = isDarkStudio ? 'border-slate-800' : 'border-slate-200';
  const mutedLabel = isDarkStudio ? 'text-slate-400' : 'text-slate-500';

  const renderAnnotationEditor = (
    annotation: NodeAnnotation | undefined,
    onChange: (next: NodeAnnotation) => void,
    title: string
  ) => {
    const ann = annotation ?? {};
    const count = countAnnotations(ann);
    const updateField = (key: keyof NodeAnnotation, val: string) => {
      onChange({ ...ann, [key]: val });
    };

    return (
      <div className={`border-t p-3 space-y-2.5 ${sectionBorder}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-amber-600 dark:text-amber-400">
            <MessageSquareText size={13} />
            <span>{title}</span>
          </div>
          {count > 0 && (
            <span className="rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-600 dark:text-amber-400">
              {count} 项已填
            </span>
          )}
        </div>

        <label className="block space-y-1">
          <span className={`text-[11px] ${mutedLabel}`}>用户意图 (Intent)</span>
          <textarea
            rows={2}
            value={ann.intent ?? ''}
            onChange={(e) => updateField('intent', e.target.value)}
            placeholder="说明该控件/窗体的设计目的..."
            className={inputClass}
          />
        </label>

        <label className="block space-y-1">
          <span className={`text-[11px] ${mutedLabel}`}>交互行为 (OnAction / 点击响应)</span>
          <textarea
            rows={2}
            value={ann.onAction ?? ''}
            onChange={(e) => updateField('onAction', e.target.value)}
            placeholder="点击、修改值或快捷键触发的行为..."
            className={inputClass}
          />
        </label>

        <label className="block space-y-1">
          <span className={`text-[11px] ${mutedLabel}`}>显示 / 禁用条件 (Visibility Rule)</span>
          <input
            type="text"
            value={ann.visibilityRule ?? ''}
            onChange={(e) => updateField('visibilityRule', e.target.value)}
            placeholder="例如：仅当与策略默认不同时启用"
            className={inputClass}
          />
        </label>

        <label className="block space-y-1">
          <span className={`text-[11px] ${mutedLabel}`}>数据联动 (Binding / 副作用)</span>
          <input
            type="text"
            value={ann.binding ?? ''}
            onChange={(e) => updateField('binding', e.target.value)}
            placeholder="例如：实时同步视口音量滑块"
            className={inputClass}
          />
        </label>

        <label className="block space-y-1">
          <span className={`text-[11px] ${mutedLabel}`}>补充备注 (Notes)</span>
          <textarea
            rows={2}
            value={ann.notes ?? ''}
            onChange={(e) => updateField('notes', e.target.value)}
            placeholder="给 AI 或开发的其他说明..."
            className={inputClass}
          />
        </label>
      </div>
    );
  };

  if (!node) {
    return (
      <aside className={`flex h-full w-[300px] shrink-0 flex-col border-l overflow-y-auto ${panelClass}`}>
        <div className={`border-b px-3 py-2.5 ${sectionBorder}`}>
          <div className="text-[12.5px] font-semibold">窗体属性与规格</div>
          <div className={`text-[11px] ${mutedLabel}`}>点击画布空白或控件可切换检查目标</div>
        </div>

        <div className="p-3 space-y-3 text-[12px]">
          <label className="block space-y-1">
            <span className={`text-[11px] ${mutedLabel}`}>窗体名称</span>
            <input
              type="text"
              value={doc.title}
              onChange={(e) => onUpdateWindow({ title: e.target.value })}
              className={inputClass}
            />
          </label>

          <div className="space-y-1">
            <span className={`text-[11px] ${mutedLabel}`}>窗口壳子样式 (Shell)</span>
            <div className="grid grid-cols-3 gap-1">
              {(
                [
                  { id: 'popover', label: '浮层卡片' },
                  { id: 'modal', label: '模态弹窗' },
                  { id: 'sidebar', label: '侧边栏' },
                ] as { id: WindowShell; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    onUpdateWindow({
                      shell: item.id,
                      showShellHeader: item.id !== 'popover',
                    })
                  }
                  className={`rounded border py-1 text-[11px] font-medium transition-colors ${
                    doc.shell === item.id
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : isDarkStudio
                        ? 'border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <span className={`text-[11px] ${mutedLabel}`}>主题 (Theme)</span>
            <div className="grid grid-cols-2 gap-1">
              {(['light', 'dark'] as WindowTheme[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => onUpdateWindow({ theme: t })}
                  className={`rounded border py-1 text-[11.5px] font-medium transition-colors ${
                    doc.theme === t
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : isDarkStudio
                        ? 'border-slate-700 bg-slate-800 text-slate-300'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {t === 'light' ? '浅色 Light' : '深色 Dark'}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className={`text-[11px] ${mutedLabel}`}>窗体宽度 (Width)</span>
              <span className="text-[11px] font-mono">{doc.width}px</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="range"
                min={260}
                max={820}
                step={10}
                value={doc.width}
                onChange={(e) => onUpdateWindow({ width: Number(e.target.value) })}
                className="flex-1 accent-blue-600"
              />
              <input
                type="number"
                min={220}
                max={1000}
                value={doc.width}
                onChange={(e) =>
                  onUpdateWindow({ width: Math.max(220, Number(e.target.value) || 340) })
                }
                className={`${inputClass} !w-16 text-right`}
              />
            </div>
            <div className="flex gap-1 pt-0.5">
              {[340, 420, 520, 680].map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => onUpdateWindow({ width: w })}
                  className={`rounded px-1.5 py-0.5 text-[10.5px] ${
                    doc.width === w
                      ? 'bg-blue-600 text-white'
                      : isDarkStudio
                        ? 'bg-slate-800 text-slate-400 hover:text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {w}px
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className={`text-[11px] ${mutedLabel}`}>内边距 (Padding)</span>
              <input
                type="number"
                min={0}
                max={40}
                value={doc.padding}
                onChange={(e) =>
                  onUpdateWindow({ padding: Math.max(0, Number(e.target.value) || 0) })
                }
                className={inputClass}
              />
            </label>
            <label className="space-y-1">
              <span className={`text-[11px] ${mutedLabel}`}>行间距 (Row Gap)</span>
              <input
                type="number"
                min={0}
                max={32}
                value={doc.root.props.gap}
                onChange={(e) =>
                  onUpdateNode(doc.root.id, (n) =>
                    n.type === 'column'
                      ? { ...n, props: { ...n.props, gap: Math.max(0, Number(e.target.value) || 0) } }
                      : n
                  )
                }
                className={inputClass}
              />
            </label>
          </div>

          <label className="flex items-center gap-2 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={doc.showShellHeader}
              onChange={(e) => onUpdateWindow({ showShellHeader: e.target.checked })}
              className="accent-blue-600"
            />
            <span className="text-[12px]">显示窗体标题栏 (Header)</span>
          </label>

          {(doc.showShellHeader || doc.shell !== 'popover') && (
            <label className="block space-y-1">
              <span className={`text-[11px] ${mutedLabel}`}>标题栏副标题</span>
              <input
                type="text"
                value={doc.shellSubtitle ?? ''}
                onChange={(e) => onUpdateWindow({ shellSubtitle: e.target.value })}
                placeholder="可选副标题..."
                className={inputClass}
              />
            </label>
          )}
        </div>

        {renderAnnotationEditor(
          doc.annotation,
          (next) => onUpdateWindow({ annotation: next }),
          '整窗体交互批注'
        )}
      </aside>
    );
  }

  const meta = PALETTE_META_MAP[node.type];
  const isRoot = node.id === doc.root.id;
  const updateProps = (patch: Record<string, unknown>) => {
    onUpdateNode(node.id, (cur) => ({
      ...cur,
      props: { ...(cur as { props: Record<string, unknown> }).props, ...patch },
    }) as UINode);
  };

  return (
    <aside className={`flex h-full w-[300px] shrink-0 flex-col border-l overflow-y-auto ${panelClass}`}>
      <div className={`border-b p-3 space-y-2 ${sectionBorder}`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <NodeTypeIcon type={node.type} size={14} className="shrink-0 text-blue-500" />
            <span className="truncate text-[12.5px] font-semibold">{meta.label}</span>
          </div>
          {loc?.parentId && (
            <button
              type="button"
              onClick={() =>
                onSelectNode(loc.parentId === doc.root.id ? null : loc.parentId)
              }
              title="选中父级容器"
              className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10.5px] ${
                isDarkStudio
                  ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <CornerUpLeft size={10} />
              父级
            </button>
          )}
        </div>

        {!isRoot && (
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => onNudgeNode(node.id, -1)}
              title="向前/上移一位"
              className={`inline-flex items-center gap-1 rounded border px-1.5 py-1 text-[11px] ${
                isDarkStudio
                  ? 'border-slate-700 hover:bg-slate-800'
                  : 'border-slate-200 hover:bg-slate-100'
              }`}
            >
              <ArrowLeft size={11} />
              前移
            </button>
            <button
              type="button"
              onClick={() => onNudgeNode(node.id, 1)}
              title="向后/下移一位"
              className={`inline-flex items-center gap-1 rounded border px-1.5 py-1 text-[11px] ${
                isDarkStudio
                  ? 'border-slate-700 hover:bg-slate-800'
                  : 'border-slate-200 hover:bg-slate-100'
              }`}
            >
              后移
              <ArrowRight size={11} />
            </button>
            <button
              type="button"
              onClick={() => onInsertSpacer(node.id)}
              title="在右侧插入 Spacer 拆分左右区域"
              className={`inline-flex items-center gap-1 rounded border px-1.5 py-1 text-[11px] ${
                isDarkStudio
                  ? 'border-slate-700 hover:bg-slate-800'
                  : 'border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Space size={11} />
              加Spacer
            </button>
            <button
              type="button"
              onClick={() => onDuplicateNode(node.id)}
              title="复制 (Ctrl+D)"
              className={`inline-flex items-center gap-1 rounded border px-1.5 py-1 text-[11px] ${
                isDarkStudio
                  ? 'border-slate-700 hover:bg-slate-800'
                  : 'border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Copy size={11} />
            </button>
            <button
              type="button"
              onClick={() => onDeleteNode(node.id)}
              title="删除 (Delete)"
              className="inline-flex items-center gap-1 rounded border border-red-500/30 px-1.5 py-1 text-[11px] text-red-500 hover:bg-red-500/10"
            >
              <Trash2 size={11} />
            </button>
          </div>
        )}
      </div>

      {/* Layout & Common State */}
      <div className={`border-b p-3 space-y-2.5 text-[12px] ${sectionBorder}`}>
        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          布局与状态
        </div>

        <label className="block space-y-1">
          <span className={`text-[11px] ${mutedLabel}`}>控件标识名 (可选，用于 AI 规格)</span>
          <input
            type="text"
            value={node.name ?? ''}
            onChange={(e) => onUpdateNode(node.id, (n) => ({ ...n, name: e.target.value }))}
            placeholder="例如 VolumeSlider / BrowseButton"
            className={inputClass}
          />
        </label>

        <div className="space-y-1">
          <span className={`text-[11px] ${mutedLabel}`}>宽度模式 (Width Mode)</span>
          <div className="grid grid-cols-3 gap-1">
            {(['auto', 'fill', 'fixed'] as WidthMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() =>
                  onUpdateNode(node.id, (n) => ({
                    ...n,
                    widthMode: mode,
                    fixedWidth: mode === 'fixed' ? n.fixedWidth ?? 120 : n.fixedWidth,
                  }))
                }
                className={`rounded border py-1 text-[11px] font-medium ${
                  node.widthMode === mode
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : isDarkStudio
                      ? 'border-slate-700 bg-slate-800 text-slate-300'
                      : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                {mode === 'auto' ? '自适应' : mode === 'fill' ? '撑满 fill' : '固定 px'}
              </button>
            ))}
          </div>
          {node.widthMode === 'fixed' && (
            <div className="flex items-center gap-2 pt-1">
              <span className={`text-[11px] ${mutedLabel}`}>固定宽度</span>
              <input
                type="number"
                min={16}
                max={800}
                value={node.fixedWidth ?? 120}
                onChange={(e) =>
                  onUpdateNode(node.id, (n) => ({
                    ...n,
                    fixedWidth: Math.max(16, Number(e.target.value) || 120),
                  }))
                }
                className={`${inputClass} !w-24`}
              />
              <span className="text-[11px] text-slate-400">px</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 items-end">
          <label className="space-y-1">
            <span className={`text-[11px] ${mutedLabel}`}>自身对齐 (Align)</span>
            <select
              value={node.alignSelf ?? 'auto'}
              onChange={(e) =>
                onUpdateNode(node.id, (n) => ({
                  ...n,
                  alignSelf: e.target.value as AlignSelf,
                }))
              }
              className={inputClass}
            >
              <option value="auto">默认 auto</option>
              <option value="start">靠前 start</option>
              <option value="center">居中 center</option>
              <option value="end">靠后 end</option>
              <option value="stretch">拉伸 stretch</option>
            </select>
          </label>

          <label className="flex items-center gap-2 pb-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(node.disabled)}
              onChange={(e) =>
                onUpdateNode(node.id, (n) => ({ ...n, disabled: e.target.checked }))
              }
              className="accent-blue-600"
            />
            <span className="text-[12px]">禁用态 (Disabled)</span>
          </label>
        </div>
      </div>

      {/* Widget-specific properties */}
      <div className="p-3 space-y-2.5 text-[12px]">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          控件属性
        </div>

        {node.type === 'row' && (
          <>
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>子项间距 (Gap)</span>
                <input
                  type="number"
                  min={0}
                  max={40}
                  value={node.props.gap}
                  onChange={(e) => updateProps({ gap: Math.max(0, Number(e.target.value) || 0) })}
                  className={inputClass}
                />
              </label>
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>垂直对齐</span>
                <select
                  value={node.props.alignItems}
                  onChange={(e) => updateProps({ alignItems: e.target.value })}
                  className={inputClass}
                >
                  <option value="center">居中 center</option>
                  <option value="start">顶部 start</option>
                  <option value="end">底部 end</option>
                  <option value="stretch">拉伸 stretch</option>
                </select>
              </label>
            </div>
            <label className="block space-y-1">
              <span className={`text-[11px] ${mutedLabel}`}>主轴分布 (Justify)</span>
              <select
                value={node.props.justify}
                onChange={(e) => updateProps({ justify: e.target.value })}
                className={inputClass}
              >
                <option value="start">左对齐 start</option>
                <option value="center">居中 center</option>
                <option value="end">右对齐 end</option>
                <option value="between">两端分布 between</option>
              </select>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={node.props.wrap}
                onChange={(e) => updateProps({ wrap: e.target.checked })}
                className="accent-blue-600"
              />
              <span>自动换行 (Flex Wrap)</span>
            </label>
          </>
        )}

        {node.type === 'column' && (
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className={`text-[11px] ${mutedLabel}`}>垂直间距 (Gap)</span>
              <input
                type="number"
                min={0}
                max={40}
                value={node.props.gap}
                onChange={(e) => updateProps({ gap: Math.max(0, Number(e.target.value) || 0) })}
                className={inputClass}
              />
            </label>
            <label className="space-y-1">
              <span className={`text-[11px] ${mutedLabel}`}>水平对齐</span>
              <select
                value={node.props.alignItems}
                onChange={(e) => updateProps({ alignItems: e.target.value })}
                className={inputClass}
              >
                <option value="stretch">撑满 stretch</option>
                <option value="start">左对齐 start</option>
                <option value="center">居中 center</option>
                <option value="end">右对齐 end</option>
              </select>
            </label>
          </div>
        )}

        {node.type === 'collapsible' && (
          <>
            <label className="block space-y-1">
              <span className={`text-[11px] ${mutedLabel}`}>分组标题</span>
              <input
                type="text"
                value={node.props.title}
                onChange={(e) => updateProps({ title: e.target.value })}
                className={inputClass}
              />
            </label>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={node.props.expanded}
                  onChange={(e) => updateProps({ expanded: e.target.checked })}
                  className="accent-blue-600"
                />
                <span>默认展开</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={node.props.bordered}
                  onChange={(e) => updateProps({ bordered: e.target.checked })}
                  className="accent-blue-600"
                />
                <span>显示边框卡片</span>
              </label>
            </div>
          </>
        )}

        {node.type === 'tabs' && (
          <>
            <label className="block space-y-1">
              <span className={`text-[11px] ${mutedLabel}`}>页签样式</span>
              <select
                value={node.props.variant}
                onChange={(e) => updateProps({ variant: e.target.value })}
                className={inputClass}
              >
                <option value="underline">下划线 Underline</option>
                <option value="pill">胶囊分段 Pill</option>
                <option value="boxed">桌面标签页 Boxed</option>
              </select>
            </label>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className={`text-[11px] ${mutedLabel}`}>页签列表</span>
                <button
                  type="button"
                  onClick={() => {
                    const newTabId = createId('tab');
                    onUpdateNode(node.id, (n) =>
                      n.type === 'tabs'
                        ? {
                            ...n,
                            props: { ...n.props, activeTabId: newTabId },
                            tabs: [
                              ...n.tabs,
                              {
                                id: newTabId,
                                label: `页签 ${n.tabs.length + 1}`,
                                children: [],
                              },
                            ],
                          }
                        : n
                    );
                  }}
                  className="inline-flex items-center gap-0.5 rounded bg-blue-600 px-1.5 py-0.5 text-[10.5px] text-white"
                >
                  <Plus size={10} />
                  添加
                </button>
              </div>
              {node.tabs.map((tab) => (
                <div key={tab.id} className="flex items-center gap-1">
                  <input
                    type="text"
                    value={tab.label}
                    onChange={(e) =>
                      onUpdateNode(node.id, (n) =>
                        n.type === 'tabs'
                          ? {
                              ...n,
                              tabs: n.tabs.map((t) =>
                                t.id === tab.id ? { ...t, label: e.target.value } : t
                              ),
                            }
                          : n
                      )
                    }
                    className={inputClass}
                  />
                  {node.tabs.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateNode(node.id, (n) => {
                          if (n.type !== 'tabs') return n;
                          const rest = n.tabs.filter((t) => t.id !== tab.id);
                          return {
                            ...n,
                            tabs: rest,
                            props: {
                              ...n.props,
                              activeTabId:
                                n.props.activeTabId === tab.id
                                  ? rest[0].id
                                  : n.props.activeTabId,
                            },
                          };
                        })
                      }
                      className="rounded p-1 text-red-500 hover:bg-red-500/10"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        {node.type === 'divider' && (
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className={`text-[11px] ${mutedLabel}`}>方向</span>
              <select
                value={node.props.orientation}
                onChange={(e) => updateProps({ orientation: e.target.value })}
                className={inputClass}
              >
                <option value="horizontal">水平 Horizontal</option>
                <option value="vertical">垂直 Vertical</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className={`text-[11px] ${mutedLabel}`}>粗细 (px)</span>
              <input
                type="number"
                min={1}
                max={6}
                value={node.props.thickness}
                onChange={(e) => updateProps({ thickness: Math.max(1, Number(e.target.value) || 1) })}
                className={inputClass}
              />
            </label>
          </div>
        )}

        {node.type === 'spacer' && (
          <label className="block space-y-1">
            <span className={`text-[11px] ${mutedLabel}`}>最小宽度 (minSize px)</span>
            <input
              type="number"
              min={0}
              max={200}
              value={node.props.minSize}
              onChange={(e) => updateProps({ minSize: Math.max(0, Number(e.target.value) || 0) })}
              className={inputClass}
            />
          </label>
        )}

        {node.type === 'text' && (
          <>
            <label className="block space-y-1">
              <span className={`text-[11px] ${mutedLabel}`}>文本内容</span>
              <input
                type="text"
                value={node.props.text}
                onChange={(e) => updateProps({ text: e.target.value })}
                className={inputClass}
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>样式层级</span>
                <select
                  value={node.props.variant}
                  onChange={(e) => updateProps({ variant: e.target.value })}
                  className={inputClass}
                >
                  <option value="title">标题 Title</option>
                  <option value="subtitle">副标题 Subtitle</option>
                  <option value="body">正文 Body</option>
                  <option value="muted">弱化 Muted</option>
                  <option value="caption">小字 Caption</option>
                  <option value="mono">等宽 Mono</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>字重</span>
                <select
                  value={node.props.weight}
                  onChange={(e) => updateProps({ weight: e.target.value })}
                  className={inputClass}
                >
                  <option value="normal">常规 Normal</option>
                  <option value="medium">中等 Medium</option>
                  <option value="semibold">半粗 Semibold</option>
                  <option value="bold">粗体 Bold</option>
                </select>
              </label>
            </div>
            <div className="grid grid-cols-2 gap-2 items-center">
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>文字对齐</span>
                <select
                  value={node.props.align}
                  onChange={(e) => updateProps({ align: e.target.value })}
                  className={inputClass}
                >
                  <option value="left">左对齐</option>
                  <option value="center">居中</option>
                  <option value="right">右对齐</option>
                </select>
              </label>
              <label className="flex items-center gap-1.5 pt-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={node.props.truncate}
                  onChange={(e) => updateProps({ truncate: e.target.checked })}
                  className="accent-blue-600"
                />
                <span>超出省略</span>
              </label>
            </div>
          </>
        )}

        {node.type === 'badge' && (
          <>
            <label className="block space-y-1">
              <span className={`text-[11px] ${mutedLabel}`}>标签文本</span>
              <input
                type="text"
                value={node.props.text}
                onChange={(e) => updateProps({ text: e.target.value })}
                className={inputClass}
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>色调</span>
                <select
                  value={node.props.tone}
                  onChange={(e) => updateProps({ tone: e.target.value })}
                  className={inputClass}
                >
                  <option value="blue">蓝色 Blue</option>
                  <option value="gray">灰色 Gray</option>
                  <option value="green">绿色 Green</option>
                  <option value="amber">琥珀 Amber</option>
                  <option value="red">红色 Red</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>形态变体</span>
                <select
                  value={node.props.variant}
                  onChange={(e) => updateProps({ variant: e.target.value })}
                  className={inputClass}
                >
                  <option value="text">纯文字 Text</option>
                  <option value="soft">浅底 Soft</option>
                  <option value="solid">实心 Solid</option>
                  <option value="outline">描边 Outline</option>
                </select>
              </label>
            </div>
          </>
        )}

        {node.type === 'button' && (
          <>
            <label className="block space-y-1">
              <span className={`text-[11px] ${mutedLabel}`}>按钮文字</span>
              <input
                type="text"
                value={node.props.text}
                onChange={(e) => updateProps({ text: e.target.value })}
                className={inputClass}
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>样式变体</span>
                <select
                  value={node.props.variant}
                  onChange={(e) => updateProps({ variant: e.target.value })}
                  className={inputClass}
                >
                  <option value="default">默认浅灰</option>
                  <option value="primary">主操作 Primary</option>
                  <option value="secondary">线框 Secondary</option>
                  <option value="ghost">透明 Ghost</option>
                  <option value="danger">危险 Danger</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>尺寸</span>
                <select
                  value={node.props.size}
                  onChange={(e) => updateProps({ size: e.target.value })}
                  className={inputClass}
                >
                  <option value="sm">紧凑 (26px)</option>
                  <option value="md">标准 (30px)</option>
                </select>
              </label>
            </div>
          </>
        )}

        {node.type === 'iconButton' && (() => {
          const currentIconMeta = ICON_OPTIONS.find((o) => o.name === node.props.icon);
          const filteredIcons = ICON_OPTIONS.filter((opt) => {
            const q = iconQuery.trim().toLowerCase();
            if (!q) return true;
            return (
              opt.label.toLowerCase().includes(q) ||
              opt.name.toLowerCase().includes(q)
            );
          });

          return (
            <>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className={`text-[11px] ${mutedLabel}`}>
                    图标：{currentIconMeta ? `${currentIconMeta.label} (${node.props.icon})` : node.props.icon}
                  </span>
                </div>
                <input
                  type="text"
                  value={iconQuery}
                  onChange={(e) => setIconQuery(e.target.value)}
                  placeholder="搜索图标：播放 / 重置 / 静音..."
                  className={inputClass}
                />
                <div
                  className={`grid grid-cols-6 gap-1 max-h-44 overflow-y-auto rounded border p-1.5 ${
                    isDarkStudio
                      ? 'border-slate-700 bg-slate-900/70'
                      : 'border-slate-200 bg-slate-50/80'
                  }`}
                >
                  {filteredIcons.map((opt) => {
                    const active = node.props.icon === opt.name;
                    return (
                      <button
                        key={opt.name}
                        type="button"
                        data-icon-choice={opt.name}
                        title={`${opt.label} (${opt.name})`}
                        aria-label={`${opt.label} (${opt.name})`}
                        onClick={() => updateProps({ icon: opt.name })}
                        className={`flex h-8 items-center justify-center rounded border transition-colors ${
                          active
                            ? 'border-blue-600 bg-blue-600 text-white shadow-xs'
                            : isDarkStudio
                              ? 'border-slate-700/80 bg-slate-800/80 text-slate-200 hover:border-blue-500 hover:bg-slate-800'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-blue-400 hover:bg-blue-50'
                        }`}
                      >
                        <DesktopActionIcon name={opt.name} size={15} />
                      </button>
                    );
                  })}
                  {filteredIcons.length === 0 && (
                    <div className="col-span-6 py-2 text-center text-[11px] text-slate-400">
                      未找到匹配图标
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="space-y-1">
                  <span className={`text-[11px] ${mutedLabel}`}>变体</span>
                  <select
                    value={node.props.variant}
                    onChange={(e) => updateProps({ variant: e.target.value })}
                    className={inputClass}
                  >
                    <option value="default">默认</option>
                    <option value="primary">主色</option>
                    <option value="ghost">透明</option>
                    <option value="danger">危险</option>
                  </select>
                </label>
                <label className="space-y-1">
                  <span className={`text-[11px] ${mutedLabel}`}>尺寸</span>
                  <select
                    value={node.props.size}
                    onChange={(e) => updateProps({ size: e.target.value })}
                    className={inputClass}
                  >
                    <option value="sm">紧凑 (26px)</option>
                    <option value="md">标准 (30px)</option>
                  </select>
                </label>
              </div>

              <label className="block space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>悬浮提示 (Tooltip)</span>
                <input
                  type="text"
                  value={node.props.tooltip}
                  onChange={(e) => updateProps({ tooltip: e.target.value })}
                  className={inputClass}
                />
              </label>
            </>
          );
        })()}

        {node.type === 'checkbox' && (
          <>
            <label className="block space-y-1">
              <span className={`text-[11px] ${mutedLabel}`}>复选框标签</span>
              <input
                type="text"
                value={node.props.label}
                onChange={(e) => updateProps({ label: e.target.value })}
                className={inputClass}
              />
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={node.props.checked}
                onChange={(e) => updateProps({ checked: e.target.checked })}
                className="accent-blue-600"
              />
              <span>默认勾选</span>
            </label>
          </>
        )}

        {node.type === 'toggle' && (
          <>
            <label className="block space-y-1">
              <span className={`text-[11px] ${mutedLabel}`}>开关标签</span>
              <input
                type="text"
                value={node.props.label}
                onChange={(e) => updateProps({ label: e.target.value })}
                className={inputClass}
              />
            </label>
            <div className="grid grid-cols-2 gap-2 items-center">
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>标签位置</span>
                <select
                  value={node.props.labelPosition}
                  onChange={(e) => updateProps({ labelPosition: e.target.value })}
                  className={inputClass}
                >
                  <option value="right">右侧</option>
                  <option value="left">左侧两端对齐</option>
                </select>
              </label>
              <label className="flex items-center gap-1.5 pt-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={node.props.checked}
                  onChange={(e) => updateProps({ checked: e.target.checked })}
                  className="accent-blue-600"
                />
                <span>默认开启</span>
              </label>
            </div>
          </>
        )}

        {node.type === 'input' && (
          <>
            <label className="block space-y-1">
              <span className={`text-[11px] ${mutedLabel}`}>默认文本值</span>
              <input
                type="text"
                value={node.props.value}
                onChange={(e) => updateProps({ value: e.target.value })}
                className={inputClass}
              />
            </label>
            <label className="block space-y-1">
              <span className={`text-[11px] ${mutedLabel}`}>占位提示 (Placeholder)</span>
              <input
                type="text"
                value={node.props.placeholder}
                onChange={(e) => updateProps({ placeholder: e.target.value })}
                className={inputClass}
              />
            </label>
            <label className="block space-y-1">
              <span className={`text-[11px] ${mutedLabel}`}>前置短标签 (可选)</span>
              <input
                type="text"
                value={node.props.prefixLabel}
                onChange={(e) => updateProps({ prefixLabel: e.target.value })}
                className={inputClass}
              />
            </label>
          </>
        )}

        {node.type === 'numberInput' && (
          <>
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>数值</span>
                <input
                  type="number"
                  step={node.props.step}
                  value={node.props.value}
                  onChange={(e) => updateProps({ value: Number(e.target.value) || 0 })}
                  className={inputClass}
                />
              </label>
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>单位后缀</span>
                <input
                  type="text"
                  value={node.props.unit}
                  onChange={(e) => updateProps({ unit: e.target.value })}
                  placeholder="s / px / %"
                  className={inputClass}
                />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-2 items-center">
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>步长 (Step)</span>
                <input
                  type="number"
                  step={0.1}
                  value={node.props.step}
                  onChange={(e) => updateProps({ step: Number(e.target.value) || 1 })}
                  className={inputClass}
                />
              </label>
              <label className="flex items-center gap-1.5 pt-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={node.props.showStepper}
                  onChange={(e) => updateProps({ showStepper: e.target.checked })}
                  className="accent-blue-600"
                />
                <span>显示 +/- 步进</span>
              </label>
            </div>
          </>
        )}

        {node.type === 'slider' && (
          <>
            <div className="grid grid-cols-3 gap-1.5">
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>当前值</span>
                <input
                  type="number"
                  value={node.props.value}
                  onChange={(e) => updateProps({ value: Number(e.target.value) || 0 })}
                  className={inputClass}
                />
              </label>
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>最小</span>
                <input
                  type="number"
                  value={node.props.min}
                  onChange={(e) => updateProps({ min: Number(e.target.value) || 0 })}
                  className={inputClass}
                />
              </label>
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>最大</span>
                <input
                  type="number"
                  value={node.props.max}
                  onChange={(e) => updateProps({ max: Number(e.target.value) || 100 })}
                  className={inputClass}
                />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-2 items-center">
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>单位后缀</span>
                <input
                  type="text"
                  value={node.props.valueSuffix}
                  onChange={(e) => updateProps({ valueSuffix: e.target.value })}
                  className={inputClass}
                />
              </label>
              <label className="flex items-center gap-1.5 pt-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={node.props.showValue}
                  onChange={(e) => updateProps({ showValue: e.target.checked })}
                  className="accent-blue-600"
                />
                <span>内置数值显示</span>
              </label>
            </div>
          </>
        )}

        {(node.type === 'select' || node.type === 'segmented') && (
          <>
            <label className="block space-y-1">
              <span className={`text-[11px] ${mutedLabel}`}>当前选中值</span>
              <select
                value={node.props.value}
                onChange={(e) => updateProps({ value: e.target.value })}
                className={inputClass}
              >
                {node.props.options.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className={`text-[11px] ${mutedLabel}`}>选项列表（每行一个）</span>
              <textarea
                rows={3}
                value={node.props.options.join('\n')}
                onChange={(e) => {
                  const opts = e.target.value
                    .split('\n')
                    .map((s) => s.trim())
                    .filter(Boolean);
                  updateProps({
                    options: opts.length > 0 ? opts : ['选项1'],
                    value: opts.includes(node.props.value) ? node.props.value : opts[0] ?? '选项1',
                  });
                }}
                className={inputClass}
              />
            </label>
          </>
        )}

        {node.type === 'waveform' && (
          <>
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>显示模式</span>
                <select
                  value={node.props.mode}
                  onChange={(e) => updateProps({ mode: e.target.value })}
                  className={inputClass}
                >
                  <option value="waveform">音频波形</option>
                  <option value="progress">线性进度条</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>进度 (%)</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={node.props.progress}
                  onChange={(e) =>
                    updateProps({ progress: Math.max(0, Math.min(100, Number(e.target.value) || 0)) })
                  }
                  className={inputClass}
                />
              </label>
            </div>
            <label className="block space-y-1">
              <span className={`text-[11px] ${mutedLabel}`}>时长文本</span>
              <input
                type="text"
                value={node.props.durationText}
                onChange={(e) => updateProps({ durationText: e.target.value })}
                className={inputClass}
              />
            </label>
          </>
        )}

        {node.type === 'fileRow' && (
          <>
            <label className="block space-y-1">
              <span className={`text-[11px] ${mutedLabel}`}>文件名</span>
              <input
                type="text"
                value={node.props.fileName}
                onChange={(e) => updateProps({ fileName: e.target.value })}
                className={inputClass}
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>右侧状态</span>
                <input
                  type="text"
                  value={node.props.statusText}
                  onChange={(e) => updateProps({ statusText: e.target.value })}
                  className={inputClass}
                />
              </label>
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>按钮文字</span>
                <input
                  type="text"
                  value={node.props.buttonText}
                  onChange={(e) => updateProps({ buttonText: e.target.value })}
                  className={inputClass}
                />
              </label>
            </div>
          </>
        )}

        {node.type === 'transportBar' && (
          <>
            <div className="grid grid-cols-3 gap-1.5">
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>外观样式</span>
                <select
                  value={node.props.variant}
                  onChange={(e) => updateProps({ variant: e.target.value })}
                  className={inputClass}
                >
                  <option value="pill">胶囊条 Pill</option>
                  <option value="compact">紧凑透明</option>
                  <option value="classic">经典按钮</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>尺寸</span>
                <select
                  value={node.props.size}
                  onChange={(e) => updateProps({ size: e.target.value })}
                  className={inputClass}
                >
                  <option value="sm">紧凑 (sm)</option>
                  <option value="md">标准 (md)</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>对齐</span>
                <select
                  value={node.props.align}
                  onChange={(e) => updateProps({ align: e.target.value })}
                  className={inputClass}
                >
                  <option value="left">靠左</option>
                  <option value="center">居中</option>
                  <option value="right">靠右</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-1.5 pt-1">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={node.props.playing}
                  onChange={(e) => updateProps({ playing: e.target.checked })}
                  className="accent-blue-600"
                />
                <span>默认播放中</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={node.props.showStop}
                  onChange={(e) => updateProps({ showStop: e.target.checked })}
                  className="accent-blue-600"
                />
                <span>显示停止按钮</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={node.props.showSkip}
                  onChange={(e) => updateProps({ showSkip: e.target.checked })}
                  className="accent-blue-600"
                />
                <span>显示上/下一曲</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={node.props.showStepFrame}
                  onChange={(e) => updateProps({ showStepFrame: e.target.checked })}
                  className="accent-blue-600"
                />
                <span>显示逐帧步进</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={node.props.showLoop}
                  onChange={(e) => updateProps({ showLoop: e.target.checked })}
                  className="accent-blue-600"
                />
                <span>显示循环开关</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={node.props.looping}
                  onChange={(e) => updateProps({ looping: e.target.checked })}
                  className="accent-blue-600"
                />
                <span>默认循环</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={node.props.showShuffle}
                  onChange={(e) => updateProps({ showShuffle: e.target.checked })}
                  className="accent-blue-600"
                />
                <span>显示随机开关</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={node.props.shuffling}
                  onChange={(e) => updateProps({ shuffling: e.target.checked })}
                  className="accent-blue-600"
                />
                <span>默认随机</span>
              </label>
            </div>
          </>
        )}

        {node.type === 'seekBar' && (
          <>
            <div className="grid grid-cols-3 gap-1.5">
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>当前 (秒)</span>
                <input
                  type="number"
                  min={0}
                  value={node.props.currentTime}
                  onChange={(e) =>
                    updateProps({ currentTime: Math.max(0, Number(e.target.value) || 0) })
                  }
                  className={inputClass}
                />
              </label>
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>总时长 (秒)</span>
                <input
                  type="number"
                  min={1}
                  value={node.props.duration}
                  onChange={(e) =>
                    updateProps({ duration: Math.max(1, Number(e.target.value) || 1) })
                  }
                  className={inputClass}
                />
              </label>
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>缓冲 (%)</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={node.props.buffered}
                  onChange={(e) =>
                    updateProps({ buffered: Math.max(0, Math.min(100, Number(e.target.value) || 0)) })
                  }
                  className={inputClass}
                />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-2 items-center">
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>时间码位置</span>
                <select
                  value={node.props.timePosition}
                  onChange={(e) =>
                    updateProps({
                      timePosition: e.target.value,
                      showTime: e.target.value !== 'none',
                    })
                  }
                  className={inputClass}
                >
                  <option value="sides">两侧并排</option>
                  <option value="top">上方</option>
                  <option value="bottom">下方</option>
                  <option value="none">不显示</option>
                </select>
              </label>
              <label className="flex items-center gap-1.5 pt-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={node.props.showMarker}
                  onChange={(e) => updateProps({ showMarker: e.target.checked })}
                  className="accent-blue-600"
                />
                <span>显示起播标记</span>
              </label>
            </div>
            {node.props.showMarker && (
              <label className="block space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>标记位置 (%)</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={node.props.markerPercent}
                  onChange={(e) =>
                    updateProps({
                      markerPercent: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                    })
                  }
                  className={inputClass}
                />
              </label>
            )}
          </>
        )}

        {node.type === 'volumeControl' && (
          <>
            <label className="block space-y-1">
              <span className={`text-[11px] ${mutedLabel}`}>默认音量 (0-100)</span>
              <input
                type="number"
                min={0}
                max={100}
                value={node.props.volume}
                onChange={(e) =>
                  updateProps({ volume: Math.max(0, Math.min(100, Number(e.target.value) || 0)) })
                }
                className={inputClass}
              />
            </label>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={node.props.muted}
                  onChange={(e) => updateProps({ muted: e.target.checked })}
                  className="accent-blue-600"
                />
                <span>默认静音</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={node.props.showValue}
                  onChange={(e) => updateProps({ showValue: e.target.checked })}
                  className="accent-blue-600"
                />
                <span>显示百分比</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={node.props.compact}
                  onChange={(e) => updateProps({ compact: e.target.checked })}
                  className="accent-blue-600"
                />
                <span>紧凑间距</span>
              </label>
            </div>
          </>
        )}

        {node.type === 'playbackRate' && (
          <>
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>当前倍速</span>
                <select
                  value={node.props.rate}
                  onChange={(e) => updateProps({ rate: e.target.value })}
                  className={inputClass}
                >
                  {node.props.presets.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>交互形态</span>
                <select
                  value={node.props.variant}
                  onChange={(e) => updateProps({ variant: e.target.value })}
                  className={inputClass}
                >
                  <option value="cycle">点击循环按钮</option>
                  <option value="select">下拉框</option>
                  <option value="segmented">分段切换条</option>
                </select>
              </label>
            </div>
            <label className="block space-y-1">
              <span className={`text-[11px] ${mutedLabel}`}>倍速预设（逗号分隔）</span>
              <input
                type="text"
                value={node.props.presets.join(', ')}
                onChange={(e) => {
                  const list = e.target.value
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean);
                  updateProps({
                    presets: list.length > 0 ? list : ['1.0x'],
                    rate: list.includes(node.props.rate) ? node.props.rate : list[0] ?? '1.0x',
                  });
                }}
                className={inputClass}
              />
            </label>
          </>
        )}

        {node.type === 'timecode' && (
          <>
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>显示格式</span>
                <select
                  value={node.props.format}
                  onChange={(e) => updateProps({ format: e.target.value })}
                  className={inputClass}
                >
                  <option value="time">时间 MM:SS</option>
                  <option value="frame">帧数 Frame</option>
                  <option value="both">时间 + 帧数</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>外观风格</span>
                <select
                  value={node.props.variant}
                  onChange={(e) => updateProps({ variant: e.target.value })}
                  className={inputClass}
                >
                  <option value="pill">胶囊底 Pill</option>
                  <option value="lcd">深色 LCD</option>
                  <option value="plain">纯等宽文字</option>
                </select>
              </label>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>当前时间</span>
                <input
                  type="text"
                  value={node.props.current}
                  onChange={(e) => updateProps({ current: e.target.value })}
                  className={inputClass}
                />
              </label>
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>总时间</span>
                <input
                  type="text"
                  value={node.props.total}
                  onChange={(e) => updateProps({ total: e.target.value })}
                  className={inputClass}
                />
              </label>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>当前帧</span>
                <input
                  type="number"
                  min={0}
                  value={node.props.currentFrame}
                  onChange={(e) =>
                    updateProps({ currentFrame: Math.max(0, Number(e.target.value) || 0) })
                  }
                  className={inputClass}
                />
              </label>
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>总帧数</span>
                <input
                  type="number"
                  min={1}
                  value={node.props.totalFrame}
                  onChange={(e) =>
                    updateProps({ totalFrame: Math.max(1, Number(e.target.value) || 1) })
                  }
                  className={inputClass}
                />
              </label>
              <label className="space-y-1">
                <span className={`text-[11px] ${mutedLabel}`}>FPS</span>
                <input
                  type="number"
                  min={1}
                  value={node.props.fps}
                  onChange={(e) =>
                    updateProps({ fps: Math.max(1, Number(e.target.value) || 30) })
                  }
                  className={inputClass}
                />
              </label>
            </div>
          </>
        )}
      </div>

      {renderAnnotationEditor(
        node.annotation,
        (next) => onUpdateNode(node.id, (n) => ({ ...n, annotation: next })),
        '控件交互批注'
      )}
    </aside>
  );
};
