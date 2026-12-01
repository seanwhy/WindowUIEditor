import { ColumnNode, RowNode, UINode, WindowDocument } from '../types/schema';
import { createId } from './id';

export interface NodeLocation {
  node: UINode;
  parentId: string | null;
  parentTabId?: string;
  index: number;
}

export function cloneDocument(doc: WindowDocument): WindowDocument {
  return JSON.parse(JSON.stringify(doc)) as WindowDocument;
}

export function cloneNodeWithNewIds(node: UINode): UINode {
  const prefix = node.type.slice(0, 3);
  const base = {
    ...JSON.parse(JSON.stringify(node)),
    id: createId(prefix),
  } as UINode;

  if (base.type === 'row' || base.type === 'column' || base.type === 'collapsible') {
    base.children = base.children.map((child) => cloneNodeWithNewIds(child));
  } else if (base.type === 'tabs') {
    const newTabs = base.tabs.map((tab) => ({
      ...tab,
      id: createId('tab'),
      children: tab.children.map((child) => cloneNodeWithNewIds(child)),
    }));
    const oldActiveIdx = node.type === 'tabs'
      ? node.tabs.findIndex((t) => t.id === node.props.activeTabId)
      : 0;
    base.tabs = newTabs;
    base.props.activeTabId = newTabs[Math.max(0, oldActiveIdx)]?.id ?? newTabs[0]?.id ?? '';
  }

  return base;
}

export function findNodeLocation(
  root: UINode,
  targetId: string,
  parentId: string | null = null,
  parentTabId?: string,
  index = 0
): NodeLocation | null {
  if (root.id === targetId) {
    return { node: root, parentId, parentTabId, index };
  }

  if (root.type === 'row' || root.type === 'column' || root.type === 'collapsible') {
    for (let i = 0; i < root.children.length; i++) {
      const found = findNodeLocation(root.children[i], targetId, root.id, undefined, i);
      if (found) return found;
    }
  } else if (root.type === 'tabs') {
    for (const tab of root.tabs) {
      for (let i = 0; i < tab.children.length; i++) {
        const found = findNodeLocation(tab.children[i], targetId, root.id, tab.id, i);
        if (found) return found;
      }
    }
  }

  return null;
}

export function findNodeById(root: UINode, id: string): UINode | null {
  return findNodeLocation(root, id)?.node ?? null;
}

export function isDescendant(root: UINode, ancestorId: string, targetId: string): boolean {
  const ancestor = findNodeById(root, ancestorId);
  if (!ancestor) return false;
  return findNodeById(ancestor, targetId) !== null;
}

export function updateNodeById(
  root: ColumnNode,
  targetId: string,
  updater: (node: UINode) => UINode
): ColumnNode {
  const visit = (node: UINode): UINode => {
    const current = node.id === targetId ? updater(node) : node;
    if (current.type === 'row' || current.type === 'column' || current.type === 'collapsible') {
      const nextChildren = current.children.map(visit);
      return { ...current, children: nextChildren };
    }
    if (current.type === 'tabs') {
      return {
        ...current,
        tabs: current.tabs.map((tab) => ({
          ...tab,
          children: tab.children.map(visit),
        })),
      };
    }
    return current;
  };
  return visit(root) as ColumnNode;
}

export function removeNodeById(
  root: ColumnNode,
  targetId: string,
  pruneEmptyRows = true
): { root: ColumnNode; removed: UINode | null } {
  let removed: UINode | null = null;

  const visitList = (list: UINode[]): UINode[] => {
    const out: UINode[] = [];
    for (const item of list) {
      if (item.id === targetId) {
        removed = item;
        continue;
      }
      if (item.type === 'row' || item.type === 'column' || item.type === 'collapsible') {
        const hadChildren = item.children.length > 0;
        const nextChildren = visitList(item.children);
        if (pruneEmptyRows && item.type === 'row' && hadChildren && nextChildren.length === 0) {
          continue;
        }
        out.push({ ...item, children: nextChildren });
      } else if (item.type === 'tabs') {
        out.push({
          ...item,
          tabs: item.tabs.map((t) => ({ ...t, children: visitList(t.children) })),
        });
      } else {
        out.push(item);
      }
    }
    return out;
  };

  return {
    root: { ...root, children: visitList(root.children) },
    removed,
  };
}

export function wrapInRow(node: UINode): RowNode {
  return {
    id: createId('row'),
    type: 'row',
    widthMode: 'fill',
    alignSelf: 'stretch',
    props: {
      gap: 8,
      alignItems: 'center',
      justify: 'start',
      paddingY: 0,
      paddingX: 0,
      wrap: false,
    },
    children: [node],
  };
}

export function shouldWrapWhenInsertedIntoVertical(node: UINode): boolean {
  return (
    node.type !== 'row' &&
    node.type !== 'column' &&
    node.type !== 'collapsible' &&
    node.type !== 'tabs' &&
    node.type !== 'divider'
  );
}

export function insertNodeAt(
  root: ColumnNode,
  containerId: string,
  index: number,
  newNode: UINode,
  tabId?: string
): ColumnNode {
  const visit = (node: UINode): UINode => {
    if (node.id === containerId) {
      if (node.type === 'column' || node.type === 'collapsible') {
        const nodeToInsert = shouldWrapWhenInsertedIntoVertical(newNode)
          ? wrapInRow(newNode)
          : newNode;
        const next = [...node.children];
        const clamped = Math.max(0, Math.min(index, next.length));
        next.splice(clamped, 0, nodeToInsert);
        return { ...node, children: next };
      }
      if (node.type === 'row') {
        const next = [...node.children];
        const clamped = Math.max(0, Math.min(index, next.length));
        next.splice(clamped, 0, newNode);
        return { ...node, children: next };
      }
      if (node.type === 'tabs') {
        const targetTabId = tabId ?? node.props.activeTabId;
        const nodeToInsert = shouldWrapWhenInsertedIntoVertical(newNode)
          ? wrapInRow(newNode)
          : newNode;
        return {
          ...node,
          tabs: node.tabs.map((tab) => {
            if (tab.id !== targetTabId) return tab;
            const next = [...tab.children];
            const clamped = Math.max(0, Math.min(index, next.length));
            next.splice(clamped, 0, nodeToInsert);
            return { ...tab, children: next };
          }),
        };
      }
    }

    if (node.type === 'row' || node.type === 'column' || node.type === 'collapsible') {
      return { ...node, children: node.children.map(visit) };
    }
    if (node.type === 'tabs') {
      return {
        ...node,
        tabs: node.tabs.map((t) => ({ ...t, children: t.children.map(visit) })),
      };
    }
    return node;
  };

  return visit(root) as ColumnNode;
}

export function moveNode(
  root: ColumnNode,
  sourceId: string,
  targetContainerId: string,
  targetIndex: number,
  targetTabId?: string
): ColumnNode {
  if (sourceId === root.id) return root;
  if (sourceId === targetContainerId || isDescendant(root, sourceId, targetContainerId)) {
    return root;
  }

  const sourceLoc = findNodeLocation(root, sourceId);
  if (!sourceLoc) return root;

  let adjustedIndex = targetIndex;
  if (
    sourceLoc.parentId === targetContainerId &&
    sourceLoc.parentTabId === targetTabId &&
    sourceLoc.index < targetIndex
  ) {
    adjustedIndex -= 1;
  }

  const { root: withoutSource, removed } = removeNodeById(root, sourceId, true);
  if (!removed) return root;

  // Check if target container still exists (e.g. wasn't pruned because it was a single-item Row?
  // Note: if sourceLoc.parentId === targetContainerId, moving inside same Row never prunes it because
  // wait: removeNodeById removes from Row, leaving 0 children if it had 1 child!
  // Guard: if sourceLoc.parentId === targetContainerId and same tab, don't prune empty row!)
  if (sourceLoc.parentId === targetContainerId) {
    const safeRemoval = removeNodeById(root, sourceId, false);
    if (!safeRemoval.removed) return root;
    return insertNodeAt(safeRemoval.root, targetContainerId, adjustedIndex, safeRemoval.removed, targetTabId);
  }

  return insertNodeAt(withoutSource, targetContainerId, adjustedIndex, removed, targetTabId);
}

export function duplicateNodeById(
  root: ColumnNode,
  targetId: string,
  preCloned?: UINode
): { root: ColumnNode; clonedId: string | null } {
  const loc = findNodeLocation(root, targetId);
  if (!loc || !loc.parentId) return { root, clonedId: null };
  const cloned = preCloned ?? cloneNodeWithNewIds(loc.node);

  // Direct insertion without re-wrapping a leaf into a Row if parent is Column
  const insertDirect = (node: UINode): UINode => {
    if (node.id === loc.parentId) {
      if (node.type === 'row' || node.type === 'column' || node.type === 'collapsible') {
        const next = [...node.children];
        next.splice(loc.index + 1, 0, cloned);
        return { ...node, children: next };
      }
      if (node.type === 'tabs') {
        return {
          ...node,
          tabs: node.tabs.map((tab) => {
            if (tab.id !== loc.parentTabId) return tab;
            const next = [...tab.children];
            next.splice(loc.index + 1, 0, cloned);
            return { ...tab, children: next };
          }),
        };
      }
    }
    if (node.type === 'row' || node.type === 'column' || node.type === 'collapsible') {
      return { ...node, children: node.children.map(insertDirect) };
    }
    if (node.type === 'tabs') {
      return {
        ...node,
        tabs: node.tabs.map((t) => ({ ...t, children: t.children.map(insertDirect) })),
      };
    }
    return node;
  };

  return { root: insertDirect(root) as ColumnNode, clonedId: cloned.id };
}

export function insertSpacerAfterNode(
  root: ColumnNode,
  targetId: string,
  spacerId = createId('spc')
): { root: ColumnNode; spacerId: string } {
  const loc = findNodeLocation(root, targetId);
  const spacer: UINode = {
    id: spacerId,
    type: 'spacer',
    widthMode: 'fill',
    alignSelf: 'stretch',
    props: { minSize: 8 },
  };

  if (!loc) return { root, spacerId: spacer.id };

  // If node itself is a Row, append spacer inside its children (or in middle if 2+ items without spacer)
  if (loc.node.type === 'row') {
    const mid = Math.ceil(loc.node.children.length / 2);
    return {
      root: insertNodeAt(root, loc.node.id, mid, spacer),
      spacerId: spacer.id,
    };
  }

  // If parent is a Row, insert spacer right after targetId
  if (loc.parentId) {
    const parent = findNodeById(root, loc.parentId);
    if (parent?.type === 'row') {
      return {
        root: insertNodeAt(root, parent.id, loc.index + 1, spacer),
        spacerId: spacer.id,
      };
    }
  }

  return { root, spacerId: spacer.id };
}

export function nudgeNodeOrder(
  root: ColumnNode,
  targetId: string,
  delta: -1 | 1
): ColumnNode {
  const loc = findNodeLocation(root, targetId);
  if (!loc || !loc.parentId) return root;
  const parent = findNodeById(root, loc.parentId);
  if (!parent) return root;

  let listLength = 0;
  if (parent.type === 'row' || parent.type === 'column' || parent.type === 'collapsible') {
    listLength = parent.children.length;
  } else if (parent.type === 'tabs') {
    const tab = parent.tabs.find((t) => t.id === loc.parentTabId);
    listLength = tab?.children.length ?? 0;
  }

  const nextIndex = loc.index + delta;
  if (nextIndex < 0 || nextIndex >= listLength) return root;

  const swapInList = (list: UINode[]): UINode[] => {
    const arr = [...list];
    const tmp = arr[loc.index];
    arr[loc.index] = arr[nextIndex];
    arr[nextIndex] = tmp;
    return arr;
  };

  return updateNodeById(root, loc.parentId, (p) => {
    if (p.type === 'row' || p.type === 'column' || p.type === 'collapsible') {
      return { ...p, children: swapInList(p.children) };
    }
    if (p.type === 'tabs') {
      return {
        ...p,
        tabs: p.tabs.map((t) =>
          t.id === loc.parentTabId ? { ...t, children: swapInList(t.children) } : t
        ),
      };
    }
    return p;
  });
}
