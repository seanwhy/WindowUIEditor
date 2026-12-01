import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { domToPng } from 'modern-screenshot';
import { Activity, CheckCircle2, Info } from 'lucide-react';
import { LeftPalette } from './components/LeftPalette';
import { AISpecModal, JsonModal, TemplatesModal } from './components/Modals';
import { RightInspector } from './components/RightInspector';
import { TopToolbar } from './components/TopToolbar';
import { WindowFrame } from './components/WindowFrame';
import { createNode, PALETTE_META_MAP, PaletteItemMeta } from './data/palette';
import { BUILT_IN_TEMPLATES } from './data/templates';
import { NodeType, TemplateEntry, UINode, WindowDocument, WindowShell } from './types/schema';
import { generateAISpecMarkdown } from './utils/aiSpec';
import { computeDropTarget, DragSource, DropTarget } from './utils/dnd';
import {
  loadCustomTemplates,
  loadDraftDocument,
  saveCustomTemplates,
  saveDraftDocument,
} from './utils/storage';
import {
  cloneDocument,
  cloneNodeWithNewIds,
  duplicateNodeById,
  findNodeById,
  findNodeLocation,
  insertNodeAt,
  insertSpacerAfterNode,
  moveNode,
  nudgeNodeOrder,
  removeNodeById,
  updateNodeById,
} from './utils/tree';
import { createId } from './utils/id';

interface HistoryState {
  past: WindowDocument[];
  present: WindowDocument;
  future: WindowDocument[];
}

interface PreviewLogItem {
  id: string;
  text: string;
  hint?: string;
}

export function App() {
  const [history, setHistory] = useState<HistoryState>(() => ({
    past: [],
    present: loadDraftDocument(),
    future: [],
  }));
  const [customTemplates, setCustomTemplates] = useState<TemplateEntry[]>(() =>
    loadCustomTemplates()
  );
  const [activeTemplateId, setActiveTemplateId] = useState<string>(() => {
    const draft = loadDraftDocument();
    return draft.id || BUILT_IN_TEMPLATES[0].id;
  });

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [isPreview, setIsPreview] = useState(false);
  const [isExportingPng, setIsExportingPng] = useState(false);
  const [copiedSpec, setCopiedSpec] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Modals
  const [showAISpecModal, setShowAISpecModal] = useState(false);
  const [showJsonModal, setShowJsonModal] = useState(false);
  const [showTemplatesModal, setShowTemplatesModal] = useState(false);

  // Preview interaction state
  const [previewValues, setPreviewValues] = useState<Record<string, unknown>>({});
  const [previewLogs, setPreviewLogs] = useState<PreviewLogItem[]>([]);

  // Pointer DnD state
  const pendingDragRef = useRef<{
    source: DragSource;
    startX: number;
    startY: number;
  } | null>(null);
  const [activeDrag, setActiveDrag] = useState<{
    source: DragSource;
    x: number;
    y: number;
  } | null>(null);
  const [dropTarget, setDropTarget] = useState<DropTarget | null>(null);

  const captureRef = useRef<HTMLDivElement | null>(null);
  const lastCoalesceRef = useRef<{ key: string; time: number }>({ key: '', time: 0 });
  const doc = history.present;
  const docRef = useRef(doc);
  docRef.current = doc;
  const activeDragRef = useRef(activeDrag);
  activeDragRef.current = activeDrag;
  const dropTargetRef = useRef(dropTarget);
  dropTargetRef.current = dropTarget;
  const isDark = doc.theme === 'dark';

  const allTemplates = useMemo(
    () => [...BUILT_IN_TEMPLATES, ...customTemplates],
    [customTemplates]
  );

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 2400);
    return () => clearTimeout(t);
  }, [toastMsg]);

  useEffect(() => {
    saveDraftDocument(doc);
  }, [doc]);

  useEffect(() => {
    saveCustomTemplates(customTemplates);
  }, [customTemplates]);

  const commitDoc = useCallback(
    (updater: (prev: WindowDocument) => WindowDocument, coalesceKey?: string) => {
      setHistory((prev) => {
        const nextPresent = {
          ...updater(prev.present),
          updatedAt: new Date().toISOString(),
        };
        const now = Date.now();
        const shouldCoalesce =
          Boolean(coalesceKey) &&
          lastCoalesceRef.current.key === coalesceKey &&
          now - lastCoalesceRef.current.time < 450;

        if (coalesceKey) {
          lastCoalesceRef.current = { key: coalesceKey, time: now };
        } else {
          lastCoalesceRef.current = { key: '', time: 0 };
        }

        if (shouldCoalesce && prev.past.length > 0) {
          return {
            past: prev.past,
            present: nextPresent,
            future: [],
          };
        }

        const nextPast = [...prev.past, prev.present].slice(-80);
        return {
          past: nextPast,
          present: nextPresent,
          future: [],
        };
      });
    },
    []
  );

  const undo = useCallback(() => {
    setHistory((prev) => {
      if (prev.past.length === 0) return prev;
      const previous = prev.past[prev.past.length - 1];
      return {
        past: prev.past.slice(0, -1),
        present: previous,
        future: [prev.present, ...prev.future].slice(0, 80),
      };
    });
  }, []);

  const redo = useCallback(() => {
    setHistory((prev) => {
      if (prev.future.length === 0) return prev;
      const next = prev.future[0];
      return {
        past: [...prev.past, prev.present].slice(-80),
        present: next,
        future: prev.future.slice(1),
      };
    });
  }, []);

  const handleDeleteNode = useCallback(
    (nodeId: string) => {
      if (nodeId === doc.root.id) return;
      commitDoc((prev) => {
        const { root } = removeNodeById(prev.root, nodeId, true);
        return { ...prev, root };
      });
      setSelectedId((cur) => (cur === nodeId ? null : cur));
    },
    [commitDoc, doc.root.id]
  );

  const handleDuplicateNode = useCallback(
    (nodeId: string) => {
      if (nodeId === docRef.current.root.id) return;
      const targetNode = findNodeById(docRef.current.root, nodeId);
      if (!targetNode) return;
      const preCloned = cloneNodeWithNewIds(targetNode);
      commitDoc((prev) => ({
        ...prev,
        root: duplicateNodeById(prev.root, nodeId, preCloned).root,
      }));
      setSelectedId(preCloned.id);
    },
    [commitDoc]
  );

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditingInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        if (showAISpecModal || showJsonModal || showTemplatesModal) {
          setShowAISpecModal(false);
          setShowJsonModal(false);
          setShowTemplatesModal(false);
          return;
        }
        if (!isEditingInput) {
          setSelectedId(null);
        }
        return;
      }

      if (isEditingInput || isPreview) return;

      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
        return;
      }
      if ((mod && e.key.toLowerCase() === 'y') || (mod && e.shiftKey && e.key.toLowerCase() === 'z')) {
        e.preventDefault();
        redo();
        return;
      }
      if (mod && e.key.toLowerCase() === 'd' && selectedId) {
        e.preventDefault();
        handleDuplicateNode(selectedId);
        return;
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
        e.preventDefault();
        handleDeleteNode(selectedId);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleDeleteNode,
    handleDuplicateNode,
    isPreview,
    redo,
    selectedId,
    showAISpecModal,
    showJsonModal,
    showTemplatesModal,
    undo,
  ]);

  // Global pointer drag-and-drop listeners
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const pending = pendingDragRef.current;
      if (!pending) return;

      const dist = Math.hypot(e.clientX - pending.startX, e.clientY - pending.startY);
      if (!activeDragRef.current && dist < 5) return;

      const nextDrag = {
        source: pending.source,
        x: e.clientX,
        y: e.clientY,
      };
      activeDragRef.current = nextDrag;
      setActiveDrag(nextDrag);

      const target = computeDropTarget(
        e.clientX,
        e.clientY,
        captureRef.current,
        docRef.current,
        pending.source
      );
      dropTargetRef.current = target;
      setDropTarget(target);
    };

    const handlePointerUp = () => {
      const pending = pendingDragRef.current;
      if (!pending) return;

      const drag = activeDragRef.current;
      const target = dropTargetRef.current;
      if (drag && target) {
        if (pending.source.kind === 'palette') {
          const newNode = createNode(pending.source.nodeType);
          commitDoc((prev) => ({
            ...prev,
            root: insertNodeAt(
              prev.root,
              target.containerId,
              target.index,
              newNode,
              target.tabId
            ),
          }));
          setSelectedId(newNode.id);
        } else {
          const sourceId = pending.source.nodeId;
          commitDoc((prev) => ({
            ...prev,
            root: moveNode(
              prev.root,
              sourceId,
              target.containerId,
              target.index,
              target.tabId
            ),
          }));
          setSelectedId(sourceId);
        }
      }

      pendingDragRef.current = null;
      activeDragRef.current = null;
      dropTargetRef.current = null;
      setActiveDrag(null);
      setDropTarget(null);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [commitDoc]);

  const handleStartDragPalette = (item: PaletteItemMeta, e: React.PointerEvent) => {
    pendingDragRef.current = {
      source: { kind: 'palette', nodeType: item.type, label: item.shortLabel },
      startX: e.clientX,
      startY: e.clientY,
    };
  };

  const handleStartDragNode = (node: UINode, e: React.PointerEvent) => {
    pendingDragRef.current = {
      source: {
        kind: 'node',
        nodeId: node.id,
        nodeType: node.type,
        label: PALETTE_META_MAP[node.type].shortLabel,
      },
      startX: e.clientX,
      startY: e.clientY,
    };
  };

  const handleQuickAdd = (type: NodeType) => {
    const newNode = createNode(type);
    const isBlock =
      type === 'row' ||
      type === 'column' ||
      type === 'collapsible' ||
      type === 'tabs' ||
      type === 'divider';

    commitDoc((prev) => {
      if (!isBlock && selectedId) {
        const selNode = findNodeById(prev.root, selectedId);
        if (selNode?.type === 'row') {
          return {
            ...prev,
            root: insertNodeAt(prev.root, selNode.id, selNode.children.length, newNode),
          };
        }
        const loc = findNodeLocation(prev.root, selectedId);
        if (loc?.parentId) {
          const parent = findNodeById(prev.root, loc.parentId);
          if (parent?.type === 'row') {
            return {
              ...prev,
              root: insertNodeAt(prev.root, parent.id, loc.index + 1, newNode),
            };
          }
        }
      }
      return {
        ...prev,
        root: insertNodeAt(prev.root, prev.root.id, prev.root.children.length, newNode),
      };
    });
    setSelectedId(newNode.id);
    showToast(`已插入 ${PALETTE_META_MAP[type].shortLabel}`);
  };

  const handleInlineCommit = (nodeId: string, field: string, value: string | number) => {
    commitDoc((prev) => ({
      ...prev,
      root: updateNodeById(prev.root, nodeId, (node) => {
        if (node.type === 'tabs' && field.startsWith('tab:')) {
          const tabId = field.slice(4);
          return {
            ...node,
            tabs: node.tabs.map((t) => (t.id === tabId ? { ...t, label: String(value) } : t)),
          };
        }
        return {
          ...node,
          props: {
            ...(node as { props: Record<string, unknown> }).props,
            [field]: value,
          },
        } as UINode;
      }),
    }));
  };

  const handleToggleEditContainer = (
    nodeId: string,
    field: 'expanded' | 'activeTabId',
    value: boolean | string
  ) => {
    commitDoc((prev) => ({
      ...prev,
      root: updateNodeById(prev.root, nodeId, (node) => ({
        ...node,
        props: {
          ...(node as { props: Record<string, unknown> }).props,
          [field]: value,
        },
      }) as UINode),
    }));
  };

  const handleSelectTemplate = (templateId: string) => {
    const found = allTemplates.find((t) => t.id === templateId);
    if (!found) return;
    const nextDoc = cloneDocument(found.document);
    setActiveTemplateId(found.id);
    setSelectedId(null);
    setPreviewValues({});
    setPreviewLogs([]);
    commitDoc(() => nextDoc);
    showToast(`已切换模板「${found.name}」`);
  };

  const handleResetCurrentTemplate = () => {
    const found =
      allTemplates.find((t) => t.id === activeTemplateId) ?? BUILT_IN_TEMPLATES[0];
    const nextDoc = cloneDocument(found.document);
    setActiveTemplateId(found.id);
    setSelectedId(null);
    setPreviewValues({});
    setPreviewLogs([]);
    commitDoc(() => nextDoc);
    showToast(`已重置「${found.name}」到初始状态（可 Ctrl+Z 撤销）`);
  };

  const handleSaveAsNewTemplate = (name: string, description: string) => {
    const id = createId('tpl');
    const savedDoc = cloneDocument(doc);
    savedDoc.id = id;
    savedDoc.title = name;
    const entry: TemplateEntry = {
      id,
      name,
      description,
      builtIn: false,
      updatedAt: new Date().toISOString(),
      document: savedDoc,
    };
    setCustomTemplates((prev) => [...prev, entry]);
    setActiveTemplateId(id);
    showToast(`已保存模板「${name}」`);
  };

  const handleCopyAISpec = async () => {
    const md = generateAISpecMarkdown(doc);
    try {
      await navigator.clipboard.writeText(md);
      setCopiedSpec(true);
      showToast('已复制「AI 结构化规格」到剪贴板');
      setTimeout(() => setCopiedSpec(false), 1800);
    } catch {
      setShowAISpecModal(true);
    }
  };

  const handleExportPng = async () => {
    if (!captureRef.current || isExportingPng) return;
    setIsExportingPng(true);
    try {
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      );
      const dataUrl = await domToPng(captureRef.current, {
        scale: 2,
      });
      const a = document.createElement('a');
      a.href = dataUrl;
      const safeName = (doc.title || 'window-prototype').replace(/[\\/:*?"<>|]/g, '_');
      a.download = `${safeName}_2x.png`;
      a.click();
      showToast('已导出 2x 高清 PNG 截图');
    } catch (err) {
      showToast(err instanceof Error ? `导出失败: ${err.message}` : 'PNG 导出失败');
    } finally {
      setIsExportingPng(false);
    }
  };

  const handlePreviewAction = (node: UINode, nextValue: unknown, summary: string) => {
    setPreviewValues((prev) => ({ ...prev, [node.id]: nextValue }));
    setPreviewLogs((prev) => [
      {
        id: createId('log'),
        text: summary,
        hint: node.annotation?.onAction,
      },
      ...prev.slice(0, 4),
    ]);
  };

  return (
    <div
      className={`flex h-screen w-screen flex-col overflow-hidden ${
        isDark ? 'dark bg-[#0d1118] text-slate-100' : 'bg-slate-100 text-slate-900'
      }`}
    >
      <TopToolbar
        doc={doc}
        templates={allTemplates}
        activeTemplateId={activeTemplateId}
        canUndo={history.past.length > 0}
        canRedo={history.future.length > 0}
        isPreview={isPreview}
        copiedSpec={copiedSpec}
        isExportingPng={isExportingPng}
        onSelectTemplate={handleSelectTemplate}
        onOpenTemplatesModal={() => setShowTemplatesModal(true)}
        onUndo={undo}
        onRedo={redo}
        onResetCurrentTemplate={handleResetCurrentTemplate}
        onTogglePreview={(next) => {
          setIsPreview(next);
          if (next) {
            setPreviewValues({});
            setPreviewLogs([]);
            setSelectedId(null);
          }
        }}
        onToggleTheme={() =>
          commitDoc((prev) => ({
            ...prev,
            theme: prev.theme === 'light' ? 'dark' : 'light',
          }))
        }
        onChangeShell={(shell: WindowShell) =>
          commitDoc((prev) => ({
            ...prev,
            shell,
            showShellHeader: shell !== 'popover',
          }))
        }
        onCopyAISpec={handleCopyAISpec}
        onOpenAISpecModal={() => setShowAISpecModal(true)}
        onExportPng={handleExportPng}
        onOpenJsonModal={() => setShowJsonModal(true)}
      />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <LeftPalette
          doc={doc}
          selectedId={selectedId}
          isPreview={isPreview}
          isDarkStudio={isDark}
          onStartDragPalette={handleStartDragPalette}
          onQuickAdd={handleQuickAdd}
          onSelectNode={(id) => {
            if (!isPreview) setSelectedId(id);
          }}
        />

        {/* Main Stage */}
        <main
          onClick={() => {
            if (!isPreview) setSelectedId(null);
          }}
          className={`relative flex flex-1 flex-col items-center justify-center overflow-auto p-10 ${
            isDark ? 'canvas-grid-dark' : 'canvas-grid-light'
          }`}
        >
          {isPreview && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10 inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-[11.5px] font-medium text-emerald-700 dark:text-emerald-300 backdrop-blur-xs">
              <Activity size={13} />
              <span>交互预览态：可真实点击控件、切换页签、折叠分组与拖动滑块</span>
            </div>
          )}

          <WindowFrame
            doc={doc}
            isPreview={isPreview}
            isExporting={isExportingPng}
            selectedId={selectedId}
            hoveredId={hoveredId}
            draggingNodeId={activeDrag?.source.kind === 'node' ? activeDrag.source.nodeId : null}
            previewValues={previewValues}
            captureRef={captureRef}
            onSelect={(id) => setSelectedId(id)}
            onHover={setHoveredId}
            onStartDragNode={handleStartDragNode}
            onInlineCommit={handleInlineCommit}
            onPreviewAction={handlePreviewAction}
            onToggleEditContainer={handleToggleEditContainer}
          />

          {/* Preview Interaction Log Dock */}
          {isPreview && previewLogs.length > 0 && (
            <div
              onClick={(e) => e.stopPropagation()}
              className={`absolute bottom-4 left-4 max-w-md rounded-lg border px-3 py-2 text-[11.5px] shadow-lg backdrop-blur-xs ${
                isDark
                  ? 'border-slate-700 bg-slate-900/90 text-slate-200'
                  : 'border-slate-200 bg-white/95 text-slate-700'
              }`}
            >
              <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-500">
                实时交互反馈
              </div>
              <div className="space-y-1">
                {previewLogs.map((log) => (
                  <div key={log.id} className="leading-snug">
                    <span className="font-medium">{log.text}</span>
                    {log.hint && (
                      <span className="ml-1.5 text-[10.5px] text-amber-500">
                        · 批注: {log.hint}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bottom-right subtle shortcut guide */}
          {!isPreview && (
            <div
              className={`pointer-events-none absolute bottom-3 right-4 inline-flex items-center gap-2 rounded-md border px-2.5 py-1 text-[10.5px] ${
                isDark
                  ? 'border-slate-800 bg-slate-900/75 text-slate-400'
                  : 'border-slate-200/80 bg-white/80 text-slate-500'
              }`}
            >
              <Info size={11} />
              <span>Ctrl+Z 撤销 · Ctrl+Y 重做 · Ctrl+D 复制 · Del 删除 · 双击改字</span>
            </div>
          )}
        </main>

        <RightInspector
          doc={doc}
          selectedId={selectedId}
          isDarkStudio={isDark}
          onUpdateWindow={(patch) =>
            commitDoc((prev) => ({ ...prev, ...patch }), 'window-props')
          }
          onUpdateNode={(nodeId, updater) =>
            commitDoc(
              (prev) => ({
                ...prev,
                root: updateNodeById(prev.root, nodeId, updater),
              }),
              `node-${nodeId}`
            )
          }
          onSelectNode={setSelectedId}
          onDuplicateNode={handleDuplicateNode}
          onDeleteNode={handleDeleteNode}
          onNudgeNode={(id, delta) =>
            commitDoc((prev) => ({ ...prev, root: nudgeNodeOrder(prev.root, id, delta) }))
          }
          onInsertSpacer={(id) => {
            const spcId = createId('spc');
            commitDoc((prev) => ({
              ...prev,
              root: insertSpacerAfterNode(prev.root, id, spcId).root,
            }));
            setSelectedId(spcId);
          }}
        />
      </div>

      {/* Live Drag Insertion Indicator */}
      {activeDrag && dropTarget && (
        <div
          className="pointer-events-none fixed z-40 rounded-full bg-blue-600 shadow-[0_0_0_1px_rgba(255,255,255,0.85)]"
          style={{
            left: `${dropTarget.lineRect.left}px`,
            top: `${dropTarget.lineRect.top}px`,
            width: `${dropTarget.lineRect.width}px`,
            height: `${dropTarget.lineRect.height}px`,
          }}
        >
          <span className="absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-blue-600 px-1.5 py-0.5 text-[10px] font-medium text-white shadow-sm">
            {dropTarget.label}
          </span>
        </div>
      )}

      {/* Floating Drag Ghost */}
      {activeDrag && (
        <div
          className="pointer-events-none fixed z-50 rounded-md border border-blue-500 bg-blue-600 px-2.5 py-1 text-[11.5px] font-medium text-white shadow-lg"
          style={{
            left: `${activeDrag.x + 12}px`,
            top: `${activeDrag.y + 12}px`,
          }}
        >
          {activeDrag.source.label}
        </div>
      )}

      {/* Toast Notification */}
      {toastMsg && (
        <div className="pointer-events-none fixed bottom-5 left-1/2 z-50 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3.5 py-1.5 text-[12px] font-medium text-white shadow-xl">
          <CheckCircle2 size={14} className="text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Modals */}
      {showAISpecModal && (
        <AISpecModal doc={doc} onClose={() => setShowAISpecModal(false)} />
      )}
      {showJsonModal && (
        <JsonModal
          doc={doc}
          onImportDocument={(imported) => {
            commitDoc(() => imported);
            setSelectedId(null);
            showToast(`已导入工程「${imported.title}」`);
          }}
          onClose={() => setShowJsonModal(false)}
        />
      )}
      {showTemplatesModal && (
        <TemplatesModal
          doc={doc}
          templates={allTemplates}
          activeTemplateId={activeTemplateId}
          onSelectTemplate={handleSelectTemplate}
          onSaveAsNewTemplate={handleSaveAsNewTemplate}
          onRenameTemplate={(id, nextName) => {
            setCustomTemplates((prev) =>
              prev.map((t) =>
                t.id === id ? { ...t, name: nextName, updatedAt: new Date().toISOString() } : t
              )
            );
            showToast(`已重命名模板为「${nextName}」`);
          }}
          onDeleteTemplate={(id) => {
            setCustomTemplates((prev) => prev.filter((t) => t.id !== id));
            if (activeTemplateId === id) {
              setActiveTemplateId(BUILT_IN_TEMPLATES[0].id);
            }
            showToast('已删除自定义模板');
          }}
          onResetCurrentBuiltIn={(id) => {
            handleSelectTemplate(id);
            showToast('已重置为内置初始版本');
          }}
          onClose={() => setShowTemplatesModal(false)}
        />
      )}
    </div>
  );
}

export default App;
