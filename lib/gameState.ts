// ゲーム状態関連のデータ操作関数
// このファイルはゲーム状態テーブルに対する操作をまとめています

import { prisma } from './prisma';

// ゲーム状態を取得する関数
export async function getGameState() {
  const gameState = await prisma.gameState.findFirst({
    orderBy: {
      createdAt: 'desc',
    },
  });
  return gameState;
}

// ゲーム状態を更新する関数
export async function updateGameState(data: {
  currentRound?: number;
  gameStatus?: string;
  startTime?: Date | null;
}) {
  // まず最新のゲーム状態を取得
  const existingState = await prisma.gameState.findFirst({
    orderBy: {
      createdAt: 'desc',
    },
  });

  if (!existingState) {
    throw new Error('ゲーム状態が見つかりません');
  }

  // ゲーム状態を更新
  const gameState = await prisma.gameState.update({
    where: {
      id: existingState.id,
    },
    data: {
      currentRound: data.currentRound,
      gameStatus: data.gameStatus,
      startTime: data.startTime,
    },
  });
  return gameState;
}

// ゲーム状態を作成する関数（初期化時）
export async function createGameState() {
  const gameState = await prisma.gameState.create({
    data: {
      currentRound: 1,
      gameStatus: 'waiting',
    },
  });
  return gameState;
}

// 次の回戦に進む関数
export async function advanceToNextRound() {
  // 最新のゲーム状態を取得
  const existingState = await prisma.gameState.findFirst({
    orderBy: {
      createdAt: 'desc',
    },
  });

  if (!existingState) {
    throw new Error('ゲーム状態が見つかりません');
  }

  // 現在の回戦が5回戦の場合はエラー
  if (existingState.currentRound >= 5) {
    throw new Error('すでに最終回戦です');
  }

  // 次の回戦に進む
  const nextRound = existingState.currentRound + 1;
  const gameState = await prisma.gameState.update({
    where: {
      id: existingState.id,
    },
    data: {
      currentRound: nextRound,
      gameStatus: 'waiting',
      startTime: null,
    },
  });

  return gameState;
}

