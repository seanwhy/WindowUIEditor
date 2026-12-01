import React from 'react';
import {
  Camera,
  Check,
  Code2,
  Eye,
  FolderKanban,
  Moon,
  Pencil,
  Redo2,
  RotateCcw,
  Sparkles,
  Sun,
  Undo2,
} from 'lucide-react';
import { TemplateEntry, WindowDocument, WindowShell } from '../types/schema';

interface TopToolbarProps {
  doc: WindowDocument;
  templates: TemplateEntry[];
  activeTemplateId: string;
  canUndo: boolean;
  canRedo: boolean;
  isPreview: boolean;
  copiedSpec: boolean;
  isExportingPng: boolean;
  onSelectTemplate: (id: string) => void;
  onOpenTemplatesModal: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onResetCurrentTemplate: () => void;
  onTogglePreview: (preview: boolean) => void;
  onToggleTheme: () => void;
  onChangeShell: (shell: WindowShell) => void;
  onCopyAISpec: () => void;
  onOpenAISpecModal: () => void;
  onExportPng: () => void;
  onOpenJsonModal: () => void;
}

export const TopToolbar: React.FC<TopToolbarProps> = ({
  doc,
  templates,
  activeTemplateId,
  canUndo,
  canRedo,
  isPreview,
  copiedSpec,
  isExportingPng,
  onSelectTemplate,
  onOpenTemplatesModal,
  onUndo,
  onRedo,
  onResetCurrentTemplate,
  onTogglePreview,
  onToggleTheme,
  onChangeShell,
  onCopyAISpec,
  onOpenAISpecModal,
  onExportPng,
  onOpenJsonModal,
}) => {
  const isDark = doc.theme === 'dark';

  const barClass = isDark
    ? 'border-slate-800 bg-[#141923] text-slate-200'
    : 'border-slate-200 bg-white text-slate-800';

  const btnClass = isDark
    ? 'border-slate-700 bg-slate-800/80 text-slate-200 hover:bg-slate-700 disabled:opacity-40'
    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40';

  return (
    <header
      className={`flex min-h-11 flex-wrap shrink-0 items-center justify-between gap-x-2 gap-y-1.5 border-b px-2.5 py-1.5 select-none ${barClass}`}
    >
      {/* Left: Brand & Template Switcher */}
      <div className="flex items-center gap-1.5 shrink-0">
        <div className="flex items-center gap-1.5">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-blue-600 text-[11px] font-bold text-white shadow-xs">
            W
          </div>
          <span className="hidden xl:inline text-[13px] font-bold tracking-tight">
            WindowUIEditor
          </span>
        </div>

        <div className={`hidden xl:block h-4 w-px ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`} />

        <div className="flex items-center gap-1">
          <select
            aria-label="选择窗口模板"
            value={activeTemplateId}
            onChange={(e) => onSelectTemplate(e.target.value)}
            className={`h-7 max-w-[148px] 2xl:max-w-[200px] rounded border px-2 text-[11.5px] font-medium outline-none ${
              isDark
                ? 'border-slate-700 bg-slate-900 text-slate-200'
                : 'border-slate-200 bg-slate-50 text-slate-800'
            }`}
          >
            {templates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.builtIn ? `[内置] ${t.name}` : `[我的] ${t.name}`}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={onOpenTemplatesModal}
            title="保存 / 管理模板库"
            className={`inline-flex h-7 items-center gap-1 rounded border px-2 text-[11.5px] font-medium transition-colors ${btnClass}`}
          >
            <FolderKanban size={13} />
            模板库
          </button>
        </div>

        <div className={`h-4 w-px ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`} />

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={!canUndo}
            onClick={onUndo}
            title="撤销 (Ctrl+Z)"
            className={`inline-flex h-7 w-7 items-center justify-center rounded border transition-colors ${btnClass}`}
          >
            <Undo2 size={13} />
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={onRedo}
            title="重做 (Ctrl+Y)"
            className={`inline-flex h-7 w-7 items-center justify-center rounded border transition-colors ${btnClass}`}
          >
            <Redo2 size={13} />
          </button>
          <button
            type="button"
            onClick={onResetCurrentTemplate}
            title="重置当前模板到初始状态（可用 Ctrl+Z 撤销）"
            className={`inline-flex h-7 items-center gap-1 rounded border px-2 text-[11.5px] font-medium transition-colors ${btnClass}`}
          >
            <RotateCcw size={13} />
            <span>重置</span>
          </button>
        </div>
      </div>

      {/* Center: Edit vs Preview, Shell Style, Theme */}
      <div className="flex items-center gap-2 shrink-0">
        <div
          className={`inline-flex rounded-md border p-0.5 ${
            isDark ? 'border-slate-700 bg-slate-900' : 'border-slate-200 bg-slate-100'
          }`}
        >
          <button
            type="button"
            onClick={() => onTogglePreview(false)}
            className={`inline-flex items-center gap-1 rounded px-2.5 py-0.5 text-[11.5px] font-medium transition-colors ${
              !isPreview
                ? 'bg-blue-600 text-white shadow-xs'
                : isDark
                  ? 'text-slate-400 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Pencil size={11} />
            编辑态
          </button>
          <button
            type="button"
            onClick={() => onTogglePreview(true)}
            className={`inline-flex items-center gap-1 rounded px-2.5 py-0.5 text-[11.5px] font-medium transition-colors ${
              isPreview
                ? 'bg-emerald-600 text-white shadow-xs'
                : isDark
                  ? 'text-slate-400 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Eye size={11} />
            交互预览
          </button>
        </div>

        <div
          className={`inline-flex rounded-md border p-0.5 ${
            isDark ? 'border-slate-700 bg-slate-900' : 'border-slate-200 bg-slate-100'
          }`}
          title="切换窗口壳子样式"
        >
          {(
            [
              { id: 'popover', label: '浮层' },
              { id: 'modal', label: '弹窗' },
              { id: 'sidebar', label: '侧栏' },
            ] as { id: WindowShell; label: string }[]
          ).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onChangeShell(s.id)}
              className={`rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${
                doc.shell === s.id
                  ? isDark
                    ? 'bg-slate-700 text-white'
                    : 'bg-white text-slate-900 shadow-xs'
                  : isDark
                    ? 'text-slate-400 hover:text-slate-200'
                    : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          title="切换明暗主题 (Light / Dark)"
          className={`inline-flex h-7 items-center gap-1 rounded border px-2 text-[11.5px] font-medium transition-colors ${btnClass}`}
        >
          {isDark ? <Moon size={13} className="text-blue-400" /> : <Sun size={13} className="text-amber-500" />}
          <span>{isDark ? '深色' : '浅色'}</span>
        </button>
      </div>

      {/* Right: AI Spec, PNG, JSON */}
      <div className="flex items-center gap-1.5 shrink-0">
        <div className="inline-flex">
          <button
            type="button"
            onClick={onCopyAISpec}
            className="inline-flex h-7 items-center gap-1 rounded-l bg-blue-600 px-2.5 text-[11.5px] font-medium text-white hover:bg-blue-700 transition-colors"
          >
            {copiedSpec ? <Check size={13} /> : <Sparkles size={13} />}
            <span>{copiedSpec ? '已复制规格' : '复制 AI 规格'}</span>
          </button>
          <button
            type="button"
            onClick={onOpenAISpecModal}
            title="查看完整 AI 规格预览"
            className="inline-flex h-7 items-center rounded-r border-l border-blue-500 bg-blue-600 px-1.5 text-[11px] text-white hover:bg-blue-700 transition-colors"
          >
            预览
          </button>
        </div>

        <button
          type="button"
          disabled={isExportingPng}
          onClick={onExportPng}
          title="导出 2x 高清窗口 PNG 截图"
          className={`inline-flex h-7 items-center gap-1 rounded border px-2 text-[11.5px] font-medium transition-colors ${btnClass}`}
        >
          <Camera size={13} />
          <span>{isExportingPng ? '导出中...' : '导出 PNG'}</span>
        </button>

        <button
          type="button"
          onClick={onOpenJsonModal}
          title="导入 / 导出 JSON 工程文件"
          className={`inline-flex h-7 items-center gap-1 rounded border px-2 text-[11.5px] font-medium transition-colors ${btnClass}`}
        >
          <Code2 size={13} />
          <span>JSON</span>
        </button>
      </div>
    </header>
  );
};
