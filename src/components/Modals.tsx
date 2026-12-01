import React, { useState } from 'react';
import { Check, Copy, Download, Pencil, Plus, RotateCcw, Trash2, Upload, X } from 'lucide-react';
import { TemplateEntry, WindowDocument } from '../types/schema';
import { generateAISpecMarkdown } from '../utils/aiSpec';
import { parseWindowDocumentJson, serializeWindowDocument } from '../utils/storage';

interface BaseModalProps {
  title: string;
  isDark: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

const ModalBackdrop: React.FC<BaseModalProps> = ({ title, isDark, onClose, children }) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
    onClick={onClose}
  >
    <div
      onClick={(e) => e.stopPropagation()}
      className={`flex max-h-[85vh] w-full max-w-2xl flex-col rounded-xl border shadow-2xl ${
        isDark
          ? 'border-slate-700 bg-[#141923] text-slate-100'
          : 'border-slate-200 bg-white text-slate-900'
      }`}
    >
      <div
        className={`flex items-center justify-between border-b px-4 py-3 ${
          isDark ? 'border-slate-800' : 'border-slate-200'
        }`}
      >
        <h2 className="text-[14px] font-semibold">{title}</h2>
        <button
          type="button"
          aria-label="关闭"
          title="关闭"
          onClick={onClose}
          className="rounded p-1 text-slate-400 hover:bg-slate-500/15 hover:text-slate-600"
        >
          <X size={15} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-4">{children}</div>
    </div>
  </div>
);

export const AISpecModal: React.FC<{
  doc: WindowDocument;
  onClose: () => void;
}> = ({ doc, onClose }) => {
  const [copied, setCopied] = useState(false);
  const spec = generateAISpecMarkdown(doc);
  const isDark = doc.theme === 'dark';

  const handleCopy = async () => {
    await navigator.clipboard.writeText(spec);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    const blob = new Blob([spec], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc.title || 'window-spec'}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ModalBackdrop title="AI 结构化规格 (Markdown)" isDark={isDark} onClose={onClose}>
      <div className="space-y-3">
        <div className="flex items-center justify-between text-[12px]">
          <span className="text-slate-500">
            包含窗体壳子、主题、尺寸、完整树状布局与全部交互批注，可直接发给 AI 重构窗口。
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownload}
              className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 text-[12px] font-medium ${
                isDark
                  ? 'border-slate-700 hover:bg-slate-800'
                  : 'border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Download size={13} />
              下载 .md
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded bg-blue-600 px-3 py-1 text-[12px] font-medium text-white hover:bg-blue-700"
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? '已复制' : '复制全文'}
            </button>
          </div>
        </div>
        <pre
          className={`max-h-[55vh] overflow-auto rounded-lg border p-3 text-[11.5px] leading-relaxed font-mono whitespace-pre-wrap ${
            isDark
              ? 'border-slate-800 bg-slate-900 text-slate-200'
              : 'border-slate-200 bg-slate-50 text-slate-800'
          }`}
        >
          {spec}
        </pre>
      </div>
    </ModalBackdrop>
  );
};

export const JsonModal: React.FC<{
  doc: WindowDocument;
  onImportDocument: (doc: WindowDocument) => void;
  onClose: () => void;
}> = ({ doc, onImportDocument, onClose }) => {
  const [tab, setTab] = useState<'export' | 'import'>('export');
  const [copied, setCopied] = useState(false);
  const [importText, setImportText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const isDark = doc.theme === 'dark';

  const jsonText = serializeWindowDocument(doc);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(jsonText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc.title || 'window-ui'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleApplyImport = (raw: string) => {
    const res = parseWindowDocumentJson(raw);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setError(null);
    onImportDocument(res.document);
    onClose();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result ?? '');
      setImportText(content);
      handleApplyImport(content);
    };
    reader.readAsText(file);
  };

  return (
    <ModalBackdrop title="JSON 工程导入 / 导出 (window-ui-editor/v1)" isDark={isDark} onClose={onClose}>
      <div className="space-y-3">
        <div className="flex gap-2 border-b pb-2 border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setTab('export')}
            className={`rounded px-3 py-1 text-[12px] font-medium ${
              tab === 'export'
                ? 'bg-blue-600 text-white'
                : 'text-slate-500 hover:bg-slate-500/10'
            }`}
          >
            导出 JSON
          </button>
          <button
            type="button"
            onClick={() => setTab('import')}
            className={`rounded px-3 py-1 text-[12px] font-medium ${
              tab === 'import'
                ? 'bg-blue-600 text-white'
                : 'text-slate-500 hover:bg-slate-500/10'
            }`}
          >
            导入 JSON
          </button>
        </div>

        {tab === 'export' ? (
          <>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={handleDownload}
                className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 text-[12px] font-medium ${
                  isDark ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Download size={13} />
                下载 .json
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded bg-blue-600 px-3 py-1 text-[12px] font-medium text-white hover:bg-blue-700"
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                {copied ? '已复制' : '复制 JSON'}
              </button>
            </div>
            <pre
              className={`max-h-[50vh] overflow-auto rounded-lg border p-3 text-[11px] font-mono ${
                isDark
                  ? 'border-slate-800 bg-slate-900 text-slate-200'
                  : 'border-slate-200 bg-slate-50 text-slate-800'
              }`}
            >
              {jsonText}
            </pre>
          </>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[12px] text-slate-500">
                粘贴符合 <code className="font-mono">window-ui-editor/v1</code> 规范的 JSON 或选择本地文件：
              </span>
              <label className="inline-flex cursor-pointer items-center gap-1 rounded border border-blue-500/50 px-2.5 py-1 text-[12px] font-medium text-blue-500 hover:bg-blue-500/10">
                <Upload size={13} />
                选择 JSON 文件
                <input type="file" accept=".json,application/json" onChange={handleFileChange} className="hidden" />
              </label>
            </div>
            <textarea
              rows={12}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder='{"schemaVersion": "window-ui-editor/v1", ...}'
              className={`w-full rounded-lg border p-2.5 text-[11.5px] font-mono outline-none ${
                isDark
                  ? 'border-slate-700 bg-slate-900 text-slate-100'
                  : 'border-slate-300 bg-white text-slate-800'
              }`}
            />
            {error && (
              <div className="rounded border border-red-500/40 bg-red-500/10 px-3 py-1.5 text-[12px] text-red-500">
                {error}
              </div>
            )}
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => handleApplyImport(importText)}
                className="rounded bg-blue-600 px-3 py-1.5 text-[12px] font-medium text-white hover:bg-blue-700"
              >
                校验并导入画布
              </button>
            </div>
          </div>
        )}
      </div>
    </ModalBackdrop>
  );
};

export const TemplatesModal: React.FC<{
  doc: WindowDocument;
  templates: TemplateEntry[];
  activeTemplateId: string;
  onSelectTemplate: (id: string) => void;
  onSaveAsNewTemplate: (name: string, description: string) => void;
  onRenameTemplate: (id: string, nextName: string) => void;
  onDeleteTemplate: (id: string) => void;
  onResetCurrentBuiltIn: (id: string) => void;
  onClose: () => void;
}> = ({
  doc,
  templates,
  activeTemplateId,
  onSelectTemplate,
  onSaveAsNewTemplate,
  onRenameTemplate,
  onDeleteTemplate,
  onResetCurrentBuiltIn,
  onClose,
}) => {
  const [newName, setNewName] = useState(`${doc.title}（副本）`);
  const [newDesc, setNewDesc] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const isDark = doc.theme === 'dark';

  const inputClass = isDark
    ? 'rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[12px] text-slate-100 outline-none focus:border-blue-500'
    : 'rounded border border-slate-300 bg-white px-2.5 py-1.5 text-[12px] text-slate-800 outline-none focus:border-blue-500';

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onSaveAsNewTemplate(newName.trim(), newDesc.trim() || '自定义保存窗口模板');
    setNewName('');
    setNewDesc('');
  };

  return (
    <ModalBackdrop title="本地模板库管理 (localStorage 持久化)" isDark={isDark} onClose={onClose}>
      <div className="space-y-4">
        <form
          onSubmit={handleCreate}
          className={`rounded-lg border p-3 space-y-2 ${
            isDark ? 'border-slate-800 bg-slate-900/60' : 'border-slate-200 bg-slate-50'
          }`}
        >
          <div className="text-[12px] font-semibold">将当前画布保存为新模板</div>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="输入新模板名称..."
              className={`flex-1 min-w-[180px] ${inputClass}`}
            />
            <input
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="简短说明（可选）"
              className={`flex-1 min-w-[160px] ${inputClass}`}
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded bg-blue-600 px-3 py-1.5 text-[12px] font-medium text-white hover:bg-blue-700"
            >
              <Plus size={13} />
              保存模板
            </button>
          </div>
        </form>

        <div className="space-y-2">
          {templates.map((tpl) => {
            const isCurrent = tpl.id === activeTemplateId;
            return (
              <div
                key={tpl.id}
                className={`flex items-center justify-between gap-3 rounded-lg border p-2.5 ${
                  isCurrent
                    ? 'border-blue-500 bg-blue-500/5'
                    : isDark
                      ? 'border-slate-800 bg-slate-900/30'
                      : 'border-slate-200 bg-white'
                }`}
              >
                <div className="min-w-0 flex-1">
                  {editingId === tpl.id ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className={`flex-1 ${inputClass}`}
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (editName.trim()) {
                            onRenameTemplate(tpl.id, editName.trim());
                          }
                          setEditingId(null);
                        }}
                        className="rounded bg-blue-600 px-2 py-1 text-[11px] text-white"
                      >
                        确定
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="truncate text-[12.5px] font-semibold">{tpl.name}</span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] ${
                          tpl.builtIn
                            ? 'bg-slate-500/15 text-slate-500'
                            : 'bg-blue-500/15 text-blue-500'
                        }`}
                      >
                        {tpl.builtIn ? '内置模板' : '自定义'}
                      </span>
                    </div>
                  )}
                  <div className="truncate text-[11px] text-slate-400">
                    {tpl.description} · {tpl.document.width}px · {tpl.document.shell}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectTemplate(tpl.id);
                      onClose();
                    }}
                    className={`rounded px-2.5 py-1 text-[11.5px] font-medium ${
                      isCurrent
                        ? 'bg-blue-600 text-white'
                        : isDark
                          ? 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {isCurrent ? '重新载入' : '加载'}
                  </button>

                  {tpl.builtIn ? (
                    <button
                      type="button"
                      title="重置为初始内置版本"
                      onClick={() => {
                        onResetCurrentBuiltIn(tpl.id);
                        onClose();
                      }}
                      className="rounded p-1.5 text-slate-400 hover:bg-slate-500/15 hover:text-slate-600"
                    >
                      <RotateCcw size={13} />
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        title="重命名"
                        onClick={() => {
                          setEditingId(tpl.id);
                          setEditName(tpl.name);
                        }}
                        className="rounded p-1.5 text-slate-400 hover:bg-slate-500/15 hover:text-slate-600"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        title="删除模板"
                        onClick={() => onDeleteTemplate(tpl.id)}
                        className="rounded p-1.5 text-red-500 hover:bg-red-500/10"
                      >
                        <Trash2 size={13} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </ModalBackdrop>
  );
};
