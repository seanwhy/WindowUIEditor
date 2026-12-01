import {
  Check,
  CheckSquare,
  ChevronRight,
  CirclePlay,
  Clock,
  Columns3,
  Copy,
  Download,
  Edit3,
  FastForward,
  FolderOpen,
  Gauge,
  LayoutGrid,
  ListMusic,
  Maximize2,
  Minus,
  MousePointerClick,
  Music,
  PanelTop,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Repeat,
  Repeat1,
  Rewind,
  RotateCcw,
  Rows3,
  Search,
  SeparatorHorizontal,
  Settings,
  Shuffle,
  SkipBack,
  SkipForward,
  Sliders,
  SlidersHorizontal,
  Space,
  Square,
  StepBack,
  StepForward,
  Tag,
  TextCursorInput,
  ToggleRight,
  Trash2,
  Type,
  Undo2,
  Volume1,
  Volume2,
  VolumeX,
  AudioWaveform,
  ChevronDownSquare,
  ListFilter,
  Hash,
  Eye,
  X,
} from 'lucide-react';
import { DesktopIconName, NodeType } from '../types/schema';

export function DesktopActionIcon({
  name,
  size = 14,
  className = '',
}: {
  name: DesktopIconName;
  size?: number;
  className?: string;
}) {
  const props = { size, className, strokeWidth: 1.9 };
  switch (name) {
    case 'Play':
      return <Play {...props} />;
    case 'Pause':
      return <Pause {...props} />;
    case 'Square':
      return <Square {...props} />;
    case 'SkipBack':
      return <SkipBack {...props} />;
    case 'SkipForward':
      return <SkipForward {...props} />;
    case 'Rewind':
      return <Rewind {...props} />;
    case 'FastForward':
      return <FastForward {...props} />;
    case 'StepBack':
      return <StepBack {...props} />;
    case 'StepForward':
      return <StepForward {...props} />;
    case 'Repeat':
      return <Repeat {...props} />;
    case 'Repeat1':
      return <Repeat1 {...props} />;
    case 'Shuffle':
      return <Shuffle {...props} />;
    case 'VolumeX':
      return <VolumeX {...props} />;
    case 'Volume1':
      return <Volume1 {...props} />;
    case 'Volume2':
      return <Volume2 {...props} />;
    case 'ListMusic':
      return <ListMusic {...props} />;
    case 'Music':
      return <Music {...props} />;
    case 'Maximize2':
      return <Maximize2 {...props} />;
    case 'FolderOpen':
      return <FolderOpen {...props} />;
    case 'RotateCcw':
      return <RotateCcw {...props} />;
    case 'Undo2':
      return <Undo2 {...props} />;
    case 'Trash2':
      return <Trash2 {...props} />;
    case 'Settings':
      return <Settings {...props} />;
    case 'Plus':
      return <Plus {...props} />;
    case 'Minus':
      return <Minus {...props} />;
    case 'Search':
      return <Search {...props} />;
    case 'X':
      return <X {...props} />;
    case 'Check':
      return <Check {...props} />;
    case 'Edit3':
      return <Edit3 {...props} />;
    case 'Sliders':
      return <Sliders {...props} />;
    case 'ChevronRight':
      return <ChevronRight {...props} />;
    case 'Eye':
      return <Eye {...props} />;
    case 'Copy':
      return <Copy {...props} />;
    case 'RefreshCw':
      return <RefreshCw {...props} />;
    case 'Download':
      return <Download {...props} />;
  }
}

export function NodeTypeIcon({
  type,
  size = 14,
  className = '',
}: {
  type: NodeType;
  size?: number;
  className?: string;
}) {
  const props = { size, className, strokeWidth: 1.8 };
  switch (type) {
    case 'row':
      return <Columns3 {...props} />;
    case 'column':
      return <Rows3 {...props} />;
    case 'collapsible':
      return <ChevronDownSquare {...props} />;
    case 'tabs':
      return <PanelTop {...props} />;
    case 'divider':
      return <SeparatorHorizontal {...props} />;
    case 'spacer':
      return <Space {...props} />;
    case 'text':
      return <Type {...props} />;
    case 'badge':
      return <Tag {...props} />;
    case 'button':
      return <MousePointerClick {...props} />;
    case 'iconButton':
      return <Square {...props} />;
    case 'checkbox':
      return <CheckSquare {...props} />;
    case 'toggle':
      return <ToggleRight {...props} />;
    case 'input':
      return <TextCursorInput {...props} />;
    case 'numberInput':
      return <Hash {...props} />;
    case 'slider':
      return <SlidersHorizontal {...props} />;
    case 'select':
      return <ListFilter {...props} />;
    case 'segmented':
      return <LayoutGrid {...props} />;
    case 'waveform':
      return <AudioWaveform {...props} />;
    case 'fileRow':
      return <FolderOpen {...props} />;
    case 'transportBar':
      return <CirclePlay {...props} />;
    case 'seekBar':
      return <SlidersHorizontal {...props} />;
    case 'volumeControl':
      return <Volume2 {...props} />;
    case 'playbackRate':
      return <Gauge {...props} />;
    case 'timecode':
      return <Clock {...props} />;
  }
}
