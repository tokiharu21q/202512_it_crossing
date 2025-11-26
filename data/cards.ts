// カード設定ファイル
// 各ラウンドごとのカードの値を定義します

// ラウンドごとのカード設定
export const cardConfig = {
  1: [50, 60, 70], // 1回戦: 50, 60, 70
  2: [30, 45, 60, 75, 90, 110], // 2回戦: 30, 45, 60, 75, 90, 110
  3: [50, 75, 100, 125], // 3回戦: 50, 75, 100, 125
  4: [50,100,150,200,250,], // 4回戦: 50,100,150,200,250,
  5: [200, 400], // 5回戦: 200, 400
} as const;

// エリアごとの動物設定
export const areaAnimals = {
  1: ['イヌ', 'ネコ', 'ウサギ'], // 1つ目のエリア（3種類）
  2: ['ヒツジ', 'ウマ', 'ブタ', 'ウシ','ニワトリ','ヤギ'], // 2つ目のエリア（6種類）
  3: ['オオカミ', 'シカ', 'フクロウ', 'クマ'], // 3つ目のエリア（4種類）
  4: ['イルカ', 'アザラシ', 'シロクマ', 'カモメ', 'ラッコ'], // 4つ目のエリア（5種類）
  5: ['キツネ', 'タヌキ'], // 5つ目のエリア（2種類）
} as const;

// エリアごとの動物画像設定（areaAnimalsと対応）
export const areaAnimalImages = {
  1: ['dog.png', 'cat.png', 'rabbit.png'], // 1つ目のエリア
  2: ['sheep.png', 'horse.png', 'pig.png', 'cow.png', 'chicken.png', 'goat.png'], // 2つ目のエリア
  3: ['wolf.png', 'deer.png', 'owl.png', 'bear.png'], // 3つ目のエリア
  4: ['dolphin.png', 'seal.png', 'white_bear.png', 'Seagull.png', 'otter.png'], // 4つ目のエリア
  5: ['fox.png', 'raccoon.png'], // 5つ目のエリア
} as const;

export const areaNames = {
  1: '町エリア',
  2: '草原エリア',
  3: '森・川エリア',
  4: '海エリア',
  5: '山エリア',
} as const;


// 指定されたラウンドのカードの値を取得する関数
export function getCardsForRound(round: number): readonly number[] {
  return cardConfig[round as keyof typeof cardConfig] || cardConfig[1];
}

