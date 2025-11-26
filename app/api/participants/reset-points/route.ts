// 参加者のポイントリセットAPI Route
// POST /api/participants/reset-points - 全参加者のtotalPointsを0にリセット

import { NextResponse } from 'next/server';
import { resetAllTotalPoints } from '@/lib/participants';

// POST: 全参加者のtotalPointsを0にリセット
export async function POST() {
  try {
    const result = await resetAllTotalPoints();
    return NextResponse.json({
      message: '全参加者のポイントをリセットしました',
      updatedCount: result.count,
    });
  } catch (error) {
    console.error('ポイントリセットエラー:', error);
    return NextResponse.json(
      { error: 'ポイントのリセットに失敗しました' },
      { status: 500 }
    );
  }
}

