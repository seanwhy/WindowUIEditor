import React, { useState } from 'react';
import { Layers, Plus, Search, Boxes } from 'lucide-react';
import { PALETTE_ITEMS, PaletteItemMeta } from '../data/palette';
import { NodeType, UINode, WindowDocument, countAnnotations } from '../types/schema';
import { NodeTypeIcon } from './DesktopIcon';

interface LeftPaletteProps {
  doc: WindowDocument;
  selectedId: string | null;
  isPreview: boolean;
  isDarkStudio: boolean;
  onStartDragPalette: (item: PaletteItemMeta, e: React.PointerEvent) => void;
  onQuickAdd: (type: NodeType) => void;
  onSelectNode: (id: string | null) => void;
}

function getNodeSummary(node: UINode): string {
  switch (node.type) {
    case 'text':
      return node.props.text || 'Text';
    case 'badge':
      return node.props.text || 'Badge';
    case 'button':
      return node.props.text || 'Button';
    case 'iconButton':
      return node.props.tooltip || node.props.icon;
    case 'checkbox':
      return node.props.label || 'Checkbox';
    case 'toggle':
      return node.props.label || 'Toggle';
    case 'input':
      return node.props.value || node.props.placeholder || 'Input';
    case 'numberInput':
      return `${node.props.value}${node.props.unit}`;
    case 'slider':
      return `${node.props.value}${node.props.valueSuffix}`;
    case 'select':
      return node.props.value;
    case 'segmented':
      return node.props.options.join(' / ');
    case 'waveform':
      return `${node.props.progress}%`;
    case 'fileRow':
      return node.props.fileName || node.props.emptyText;
    case 'transportBar':
      return node.props.playing ? '播放控制 (Playing)' : '播放控制';
    case 'seekBar':
      return `进度 ${Math.round(node.props.currentTime)}s / ${Math.round(node.props.duration)}s`;
    case 'volumeControl':
      return node.props.muted ? '音量 (静音)' : `音量 ${node.props.volume}%`;
    case 'playbackRate':
      return `倍速 ${node.props.rate}`;
    case 'timecode':
      return node.props.format === 'frame'
        ? `${node.props.currentFrame}/${node.props.totalFrame}f`
        : `${node.props.current} / ${node.props.total}`;
    case 'collapsible':
      return node.props.title;
    case 'tabs':
      return `${node.tabs.length} 页签`;
    case 'row':
      return `Row (${node.children.length})`;
    case 'column':
      return `Column (${node.children.length})`;
    case 'divider':
      return 'Divider';
    case 'spacer':
      return 'Spacer';
  }
}

export const LeftPalette: React.FC<LeftPaletteProps> = ({
  doc,
  selectedId,
  isPreview,
  isDarkStudio,
  onStartDragPalette,
  onQuickAdd,
  onSelectNode,
}) => {
  const [tab, setTab] = useState<'palette' | 'outline'>('palette');
  const [query, setQuery] = useState('');

  const filteredItems = PALETTE_ITEMS.filter((item) => {
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    return (
      item.label.toLowerCase().includes(q) ||
      item.shortLabel.toLowerCase().includes(q) ||
      item.hint.toLowerCase().includes(q)
    );
  });

  const layoutItems = filteredItems.filter((i) => i.category === 'layout');
  const mediaItems = filteredItems.filter((i) => i.category === 'media');
  const controlItems = filteredItems.filter((i) => i.category === 'control');

  const panelClass = isDarkStudio
    ? 'border-slate-800 bg-[#141923] text-slate-200'
    : 'border-slate-200 bg-white text-slate-800';

  const cardClass = isDarkStudio
    ? 'border-slate-700/80 bg-slate-800/70 hover:border-blue-500/70 hover:bg-slate-800 text-slate-200'
    : 'border-slate-200 bg-slate-50/80 hover:border-blue-400 hover:bg-blue-50/60 text-slate-700';

  const renderTree = (node: UINode, depth: number): React.ReactNode => {
    const selected = selectedId === node.id;
    const annCount = countAnnotations(node.annotation);
    return (
      <div key={node.id}>
        <button
          type="button"
          onClick={() => onSelectNode(node.id)}
          className={`flex w-full items-center gap-1.5 rounded px-1.5 py-1 text-left text-[11.5px] transition-colors ${
            selected
              ? 'bg-blue-600 text-white'
              : isDarkStudio
                ? 'hover:bg-slate-800 text-slate-300'
                : 'hover:bg-slate-100 text-slate-700'
          }`}
          style={{ paddingLeft: `${depth * 12 + 6}px` }}
        >
          <NodeTypeIcon
            type={node.type}
            size={12}
            className={selected ? 'text-white shrink-0' : 'text-slate-400 shrink-0'}
          />
          <span className="min-w-0 flex-1 truncate">{getNodeSummary(node)}</span>
          {node.widthMode === 'fill' && (
            <span
              className={`rounded px-1 text-[9px] ${
                selected
                  ? 'bg-white/20 text-white'
                  : isDarkStudio
                    ? 'bg-slate-700 text-slate-300'
                    : 'bg-slate-200 text-slate-600'
              }`}
            >
              fill
            </span>
          )}
          {annCount > 0 && (
            <span
              title={`${annCount} 条交互批注`}
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400"
            />
          )}
        </button>

        {(node.type === 'row' || node.type === 'column' || node.type === 'collapsible') &&
          node.children.map((ch) => renderTree(ch, depth + 1))}

        {node.type === 'tabs' &&
          node.tabs.map((t) => (
            <div key={t.id}>
              <div
                className={`py-0.5 text-[10.5px] font-medium ${
                  isDarkStudio ? 'text-slate-400' : 'text-slate-500'
                }`}
                style={{ paddingLeft: `${(depth + 1) * 12 + 6}px` }}
              >
                Tab: {t.label}
              </div>
              {t.children.map((ch) => renderTree(ch, depth + 2))}
            </div>
          ))}
      </div>
    );
  };

  const renderPaletteGrid = (items: PaletteItemMeta[]) => (
    <div className="grid grid-cols-2 gap-1.5">
      {items.map((item) => (
        <div
          key={item.type}
          data-palette-type={item.type}
          title={`${item.hint}（拖拽到画布，或点击右侧 + 快速插入）`}
          onPointerDown={(e) => {
            if (isPreview || e.button !== 0) return;
            // Allow clicking the quick add button without triggering drag
            if ((e.target as HTMLElement).closest('[data-quick-add]')) return;
            onStartDragPalette(item, e);
          }}
          className={`group relative flex items-center gap-1.5 rounded-md border px-2 py-1.5 text-[11.5px] font-medium select-none transition-all ${
            isPreview ? 'opacity-50 cursor-not-allowed' : 'cursor-grab active:cursor-grabbing'
          } ${cardClass}`}
        >
          <NodeTypeIcon type={item.type} size={13} className="shrink-0 text-blue-500" />
          <span className="min-w-0 flex-1 truncate">{item.shortLabel}</span>
          {!isPreview && (
            <button
              type="button"
              data-quick-add="true"
              title={`点击插入 ${item.shortLabel}`}
              onClick={(e) => {
                e.stopPropagation();
                onQuickAdd(item.type);
              }}
              className="hidden h-4 w-4 shrink-0 items-center justify-center rounded bg-blue-600 text-white group-hover:inline-flex hover:bg-blue-700"
            >
              <Plus size={10} />
            </button>
          )}
        </div>
      ))}
    </div>
  );

  return (
    <aside className={`flex h-full w-[256px] shrink-0 flex-col border-r ${panelClass}`}>
      <div
        className={`flex border-b p-1.5 gap-1 ${
          isDarkStudio ? 'border-slate-800' : 'border-slate-200'
        }`}
      >
        <button
          type="button"
          onClick={() => setTab('palette')}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded py-1 text-[12px] font-medium transition-colors ${
            tab === 'palette'
              ? 'bg-blue-600 text-white'
              : isDarkStudio
                ? 'text-slate-400 hover:bg-slate-800'
                : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Boxes size={13} />
          控件库
        </button>
        <button
          type="button"
          onClick={() => setTab('outline')}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded py-1 text-[12px] font-medium transition-colors ${
            tab === 'outline'
              ? 'bg-blue-600 text-white'
              : isDarkStudio
                ? 'text-slate-400 hover:bg-slate-800'
                : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Layers size={13} />
          结构大纲
        </button>
      </div>

      {tab === 'palette' ? (
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="p-2.5 pb-1.5">
            <div
              className={`flex items-center gap-1.5 rounded-md border px-2 py-1 text-[12px] ${
                isDarkStudio
                  ? 'border-slate-700 bg-slate-900 text-slate-200'
                  : 'border-slate-200 bg-slate-50 text-slate-800'
              }`}
            >
              <Search size={12} className="text-slate-400 shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="筛选控件 (播放 / Button / Spacer...)"
                className="w-full bg-transparent outline-none placeholder:text-slate-400"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-2.5 pb-3 space-y-3">
            {layoutItems.length > 0 && (
              <div>
                <div className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
                  布局与容器 ({layoutItems.length})
                </div>
                {renderPaletteGrid(layoutItems)}
              </div>
            )}

            {mediaItems.length > 0 && (
              <div>
                <div className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
                  播放与媒体 ({mediaItems.length})
                </div>
                {renderPaletteGrid(mediaItems)}
              </div>
            )}

            {controlItems.length > 0 && (
              <div>
                <div className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
                  桌面控件 ({controlItems.length})
                </div>
                {renderPaletteGrid(controlItems)}
              </div>
            )}

            <div
              className={`rounded-md border p-2 text-[11px] leading-relaxed ${
                isDarkStudio
                  ? 'border-slate-800 bg-slate-900/60 text-slate-400'
                  : 'border-slate-200 bg-slate-50 text-slate-500'
              }`}
            >
              <strong className="font-medium">排布提示：</strong>
              拖到行间蓝线可新建一行；拖到某行中间竖线可左右并排；用{' '}
              <code className="rounded bg-blue-500/15 px-1 text-blue-500">Spacer</code>{' '}
              即可拆分左右区域。
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
          <button
            type="button"
            onClick={() => onSelectNode(null)}
            className={`mb-1 flex w-full items-center justify-between rounded px-2 py-1 text-left text-[11.5px] font-semibold ${
              selectedId === null
                ? 'bg-blue-600 text-white'
                : isDarkStudio
                  ? 'bg-slate-800/70 text-slate-200 hover:bg-slate-800'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
            }`}
          >
            <span>Window ({doc.shell})</span>
            <span className="text-[10px] opacity-75">{doc.width}px</span>
          </button>
          {renderTree(doc.root, 0)}
        </div>
      )}
    </aside>
  );
};
