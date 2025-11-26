// ゲーム開始API Route
// POST /api/game/start - ゲームを開始する

import { NextRequest, NextResponse } from 'next/server';
import { getGameState, updateGameState, createGameState } from '@/lib/gameState';

// POST: ゲームを開始する
export async function POST(request: NextRequest) {
  try {
    // 現在のゲーム状態を取得
    let gameState = await getGameState();
    
    // ゲーム状態が存在しない場合は初期状態を作成
    if (!gameState) {
      gameState = await createGameState();
    }

    // ゲーム開始の状態に更新
    const updatedState = await updateGameState({
      gameStatus: 'countdown',
      startTime: new Date(),
    });

    return NextResponse.json(updatedState);
  } catch (error) {
    console.error('ゲーム開始エラー:', error);
    return NextResponse.json(
      { error: 'ゲームの開始に失敗しました' },
      { status: 500 }
    );
  }
}

