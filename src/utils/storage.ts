import { BUILT_IN_TEMPLATES } from '../data/templates';
import { SCHEMA_VERSION, TemplateEntry, WindowDocument } from '../types/schema';

const DRAFT_KEY = 'window-ui-editor:draft:v1';
const TEMPLATES_KEY = 'window-ui-editor:custom-templates:v1';

export function serializeWindowDocument(doc: WindowDocument): string {
  return JSON.stringify(doc, null, 2);
}

export function parseWindowDocumentJson(raw: string): {
  ok: true;
  document: WindowDocument;
} | {
  ok: false;
  error: string;
} {
  try {
    const parsed = JSON.parse(raw) as Partial<WindowDocument>;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'JSON 根节点必须是对象。' };
    }
    if (parsed.schemaVersion !== SCHEMA_VERSION) {
      return {
        ok: false,
        error: `不支持的 schemaVersion：${String(parsed.schemaVersion ?? '缺失')}（预期 ${SCHEMA_VERSION}）。`,
      };
    }
    if (!parsed.root || parsed.root.type !== 'column' || !Array.isArray(parsed.root.children)) {
      return { ok: false, error: '文档缺少有效的 root Column 结构。' };
    }
    if (typeof parsed.title !== 'string' || typeof parsed.width !== 'number') {
      return { ok: false, error: '文档缺少 title 或 width 字段。' };
    }
    return {
      ok: true,
      document: parsed as WindowDocument,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? `JSON 解析失败: ${err.message}` : 'JSON 格式无效。',
    };
  }
}

export function loadDraftDocument(): WindowDocument {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (raw) {
      const result = parseWindowDocumentJson(raw);
      if (result.ok) {
        return result.document;
      }
    }
  } catch {
    // Ignore storage read failures
  }
  return JSON.parse(JSON.stringify(BUILT_IN_TEMPLATES[0].document)) as WindowDocument;
}

export function saveDraftDocument(doc: WindowDocument): void {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(doc));
  } catch {
    // Ignore quota failures
  }
}

export function loadCustomTemplates(): TemplateEntry[] {
  try {
    const raw = localStorage.getItem(TEMPLATES_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.filter(
      (entry): entry is TemplateEntry =>
        Boolean(entry && typeof entry.id === 'string' && typeof entry.name === 'string' && entry.document?.root)
    );
  } catch {
    return [];
  }
}

export function saveCustomTemplates(templates: TemplateEntry[]): void {
  try {
    localStorage.setItem(TEMPLATES_KEY, JSON.stringify(templates));
  } catch {
    // Ignore quota failures
  }
}
