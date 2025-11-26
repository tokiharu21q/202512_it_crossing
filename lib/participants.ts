// 参加者関連のデータ操作関数
// このファイルは参加者テーブルに対する操作をまとめています

import { prisma } from './prisma';

// 参加者を作成する関数
export async function createParticipant(data: {
  name: string;
  affiliation?: string;
  motivation?: string;
}) {
  const participant = await prisma.participant.create({
    data: {
      name: data.name,
      affiliation: data.affiliation,
      motivation: data.motivation,
    },
  });
  return participant;
}

// 全参加者を取得する関数
export async function getAllParticipants() {
  const participants = await prisma.participant.findMany({
    orderBy: {
      createdAt: 'asc',
      // 作成日時の昇順でソート
    },
  });
  return participants;
}

// 参加者を1人取得する関数
export async function getParticipant(id: string) {
  const participant = await prisma.participant.findUnique({
    where: {
      id: id,
    },
  });
  return participant;
}

// 全参加者のtotalPointsを0にリセットする関数
export async function resetAllTotalPoints() {
  const result = await prisma.participant.updateMany({
    data: {
      totalPoints: 0,
    },
  });
  return result;
}

