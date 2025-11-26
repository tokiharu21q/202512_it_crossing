// 順位取得API Route
// GET /api/game/ranking - 全参加者の順位を取得

import { NextRequest, NextResponse } from 'next/server';
import { calculateRankings } from '@/lib/gameLogic';

// GET: 全参加者の順位を取得
export async function GET(request: NextRequest) {
  try {
    // 順位を計算
    const rankings = await calculateRankings();

    return NextResponse.json(rankings);
  } catch (error) {
    console.error('順位取得エラー:', error);
    return NextResponse.json(
      { error: '順位の取得に失敗しました' },
      { status: 500 }
    );
  }
}

