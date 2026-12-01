import { NodeType, WindowDocument } from '../types/schema';
import { findNodeById, isDescendant } from './tree';

export type DragSource =
  | { kind: 'palette'; nodeType: NodeType; label: string }
  | { kind: 'node'; nodeId: string; nodeType: NodeType; label: string };

export interface DropTarget {
  containerId: string;
  tabId?: string;
  index: number;
  orientation: 'horizontal' | 'vertical';
  lineRect: {
    left: number;
    top: number;
    width: number;
    height: number;
  };
  label: string;
}

function isBlockType(type: NodeType): boolean {
  return (
    type === 'row' ||
    type === 'column' ||
    type === 'collapsible' ||
    type === 'tabs' ||
    type === 'divider'
  );
}

function isPointInsideRect(x: number, y: number, rect: DOMRect, pad = 0): boolean {
  return (
    x >= rect.left - pad &&
    x <= rect.right + pad &&
    y >= rect.top - pad &&
    y <= rect.bottom + pad
  );
}

/**
 * Resolves the active insertion slot (either vertical inside a Row or horizontal inside a Column/Group/Tabs)
 * using live DOM geometry under `(pointerX, pointerY)`.
 */
export function computeDropTarget(
  pointerX: number,
  pointerY: number,
  canvasEl: HTMLElement | null,
  doc: WindowDocument,
  dragSource: DragSource
): DropTarget | null {
  if (!canvasEl) return null;
  const canvasRect = canvasEl.getBoundingClientRect();
  if (!isPointInsideRect(pointerX, pointerY, canvasRect, 28)) {
    return null;
  }

  const draggingBlock = isBlockType(dragSource.nodeType);
  const containerEls = Array.from(
    canvasEl.querySelectorAll<HTMLElement>('[data-container-id]')
  );

  // Filter valid candidate containers (deepest first by DOM order / area)
  const candidates = containerEls
    .map((el) => {
      const containerId = el.dataset.containerId!;
      const containerKind = el.dataset.containerKind as 'row' | 'column';
      const tabId = el.dataset.tabId || undefined;
      const rect = el.getBoundingClientRect();
      return { el, containerId, containerKind, tabId, rect, area: rect.width * rect.height };
    })
    .filter((c) => {
      if (dragSource.kind === 'node') {
        if (c.containerId === dragSource.nodeId) return false;
        if (isDescendant(doc.root, dragSource.nodeId, c.containerId)) return false;
      }
      // Block items like Row/Collapsible/Tabs/Divider should drop into vertical containers, not inside a Row
      if (draggingBlock && c.containerKind === 'row') {
        return false;
      }
      return isPointInsideRect(pointerX, pointerY, c.rect, 12);
    })
    .sort((a, b) => a.area - b.area);

  if (candidates.length === 0) return null;

  // Prefer deepest container; however, if deepest is a Row and pointer is near top/bottom edge,
  // elevate to parent vertical container to allow creating a new row above/below!
  for (const candidate of candidates) {
    if (candidate.containerKind === 'row') {
      const edgeThreshold = Math.min(6, candidate.rect.height * 0.22);
      const nearTop = pointerY < candidate.rect.top + edgeThreshold;
      const nearBottom = pointerY > candidate.rect.bottom - edgeThreshold;
      const verticallyInside = pointerY >= candidate.rect.top && pointerY <= candidate.rect.bottom;

      if (!verticallyInside || nearTop || nearBottom) {
        // Let parent vertical container handle row-level insertion
        continue;
      }

      const rowNode = findNodeById(doc.root, candidate.containerId);
      if (!rowNode || rowNode.type !== 'row') continue;

      const childEls = Array.from(candidate.el.children).filter((ch): ch is HTMLElement =>
        ch instanceof HTMLElement && Boolean(ch.dataset.nodeId)
      );

      if (childEls.length === 0) {
        return {
          containerId: candidate.containerId,
          index: 0,
          orientation: 'vertical',
          lineRect: {
            left: candidate.rect.left + 8,
            top: candidate.rect.top + 3,
            width: 3,
            height: Math.max(20, candidate.rect.height - 6),
          },
          label: '插入到空行内',
        };
      }

      let insertIdx = childEls.length;
      let lineX = childEls[childEls.length - 1].getBoundingClientRect().right + 2;

      for (let i = 0; i < childEls.length; i++) {
        const r = childEls[i].getBoundingClientRect();
        const midX = r.left + r.width / 2;
        if (pointerX < midX) {
          insertIdx = i;
          if (i === 0) {
            lineX = r.left - 2;
          } else {
            const prevR = childEls[i - 1].getBoundingClientRect();
            lineX = (prevR.right + r.left) / 2;
          }
          break;
        }
      }

      return {
        containerId: candidate.containerId,
        index: insertIdx,
        orientation: 'vertical',
        lineRect: {
          left: lineX - 1.5,
          top: candidate.rect.top - 1,
          width: 3,
          height: Math.max(20, candidate.rect.height + 2),
        },
        label: '插入行内',
      };
    }

    // Vertical container: column / collapsible / tabs body
    const childEls = Array.from(candidate.el.children).filter((ch): ch is HTMLElement =>
      ch instanceof HTMLElement && Boolean(ch.dataset.nodeId)
    );

    if (childEls.length === 0) {
      return {
        containerId: candidate.containerId,
        tabId: candidate.tabId,
        index: 0,
        orientation: 'horizontal',
        lineRect: {
          left: candidate.rect.left + 4,
          top: candidate.rect.top + Math.min(12, candidate.rect.height / 2),
          width: Math.max(40, candidate.rect.width - 8),
          height: 3,
        },
        label: draggingBlock ? '插入到容器内' : '新建行插入',
      };
    }

    let insertIdx = childEls.length;
    let lineY = childEls[childEls.length - 1].getBoundingClientRect().bottom + 3;

    for (let i = 0; i < childEls.length; i++) {
      const r = childEls[i].getBoundingClientRect();
      const midY = r.top + r.height / 2;
      if (pointerY < midY) {
        insertIdx = i;
        if (i === 0) {
          lineY = r.top - 3;
        } else {
          const prevR = childEls[i - 1].getBoundingClientRect();
          lineY = (prevR.bottom + r.top) / 2;
        }
        break;
      }
    }

    return {
      containerId: candidate.containerId,
      tabId: candidate.tabId,
      index: insertIdx,
      orientation: 'horizontal',
      lineRect: {
        left: candidate.rect.left,
        top: lineY - 1.5,
        width: candidate.rect.width,
        height: 3,
      },
      label: draggingBlock ? '调整行位置' : '新建行插入',
    };
  }

  return null;
}
