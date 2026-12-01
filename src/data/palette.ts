import { NodeType, UINode } from '../types/schema';
import { createId } from '../utils/id';

export interface PaletteItemMeta {
  type: NodeType;
  label: string;
  shortLabel: string;
  category: 'layout' | 'media' | 'control';
  hint: string;
}

export const PALETTE_ITEMS: PaletteItemMeta[] = [
  // Layout & Containers (6)
  {
    type: 'row',
    label: 'Row 水平行',
    shortLabel: 'Row',
    category: 'layout',
    hint: 'SHorizontalBox / 水平流式容器',
  },
  {
    type: 'column',
    label: 'Column 垂直列',
    shortLabel: 'Column',
    category: 'layout',
    hint: 'SVerticalBox / 垂直堆叠容器',
  },
  {
    type: 'collapsible',
    label: 'CollapsibleGroup 折叠组',
    shortLabel: '折叠组',
    category: 'layout',
    hint: '可展开/收起的分组区块',
  },
  {
    type: 'tabs',
    label: 'Tabs 页签容器',
    shortLabel: 'Tabs',
    category: 'layout',
    hint: '多页签切换容器',
  },
  {
    type: 'divider',
    label: 'Divider 分割线',
    shortLabel: '分割线',
    category: 'layout',
    hint: '水平或垂直分隔线',
  },
  {
    type: 'spacer',
    label: 'Spacer 弹性撑开',
    shortLabel: 'Spacer',
    category: 'layout',
    hint: '自动占满剩余空间，拆分左右区域',
  },

  // Desktop Controls (13)
  {
    type: 'text',
    label: 'Text 文本/标题',
    shortLabel: 'Text',
    category: 'control',
    hint: '标题、标签、次要说明或等宽数值',
  },
  {
    type: 'badge',
    label: 'Badge 状态标签',
    shortLabel: 'Badge',
    category: 'control',
    hint: '状态徽章 / 蓝色状态字',
  },
  {
    type: 'button',
    label: 'Button 按钮',
    shortLabel: 'Button',
    category: 'control',
    hint: '标准 / 主操作 / 次要 / 危险按钮',
  },
  {
    type: 'iconButton',
    label: 'IconButton 图标按钮',
    shortLabel: '图标按钮',
    category: 'control',
    hint: '紧凑工具栏图标按钮',
  },
  {
    type: 'checkbox',
    label: 'Checkbox 复选框',
    shortLabel: 'Checkbox',
    category: 'control',
    hint: '布尔选项复选框',
  },
  {
    type: 'toggle',
    label: 'Toggle 开关',
    shortLabel: 'Toggle',
    category: 'control',
    hint: '即时切换开关',
  },
  {
    type: 'input',
    label: 'Input 单行输入',
    shortLabel: 'Input',
    category: 'control',
    hint: '单行文本输入框',
  },
  {
    type: 'numberInput',
    label: 'NumberInput 数字框',
    shortLabel: 'Number',
    category: 'control',
    hint: '数值输入与步进框',
  },
  {
    type: 'slider',
    label: 'Slider 滑块',
    shortLabel: 'Slider',
    category: 'control',
    hint: '连续数值滑块',
  },
  {
    type: 'select',
    label: 'Select 下拉框',
    shortLabel: 'Select',
    category: 'control',
    hint: '单选下拉菜单',
  },
  {
    type: 'segmented',
    label: 'Segmented 分段切换',
    shortLabel: 'Segmented',
    category: 'control',
    hint: '多选项分段按钮组',
  },
  // Playback & Media Controls (6)
  {
    type: 'transportBar',
    label: 'TransportBar 播放控制栏',
    shortLabel: '播放控制',
    category: 'media',
    hint: '播放/暂停、停止、上一曲/下一曲、逐帧、循环/随机组合条',
  },
  {
    type: 'seekBar',
    label: 'SeekBar 播放进度条',
    shortLabel: '播放进度',
    category: 'media',
    hint: '带缓冲槽、起播标记与时间码的拖拽进度条',
  },
  {
    type: 'volumeControl',
    label: 'VolumeControl 音量与静音',
    shortLabel: '音量静音',
    category: 'media',
    hint: '一键静音按钮 + 音量滑块 + 百分比读数',
  },
  {
    type: 'playbackRate',
    label: 'PlaybackRate 倍速切换',
    shortLabel: '倍速切换',
    category: 'media',
    hint: '0.5x ~ 2.0x 播放倍速循环按钮/下拉/分段条',
  },
  {
    type: 'timecode',
    label: 'Timecode 时间码/帧',
    shortLabel: '时间码',
    category: 'media',
    hint: '等宽 MM:SS / 帧数时间码显示器',
  },
  {
    type: 'waveform',
    label: 'Waveform 波形/进度',
    shortLabel: '波形/进度',
    category: 'media',
    hint: '音频波形或播放进度条占位',
  },
  {
    type: 'fileRow',
    label: 'FileRow 文件选择行',
    shortLabel: '文件行',
    category: 'control',
    hint: '文件路径 + 状态 + 浏览按钮组合',
  },
];

export const PALETTE_META_MAP: Record<NodeType, PaletteItemMeta> = Object.fromEntries(
  PALETTE_ITEMS.map((item) => [item.type, item])
) as Record<NodeType, PaletteItemMeta>;

export function createNode(type: NodeType): UINode {
  switch (type) {
    case 'row':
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
        children: [],
      };
    case 'column':
      return {
        id: createId('col'),
        type: 'column',
        widthMode: 'fill',
        alignSelf: 'stretch',
        props: {
          gap: 8,
          alignItems: 'stretch',
          paddingY: 0,
          paddingX: 0,
        },
        children: [],
      };
    case 'collapsible':
      return {
        id: createId('grp'),
        type: 'collapsible',
        widthMode: 'fill',
        alignSelf: 'stretch',
        props: {
          title: '高级参数分组',
          expanded: true,
          gap: 8,
          bordered: true,
        },
        children: [
          {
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
            children: [
              {
                id: createId('txt'),
                type: 'text',
                widthMode: 'auto',
                alignSelf: 'auto',
                props: {
                  text: '淡入时长(s)',
                  variant: 'muted',
                  weight: 'normal',
                  align: 'left',
                  truncate: false,
                },
              },
              {
                id: createId('num'),
                type: 'numberInput',
                widthMode: 'fill',
                alignSelf: 'auto',
                props: {
                  value: 0.5,
                  min: 0,
                  max: 10,
                  step: 0.1,
                  unit: 's',
                  showStepper: false,
                },
              },
            ],
          },
        ],
      };
    case 'tabs': {
      const t1 = createId('tab');
      const t2 = createId('tab');
      return {
        id: createId('tabs'),
        type: 'tabs',
        widthMode: 'fill',
        alignSelf: 'stretch',
        props: {
          variant: 'underline',
          activeTabId: t1,
          gap: 8,
        },
        tabs: [
          {
            id: t1,
            label: '常规',
            children: [
              {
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
                children: [
                  {
                    id: createId('txt'),
                    type: 'text',
                    widthMode: 'auto',
                    alignSelf: 'auto',
                    props: {
                      text: '页签一内容',
                      variant: 'muted',
                      weight: 'normal',
                      align: 'left',
                      truncate: false,
                    },
                  },
                ],
              },
            ],
          },
          {
            id: t2,
            label: '高级',
            children: [
              {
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
                children: [
                  {
                    id: createId('tog'),
                    type: 'toggle',
                    widthMode: 'auto',
                    alignSelf: 'auto',
                    props: {
                      label: '启用高级选项',
                      checked: false,
                      labelPosition: 'right',
                    },
                  },
                ],
              },
            ],
          },
        ],
      };
    }
    case 'divider':
      return {
        id: createId('div'),
        type: 'divider',
        widthMode: 'fill',
        alignSelf: 'stretch',
        props: {
          orientation: 'horizontal',
          thickness: 1,
          marginY: 2,
        },
      };
    case 'spacer':
      return {
        id: createId('spc'),
        type: 'spacer',
        widthMode: 'fill',
        alignSelf: 'stretch',
        props: {
          minSize: 12,
        },
      };
    case 'text':
      return {
        id: createId('txt'),
        type: 'text',
        widthMode: 'auto',
        alignSelf: 'auto',
        props: {
          text: '文本标签',
          variant: 'body',
          weight: 'normal',
          align: 'left',
          truncate: false,
        },
      };
    case 'badge':
      return {
        id: createId('bdg'),
        type: 'badge',
        widthMode: 'auto',
        alignSelf: 'auto',
        props: {
          text: '状态标签',
          tone: 'blue',
          variant: 'soft',
        },
      };
    case 'button':
      return {
        id: createId('btn'),
        type: 'button',
        widthMode: 'auto',
        alignSelf: 'auto',
        props: {
          text: '按钮',
          variant: 'default',
          size: 'sm',
        },
      };
    case 'iconButton':
      return {
        id: createId('ibtn'),
        type: 'iconButton',
        widthMode: 'auto',
        alignSelf: 'auto',
        props: {
          icon: 'Play',
          tooltip: '试听 / 播放',
          variant: 'default',
          size: 'sm',
        },
      };
    case 'checkbox':
      return {
        id: createId('chk'),
        type: 'checkbox',
        widthMode: 'auto',
        alignSelf: 'auto',
        props: {
          label: '选项名称',
          checked: false,
        },
      };
    case 'toggle':
      return {
        id: createId('tog'),
        type: 'toggle',
        widthMode: 'auto',
        alignSelf: 'auto',
        props: {
          label: '启用开关',
          checked: true,
          labelPosition: 'right',
        },
      };
    case 'input':
      return {
        id: createId('inp'),
        type: 'input',
        widthMode: 'fill',
        alignSelf: 'auto',
        props: {
          value: '',
          placeholder: '请输入文本...',
          prefixLabel: '',
        },
      };
    case 'numberInput':
      return {
        id: createId('num'),
        type: 'numberInput',
        widthMode: 'fill',
        alignSelf: 'auto',
        props: {
          value: 0,
          step: 0.1,
          unit: '',
          showStepper: false,
        },
      };
    case 'slider':
      return {
        id: createId('sld'),
        type: 'slider',
        widthMode: 'fill',
        alignSelf: 'auto',
        props: {
          value: 75,
          min: 0,
          max: 100,
          step: 1,
          showValue: true,
          valueSuffix: '%',
        },
      };
    case 'select':
      return {
        id: createId('sel'),
        type: 'select',
        widthMode: 'fill',
        alignSelf: 'auto',
        props: {
          value: '策略默认',
          options: ['策略默认', '手动指定', '静音'],
          placeholder: '请选择',
        },
      };
    case 'segmented':
      return {
        id: createId('seg'),
        type: 'segmented',
        widthMode: 'auto',
        alignSelf: 'auto',
        props: {
          value: '单音轨',
          options: ['单音轨', '主配乐', '混音'],
        },
      };
    case 'waveform':
      return {
        id: createId('wav'),
        type: 'waveform',
        widthMode: 'fill',
        alignSelf: 'stretch',
        props: {
          mode: 'waveform',
          progress: 38,
          durationText: '01:32 / 04:05',
          peaks: [
            28, 45, 72, 54, 88, 64, 40, 76, 95, 62, 48, 82, 70, 35, 58, 90, 68, 44, 78, 52, 66, 85,
            46, 30,
          ],
        },
      };
    case 'fileRow':
      return {
        id: createId('fil'),
        type: 'fileRow',
        widthMode: 'fill',
        alignSelf: 'stretch',
        props: {
          fileName: 'audio_track.mp3',
          statusText: '策略默认',
          buttonText: '浏览...',
          emptyText: '未选择文件',
        },
      };
    case 'transportBar':
      return {
        id: createId('trn'),
        type: 'transportBar',
        widthMode: 'fill',
        alignSelf: 'stretch',
        props: {
          playing: false,
          showSkip: true,
          showStepFrame: false,
          showStop: true,
          showLoop: true,
          looping: false,
          showShuffle: false,
          shuffling: false,
          variant: 'pill',
          size: 'sm',
          align: 'center',
        },
      };
    case 'seekBar':
      return {
        id: createId('sek'),
        type: 'seekBar',
        widthMode: 'fill',
        alignSelf: 'stretch',
        props: {
          currentTime: 82,
          duration: 245,
          buffered: 68,
          showTime: true,
          timePosition: 'sides',
          showMarker: false,
          markerPercent: 35,
        },
      };
    case 'volumeControl':
      return {
        id: createId('vol'),
        type: 'volumeControl',
        widthMode: 'fill',
        alignSelf: 'auto',
        props: {
          volume: 80,
          muted: false,
          showValue: true,
          compact: false,
        },
      };
    case 'playbackRate':
      return {
        id: createId('spd'),
        type: 'playbackRate',
        widthMode: 'auto',
        alignSelf: 'auto',
        props: {
          rate: '1.0x',
          presets: ['0.5x', '0.75x', '1.0x', '1.25x', '1.5x', '2.0x'],
          variant: 'cycle',
        },
      };
    case 'timecode':
      return {
        id: createId('tcd'),
        type: 'timecode',
        widthMode: 'auto',
        alignSelf: 'auto',
        props: {
          current: '01:22',
          total: '04:05',
          format: 'time',
          fps: 30,
          currentFrame: 2460,
          totalFrame: 7350,
          variant: 'pill',
        },
      };
  }
}
