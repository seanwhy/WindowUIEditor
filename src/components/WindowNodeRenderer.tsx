import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  FolderOpen,
  GripVertical,
  Pause,
  Play,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
  Square,
  StepBack,
  StepForward,
  Volume1,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  UINode,
  WindowTheme,
  countAnnotations,
} from '../types/schema';
import { DesktopActionIcon } from './DesktopIcon';

function formatTimecode(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export interface NodeRendererProps {
  node: UINode;
  theme: WindowTheme;
  isPreview: boolean;
  isExporting: boolean;
  selectedId: string | null;
  hoveredId: string | null;
  draggingNodeId: string | null;
  previewValues: Record<string, unknown>;
  siblingSliderPreviewValue?: string | null;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
  onStartDragNode: (node: UINode, e: React.PointerEvent) => void;
  onInlineCommit: (nodeId: string, field: string, value: string | number) => void;
  onPreviewAction: (node: UINode, nextValue: unknown, summary: string) => void;
  onToggleEditContainer?: (nodeId: string, field: 'expanded' | 'activeTabId', value: boolean | string) => void;
  isRoot?: boolean;
}

function getLayoutStyle(node: UINode, parentKind: 'row' | 'column'): React.CSSProperties {
  const style: React.CSSProperties = {};

  if (parentKind === 'row') {
    if (node.widthMode === 'fill') {
      style.flex = '1 1 0%';
      style.minWidth = 0;
    } else if (node.widthMode === 'fixed') {
      const w = Math.max(16, node.fixedWidth ?? 120);
      style.flex = `0 0 ${w}px`;
      style.width = `${w}px`;
    } else {
      style.flex = '0 0 auto';
    }
  } else {
    if (node.widthMode === 'fill') {
      style.width = '100%';
    } else if (node.widthMode === 'fixed') {
      const w = Math.max(16, node.fixedWidth ?? 120);
      style.width = `${w}px`;
      style.maxWidth = '100%';
    } else {
      style.width = 'auto';
    }
  }

  if (node.alignSelf && node.alignSelf !== 'auto') {
    const map: Record<string, string> = {
      start: 'flex-start',
      center: 'center',
      end: 'flex-end',
      stretch: 'stretch',
    };
    style.alignSelf = map[node.alignSelf];
  }

  return style;
}

function getThemePalette(theme: WindowTheme) {
  if (theme === 'dark') {
    return {
      textPrimary: '#E2E8F0',
      textTitle: '#F8FAFC',
      textMuted: '#94A3B8',
      blueText: '#60A5FA',
      divider: '#323C4E',
      surfaceControl: '#131822',
      surfaceControlBorder: '#475569',
      buttonBg: '#2D3748',
      buttonHoverBg: '#39465B',
      buttonText: '#E2E8F0',
      buttonBorder: '#3E4A5E',
      buttonDisabledBg: 'transparent',
      buttonDisabledBorder: '#313B4C',
      buttonDisabledText: '#64748B',
      checkboxBg: '#131822',
      checkboxBorder: '#4B586E',
      sliderTrack: '#2D3748',
      sliderFill: '#3B82F6',
      sliderThumb: '#F8FAFC',
      groupBg: '#19202B',
      groupBorder: '#2E3849',
      segmentedBg: '#131822',
      segmentedActiveBg: '#2E394D',
      tabActiveBorder: '#60A5FA',
      tabInactiveText: '#94A3B8',
      waveformIdle: '#3A4659',
      waveformActive: '#60A5FA',
    };
  }

  return {
    textPrimary: '#1E293B',
    textTitle: '#1E293B',
    textMuted: '#64748B',
    blueText: '#5B96D4',
    divider: '#DCE4EE',
    surfaceControl: '#FFFFFF',
    surfaceControlBorder: '#8D9BAE',
    buttonBg: '#E1E7F0',
    buttonHoverBg: '#D4DCE8',
    buttonText: '#1E293B',
    buttonBorder: 'transparent',
    buttonDisabledBg: '#F7F9FC',
    buttonDisabledBorder: '#CFD8E3',
    buttonDisabledText: '#94A3B8',
    checkboxBg: '#FFFFFF',
    checkboxBorder: '#CFD8E3',
    sliderTrack: '#DDE4EE',
    sliderFill: '#FFFFFF',
    sliderThumb: '#1E293B',
    groupBg: '#EDF2F7',
    groupBorder: '#CFD8E3',
    segmentedBg: '#E2E8F0',
    segmentedActiveBg: '#FFFFFF',
    tabActiveBorder: '#2563EB',
    tabInactiveText: '#64748B',
    waveformIdle: '#CBD5E1',
    waveformActive: '#3B82F6',
  };
}

function InlineEditField({
  value,
  onCommit,
  onCancel,
  className = '',
  style,
}: {
  value: string;
  onCommit: (next: string) => void;
  onCancel: () => void;
  className?: string;
  style?: React.CSSProperties;
}) {
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  return (
    <input
      ref={inputRef}
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      onBlur={() => onCommit(draft)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          onCommit(draft);
        } else if (e.key === 'Escape') {
          e.preventDefault();
          onCancel();
        }
      }}
      className={`rounded border border-blue-500 bg-white/95 px-1 py-0 text-slate-900 outline-none shadow-xs ${className}`}
      style={{ ...style, minWidth: 42 }}
    />
  );
}

export const WindowNodeRenderer: React.FC<
  NodeRendererProps & { parentKind?: 'row' | 'column' }
> = ({
  node,
  theme,
  isPreview,
  isExporting,
  selectedId,
  hoveredId,
  draggingNodeId,
  previewValues,
  siblingSliderPreviewValue,
  onSelect,
  onHover,
  onStartDragNode,
  onInlineCommit,
  onPreviewAction,
  onToggleEditContainer,
  isRoot = false,
  parentKind = 'column',
}) => {
  const [editingField, setEditingField] = useState<string | null>(null);
  const showEditorChrome = !isPreview && !isExporting;
  const isSelected = showEditorChrome && selectedId === node.id;
  const isHovered = showEditorChrome && hoveredId === node.id && !isSelected;
  const isBeingDragged = showEditorChrome && draggingNodeId === node.id;
  const hasAnnotations = showEditorChrome && countAnnotations(node.annotation) > 0;
  const palette = getThemePalette(theme);
  const layoutStyle = getLayoutStyle(node, parentKind);

  const handleSelectClick = (e: React.MouseEvent) => {
    if (!showEditorChrome) return;
    e.stopPropagation();
    onSelect(node.id);
  };

  const handlePointerDownLeaf = (e: React.PointerEvent) => {
    if (!showEditorChrome || isRoot || editingField) return;
    if (e.button !== 0) return;
    e.stopPropagation();
    onStartDragNode(node, e);
  };

  const editorOutlineClass = isSelected
    ? 'outline outline-[1.5px] outline-blue-600 outline-offset-[1px]'
    : isHovered
      ? 'outline outline-1 outline-dashed outline-blue-400/80 outline-offset-[1px]'
      : '';

  // Helper for finding a sibling Slider's live preview value for a Text node like "100%"
  const renderChildrenForRow = (children: UINode[]) => {
    return children.map((child, idx) => {
      let sliderBindVal: string | null = null;
      if (isPreview && child.type === 'text' && idx > 0) {
        const prev = children[idx - 1];
        if (prev.type === 'slider' && !prev.props.showValue) {
          const initialFormatted = `${prev.props.value}${prev.props.valueSuffix}`;
          if (child.props.text.trim() === initialFormatted) {
            const liveVal =
              typeof previewValues[prev.id] === 'number'
                ? (previewValues[prev.id] as number)
                : prev.props.value;
            sliderBindVal = `${liveVal}${prev.props.valueSuffix}`;
          }
        }
      }
      return (
        <WindowNodeRenderer
          key={child.id}
          node={child}
          theme={theme}
          isPreview={isPreview}
          isExporting={isExporting}
          selectedId={selectedId}
          hoveredId={hoveredId}
          draggingNodeId={draggingNodeId}
          previewValues={previewValues}
          siblingSliderPreviewValue={sliderBindVal}
          onSelect={onSelect}
          onHover={onHover}
          onStartDragNode={onStartDragNode}
          onInlineCommit={onInlineCommit}
          onPreviewAction={onPreviewAction}
          onToggleEditContainer={onToggleEditContainer}
          parentKind="row"
        />
      );
    });
  };

  // 1. COLUMN
  if (node.type === 'column') {
    const alignMap = {
      start: 'flex-start',
      center: 'center',
      end: 'flex-end',
      stretch: 'stretch',
    };
    return (
      <div
        data-node-id={node.id}
        data-container-id={node.id}
        data-container-kind="column"
        onClick={handleSelectClick}
        onMouseOver={(e) => {
          if (!showEditorChrome || isRoot) return;
          e.stopPropagation();
          onHover(node.id);
        }}
        onMouseOut={(e) => {
          if (!showEditorChrome || isRoot) return;
          e.stopPropagation();
          onHover(null);
        }}
        className={`relative flex flex-col transition-opacity ${
          isBeingDragged ? 'opacity-40' : ''
        } ${!isRoot ? editorOutlineClass : ''} ${
          !isRoot && showEditorChrome && node.children.length === 0
            ? 'min-h-[34px] rounded border border-dashed border-slate-400/60 p-1.5'
            : ''
        }`}
        style={{
          ...layoutStyle,
          gap: `${node.props.gap}px`,
          alignItems: alignMap[node.props.alignItems],
          padding: `${node.props.paddingY}px ${node.props.paddingX}px`,
        }}
      >
        {!isRoot && showEditorChrome && (
          <button
            type="button"
            title="拖拽整列"
            onPointerDown={(e) => {
              e.stopPropagation();
              onStartDragNode(node, e);
            }}
            className={`absolute -left-4 top-1 z-10 flex h-5 w-3.5 items-center justify-center rounded text-slate-400 hover:bg-blue-500 hover:text-white transition-opacity ${
              isSelected || isHovered ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <GripVertical size={11} />
          </button>
        )}
        {node.children.length === 0 && showEditorChrome ? (
          <div className="pointer-events-none flex h-7 items-center justify-center text-[11px] text-slate-400">
            空列 · 拖入控件
          </div>
        ) : (
          node.children.map((child) => (
            <WindowNodeRenderer
              key={child.id}
              node={child}
              theme={theme}
              isPreview={isPreview}
              isExporting={isExporting}
              selectedId={selectedId}
              hoveredId={hoveredId}
              draggingNodeId={draggingNodeId}
              previewValues={previewValues}
              onSelect={onSelect}
              onHover={onHover}
              onStartDragNode={onStartDragNode}
              onInlineCommit={onInlineCommit}
              onPreviewAction={onPreviewAction}
              onToggleEditContainer={onToggleEditContainer}
              parentKind="column"
            />
          ))
        )}
      </div>
    );
  }

  // 2. ROW
  if (node.type === 'row') {
    const alignMap = {
      start: 'flex-start',
      center: 'center',
      end: 'flex-end',
      stretch: 'stretch',
    };
    const justifyMap = {
      start: 'flex-start',
      center: 'center',
      end: 'flex-end',
      between: 'space-between',
    };

    return (
      <div
        data-node-id={node.id}
        data-container-id={node.id}
        data-container-kind="row"
        onClick={handleSelectClick}
        onMouseOver={(e) => {
          if (!showEditorChrome) return;
          e.stopPropagation();
          onHover(node.id);
        }}
        onMouseOut={(e) => {
          if (!showEditorChrome) return;
          e.stopPropagation();
          onHover(null);
        }}
        className={`group/row relative flex rounded-[3px] transition-opacity ${
          isBeingDragged ? 'opacity-35' : ''
        } ${editorOutlineClass} ${
          showEditorChrome && node.children.length === 0
            ? 'min-h-[30px] border border-dashed border-slate-400/60 px-2'
            : ''
        }`}
        style={{
          ...layoutStyle,
          gap: `${node.props.gap}px`,
          alignItems: alignMap[node.props.alignItems],
          justifyContent: justifyMap[node.props.justify],
          padding: `${node.props.paddingY}px ${node.props.paddingX}px`,
          flexWrap: node.props.wrap ? 'wrap' : 'nowrap',
        }}
      >
        {showEditorChrome && (
          <button
            type="button"
            title="拖拽整行调整顺序"
            data-row-handle={node.id}
            onPointerDown={(e) => {
              e.stopPropagation();
              onStartDragNode(node, e);
            }}
            className={`absolute -left-4 top-1/2 -translate-y-1/2 z-10 flex h-5 w-3.5 cursor-grab items-center justify-center rounded text-slate-400 hover:bg-blue-600 hover:text-white transition-opacity ${
              isSelected || isHovered ? 'opacity-100' : 'opacity-0 group-hover/row:opacity-75'
            }`}
          >
            <GripVertical size={11} />
          </button>
        )}
        {hasAnnotations && (
          <span
            title="包含交互批注"
            className="pointer-events-none absolute -right-1 -top-1 z-10 h-2 w-2 rounded-full bg-amber-500 ring-1 ring-white"
          />
        )}
        {node.children.length === 0 && showEditorChrome ? (
          <div className="pointer-events-none flex w-full items-center justify-center py-1 text-[11px] text-slate-400">
            空行 · 拖入控件到此处并排
          </div>
        ) : (
          renderChildrenForRow(node.children)
        )}
      </div>
    );
  }

  // 3. COLLAPSIBLE GROUP
  if (node.type === 'collapsible') {
    const expanded = isPreview
      ? ((previewValues[node.id] as boolean | undefined) ?? node.props.expanded)
      : node.props.expanded;

    return (
      <div
        data-node-id={node.id}
        onClick={handleSelectClick}
        onMouseOver={(e) => {
          if (!showEditorChrome) return;
          e.stopPropagation();
          onHover(node.id);
        }}
        onMouseOut={(e) => {
          if (!showEditorChrome) return;
          e.stopPropagation();
          onHover(null);
        }}
        className={`relative rounded-[5px] transition-opacity ${
          isBeingDragged ? 'opacity-35' : ''
        } ${editorOutlineClass}`}
        style={{
          ...layoutStyle,
          border: node.props.bordered ? `1px solid ${palette.groupBorder}` : 'none',
          backgroundColor: node.props.bordered ? palette.groupBg : 'transparent',
        }}
      >
        {showEditorChrome && (
          <button
            type="button"
            title="拖拽分组"
            onPointerDown={(e) => {
              e.stopPropagation();
              onStartDragNode(node, e);
            }}
            className={`absolute -left-4 top-1.5 z-10 flex h-5 w-3.5 cursor-grab items-center justify-center rounded text-slate-400 hover:bg-blue-600 hover:text-white transition-opacity ${
              isSelected || isHovered ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <GripVertical size={11} />
          </button>
        )}
        {hasAnnotations && (
          <span className="pointer-events-none absolute -right-1 -top-1 z-10 h-2 w-2 rounded-full bg-amber-500 ring-1 ring-white" />
        )}
        <div
          className="flex cursor-pointer items-center gap-1.5 px-2.5 py-1.5 text-[12px] font-semibold select-none"
          style={{ color: palette.textTitle }}
          onClick={(e) => {
            if (isPreview) {
              e.stopPropagation();
              onPreviewAction(
                node,
                !expanded,
                `${!expanded ? '展开' : '折叠'}分组「${node.props.title}」`
              );
            }
          }}
          onDoubleClick={(e) => {
            if (!showEditorChrome) return;
            e.stopPropagation();
            setEditingField('title');
          }}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (isPreview) {
                onPreviewAction(
                  node,
                  !expanded,
                  `${!expanded ? '展开' : '折叠'}分组「${node.props.title}」`
                );
              } else {
                onToggleEditContainer?.(node.id, 'expanded', !expanded);
              }
            }}
            className="flex h-4 w-4 items-center justify-center rounded hover:bg-black/5"
          >
            {expanded ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
          </button>
          {editingField === 'title' ? (
            <InlineEditField
              value={node.props.title}
              onCommit={(val) => {
                setEditingField(null);
                onInlineCommit(node.id, 'title', val);
              }}
              onCancel={() => setEditingField(null)}
              className="text-[12px] font-semibold"
            />
          ) : (
            <span>{node.props.title}</span>
          )}
        </div>

        {expanded && (
          <div
            data-container-id={node.id}
            data-container-kind="column"
            className="flex flex-col px-2.5 pb-2.5 pt-1"
            style={{ gap: `${node.props.gap}px` }}
          >
            {node.children.length === 0 && showEditorChrome ? (
              <div className="rounded border border-dashed border-slate-400/50 py-2 text-center text-[11px] text-slate-400">
                拖入控件到折叠组内
              </div>
            ) : (
              node.children.map((child) => (
                <WindowNodeRenderer
                  key={child.id}
                  node={child}
                  theme={theme}
                  isPreview={isPreview}
                  isExporting={isExporting}
                  selectedId={selectedId}
                  hoveredId={hoveredId}
                  draggingNodeId={draggingNodeId}
                  previewValues={previewValues}
                  onSelect={onSelect}
                  onHover={onHover}
                  onStartDragNode={onStartDragNode}
                  onInlineCommit={onInlineCommit}
                  onPreviewAction={onPreviewAction}
                  onToggleEditContainer={onToggleEditContainer}
                  parentKind="column"
                />
              ))
            )}
          </div>
        )}
      </div>
    );
  }

  // 4. TABS
  if (node.type === 'tabs') {
    const activeTabId = isPreview
      ? ((previewValues[node.id] as string | undefined) ?? node.props.activeTabId)
      : node.props.activeTabId;
    const activeTab = node.tabs.find((t) => t.id === activeTabId) ?? node.tabs[0];

    return (
      <div
        data-node-id={node.id}
        onClick={handleSelectClick}
        onMouseOver={(e) => {
          if (!showEditorChrome) return;
          e.stopPropagation();
          onHover(node.id);
        }}
        onMouseOut={(e) => {
          if (!showEditorChrome) return;
          e.stopPropagation();
          onHover(null);
        }}
        className={`relative flex flex-col rounded-[4px] transition-opacity ${
          isBeingDragged ? 'opacity-35' : ''
        } ${editorOutlineClass}`}
        style={layoutStyle}
      >
        {showEditorChrome && (
          <button
            type="button"
            title="拖拽页签容器"
            onPointerDown={(e) => {
              e.stopPropagation();
              onStartDragNode(node, e);
            }}
            className={`absolute -left-4 top-1 z-10 flex h-5 w-3.5 cursor-grab items-center justify-center rounded text-slate-400 hover:bg-blue-600 hover:text-white transition-opacity ${
              isSelected || isHovered ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <GripVertical size={11} />
          </button>
        )}
        {hasAnnotations && (
          <span className="pointer-events-none absolute -right-1 -top-1 z-10 h-2 w-2 rounded-full bg-amber-500 ring-1 ring-white" />
        )}
        <div
          className={`flex items-center gap-1 ${
            node.props.variant === 'underline'
              ? 'border-b pb-0'
              : node.props.variant === 'pill'
                ? 'rounded-md p-0.5'
                : 'border-b'
          }`}
          style={{
            borderColor: palette.divider,
            backgroundColor: node.props.variant === 'pill' ? palette.segmentedBg : 'transparent',
          }}
        >
          {node.tabs.map((tab) => {
            const active = tab.id === activeTab?.id;
            const tabEditKey = `tab:${tab.id}`;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (isPreview) {
                    onPreviewAction(node, tab.id, `切换页签 → 「${tab.label}」`);
                  } else {
                    onSelect(node.id);
                    onToggleEditContainer?.(node.id, 'activeTabId', tab.id);
                  }
                }}
                onDoubleClick={(e) => {
                  if (!showEditorChrome) return;
                  e.stopPropagation();
                  setEditingField(tabEditKey);
                }}
                className={`px-2.5 py-1 text-[12px] font-medium transition-colors ${
                  node.props.variant === 'underline'
                    ? active
                      ? 'border-b-2 -mb-[1px]'
                      : 'border-b-2 border-transparent -mb-[1px]'
                    : node.props.variant === 'pill'
                      ? 'rounded flex-1 text-center'
                      : active
                        ? 'rounded-t border border-b-0 -mb-[1px]'
                        : ''
                }`}
                style={{
                  color: active ? palette.textTitle : palette.tabInactiveText,
                  borderColor: active
                    ? node.props.variant === 'underline'
                      ? palette.tabActiveBorder
                      : palette.divider
                    : 'transparent',
                  backgroundColor:
                    active && node.props.variant !== 'underline'
                      ? palette.segmentedActiveBg
                      : 'transparent',
                }}
              >
                {editingField === tabEditKey ? (
                  <InlineEditField
                    value={tab.label}
                    onCommit={(val) => {
                      setEditingField(null);
                      onInlineCommit(node.id, tabEditKey, val);
                    }}
                    onCancel={() => setEditingField(null)}
                    className="w-20 text-[12px]"
                  />
                ) : (
                  tab.label
                )}
              </button>
            );
          })}
        </div>

        <div
          data-container-id={node.id}
          data-container-kind="column"
          data-tab-id={activeTab?.id}
          className="flex flex-col pt-2"
          style={{ gap: `${node.props.gap}px` }}
        >
          {!activeTab || activeTab.children.length === 0 ? (
            showEditorChrome ? (
              <div className="rounded border border-dashed border-slate-400/50 py-2.5 text-center text-[11px] text-slate-400">
                拖入控件到此页签
              </div>
            ) : null
          ) : (
            activeTab.children.map((child) => (
              <WindowNodeRenderer
                key={child.id}
                node={child}
                theme={theme}
                isPreview={isPreview}
                isExporting={isExporting}
                selectedId={selectedId}
                hoveredId={hoveredId}
                draggingNodeId={draggingNodeId}
                previewValues={previewValues}
                onSelect={onSelect}
                onHover={onHover}
                onStartDragNode={onStartDragNode}
                onInlineCommit={onInlineCommit}
                onPreviewAction={onPreviewAction}
                onToggleEditContainer={onToggleEditContainer}
                parentKind="column"
              />
            ))
          )}
        </div>
      </div>
    );
  }

  // Leaf controls shared wrapper helper
  const wrapLeaf = (
    content: React.ReactNode,
    extraClass = '',
    customOnDoubleClick?: (e: React.MouseEvent) => void
  ) => (
    <div
      data-node-id={node.id}
      onClick={handleSelectClick}
      onPointerDown={handlePointerDownLeaf}
      onDoubleClick={customOnDoubleClick}
      onMouseOver={(e) => {
        if (!showEditorChrome) return;
        e.stopPropagation();
        onHover(node.id);
      }}
      onMouseOut={(e) => {
        if (!showEditorChrome) return;
        e.stopPropagation();
        onHover(null);
      }}
      className={`relative rounded-[3px] transition-opacity ${
        showEditorChrome ? 'cursor-grab active:cursor-grabbing' : ''
      } ${isBeingDragged ? 'opacity-35' : ''} ${editorOutlineClass} ${extraClass}`}
      style={layoutStyle}
    >
      {hasAnnotations && (
        <span
          title="包含交互批注"
          className="pointer-events-none absolute -right-1 -top-1 z-10 h-2 w-2 rounded-full bg-amber-500 ring-1 ring-white"
        />
      )}
      {content}
    </div>
  );

  // 5. DIVIDER
  if (node.type === 'divider') {
    const isVert = node.props.orientation === 'vertical';
    return wrapLeaf(
      isVert ? (
        <div
          style={{
            width: `${node.props.thickness}px`,
            height: '18px',
            backgroundColor: palette.divider,
            margin: '0 2px',
          }}
        />
      ) : (
        <div
          style={{
            width: '100%',
            height: `${node.props.thickness}px`,
            backgroundColor: palette.divider,
            margin: `${node.props.marginY}px 0`,
          }}
        />
      )
    );
  }

  // 6. SPACER
  if (node.type === 'spacer') {
    return wrapLeaf(
      <div
        className={`flex items-center justify-center ${
          showEditorChrome
            ? 'h-5 rounded border border-dashed border-transparent hover:border-blue-400/60'
            : 'h-1'
        } ${isSelected ? '!border-blue-500/80 bg-blue-500/10' : ''}`}
        style={{ minWidth: `${node.props.minSize}px`, width: '100%' }}
      >
        {showEditorChrome && (
          <span
            className={`pointer-events-none select-none text-[10px] tracking-tight text-blue-500/80 transition-opacity ${
              isSelected || isHovered ? 'opacity-100' : 'opacity-0'
            }`}
          >
            ↔ Spacer
          </span>
        )}
      </div>
    );
  }

  // 7. TEXT
  if (node.type === 'text') {
    const fontSizeMap = {
      title: '13.5px',
      subtitle: '12.5px',
      body: '12px',
      muted: '12px',
      caption: '11px',
      mono: '12px',
    };
    const weightMap = {
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    };
    const colorMap = {
      title: palette.textTitle,
      subtitle: palette.textTitle,
      body: palette.textPrimary,
      muted: palette.textMuted,
      caption: palette.textMuted,
      mono: palette.textPrimary,
    };
    const displayText = siblingSliderPreviewValue ?? node.props.text;

    return wrapLeaf(
      editingField === 'text' ? (
        <InlineEditField
          value={node.props.text}
          onCommit={(val) => {
            setEditingField(null);
            onInlineCommit(node.id, 'text', val);
          }}
          onCancel={() => setEditingField(null)}
          style={{ fontSize: fontSizeMap[node.props.variant], fontWeight: weightMap[node.props.weight] }}
        />
      ) : (
        <div
          className={`leading-[1.35] select-none ${
            node.props.truncate ? 'truncate' : ''
          } ${node.props.variant === 'mono' ? 'font-mono' : ''}`}
          style={{
            fontSize: fontSizeMap[node.props.variant],
            fontWeight: weightMap[node.props.weight],
            color: colorMap[node.props.variant],
            textAlign: node.props.align,
            opacity: node.disabled ? 0.5 : 1,
          }}
        >
          {displayText}
        </div>
      ),
      '',
      (e) => {
        if (!showEditorChrome) return;
        e.stopPropagation();
        setEditingField('text');
      }
    );
  }

  // 8. BADGE
  if (node.type === 'badge') {
    const toneColors = {
      blue: { fg: theme === 'dark' ? '#60A5FA' : '#5B96D4', bg: 'rgba(59,130,246,0.14)', solid: '#2563EB', border: '#60A5FA' },
      gray: { fg: palette.textMuted, bg: theme === 'dark' ? 'rgba(148,163,184,0.16)' : '#E2E8F0', solid: '#475569', border: '#94A3B8' },
      green: { fg: theme === 'dark' ? '#4ADE80' : '#16A34A', bg: 'rgba(34,197,94,0.14)', solid: '#16A34A', border: '#4ADE80' },
      amber: { fg: theme === 'dark' ? '#FBBF24' : '#D97706', bg: 'rgba(245,158,11,0.14)', solid: '#D97706', border: '#FBBF24' },
      red: { fg: theme === 'dark' ? '#F87171' : '#DC2626', bg: 'rgba(239,68,68,0.14)', solid: '#DC2626', border: '#F87171' },
    }[node.props.tone];

    const style: React.CSSProperties =
      node.props.variant === 'text'
        ? { color: toneColors.fg, padding: '0 1px' }
        : node.props.variant === 'soft'
          ? { color: toneColors.fg, backgroundColor: toneColors.bg, padding: '1px 7px', borderRadius: '999px' }
          : node.props.variant === 'solid'
            ? { color: '#FFFFFF', backgroundColor: toneColors.solid, padding: '1px 7px', borderRadius: '999px' }
            : { color: toneColors.fg, border: `1px solid ${toneColors.border}`, padding: '0 6px', borderRadius: '999px' };

    return wrapLeaf(
      editingField === 'text' ? (
        <InlineEditField
          value={node.props.text}
          onCommit={(val) => {
            setEditingField(null);
            onInlineCommit(node.id, 'text', val);
          }}
          onCancel={() => setEditingField(null)}
          className="w-24 text-[12px]"
        />
      ) : (
        <span
          className="inline-flex items-center text-[12px] font-medium leading-[1.35] whitespace-nowrap select-none"
          style={style}
        >
          {node.props.text}
        </span>
      ),
      '',
      (e) => {
        if (!showEditorChrome) return;
        e.stopPropagation();
        setEditingField('text');
      }
    );
  }

  // 9. BUTTON
  if (node.type === 'button') {
    const isDisabled = Boolean(node.disabled);
    const height = node.props.size === 'md' ? '30px' : '26px';
    const paddingX = node.props.size === 'md' ? '16px' : '15px';

    let btnStyle: React.CSSProperties = {
      height,
      padding: `0 ${paddingX}`,
      borderRadius: '4px',
      fontSize: '12.5px',
      fontWeight: 500,
    };

    if (isDisabled) {
      btnStyle = {
        ...btnStyle,
        backgroundColor: palette.buttonDisabledBg,
        border: `1px solid ${palette.buttonDisabledBorder}`,
        color: palette.buttonDisabledText,
        cursor: isPreview ? 'not-allowed' : undefined,
      };
    } else if (node.props.variant === 'primary') {
      btnStyle = {
        ...btnStyle,
        backgroundColor: '#2563EB',
        border: '1px solid #2563EB',
        color: '#FFFFFF',
      };
    } else if (node.props.variant === 'danger') {
      btnStyle = {
        ...btnStyle,
        backgroundColor: theme === 'dark' ? 'rgba(239,68,68,0.18)' : '#FEE2E2',
        border: `1px solid ${theme === 'dark' ? '#7F1D1D' : '#FCA5A5'}`,
        color: theme === 'dark' ? '#FCA5A5' : '#B91C1C',
      };
    } else if (node.props.variant === 'ghost') {
      btnStyle = {
        ...btnStyle,
        backgroundColor: 'transparent',
        border: '1px solid transparent',
        color: palette.textMuted,
      };
    } else if (node.props.variant === 'secondary') {
      btnStyle = {
        ...btnStyle,
        backgroundColor: 'transparent',
        border: `1px solid ${palette.surfaceControlBorder}`,
        color: palette.buttonText,
      };
    } else {
      btnStyle = {
        ...btnStyle,
        backgroundColor: palette.buttonBg,
        border: `1px solid ${palette.buttonBorder}`,
        color: palette.buttonText,
      };
    }

    return wrapLeaf(
      editingField === 'text' ? (
        <InlineEditField
          value={node.props.text}
          onCommit={(val) => {
            setEditingField(null);
            onInlineCommit(node.id, 'text', val);
          }}
          onCancel={() => setEditingField(null)}
          className="h-[26px] w-24 text-[12px]"
        />
      ) : (
        <button
          type="button"
          disabled={isPreview && isDisabled}
          onClick={(e) => {
            if (isPreview && !isDisabled) {
              e.stopPropagation();
              onPreviewAction(node, Date.now(), `点击按钮「${node.props.text}」`);
            }
          }}
          className={`inline-flex w-full items-center justify-center whitespace-nowrap transition-transform ${
            isPreview && !isDisabled ? 'active:scale-[0.97] hover:brightness-95 cursor-pointer' : ''
          }`}
          style={btnStyle}
        >
          {node.props.text}
        </button>
      ),
      '',
      (e) => {
        if (!showEditorChrome) return;
        e.stopPropagation();
        setEditingField('text');
      }
    );
  }

  // 10. ICON BUTTON
  if (node.type === 'iconButton') {
    const isDisabled = Boolean(node.disabled);
    const dim = node.props.size === 'md' ? 30 : 26;
    const style: React.CSSProperties = isDisabled
      ? {
          width: dim,
          height: dim,
          backgroundColor: palette.buttonDisabledBg,
          border: `1px solid ${palette.buttonDisabledBorder}`,
          color: palette.buttonDisabledText,
        }
      : node.props.variant === 'primary'
        ? { width: dim, height: dim, backgroundColor: '#2563EB', border: '1px solid #2563EB', color: '#FFFFFF' }
        : node.props.variant === 'danger'
          ? {
              width: dim,
              height: dim,
              backgroundColor: theme === 'dark' ? 'rgba(239,68,68,0.18)' : '#FEE2E2',
              border: `1px solid ${theme === 'dark' ? '#7F1D1D' : '#FCA5A5'}`,
              color: theme === 'dark' ? '#FCA5A5' : '#DC2626',
            }
          : node.props.variant === 'ghost'
            ? { width: dim, height: dim, backgroundColor: 'transparent', border: '1px solid transparent', color: palette.textMuted }
            : { width: dim, height: dim, backgroundColor: palette.buttonBg, border: `1px solid ${palette.buttonBorder}`, color: palette.buttonText };

    return wrapLeaf(
      <button
        type="button"
        title={node.props.tooltip}
        disabled={isPreview && isDisabled}
        onClick={(e) => {
          if (isPreview && !isDisabled) {
            e.stopPropagation();
            onPreviewAction(
              node,
              Date.now(),
              `点击图标按钮 [${node.props.icon}]${node.props.tooltip ? ` (${node.props.tooltip})` : ''}`
            );
          }
        }}
        className={`inline-flex items-center justify-center rounded-[4px] transition-transform ${
          isPreview && !isDisabled ? 'active:scale-95 hover:brightness-95 cursor-pointer' : ''
        }`}
        style={style}
      >
        <DesktopActionIcon name={node.props.icon} size={node.props.size === 'md' ? 15 : 13} />
      </button>
    );
  }

  // 11. CHECKBOX
  if (node.type === 'checkbox') {
    const checked = isPreview
      ? ((previewValues[node.id] as boolean | undefined) ?? node.props.checked)
      : node.props.checked;

    return wrapLeaf(
      <div
        className={`inline-flex items-center gap-1.5 select-none ${
          isPreview && !node.disabled ? 'cursor-pointer' : ''
        }`}
        style={{ opacity: node.disabled ? 0.5 : 1 }}
        onClick={(e) => {
          if (isPreview && !node.disabled) {
            e.stopPropagation();
            onPreviewAction(
              node,
              !checked,
              `${!checked ? '勾选' : '取消勾选'}「${node.props.label}」`
            );
          }
        }}
      >
        <span
          className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] transition-colors"
          style={{
            backgroundColor: checked ? '#2563EB' : palette.checkboxBg,
            border: `1px solid ${checked ? '#2563EB' : palette.checkboxBorder}`,
          }}
        >
          {checked && <Check size={11} strokeWidth={3} className="text-white" />}
        </span>
        {editingField === 'label' ? (
          <InlineEditField
            value={node.props.label}
            onCommit={(val) => {
              setEditingField(null);
              onInlineCommit(node.id, 'label', val);
            }}
            onCancel={() => setEditingField(null)}
            className="w-24 text-[12px]"
          />
        ) : (
          <span className="text-[12px] leading-tight whitespace-nowrap" style={{ color: palette.textPrimary }}>
            {node.props.label}
          </span>
        )}
      </div>,
      '',
      (e) => {
        if (!showEditorChrome) return;
        e.stopPropagation();
        setEditingField('label');
      }
    );
  }

  // 12. TOGGLE
  if (node.type === 'toggle') {
    const checked = isPreview
      ? ((previewValues[node.id] as boolean | undefined) ?? node.props.checked)
      : node.props.checked;

    const labelEl =
      editingField === 'label' ? (
        <InlineEditField
          value={node.props.label}
          onCommit={(val) => {
            setEditingField(null);
            onInlineCommit(node.id, 'label', val);
          }}
          onCancel={() => setEditingField(null)}
          className="w-24 text-[12px]"
        />
      ) : (
        <span className="text-[12px]" style={{ color: palette.textPrimary }}>
          {node.props.label}
        </span>
      );

    const switchEl = (
      <span
        className="relative inline-flex h-[18px] w-[32px] shrink-0 items-center rounded-full transition-colors"
        style={{
          backgroundColor: checked ? '#2563EB' : theme === 'dark' ? '#384457' : '#CBD5E1',
        }}
      >
        <span
          className={`inline-block h-[14px] w-[14px] rounded-full bg-white shadow-xs transition-transform ${
            checked ? 'translate-x-[16px]' : 'translate-x-[2px]'
          }`}
        />
      </span>
    );

    return wrapLeaf(
      <div
        className={`flex w-full items-center gap-2 select-none ${
          node.props.labelPosition === 'left' ? 'justify-between' : 'justify-start'
        } ${isPreview && !node.disabled ? 'cursor-pointer' : ''}`}
        style={{ opacity: node.disabled ? 0.5 : 1 }}
        onClick={(e) => {
          if (isPreview && !node.disabled) {
            e.stopPropagation();
            onPreviewAction(
              node,
              !checked,
              `${!checked ? '开启' : '关闭'}开关「${node.props.label}」`
            );
          }
        }}
      >
        {node.props.labelPosition === 'left' ? (
          <>
            {labelEl}
            {switchEl}
          </>
        ) : (
          <>
            {switchEl}
            {labelEl}
          </>
        )}
      </div>,
      '',
      (e) => {
        if (!showEditorChrome) return;
        e.stopPropagation();
        setEditingField('label');
      }
    );
  }

  // 13. INPUT
  if (node.type === 'input') {
    const val = isPreview
      ? ((previewValues[node.id] as string | undefined) ?? node.props.value)
      : node.props.value;

    return wrapLeaf(
      <div
        className="flex h-[26px] w-full items-center rounded-[4px] px-2 text-[12px]"
        style={{
          backgroundColor: palette.surfaceControl,
          border: `1px solid ${palette.surfaceControlBorder}`,
          opacity: node.disabled ? 0.55 : 1,
        }}
      >
        {node.props.prefixLabel && (
          <span className="mr-1.5 text-[11px]" style={{ color: palette.textMuted }}>
            {node.props.prefixLabel}
          </span>
        )}
        {isPreview ? (
          <input
            type="text"
            disabled={node.disabled}
            value={val}
            placeholder={node.props.placeholder}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) =>
              onPreviewAction(node, e.target.value, `输入文本 → "${e.target.value}"`)
            }
            className="w-full bg-transparent outline-none"
            style={{ color: palette.textPrimary }}
          />
        ) : editingField === 'value' ? (
          <InlineEditField
            value={node.props.value}
            onCommit={(next) => {
              setEditingField(null);
              onInlineCommit(node.id, 'value', next);
            }}
            onCancel={() => setEditingField(null)}
            className="w-full border-0 bg-transparent px-0 text-[12px] shadow-none"
          />
        ) : (
          <span
            className="w-full truncate"
            style={{ color: val ? palette.textPrimary : palette.textMuted }}
          >
            {val || node.props.placeholder}
          </span>
        )}
      </div>,
      '',
      (e) => {
        if (!showEditorChrome) return;
        e.stopPropagation();
        setEditingField('value');
      }
    );
  }

  // 14. NUMBER INPUT
  if (node.type === 'numberInput') {
    const val = isPreview
      ? ((previewValues[node.id] as number | undefined) ?? node.props.value)
      : node.props.value;

    return wrapLeaf(
      <div
        className="flex h-[26px] w-full items-center rounded-[4px] px-2 text-[12.5px] tabular-nums"
        style={{
          backgroundColor: palette.surfaceControl,
          border: `1px solid ${palette.surfaceControlBorder}`,
          opacity: node.disabled ? 0.55 : 1,
        }}
      >
        {isPreview ? (
          <input
            type="number"
            disabled={node.disabled}
            min={node.props.min}
            max={node.props.max}
            step={node.props.step}
            value={val}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => {
              const num = Number(e.target.value);
              if (!Number.isNaN(num)) {
                onPreviewAction(node, num, `修改数值 → ${num}${node.props.unit}`);
              }
            }}
            className="w-full bg-transparent outline-none tabular-nums"
            style={{ color: palette.textPrimary }}
          />
        ) : editingField === 'value' ? (
          <InlineEditField
            value={String(node.props.value)}
            onCommit={(next) => {
              setEditingField(null);
              const n = Number(next);
              if (!Number.isNaN(n)) onInlineCommit(node.id, 'value', n);
            }}
            onCancel={() => setEditingField(null)}
            className="w-full border-0 bg-transparent px-0 text-[12.5px] shadow-none"
          />
        ) : (
          <span className="w-full truncate" style={{ color: palette.textPrimary }}>
            {val}
          </span>
        )}
        {node.props.unit && (
          <span className="ml-1 shrink-0 text-[11px]" style={{ color: palette.textMuted }}>
            {node.props.unit}
          </span>
        )}
        {node.props.showStepper && (
          <div className="ml-1.5 flex shrink-0 items-center gap-0.5">
            <button
              type="button"
              disabled={!isPreview || node.disabled}
              onClick={(e) => {
                if (!isPreview || node.disabled) return;
                e.stopPropagation();
                const next = Number((val - node.props.step).toFixed(4));
                onPreviewAction(node, next, `减少数值 → ${next}${node.props.unit}`);
              }}
              className="flex h-4 w-4 items-center justify-center rounded hover:bg-black/10 text-[11px]"
              style={{ color: palette.textMuted }}
            >
              -
            </button>
            <button
              type="button"
              disabled={!isPreview || node.disabled}
              onClick={(e) => {
                if (!isPreview || node.disabled) return;
                e.stopPropagation();
                const next = Number((val + node.props.step).toFixed(4));
                onPreviewAction(node, next, `增加数值 → ${next}${node.props.unit}`);
              }}
              className="flex h-4 w-4 items-center justify-center rounded hover:bg-black/10 text-[11px]"
              style={{ color: palette.textMuted }}
            >
              +
            </button>
          </div>
        )}
      </div>,
      '',
      (e) => {
        if (!showEditorChrome) return;
        e.stopPropagation();
        setEditingField('value');
      }
    );
  }

  // 15. SLIDER
  if (node.type === 'slider') {
    const val = isPreview
      ? ((previewValues[node.id] as number | undefined) ?? node.props.value)
      : node.props.value;
    const span = Math.max(1e-6, node.props.max - node.props.min);
    const pct = Math.max(0, Math.min(100, ((val - node.props.min) / span) * 100));

    return wrapLeaf(
      <div
        className="flex w-full items-center gap-2"
        style={{ opacity: node.disabled ? 0.5 : 1 }}
      >
        <div className="relative mx-[6px] flex h-5 flex-1 items-center">
          <div
            className="h-[4px] w-full overflow-hidden rounded-full"
            style={{ backgroundColor: palette.sliderTrack }}
          >
            <div
              className="h-full rounded-full"
              style={{
                width: `${pct}%`,
                backgroundColor: palette.sliderFill,
              }}
            />
          </div>
          <div
            className="pointer-events-none absolute top-1/2 h-[10px] w-[10px] -translate-x-1/2 -translate-y-1/2 rounded-full shadow-xs"
            style={{
              left: `${pct}%`,
              backgroundColor: palette.sliderThumb,
            }}
          />
          {isPreview && (
            <input
              type="range"
              disabled={node.disabled}
              min={node.props.min}
              max={node.props.max}
              step={node.props.step}
              value={val}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => {
                const next = Number(e.target.value);
                onPreviewAction(
                  node,
                  next,
                  `调节滑块 → ${next}${node.props.valueSuffix}`
                );
              }}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          )}
        </div>
        {node.props.showValue && (
          <span className="shrink-0 text-[12px] tabular-nums" style={{ color: palette.textPrimary }}>
            {val}
            {node.props.valueSuffix}
          </span>
        )}
      </div>
    );
  }

  // 16. SELECT
  if (node.type === 'select') {
    const val = isPreview
      ? ((previewValues[node.id] as string | undefined) ?? node.props.value)
      : node.props.value;

    return wrapLeaf(
      <div
        className="relative flex h-[26px] w-full items-center rounded-[4px] px-2 text-[12px]"
        style={{
          backgroundColor: palette.surfaceControl,
          border: `1px solid ${palette.surfaceControlBorder}`,
          opacity: node.disabled ? 0.55 : 1,
        }}
      >
        {isPreview ? (
          <select
            disabled={node.disabled}
            value={val}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) =>
              onPreviewAction(node, e.target.value, `下拉选择 → 「${e.target.value}」`)
            }
            className="w-full appearance-none bg-transparent pr-5 outline-none cursor-pointer"
            style={{ color: palette.textPrimary }}
          >
            {node.props.options.map((opt) => (
              <option key={opt} value={opt} className="text-slate-900">
                {opt}
              </option>
            ))}
          </select>
        ) : (
          <span className="w-full truncate pr-4" style={{ color: palette.textPrimary }}>
            {val || node.props.placeholder}
          </span>
        )}
        <ChevronDown
          size={13}
          className="pointer-events-none absolute right-1.5"
          style={{ color: palette.textMuted }}
        />
      </div>
    );
  }

  // 17. SEGMENTED
  if (node.type === 'segmented') {
    const val = isPreview
      ? ((previewValues[node.id] as string | undefined) ?? node.props.value)
      : node.props.value;

    return wrapLeaf(
      <div
        className="inline-flex w-full items-center rounded-[5px] p-[2px]"
        style={{
          backgroundColor: palette.segmentedBg,
          opacity: node.disabled ? 0.55 : 1,
        }}
      >
        {node.props.options.map((opt) => {
          const active = opt === val;
          return (
            <button
              key={opt}
              type="button"
              disabled={isPreview && node.disabled}
              onClick={(e) => {
                if (isPreview && !node.disabled) {
                  e.stopPropagation();
                  onPreviewAction(node, opt, `切换分段 → 「${opt}」`);
                }
              }}
              className={`flex-1 rounded-[3.5px] px-2 py-[3px] text-[11.5px] font-medium transition-all ${
                isPreview && !node.disabled ? 'cursor-pointer' : ''
              }`}
              style={{
                backgroundColor: active ? palette.segmentedActiveBg : 'transparent',
                color: active ? palette.textTitle : palette.textMuted,
                boxShadow: active ? '0 1px 2px rgba(0,0,0,0.08)' : 'none',
              }}
            >
              {opt}
            </button>
          );
        })}
      </div>
    );
  }

  // 18. WAVEFORM / PROGRESS
  if (node.type === 'waveform') {
    const progress = isPreview
      ? ((previewValues[node.id] as number | undefined) ?? node.props.progress)
      : node.props.progress;

    return wrapLeaf(
      <div
        className="flex w-full flex-col gap-1 rounded-[4px] px-2 py-1.5"
        style={{
          backgroundColor: theme === 'dark' ? '#131822' : '#E9EFF6',
          border: `1px solid ${palette.divider}`,
        }}
      >
        {node.props.mode === 'waveform' ? (
          <div
            className={`flex h-6 items-end gap-[2px] ${isPreview ? 'cursor-pointer' : ''}`}
            onClick={(e) => {
              if (!isPreview) return;
              e.stopPropagation();
              const rect = e.currentTarget.getBoundingClientRect();
              const pct = Math.max(
                0,
                Math.min(100, Math.round(((e.clientX - rect.left) / rect.width) * 100))
              );
              onPreviewAction(node, pct, `拖拽波形进度 → ${pct}%`);
            }}
          >
            {node.props.peaks.map((peak, i) => {
              const barPct = ((i + 1) / node.props.peaks.length) * 100;
              const filled = barPct <= progress;
              return (
                <div
                  key={i}
                  className="flex-1 rounded-[1px] transition-colors"
                  style={{
                    height: `${Math.max(18, Math.min(100, peak))}%`,
                    backgroundColor: filled ? palette.waveformActive : palette.waveformIdle,
                  }}
                />
              );
            })}
          </div>
        ) : (
          <div
            className={`h-2 w-full overflow-hidden rounded-full ${isPreview ? 'cursor-pointer' : ''}`}
            style={{ backgroundColor: palette.waveformIdle }}
            onClick={(e) => {
              if (!isPreview) return;
              e.stopPropagation();
              const rect = e.currentTarget.getBoundingClientRect();
              const pct = Math.max(
                0,
                Math.min(100, Math.round(((e.clientX - rect.left) / rect.width) * 100))
              );
              onPreviewAction(node, pct, `定位进度条 → ${pct}%`);
            }}
          >
            <div
              className="h-full rounded-full"
              style={{ width: `${progress}%`, backgroundColor: palette.waveformActive }}
            />
          </div>
        )}
        <div className="flex items-center justify-between text-[10.5px] tabular-nums" style={{ color: palette.textMuted }}>
          <span>{progress}%</span>
          <span>{node.props.durationText}</span>
        </div>
      </div>
    );
  }

  // 19. FILE ROW
  if (node.type === 'fileRow') {
    const fileVal = isPreview
      ? ((previewValues[node.id] as string | undefined) ?? node.props.fileName)
      : node.props.fileName;

    return wrapLeaf(
      <div
        className="flex w-full items-center gap-2 rounded-[4px] px-2 py-1"
        style={{
          backgroundColor: palette.surfaceControl,
          border: `1px solid ${palette.surfaceControlBorder}`,
          opacity: node.disabled ? 0.55 : 1,
        }}
      >
        <FolderOpen size={13} className="shrink-0" style={{ color: palette.textMuted }} />
        {editingField === 'fileName' ? (
          <InlineEditField
            value={node.props.fileName}
            onCommit={(val) => {
              setEditingField(null);
              onInlineCommit(node.id, 'fileName', val);
            }}
            onCancel={() => setEditingField(null)}
            className="flex-1 text-[12px]"
          />
        ) : (
          <span
            className="min-w-0 flex-1 truncate text-[12px]"
            style={{ color: fileVal ? palette.textPrimary : palette.textMuted }}
          >
            {fileVal || node.props.emptyText}
          </span>
        )}
        {node.props.statusText && (
          <span className="shrink-0 text-[11px]" style={{ color: palette.textMuted }}>
            {node.props.statusText}
          </span>
        )}
        <button
          type="button"
          disabled={isPreview && node.disabled}
          onClick={(e) => {
            if (isPreview && !node.disabled) {
              e.stopPropagation();
              onPreviewAction(
                node,
                fileVal || 'selected_audio.wav',
                `点击文件行按钮「${node.props.buttonText}」`
              );
            }
          }}
          className={`shrink-0 rounded-[3px] px-2 py-0.5 text-[11px] font-medium ${
            isPreview && !node.disabled ? 'cursor-pointer hover:brightness-95' : ''
          }`}
          style={{
            backgroundColor: palette.buttonBg,
            color: palette.buttonText,
          }}
        >
          {node.props.buttonText}
        </button>
      </div>,
      '',
      (e) => {
        if (!showEditorChrome) return;
        e.stopPropagation();
        setEditingField('fileName');
      }
    );
  }

  // 20. TRANSPORT BAR
  if (node.type === 'transportBar') {
    const pv = isPreview
      ? (previewValues[node.id] as
          | { playing: boolean; looping: boolean; shuffling: boolean }
          | undefined)
      : undefined;
    const playing = pv?.playing ?? node.props.playing;
    const looping = pv?.looping ?? node.props.looping;
    const shuffling = pv?.shuffling ?? node.props.shuffling;
    const isDisabled = Boolean(node.disabled);
    const btnSize = node.props.size === 'md' ? 30 : 26;
    const playSize = node.props.size === 'md' ? 34 : 30;
    const iconSize = node.props.size === 'md' ? 14 : 13;

    const justifyMap = {
      left: 'justify-start',
      center: 'justify-center',
      right: 'justify-end',
    };

    const subBtnCls = `inline-flex items-center justify-center transition-colors ${
      node.props.variant === 'pill' ? 'rounded-full' : 'rounded-[4px]'
    } ${isPreview && !isDisabled ? 'cursor-pointer hover:brightness-95 active:scale-95' : ''}`;

    const makeSubStyle = (active = false): React.CSSProperties => ({
      width: btnSize,
      height: btnSize,
      backgroundColor: active
        ? theme === 'dark'
          ? 'rgba(59,130,246,0.22)'
          : '#DBEAFE'
        : node.props.variant === 'classic'
          ? palette.buttonBg
          : 'transparent',
      border:
        node.props.variant === 'classic'
          ? `1px solid ${active ? '#3B82F6' : palette.buttonBorder}`
          : '1px solid transparent',
      color: active ? '#2563EB' : palette.textPrimary,
    });

    const playBtnStyle: React.CSSProperties = {
      width: playSize,
      height: playSize,
      backgroundColor: '#2563EB',
      color: '#FFFFFF',
    };

    return wrapLeaf(
      <div
        className={`flex w-full items-center gap-1.5 ${justifyMap[node.props.align]} ${
          node.props.variant === 'pill' ? 'rounded-full px-2 py-1' : 'py-0.5'
        }`}
        style={{
          opacity: isDisabled ? 0.5 : 1,
          backgroundColor:
            node.props.variant === 'pill'
              ? theme === 'dark'
                ? '#151B26'
                : '#E9EFF6'
              : 'transparent',
          border:
            node.props.variant === 'pill' ? `1px solid ${palette.divider}` : 'none',
        }}
      >
        {node.props.showShuffle && (
          <button
            type="button"
            title="随机播放"
            disabled={isPreview && isDisabled}
            onClick={(e) => {
              if (!isPreview || isDisabled) return;
              e.stopPropagation();
              const next = !shuffling;
              onPreviewAction(
                node,
                { playing, looping, shuffling: next },
                next ? '开启随机' : '关闭随机'
              );
            }}
            className={subBtnCls}
            style={makeSubStyle(shuffling)}
          >
            <Shuffle size={iconSize} />
          </button>
        )}

        {node.props.showSkip && (
          <button
            type="button"
            title="上一曲 / 跳至起点"
            disabled={isPreview && isDisabled}
            onClick={(e) => {
              if (!isPreview || isDisabled) return;
              e.stopPropagation();
              onPreviewAction(
                node,
                { playing, looping, shuffling },
                '上一曲 / 跳至起点'
              );
            }}
            className={subBtnCls}
            style={makeSubStyle(false)}
          >
            <SkipBack size={iconSize} />
          </button>
        )}

        {node.props.showStepFrame && (
          <button
            type="button"
            title="上一帧"
            disabled={isPreview && isDisabled}
            onClick={(e) => {
              if (!isPreview || isDisabled) return;
              e.stopPropagation();
              onPreviewAction(node, { playing, looping, shuffling }, '上一帧');
            }}
            className={subBtnCls}
            style={makeSubStyle(false)}
          >
            <StepBack size={iconSize} />
          </button>
        )}

        <button
          type="button"
          title={playing ? '暂停播放' : '开始播放'}
          disabled={isPreview && isDisabled}
          onClick={(e) => {
            if (!isPreview || isDisabled) return;
            e.stopPropagation();
            const nextPlaying = !playing;
            onPreviewAction(
              node,
              { playing: nextPlaying, looping, shuffling },
              nextPlaying ? '开始播放' : '暂停播放'
            );
          }}
          className={`inline-flex items-center justify-center transition-transform ${
            node.props.variant === 'pill' ? 'rounded-full' : 'rounded-[5px]'
          } ${isPreview && !isDisabled ? 'cursor-pointer hover:brightness-105 active:scale-95' : ''}`}
          style={playBtnStyle}
        >
          {playing ? <Pause size={iconSize + 1} /> : <Play size={iconSize + 1} />}
        </button>

        {node.props.showStop && (
          <button
            type="button"
            title="停止播放"
            disabled={isPreview && isDisabled}
            onClick={(e) => {
              if (!isPreview || isDisabled) return;
              e.stopPropagation();
              onPreviewAction(
                node,
                { playing: false, looping, shuffling },
                '停止播放'
              );
            }}
            className={subBtnCls}
            style={makeSubStyle(false)}
          >
            <Square size={iconSize - 1} />
          </button>
        )}

        {node.props.showStepFrame && (
          <button
            type="button"
            title="下一帧"
            disabled={isPreview && isDisabled}
            onClick={(e) => {
              if (!isPreview || isDisabled) return;
              e.stopPropagation();
              onPreviewAction(node, { playing, looping, shuffling }, '下一帧');
            }}
            className={subBtnCls}
            style={makeSubStyle(false)}
          >
            <StepForward size={iconSize} />
          </button>
        )}

        {node.props.showSkip && (
          <button
            type="button"
            title="下一曲 / 跳至末尾"
            disabled={isPreview && isDisabled}
            onClick={(e) => {
              if (!isPreview || isDisabled) return;
              e.stopPropagation();
              onPreviewAction(
                node,
                { playing, looping, shuffling },
                '下一曲 / 跳至末尾'
              );
            }}
            className={subBtnCls}
            style={makeSubStyle(false)}
          >
            <SkipForward size={iconSize} />
          </button>
        )}

        {node.props.showLoop && (
          <button
            type="button"
            title="循环播放"
            disabled={isPreview && isDisabled}
            onClick={(e) => {
              if (!isPreview || isDisabled) return;
              e.stopPropagation();
              const next = !looping;
              onPreviewAction(
                node,
                { playing, looping: next, shuffling },
                next ? '开启循环' : '关闭循环'
              );
            }}
            className={subBtnCls}
            style={makeSubStyle(looping)}
          >
            <Repeat size={iconSize} />
          </button>
        )}
      </div>
    );
  }

  // 21. SEEK BAR
  if (node.type === 'seekBar') {
    const duration = Math.max(1, node.props.duration);
    const currentTime = isPreview
      ? Math.max(0, Math.min(duration, (previewValues[node.id] as number | undefined) ?? node.props.currentTime))
      : Math.max(0, Math.min(duration, node.props.currentTime));
    const pct = Math.max(0, Math.min(100, (currentTime / duration) * 100));
    const bufferedPct = Math.max(0, Math.min(100, node.props.buffered));
    const showTime = node.props.showTime && node.props.timePosition !== 'none';
    const curLabel = formatTimecode(currentTime);
    const durLabel = formatTimecode(duration);

    const trackEl = (
      <div className="relative flex h-5 flex-1 items-center">
        <div
          className="relative h-[5px] w-full overflow-hidden rounded-full"
          style={{ backgroundColor: theme === 'dark' ? '#2A3446' : '#DCE4EE' }}
        >
          <div
            className="absolute inset-y-0 left-0 rounded-full"
            style={{
              width: `${bufferedPct}%`,
              backgroundColor: theme === 'dark' ? '#3F4E68' : '#CBD5E1',
            }}
          />
          <div
            className="absolute inset-y-0 left-0 rounded-full"
            style={{ width: `${pct}%`, backgroundColor: '#2563EB' }}
          />
        </div>
        {node.props.showMarker && (
          <div
            title={`起播标记 ${node.props.markerPercent}%`}
            className="pointer-events-none absolute top-1/2 h-3 w-[2px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-500"
            style={{ left: `${Math.max(0, Math.min(100, node.props.markerPercent))}%` }}
          />
        )}
        <div
          className="pointer-events-none absolute top-1/2 h-[11px] w-[11px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-xs"
          style={{ left: `${pct}%`, backgroundColor: '#2563EB' }}
        />
        {isPreview && (
          <input
            type="range"
            disabled={node.disabled}
            min={0}
            max={duration}
            step={1}
            value={Math.round(currentTime)}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => {
              const next = Number(e.target.value);
              onPreviewAction(
                node,
                next,
                `跳转播放进度 → ${formatTimecode(next)} / ${durLabel}`
              );
            }}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        )}
      </div>
    );

    return wrapLeaf(
      <div className="w-full" style={{ opacity: node.disabled ? 0.5 : 1 }}>
        {showTime && node.props.timePosition === 'top' && (
          <div className="mb-0.5 flex items-center justify-between text-[10.5px] font-mono tabular-nums" style={{ color: palette.textMuted }}>
            <span>{curLabel}</span>
            <span>{durLabel}</span>
          </div>
        )}
        {showTime && node.props.timePosition === 'sides' ? (
          <div className="flex w-full items-center gap-2">
            <span className="shrink-0 text-[11px] font-mono tabular-nums" style={{ color: palette.textPrimary }}>
              {curLabel}
            </span>
            {trackEl}
            <span className="shrink-0 text-[11px] font-mono tabular-nums" style={{ color: palette.textMuted }}>
              {durLabel}
            </span>
          </div>
        ) : (
          trackEl
        )}
        {showTime && node.props.timePosition === 'bottom' && (
          <div className="mt-0.5 flex items-center justify-between text-[10.5px] font-mono tabular-nums" style={{ color: palette.textMuted }}>
            <span>{curLabel}</span>
            <span>{durLabel}</span>
          </div>
        )}
      </div>
    );
  }

  // 22. VOLUME CONTROL
  if (node.type === 'volumeControl') {
    const pv = isPreview
      ? (previewValues[node.id] as { volume: number; muted: boolean } | undefined)
      : undefined;
    const volume = pv?.volume ?? node.props.volume;
    const muted = pv?.muted ?? node.props.muted;
    const effective = muted ? 0 : Math.max(0, Math.min(100, volume));
    const isDisabled = Boolean(node.disabled);

    const VolIcon = muted || effective === 0 ? VolumeX : effective < 50 ? Volume1 : Volume2;

    return wrapLeaf(
      <div
        className={`flex w-full items-center ${node.props.compact ? 'gap-1.5' : 'gap-2'}`}
        style={{ opacity: isDisabled ? 0.5 : 1 }}
      >
        <button
          type="button"
          title={muted ? '取消静音' : '静音'}
          disabled={isPreview && isDisabled}
          onClick={(e) => {
            if (!isPreview || isDisabled) return;
            e.stopPropagation();
            const nextMuted = !muted;
            onPreviewAction(
              node,
              { volume, muted: nextMuted },
              nextMuted ? '静音' : `取消静音 (${volume}%)`
            );
          }}
          className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded transition-colors ${
            isPreview && !isDisabled ? 'cursor-pointer hover:bg-black/10 dark:hover:bg-white/10' : ''
          }`}
          style={{ color: muted ? '#EF4444' : palette.textPrimary }}
        >
          <VolIcon size={14} />
        </button>

        <div className="relative flex h-5 flex-1 items-center">
          <div
            className="h-[4px] w-full overflow-hidden rounded-full"
            style={{ backgroundColor: palette.sliderTrack }}
          >
            <div
              className="h-full rounded-full"
              style={{
                width: `${effective}%`,
                backgroundColor: muted ? palette.textMuted : '#2563EB',
              }}
            />
          </div>
          <div
            className="pointer-events-none absolute top-1/2 h-[10px] w-[10px] -translate-x-1/2 -translate-y-1/2 rounded-full shadow-xs"
            style={{
              left: `${effective}%`,
              backgroundColor: palette.sliderThumb,
            }}
          />
          {isPreview && (
            <input
              type="range"
              disabled={isDisabled}
              min={0}
              max={100}
              step={1}
              value={effective}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => {
                const nextVol = Number(e.target.value);
                onPreviewAction(
                  node,
                  { volume: nextVol, muted: nextVol === 0 },
                  `调节音量 → ${nextVol}%`
                );
              }}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          )}
        </div>

        {node.props.showValue && (
          <span
            className="w-8 shrink-0 text-right text-[11.5px] tabular-nums"
            style={{ color: muted ? palette.textMuted : palette.textPrimary }}
          >
            {effective}%
          </span>
        )}
      </div>
    );
  }

  // 23. PLAYBACK RATE
  if (node.type === 'playbackRate') {
    const rate = isPreview
      ? ((previewValues[node.id] as string | undefined) ?? node.props.rate)
      : node.props.rate;
    const isDisabled = Boolean(node.disabled);
    const presets = node.props.presets.length > 0 ? node.props.presets : ['1.0x'];

    if (node.props.variant === 'select') {
      return wrapLeaf(
        <div
          className="relative flex h-[26px] items-center rounded-[4px] px-2 text-[11.5px] font-mono"
          style={{
            backgroundColor: palette.surfaceControl,
            border: `1px solid ${palette.surfaceControlBorder}`,
            opacity: isDisabled ? 0.55 : 1,
          }}
        >
          {isPreview ? (
            <select
              disabled={isDisabled}
              value={rate}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) =>
                onPreviewAction(node, e.target.value, `切换倍速 → ${e.target.value}`)
              }
              className="w-full appearance-none bg-transparent pr-4 outline-none cursor-pointer"
              style={{ color: palette.textPrimary }}
            >
              {presets.map((p) => (
                <option key={p} value={p} className="text-slate-900">
                  {p}
                </option>
              ))}
            </select>
          ) : (
            <span className="pr-4" style={{ color: palette.textPrimary }}>
              {rate}
            </span>
          )}
          <ChevronDown
            size={12}
            className="pointer-events-none absolute right-1.5"
            style={{ color: palette.textMuted }}
          />
        </div>
      );
    }

    if (node.props.variant === 'segmented') {
      return wrapLeaf(
        <div
          className="inline-flex items-center rounded-[5px] p-[2px]"
          style={{
            backgroundColor: palette.segmentedBg,
            opacity: isDisabled ? 0.55 : 1,
          }}
        >
          {presets.map((p) => {
            const active = p === rate;
            return (
              <button
                key={p}
                type="button"
                disabled={isPreview && isDisabled}
                onClick={(e) => {
                  if (!isPreview || isDisabled) return;
                  e.stopPropagation();
                  onPreviewAction(node, p, `切换倍速 → ${p}`);
                }}
                className={`rounded-[3.5px] px-1.5 py-[2px] text-[11px] font-mono font-medium transition-all ${
                  isPreview && !isDisabled ? 'cursor-pointer' : ''
                }`}
                style={{
                  backgroundColor: active ? palette.segmentedActiveBg : 'transparent',
                  color: active ? palette.textTitle : palette.textMuted,
                  boxShadow: active ? '0 1px 2px rgba(0,0,0,0.08)' : 'none',
                }}
              >
                {p}
              </button>
            );
          })}
        </div>
      );
    }

    // Default: 'cycle' button
    return wrapLeaf(
      <button
        type="button"
        disabled={isPreview && isDisabled}
        onClick={(e) => {
          if (!isPreview || isDisabled) return;
          e.stopPropagation();
          const idx = presets.indexOf(rate);
          const next = presets[(idx + 1) % presets.length];
          onPreviewAction(node, next, `切换倍速 → ${next}`);
        }}
        className={`inline-flex h-[26px] items-center justify-center rounded-[4px] px-2 text-[11.5px] font-mono font-semibold tabular-nums transition-transform ${
          isPreview && !isDisabled ? 'cursor-pointer hover:brightness-95 active:scale-95' : ''
        }`}
        style={{
          backgroundColor: palette.buttonBg,
          border: `1px solid ${palette.buttonBorder}`,
          color: palette.buttonText,
          opacity: isDisabled ? 0.55 : 1,
        }}
      >
        {rate}
      </button>
    );
  }

  // 24. TIMECODE
  if (node.type === 'timecode') {
    const labelText =
      node.props.format === 'frame'
        ? `${node.props.currentFrame} / ${node.props.totalFrame}f`
        : node.props.format === 'both'
          ? `${node.props.current} / ${node.props.total} · ${node.props.currentFrame}f`
          : `${node.props.current} / ${node.props.total}`;

    const variantStyle: React.CSSProperties =
      node.props.variant === 'lcd'
        ? {
            backgroundColor: theme === 'dark' ? '#0B1018' : '#1E293B',
            color: '#38BDF8',
            border: `1px solid ${theme === 'dark' ? '#263246' : '#334155'}`,
            padding: '2px 8px',
            borderRadius: '4px',
          }
        : node.props.variant === 'pill'
          ? {
              backgroundColor: theme === 'dark' ? '#151B26' : '#E2E8F0',
              color: palette.textPrimary,
              padding: '2px 7px',
              borderRadius: '999px',
            }
          : {
              color: palette.textPrimary,
              padding: '1px 2px',
            };

    return wrapLeaf(
      editingField === 'current' ? (
        <InlineEditField
          value={node.props.current}
          onCommit={(val) => {
            setEditingField(null);
            onInlineCommit(node.id, 'current', val);
          }}
          onCancel={() => setEditingField(null)}
          className="w-20 font-mono text-[11.5px]"
        />
      ) : (
        <span
          className="inline-flex items-center font-mono text-[11.5px] font-medium tabular-nums whitespace-nowrap select-none"
          style={variantStyle}
        >
          {labelText}
        </span>
      ),
      '',
      (e) => {
        if (!showEditorChrome) return;
        e.stopPropagation();
        setEditingField('current');
      }
    );
  }

  return null;
};
