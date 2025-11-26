// ゲームロジック関連の関数
// このファイルはゲームの得点計算や順位計算などのロジックをまとめています

import { getSelectionsByRound } from './selections';
import { prisma } from './prisma';

// 型定義：getSelectionsByRoundの戻り値の型を推論
type SelectionWithParticipant = Awaited<ReturnType<typeof getSelectionsByRound>>[0];
// AwaitedはPromiseを解決した型を返すメソッド。
// ReturnTypeは関数の戻り値の型を返すメソッド。
// [0]は配列の最初の要素を返すメソッド。
// getSelectionsByRoundの戻り値の型を推論。
// getSelectionsByRoundの戻り値は、GameSelection[]型。
// GameSelectionは、id: string, participantId: string, round: number, cardValue: number, points: number, createdAt: Date型。
// GameSelection[]は、GameSelection型の配列。
// [0]は、GameSelection型の配列の最初の要素。

// 得点計算関数
// カードの数字と選択人数から獲得ポイントを計算（小数点は切り上げ）
export function calculatePoints(cardValue: number, selectCount: number): number {
  if (selectCount === 0) {
    return 0;
  }
  return Math.floor(cardValue / selectCount);
  // 切り上げの場合はMath.ceil(cardValue / selectCount)
  // 切り下げの場合はMath.floor(cardValue / selectCount)
  // 四捨五入の場合はMath.round(cardValue / selectCount)
}

// 指定回戦の得点を計算して更新する関数
export async function calculateAndUpdatePointsForRound(round: number) {
  // 指定回戦の選択結果を取得
  const selections = await getSelectionsByRound(round);
  

  // カード別の選択人数を集計
  const cardCounts: Record<number, number> = {};
  selections.forEach((selection: SelectionWithParticipant) => {
    const cardValue = selection.cardValue;
    cardCounts[cardValue] = (cardCounts[cardValue] || 0) + 1;
  });

  

  // 各選択に対してポイントを計算して更新（並列実行）
  await Promise.all(
    selections.map(async (selection: SelectionWithParticipant) => {
      const cardValue = selection.cardValue;
      const selectCount = cardCounts[cardValue] || 0;
      const points = calculatePoints(cardValue, selectCount);

      // GameSelectionテーブルのpointsフィールドを更新
      return prisma.gameSelection.update({
        where: {
          id: selection.id,
        },
        data: {
          points: points,
        },
      });
    })
  );

  // 全参加者の合計ポイントを更新
  await updateTotalPoints();
}

// 全参加者の合計ポイントを更新する関数
async function updateTotalPoints() {
  // 全参加者を取得
  const participants = await prisma.participant.findMany();

  // 全参加者の選択を一度に取得
  const allSelections = await prisma.gameSelection.findMany();

  // 参加者ごとにポイントを集計
  const participantPoints = new Map<string, number>();
  allSelections.forEach((selection: { participantId: string; points: number }) => {
    const current = participantPoints.get(selection.participantId) || 0;
    participantPoints.set(selection.participantId, current + selection.points);
  });

  // 一括更新（並列実行）
  await Promise.all(
    Array.from(participantPoints.entries()).map(([participantId, totalPoints]) =>
      prisma.participant.update({
        where: { id: participantId },
        data: { totalPoints: totalPoints },
      })
    )
  );
}

// 順位計算関数
// 全参加者の合計ポイントで順位を計算して返す
export async function calculateRankings() {
  // 全参加者を取得（合計ポイントの降順でソート）
  const participants = await prisma.participant.findMany({
    orderBy: {
      totalPoints: 'desc',
    },
  });

  // 順位を付ける
  let currentRank = 1;
  const rankings = participants.map(
    (participant: 
      { id: string; 
        name: string; 
        affiliation: string | null; 
        motivation: string | null; 
        totalPoints: number 
      }, index: number) => {
    // 前の参加者とポイントが異なる場合は順位を更新
    if (index > 0 && participants[index - 1].totalPoints !== participant.totalPoints) {
      currentRank = index + 1;
    }

    return {
      rank: currentRank,
      id: participant.id,
      name: participant.name,
      affiliation: participant.affiliation,
      motivation: participant.motivation,
      totalPoints: participant.totalPoints,
    };
  });

  return rankings;
}

