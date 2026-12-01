import {
  NodeAnnotation,
  UINode,
  WindowDocument,
  countAnnotations,
} from '../types/schema';

const SHELL_LABEL: Record<WindowDocument['shell'], string> = {
  popover: '浮层卡片 (Popover Card)',
  modal: '模态对话框 (Modal Dialog)',
  sidebar: '侧边栏面板 (Sidebar Panel)',
};

const THEME_LABEL: Record<WindowDocument['theme'], string> = {
  light: '浅色 (Light)',
  dark: '深色 (Dark)',
};

function formatWidthMode(node: UINode): string {
  if (node.widthMode === 'fixed') {
    return `fixed(${node.fixedWidth ?? 120}px)`;
  }
  return node.widthMode;
}

function summarizeNodeBrief(node: UINode): string {
  switch (node.type) {
    case 'text':
      return `Text("${node.props.text}")`;
    case 'badge':
      return `Badge("${node.props.text}")`;
    case 'button':
      return `Button("${node.props.text}"${node.disabled ? ', disabled' : ''})`;
    case 'iconButton':
      return `IconButton(${node.props.icon}${node.props.tooltip ? `: "${node.props.tooltip}"` : ''})`;
    case 'checkbox':
      return `Checkbox("${node.props.label}", ${node.props.checked ? 'checked' : 'unchecked'})`;
    case 'toggle':
      return `Toggle("${node.props.label}", ${node.props.checked ? 'ON' : 'OFF'})`;
    case 'input':
      return `Input("${node.props.value || node.props.placeholder}")`;
    case 'numberInput':
      return `NumberInput(${node.props.value}${node.props.unit})`;
    case 'slider':
      return `Slider(${node.props.value}${node.props.valueSuffix})`;
    case 'select':
      return `Select("${node.props.value}")`;
    case 'segmented':
      return `Segmented("${node.props.value}")`;
    case 'waveform':
      return `Waveform(${node.props.progress}%, "${node.props.durationText}")`;
    case 'fileRow':
      return `FileRow("${node.props.fileName || node.props.emptyText}")`;
    case 'transportBar':
      return `TransportBar(${node.props.playing ? 'Playing' : 'Paused'}${node.props.looping ? ', Loop' : ''}${node.props.shuffling ? ', Shuffle' : ''})`;
    case 'seekBar':
      return `SeekBar(${Math.round(node.props.currentTime)}s/${Math.round(node.props.duration)}s)`;
    case 'volumeControl':
      return `VolumeControl(${node.props.muted ? 'Muted' : `${node.props.volume}%`})`;
    case 'playbackRate':
      return `PlaybackRate(${node.props.rate})`;
    case 'timecode':
      return `Timecode(${node.props.format === 'frame' ? `${node.props.currentFrame}/${node.props.totalFrame}f` : `${node.props.current} / ${node.props.total}`})`;
    case 'spacer':
      return `<Spacer>`;
    case 'divider':
      return `--- Divider ---`;
    case 'row':
      return `Row[${node.children.map(summarizeNodeBrief).join(' | ')}]`;
    case 'column':
      return `Column(${node.children.length})`;
    case 'collapsible':
      return `CollapsibleGroup("${node.props.title}")`;
    case 'tabs':
      return `Tabs(${node.tabs.map((t) => t.label).join(' / ')})`;
  }
}

function formatAnnotationLines(
  annotation: NodeAnnotation | undefined,
  indent: string
): string[] {
  if (!annotation || countAnnotations(annotation) === 0) return [];
  const lines: string[] = [];
  if (annotation.intent?.trim()) {
    lines.push(`${indent}- 意图 (Intent): ${annotation.intent.trim()}`);
  }
  if (annotation.onAction?.trim()) {
    lines.push(`${indent}- 交互行为 (OnAction): ${annotation.onAction.trim()}`);
  }
  if (annotation.visibilityRule?.trim()) {
    lines.push(`${indent}- 显示/禁用条件 (Rule): ${annotation.visibilityRule.trim()}`);
  }
  if (annotation.binding?.trim()) {
    lines.push(`${indent}- 数据联动 (Binding): ${annotation.binding.trim()}`);
  }
  if (annotation.notes?.trim()) {
    lines.push(`${indent}- 备注 (Notes): ${annotation.notes.trim()}`);
  }
  return lines;
}

function formatNodeDetails(node: UINode): string {
  const parts: string[] = [];
  const layoutParts = [`width=${formatWidthMode(node)}`];
  if (node.alignSelf && node.alignSelf !== 'auto') {
    layoutParts.push(`align=${node.alignSelf}`);
  }
  if (node.disabled) {
    layoutParts.push('disabled=true');
  }

  switch (node.type) {
    case 'row':
      parts.push(
        `Row (SHorizontalBox) | gap=${node.props.gap}px, align=${node.props.alignItems}, justify=${node.props.justify}`
      );
      break;
    case 'column':
      parts.push(
        `Column (SVerticalBox) | gap=${node.props.gap}px, align=${node.props.alignItems}`
      );
      break;
    case 'collapsible':
      parts.push(
        `CollapsibleGroup "${node.props.title}" | expanded=${node.props.expanded}, bordered=${node.props.bordered}`
      );
      break;
    case 'tabs':
      parts.push(
        `Tabs | variant=${node.props.variant}, active="${node.tabs.find((t) => t.id === node.props.activeTabId)?.label ?? ''}"`
      );
      break;
    case 'divider':
      parts.push(
        `Divider | ${node.props.orientation}, thickness=${node.props.thickness}px`
      );
      break;
    case 'spacer':
      parts.push(`Spacer | flex=1, min=${node.props.minSize}px`);
      break;
    case 'text':
      parts.push(
        `Text "${node.props.text}" | variant=${node.props.variant}, weight=${node.props.weight}, align=${node.props.align}`
      );
      break;
    case 'badge':
      parts.push(
        `Badge "${node.props.text}" | tone=${node.props.tone}, variant=${node.props.variant}`
      );
      break;
    case 'button':
      parts.push(
        `Button "${node.props.text}" | variant=${node.props.variant}, size=${node.props.size}`
      );
      break;
    case 'iconButton':
      parts.push(
        `IconButton [${node.props.icon}] | tooltip="${node.props.tooltip}", variant=${node.props.variant}, size=${node.props.size}`
      );
      break;
    case 'checkbox':
      parts.push(
        `Checkbox "${node.props.label}" | checked=${node.props.checked}`
      );
      break;
    case 'toggle':
      parts.push(
        `Toggle "${node.props.label}" | checked=${node.props.checked}, labelPos=${node.props.labelPosition}`
      );
      break;
    case 'input':
      parts.push(
        `Input | value="${node.props.value}", placeholder="${node.props.placeholder}"${node.props.prefixLabel ? `, prefix="${node.props.prefixLabel}"` : ''}`
      );
      break;
    case 'numberInput':
      parts.push(
        `NumberInput | value=${node.props.value}, step=${node.props.step}${node.props.unit ? `, unit="${node.props.unit}"` : ''}, stepper=${node.props.showStepper}`
      );
      break;
    case 'slider':
      parts.push(
        `Slider | value=${node.props.value}${node.props.valueSuffix}, range=[${node.props.min}, ${node.props.max}], showValue=${node.props.showValue}`
      );
      break;
    case 'select':
      parts.push(
        `Select | value="${node.props.value}", options=[${node.props.options.join(', ')}]`
      );
      break;
    case 'segmented':
      parts.push(
        `Segmented | value="${node.props.value}", options=[${node.props.options.join(', ')}]`
      );
      break;
    case 'waveform':
      parts.push(
        `Waveform | mode=${node.props.mode}, progress=${node.props.progress}%, duration="${node.props.durationText}"`
      );
      break;
    case 'fileRow':
      parts.push(
        `FileRow | file="${node.props.fileName}", status="${node.props.statusText}", button="${node.props.buttonText}"`
      );
      break;
    case 'transportBar':
      parts.push(
        `TransportBar | playing=${node.props.playing}, skip=${node.props.showSkip}, stepFrame=${node.props.showStepFrame}, stop=${node.props.showStop}, loop=${node.props.showLoop}(${node.props.looping}), shuffle=${node.props.showShuffle}(${node.props.shuffling}), variant=${node.props.variant}, size=${node.props.size}, align=${node.props.align}`
      );
      break;
    case 'seekBar':
      parts.push(
        `SeekBar | current=${node.props.currentTime}s, duration=${node.props.duration}s, buffered=${node.props.buffered}%, timePos=${node.props.timePosition}${node.props.showMarker ? `, marker=${node.props.markerPercent}%` : ''}`
      );
      break;
    case 'volumeControl':
      parts.push(
        `VolumeControl | volume=${node.props.volume}%, muted=${node.props.muted}, showValue=${node.props.showValue}, compact=${node.props.compact}`
      );
      break;
    case 'playbackRate':
      parts.push(
        `PlaybackRate | rate="${node.props.rate}", variant=${node.props.variant}, presets=[${node.props.presets.join(', ')}]`
      );
      break;
    case 'timecode':
      parts.push(
        `Timecode | format=${node.props.format}, current="${node.props.current}", total="${node.props.total}", fps=${node.props.fps}, frames=${node.props.currentFrame}/${node.props.totalFrame}, variant=${node.props.variant}`
      );
      break;
  }

  const nameTag = node.name ? ` [${node.name}]` : '';
  return `**${parts[0]}**${nameTag} (${layoutParts.join(', ')})`;
}

function renderTreeMarkdown(node: UINode, depth: number, lines: string[]): void {
  const indent = '  '.repeat(depth);
  lines.push(`${indent}- ${formatNodeDetails(node)}`);

  const annLines = formatAnnotationLines(node.annotation, `${indent}  `);
  lines.push(...annLines);

  if (node.type === 'row' || node.type === 'column' || node.type === 'collapsible') {
    for (const child of node.children) {
      renderTreeMarkdown(child, depth + 1, lines);
    }
  } else if (node.type === 'tabs') {
    for (const tab of node.tabs) {
      lines.push(`${indent}  - **Tab "${tab.label}"**${tab.id === node.props.activeTabId ? ' *(默认激活)*' : ''}`);
      for (const child of tab.children) {
        renderTreeMarkdown(child, depth + 2, lines);
      }
    }
  }
}

export function generateAISpecMarkdown(doc: WindowDocument): string {
  const lines: string[] = [];
  lines.push(`# UI 窗口交互原型规格：${doc.title}`);
  lines.push('');
  lines.push('## 1. 窗体元信息 (Window Spec)');
  lines.push(`- **Schema**: \`${doc.schemaVersion}\``);
  lines.push(`- **窗体名称**: ${doc.title}`);
  lines.push(`- **壳子样式 (Shell)**: ${SHELL_LABEL[doc.shell]}`);
  lines.push(`- **主题 (Theme)**: ${THEME_LABEL[doc.theme]}`);
  lines.push(`- **窗体宽度 (Width)**: ${doc.width}px`);
  lines.push(`- **内边距 (Padding)**: ${doc.padding}px`);
  if (doc.showShellHeader) {
    lines.push(
      `- **标题栏 (Header)**: 显示${doc.shellSubtitle ? `（副标题: ${doc.shellSubtitle}）` : ''}`
    );
  }

  const winAnnotations = formatAnnotationLines(doc.annotation, '');
  if (winAnnotations.length > 0) {
    lines.push('');
    lines.push('### 整窗体交互说明');
    lines.push(...winAnnotations);
  }

  lines.push('');
  lines.push('## 2. 行列排布概览 (Layout Sketch)');
  lines.push('```text');
  doc.root.children.forEach((child, idx) => {
    lines.push(`Row ${idx + 1}: ${summarizeNodeBrief(child)}`);
  });
  lines.push('```');

  lines.push('');
  lines.push('## 3. 完整结构化控件树与交互批注 (Structured Tree & Annotations)');
  for (const child of doc.root.children) {
    renderTreeMarkdown(child, 0, lines);
  }

  return lines.join('\n');
}
