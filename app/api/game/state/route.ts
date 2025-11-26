// ゲーム状態関連のAPI Route
// GET /api/game/state - ゲーム状態を取得
// POST /api/game/state - ゲーム状態を更新

import { NextRequest, NextResponse } from 'next/server';
import { getGameState, updateGameState, createGameState } from '@/lib/gameState';

// GET: ゲーム状態を取得
export async function GET() {
  try {
    const gameState = await getGameState();
    
    // ゲーム状態が存在しない場合は初期状態を作成
    if (!gameState) {
      const newGameState = await createGameState();
      return NextResponse.json(newGameState);
    }
    
    return NextResponse.json(gameState);
  } catch (error) {
    console.error('ゲーム状態取得エラー:', error);
    return NextResponse.json(
      { error: 'ゲーム状態の取得に失敗しました' },
      { status: 500 }
    );
  }
}

// POST: ゲーム状態を更新
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { currentRound, gameStatus, startTime } = body;

    // ゲーム状態を更新
    const gameState = await updateGameState({
      currentRound,
      gameStatus,
      startTime: startTime ? new Date(startTime) : null,
    });

    return NextResponse.json(gameState);
  } catch (error) {
    console.error('ゲーム状態更新エラー:', error);
    return NextResponse.json(
      { error: 'ゲーム状態の更新に失敗しました' },
      { status: 500 }
    );
  }
}

