// 選択関連のデータ操作関数
// このファイルはゲーム選択テーブルに対する操作をまとめています

import { prisma } from './prisma';

// 参加者の選択を記録する関数
export async function createSelection(data: {
  participantId: string;
  round: number;
  cardValue: number;
}) {
  const selection = await prisma.gameSelection.upsert({
    // upsert: 更新または作成
    where: {
      participantId_round: {
        participantId: data.participantId,
        round: data.round,
      },
    },
    update: {
      cardValue: data.cardValue,
      createdAt: new Date(),
    },
    create: {
      participantId: data.participantId,
      round: data.round,
      cardValue: data.cardValue,
    },
  });
  return selection;
}

// 指定回戦の選択を取得する関数
export async function getSelectionsByRound(round: number) {
  const selections = await prisma.gameSelection.findMany({
    where: {
      round: round,
    },
    include: {
      participant: true,
    },
    orderBy: {
      createdAt: 'asc',
    },
  });
  return selections;
}

// 参加者の選択履歴を取得する関数
export async function getSelectionsByParticipant(participantId: string) {
  const selections = await prisma.gameSelection.findMany({
    where: {
      participantId: participantId,
    },
    orderBy: {
      round: 'asc',
    },
  });
  return selections;
}

// すべての選択を削除する関数
export async function deleteAllSelections() {
  const result = await prisma.gameSelection.deleteMany({});
  return result;
}

