// 次の回戦に進むAPI Route
// POST /api/game/next-round - 次の回戦に進む

import { NextRequest, NextResponse } from 'next/server';
import { advanceToNextRound } from '@/lib/gameState';

// POST: 次の回戦に進む
export async function POST(request: NextRequest) {
  try {
    const gameState = await advanceToNextRound();

    return NextResponse.json(gameState, { status: 200 });
  } catch (error) {
    console.error('回戦進行エラー:', error);
    
    if (error instanceof Error && error.message === 'すでに最終回戦です') {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: '回戦進行に失敗しました' },
      { status: 500 }
    );
  }
}

