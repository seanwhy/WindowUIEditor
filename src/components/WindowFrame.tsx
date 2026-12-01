import React from 'react';
import { PanelRight, X } from 'lucide-react';
import { UINode, WindowDocument, countAnnotations } from '../types/schema';
import { WindowNodeRenderer } from './WindowNodeRenderer';

interface WindowFrameProps {
  doc: WindowDocument;
  isPreview: boolean;
  isExporting: boolean;
  selectedId: string | null;
  hoveredId: string | null;
  draggingNodeId: string | null;
  previewValues: Record<string, unknown>;
  captureRef: React.RefObject<HTMLDivElement | null>;
  onSelect: (id: string | null) => void;
  onHover: (id: string | null) => void;
  onStartDragNode: (node: UINode, e: React.PointerEvent) => void;
  onInlineCommit: (nodeId: string, field: string, value: string | number) => void;
  onPreviewAction: (node: UINode, nextValue: unknown, summary: string) => void;
  onToggleEditContainer: (nodeId: string, field: 'expanded' | 'activeTabId', value: boolean | string) => void;
}

export const WindowFrame: React.FC<WindowFrameProps> = ({
  doc,
  isPreview,
  isExporting,
  selectedId,
  hoveredId,
  draggingNodeId,
  previewValues,
  captureRef,
  onSelect,
  onHover,
  onStartDragNode,
  onInlineCommit,
  onPreviewAction,
  onToggleEditContainer,
}) => {
  const isDark = doc.theme === 'dark';
  const showShellBar =
    doc.showShellHeader || doc.shell === 'modal' || doc.shell === 'sidebar';

  const frameSurface =
    doc.shell === 'popover'
      ? isDark
        ? '#1E2430'
        : '#F3F6FA'
      : isDark
        ? '#1A202C'
        : '#F8FAFC';

  const frameBorder = isDark ? '#334155' : '#C8D2DE';
  const headerBg = isDark ? '#151A24' : '#EDF2F7';
  const headerText = isDark ? '#F1F5F9' : '#1E293B';
  const subtitleText = isDark ? '#94A3B8' : '#64748B';

  const radiusClass =
    doc.shell === 'modal'
      ? 'rounded-[10px]'
      : doc.shell === 'sidebar'
        ? 'rounded-[4px]'
        : 'rounded-[8px]';

  const shadowStyle =
    doc.shell === 'modal'
      ? isDark
        ? '0 20px 50px rgba(0, 0, 0, 0.55), 0 4px 14px rgba(0, 0, 0, 0.35)'
        : '0 18px 42px rgba(15, 23, 42, 0.16), 0 4px 12px rgba(15, 23, 42, 0.08)'
      : doc.shell === 'sidebar'
        ? isDark
          ? '0 10px 28px rgba(0, 0, 0, 0.45)'
          : '0 8px 24px rgba(15, 23, 42, 0.10)'
        : isDark
          ? '0 12px 32px rgba(0, 0, 0, 0.45)'
          : '0 8px 24px rgba(15, 23, 42, 0.10)';

  const hasWinAnnotation = !isPreview && !isExporting && countAnnotations(doc.annotation) > 0;

  return (
    <div className="relative inline-block">
      {!isPreview && !isExporting && (
        <div className="mb-2 flex items-center justify-between px-0.5 text-[11px] text-slate-500 dark:text-slate-400">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded px-1.5 py-0.5 transition-colors ${
              selectedId === null
                ? 'bg-blue-500/15 font-medium text-blue-600 dark:text-blue-400'
                : 'hover:bg-slate-500/10'
            }`}
          >
            <span>{doc.title}</span>
            <span className="opacity-65">· {doc.width}px</span>
            {hasWinAnnotation && (
              <span
                title="已填写整窗体交互批注"
                className="h-1.5 w-1.5 rounded-full bg-amber-500"
              />
            )}
          </button>
          <span className="text-[10px] opacity-70">
            双击文字直接编辑 · 拖拽调序
          </span>
        </div>
      )}

      <div
        ref={captureRef}
        data-window-frame="true"
        onClick={(e) => {
          if (!isPreview && !isExporting) {
            e.stopPropagation();
            onSelect(null);
          }
        }}
        className={`relative overflow-visible transition-colors ${radiusClass}`}
        style={{
          width: `${doc.width}px`,
          backgroundColor: frameSurface,
          border: `1px solid ${frameBorder}`,
          boxShadow: isExporting ? 'none' : shadowStyle,
          fontFamily:
            '"Inter", "Microsoft YaHei UI", "PingFang SC", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        }}
      >
        {showShellBar && (
          <div
            className={`flex items-center justify-between px-3.5 py-2 border-b ${
              doc.shell === 'modal'
                ? 'rounded-t-[9px]'
                : doc.shell === 'sidebar'
                  ? 'rounded-t-[3px]'
                  : 'rounded-t-[7px]'
            }`}
            style={{
              backgroundColor: headerBg,
              borderColor: frameBorder,
            }}
          >
            <div className="flex min-w-0 items-center gap-2">
              {doc.shell === 'sidebar' && (
                <PanelRight size={13} style={{ color: subtitleText }} />
              )}
              <span
                className="truncate text-[12.5px] font-semibold"
                style={{ color: headerText }}
              >
                {doc.title}
              </span>
              {doc.shellSubtitle && (
                <span className="truncate text-[11px]" style={{ color: subtitleText }}>
                  {doc.shellSubtitle}
                </span>
              )}
            </div>
            <button
              type="button"
              title="关闭"
              onClick={(e) => {
                if (isPreview) {
                  e.stopPropagation();
                  onPreviewAction(
                    doc.root,
                    'close',
                    `点击窗体关闭按钮（${doc.title}）`
                  );
                }
              }}
              className={`flex h-5 w-5 items-center justify-center rounded transition-colors ${
                isPreview ? 'hover:bg-black/10 cursor-pointer' : ''
              }`}
              style={{ color: subtitleText }}
            >
              <X size={13} />
            </button>
          </div>
        )}

        <div style={{ padding: `${doc.padding}px` }}>
          <WindowNodeRenderer
            node={doc.root}
            theme={doc.theme}
            isPreview={isPreview}
            isExporting={isExporting}
            selectedId={selectedId}
            hoveredId={hoveredId}
            draggingNodeId={draggingNodeId}
            previewValues={previewValues}
            onSelect={(id) => onSelect(id)}
            onHover={onHover}
            onStartDragNode={onStartDragNode}
            onInlineCommit={onInlineCommit}
            onPreviewAction={onPreviewAction}
            onToggleEditContainer={onToggleEditContainer}
            isRoot
            parentKind="column"
          />
        </div>
      </div>
    </div>
  );
};
