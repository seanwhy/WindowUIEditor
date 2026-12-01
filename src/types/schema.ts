export const SCHEMA_VERSION = 'window-ui-editor/v1' as const;

export type WindowShell = 'popover' | 'modal' | 'sidebar';
export type WindowTheme = 'light' | 'dark';
export type WidthMode = 'auto' | 'fill' | 'fixed';
export type AlignSelf = 'auto' | 'start' | 'center' | 'end' | 'stretch';

export type NodeType =
  | 'row'
  | 'column'
  | 'collapsible'
  | 'tabs'
  | 'divider'
  | 'spacer'
  | 'text'
  | 'badge'
  | 'button'
  | 'iconButton'
  | 'checkbox'
  | 'toggle'
  | 'input'
  | 'numberInput'
  | 'slider'
  | 'select'
  | 'segmented'
  | 'waveform'
  | 'fileRow'
  | 'transportBar'
  | 'seekBar'
  | 'volumeControl'
  | 'playbackRate'
  | 'timecode';

export interface NodeAnnotation {
  intent?: string;
  onAction?: string;
  visibilityRule?: string;
  binding?: string;
  notes?: string;
}

export interface UIBaseNode {
  id: string;
  type: NodeType;
  name?: string;
  widthMode: WidthMode;
  fixedWidth?: number;
  alignSelf?: AlignSelf;
  disabled?: boolean;
  annotation?: NodeAnnotation;
}

export interface RowNode extends UIBaseNode {
  type: 'row';
  props: {
    gap: number;
    alignItems: 'start' | 'center' | 'end' | 'stretch';
    justify: 'start' | 'center' | 'end' | 'between';
    paddingY: number;
    paddingX: number;
    wrap: boolean;
  };
  children: UINode[];
}

export interface ColumnNode extends UIBaseNode {
  type: 'column';
  props: {
    gap: number;
    alignItems: 'start' | 'center' | 'end' | 'stretch';
    paddingY: number;
    paddingX: number;
  };
  children: UINode[];
}

export interface CollapsibleNode extends UIBaseNode {
  type: 'collapsible';
  props: {
    title: string;
    expanded: boolean;
    gap: number;
    bordered: boolean;
  };
  children: UINode[];
}

export interface TabPane {
  id: string;
  label: string;
  children: UINode[];
}

export interface TabsNode extends UIBaseNode {
  type: 'tabs';
  props: {
    variant: 'underline' | 'pill' | 'boxed';
    activeTabId: string;
    gap: number;
  };
  tabs: TabPane[];
}

export interface DividerNode extends UIBaseNode {
  type: 'divider';
  props: {
    orientation: 'horizontal' | 'vertical';
    thickness: number;
    marginY: number;
  };
}

export interface SpacerNode extends UIBaseNode {
  type: 'spacer';
  props: {
    minSize: number;
  };
}

export interface TextNode extends UIBaseNode {
  type: 'text';
  props: {
    text: string;
    variant: 'title' | 'subtitle' | 'body' | 'muted' | 'caption' | 'mono';
    weight: 'normal' | 'medium' | 'semibold' | 'bold';
    align: 'left' | 'center' | 'right';
    truncate: boolean;
  };
}

export interface BadgeNode extends UIBaseNode {
  type: 'badge';
  props: {
    text: string;
    tone: 'blue' | 'gray' | 'green' | 'amber' | 'red';
    variant: 'text' | 'soft' | 'solid' | 'outline';
  };
}

export interface ButtonNode extends UIBaseNode {
  type: 'button';
  props: {
    text: string;
    variant: 'default' | 'primary' | 'secondary' | 'ghost' | 'danger';
    size: 'sm' | 'md';
  };
}

export type DesktopIconName =
  | 'Play'
  | 'Pause'
  | 'Square'
  | 'SkipBack'
  | 'SkipForward'
  | 'Rewind'
  | 'FastForward'
  | 'StepBack'
  | 'StepForward'
  | 'Repeat'
  | 'Repeat1'
  | 'Shuffle'
  | 'VolumeX'
  | 'Volume1'
  | 'Volume2'
  | 'ListMusic'
  | 'Music'
  | 'Maximize2'
  | 'FolderOpen'
  | 'RotateCcw'
  | 'Undo2'
  | 'Trash2'
  | 'Settings'
  | 'Plus'
  | 'Minus'
  | 'Search'
  | 'X'
  | 'Check'
  | 'Edit3'
  | 'Sliders'
  | 'ChevronRight'
  | 'Eye'
  | 'Copy'
  | 'RefreshCw'
  | 'Download';

export interface IconButtonNode extends UIBaseNode {
  type: 'iconButton';
  props: {
    icon: DesktopIconName;
    tooltip: string;
    variant: 'default' | 'primary' | 'ghost' | 'danger';
    size: 'sm' | 'md';
  };
}

export interface CheckboxNode extends UIBaseNode {
  type: 'checkbox';
  props: {
    label: string;
    checked: boolean;
  };
}

export interface ToggleNode extends UIBaseNode {
  type: 'toggle';
  props: {
    label: string;
    checked: boolean;
    labelPosition: 'left' | 'right';
  };
}

export interface InputNode extends UIBaseNode {
  type: 'input';
  props: {
    value: string;
    placeholder: string;
    prefixLabel: string;
  };
}

export interface NumberInputNode extends UIBaseNode {
  type: 'numberInput';
  props: {
    value: number;
    min?: number;
    max?: number;
    step: number;
    unit: string;
    showStepper: boolean;
  };
}

export interface SliderNode extends UIBaseNode {
  type: 'slider';
  props: {
    value: number;
    min: number;
    max: number;
    step: number;
    showValue: boolean;
    valueSuffix: string;
  };
}

export interface SelectNode extends UIBaseNode {
  type: 'select';
  props: {
    value: string;
    options: string[];
    placeholder: string;
  };
}

export interface SegmentedNode extends UIBaseNode {
  type: 'segmented';
  props: {
    value: string;
    options: string[];
  };
}

export interface WaveformNode extends UIBaseNode {
  type: 'waveform';
  props: {
    mode: 'waveform' | 'progress';
    progress: number;
    durationText: string;
    peaks: number[];
  };
}

export interface FileRowNode extends UIBaseNode {
  type: 'fileRow';
  props: {
    fileName: string;
    statusText: string;
    buttonText: string;
    emptyText: string;
  };
}

export interface TransportBarNode extends UIBaseNode {
  type: 'transportBar';
  props: {
    playing: boolean;
    showSkip: boolean;
    showStepFrame: boolean;
    showStop: boolean;
    showLoop: boolean;
    looping: boolean;
    showShuffle: boolean;
    shuffling: boolean;
    variant: 'pill' | 'compact' | 'classic';
    size: 'sm' | 'md';
    align: 'left' | 'center' | 'right';
  };
}

export interface SeekBarNode extends UIBaseNode {
  type: 'seekBar';
  props: {
    currentTime: number;
    duration: number;
    buffered: number;
    showTime: boolean;
    timePosition: 'sides' | 'top' | 'bottom' | 'none';
    showMarker: boolean;
    markerPercent: number;
  };
}

export interface VolumeControlNode extends UIBaseNode {
  type: 'volumeControl';
  props: {
    volume: number;
    muted: boolean;
    showValue: boolean;
    compact: boolean;
  };
}

export interface PlaybackRateNode extends UIBaseNode {
  type: 'playbackRate';
  props: {
    rate: string;
    presets: string[];
    variant: 'cycle' | 'select' | 'segmented';
  };
}

export interface TimecodeNode extends UIBaseNode {
  type: 'timecode';
  props: {
    current: string;
    total: string;
    format: 'time' | 'frame' | 'both';
    fps: number;
    currentFrame: number;
    totalFrame: number;
    variant: 'plain' | 'pill' | 'lcd';
  };
}

export type UINode =
  | RowNode
  | ColumnNode
  | CollapsibleNode
  | TabsNode
  | DividerNode
  | SpacerNode
  | TextNode
  | BadgeNode
  | ButtonNode
  | IconButtonNode
  | CheckboxNode
  | ToggleNode
  | InputNode
  | NumberInputNode
  | SliderNode
  | SelectNode
  | SegmentedNode
  | WaveformNode
  | FileRowNode
  | TransportBarNode
  | SeekBarNode
  | VolumeControlNode
  | PlaybackRateNode
  | TimecodeNode;

export interface WindowDocument {
  schemaVersion: typeof SCHEMA_VERSION;
  id: string;
  title: string;
  shell: WindowShell;
  theme: WindowTheme;
  width: number;
  padding: number;
  showShellHeader: boolean;
  shellSubtitle?: string;
  annotation?: NodeAnnotation;
  root: ColumnNode;
  updatedAt: string;
}

export interface TemplateEntry {
  id: string;
  name: string;
  description: string;
  builtIn: boolean;
  updatedAt: string;
  document: WindowDocument;
}

export function isContainerNode(
  node: UINode
): node is RowNode | ColumnNode | CollapsibleNode | TabsNode {
  return (
    node.type === 'row' ||
    node.type === 'column' ||
    node.type === 'collapsible' ||
    node.type === 'tabs'
  );
}

export function countAnnotations(annotation?: NodeAnnotation): number {
  if (!annotation) return 0;
  let count = 0;
  if (annotation.intent?.trim()) count++;
  if (annotation.onAction?.trim()) count++;
  if (annotation.visibilityRule?.trim()) count++;
  if (annotation.binding?.trim()) count++;
  if (annotation.notes?.trim()) count++;
  return count;
}
