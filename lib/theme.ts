// カラーパレット
// 各部品ごとに使用する色を定義

export const themeColors = {
  // 基本カラー
  main: '#ffffff',           // メインカラー（白）
  accent: '#ffffff',         // アクセント（白）
  primary: '#ffffff',        // プライマリ（白）
  secondary: '#ffffff',      // セカンダリ（白）
  link: '#ffffff',           // リンク色（白）
  
  // 背景色
  background: {
    gradient: {
      from: '#77BFB0',        // 背景グラデーション（上）
      to: '#6FB3A4',          // 背景グラデーション（下）
    },
    white: '#ffffff',         // 白背景（カード、モーダルなど）
    light: '#ffffff',         // 薄い背景
  },
  
  // テキスト色
  text: {
    default: '#303742',       // デフォルトテキスト色
  },
  
  // ボタン色
  button: {
    primary: '#00A7FC',  // プライマリーボタン
    primaryHover: '#FDBB04',        // プライマリーボタン（ホバー）
    secondary: '#303742',      // セカンダリーボタン
    secondaryHover: '#136FE8', // セカンダリーボタン（ホバー）
    text: '',           // ボタンテキスト
  },
  
  // カード色
  card: {
    background: '#ffffff',     // カード背景
    border: '#E85113',         // カードボーダー
    selected: '#57E813',        // 選択されたカード
    hover: '#56F5B0',          // カードホバー
  },
  
  // ポイント・数値表示色
  points: {
    default: '#136FE8',        // ポイント表示
  },
  
  // カウントダウン・タイマー色
  timer: {
    countdown: '#ECDEF5',      // カウントダウン
    playing: '#ECDEF5',        // ゲーム中タイマー
    label: '#ECDEF5',          // タイマーラベル
  },
  
  // 順位表示色
  ranking: {
    first: {
      background: '#F2C84B',
      rank: '#FFFFFF',
      name: '#FFFFFF',
      points: '#FFFFFF',
    },
    second: {
      background: '#818B8C',
      rank: '#FFFFFF',
      name: '#FFFFFF',
      points: '#FFFFFF',
    },
    third: {
      background: '#A16D5B',
      rank: '#FFFFFF',
      name: '#FFFFFF',
      points: '#FFFFFF',
    },
    other: {
      background: '#F0F2F2',
      rank: '#303742',
      name: '#303742',
      points: '#303742',
    },
  },
  
  // 表彰画面色
  award: {
    first: {
      rank: '#F2C84B',         // 1位のアクセント
      points: '#F2C84B',
    },
    second: {
      rank: '#818B8C',         // 2位のアクセント
      points: '#818B8C',
    },
    third: {
      rank: '#A16D5B',         // 3位のアクセント
      points: '#A16D5B',
    },
  },
  
  // ボーダー色
  border: {
    default: '#E85113',        // デフォルトボーダー
    light: '#57E813',          // 薄いボーダー
  },
} as const;

// 背景グラデーションのスタイルを返す関数
export const getBackgroundGradient = () => ({
  background: `linear-gradient(to bottom, ${themeColors.background.gradient.from}, ${themeColors.background.gradient.to})`,
});

// ボタンのスタイルを返す関数
export const getButtonStyle = (variant: 'primary' | 'secondary' = 'primary') => {
  const bgColor = variant === 'primary' ? themeColors.button.primary : themeColors.button.secondary;
  const hoverColor = variant === 'primary' ? themeColors.button.primaryHover : themeColors.button.secondaryHover;
  
  return {
    backgroundColor: bgColor,
    color: themeColors.button.text,
    onMouseEnter: (e: React.MouseEvent<HTMLButtonElement>) => {
      e.currentTarget.style.backgroundColor = hoverColor;
    },
    onMouseLeave: (e: React.MouseEvent<HTMLButtonElement>) => {
      e.currentTarget.style.backgroundColor = bgColor;
    },
  };
};

// 入力フィールドのスタイルとハンドラーを返す関数
export const getInputStyle = () => ({
  style: {
    borderColor: themeColors.border.default,
    '--tw-ring-color': themeColors.text.default,
  } as React.CSSProperties,
  onFocus: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    e.currentTarget.style.borderColor = themeColors.text.default;
  },
  onBlur: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    e.currentTarget.style.borderColor = themeColors.border.default;
  },
});

// 色の明度を計算する関数（0-1の範囲）
const getLuminance = (hex: string): number => {
  const rgb = hex.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
  if (!rgb) return 0.5;
  
  const r = parseInt(rgb[1], 16) / 255;
  const g = parseInt(rgb[2], 16) / 255;
  const b = parseInt(rgb[3], 16) / 255;
  
  const [rs, gs, bs] = [r, g, b].map(val => {
    return val <= 0.03928 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4);
  });
  
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
};

// 背景色に応じてテキスト色（白か黒）を返す関数
const getContrastText = (backgroundColor: string): string => {
  const luminance = getLuminance(backgroundColor);
  return luminance > 0.5 ? '#000000' : '#FFFFFF';
};

// ラウンド別カラーパレット
const roundColors = {
  1: {
    // 第1ラウンド・町エリア
    background: { from: '#F2F2F2', to: '#8C8C8C' },
    card: { background: '#F2F2F2', border: '#404040', selected: '#262626', hover: '#8C8C8C' },
    timer: { countdown: '#0D0D0D', playing: '#0D0D0D', label: '#0D0D0D' },
  },
  2: {
    // 第2ラウンド・草原エリア
    background: { from: '#A8BF54', to: '#89A61F' },
    card: { background: '#A8BF54', border: '#465902', selected: '#5A7302', hover: '#89A61F' },
    timer: { countdown: '#172601', playing: '#172601', label: '#172601' },
  },
  3: {
    // 第3ラウンド・森・川エリア
    background: { from: '#91D7F2', to: '#003D73' },
    card: { background: '#91D7F2', border: '#565902', selected: '#003D73', hover: '#889100' },
    timer: { countdown: '#212901', playing: '#212901', label: '#212901' },
  },
  4: {
    // 第4ラウンド・海エリア
    background: { from: '#D5E7F2', to: '#66BCF2' },
    card: { background: '#A0D3F2', border: '#2D5F73', selected: '#50ABBF', hover: '#66BCF2' },
    timer: { countdown: '#2D5F73', playing: '#2D5F73', label: '#2D5F73' },
  },
  5: {
    // 第5ラウンド・山エリア
    background: { from: '#CABAAD', to: '#C3AF9D' },
    card: { background: '#CABAAD', border: '#6D5A44', selected: '#AB805C', hover: '#837A6B' },
    timer: { countdown: '#6D5A44', playing: '#6D5A44', label: '#6D5A44' },
  },
} as const;

// ラウンドに応じた背景グラデーションを返す関数
export const getRoundBackgroundGradient = (round: number) => {
  const colors = roundColors[round as keyof typeof roundColors] || roundColors[1];
  return {
    background: `linear-gradient(to bottom, ${colors.background.from}, ${colors.background.to})`,
  };
};

// ラウンドに応じたカードスタイルを返す関数
export const getRoundCardStyle = (round: number, isSelected: boolean) => {
  const colors = roundColors[round as keyof typeof roundColors] || roundColors[1];
  const backgroundColor = isSelected ? colors.card.selected : colors.card.background;
  const textColor = getContrastText(backgroundColor);
  
  return {
    backgroundColor,
    borderColor: colors.card.border,
    textColor,
  };
};

// ラウンドに応じたカードホバー色を返す関数
export const getRoundCardHoverColor = (round: number): string => {
  const colors = roundColors[round as keyof typeof roundColors] || roundColors[1];
  return colors.card.hover;
};

// ラウンドに応じたタイマー色を返す関数
export const getRoundTimerColor = (round: number, type: 'countdown' | 'playing' | 'label'): string => {
  const colors = roundColors[round as keyof typeof roundColors] || roundColors[1];
  return colors.timer[type];
};

// ラウンドに応じたテキスト色を返す関数（背景色に応じて）
export const getRoundTextColor = (round: number, backgroundColor?: string): string => {
  if (backgroundColor) {
    return getContrastText(backgroundColor);
  }
  const colors = roundColors[round as keyof typeof roundColors] || roundColors[1];
  return getContrastText(colors.background.from);
};
