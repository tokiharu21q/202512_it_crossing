// 結果取得API Route
// GET /api/game/result?round=1 - 指定回戦の選択結果を取得

import { NextRequest, NextResponse } from 'next/server';
import { getSelectionsByRound } from '@/lib/selections';
import { calculateAndUpdatePointsForRound } from '@/lib/gameLogic';

// GET: 指定回戦の選択結果を取得
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const round = searchParams.get('round');

    // バリデーション
    if (!round) {
      return NextResponse.json(
        { error: '回戦を指定してください' },
        { status: 400 }
      );
    }

    const roundNumber = parseInt(round, 10);
    if (isNaN(roundNumber) || roundNumber < 1 || roundNumber > 5) {
      return NextResponse.json(
        { error: '回戦は1-5の範囲で指定してください' },
        { status: 400 }
      );
    }

    // 得点を計算して更新
    await calculateAndUpdatePointsForRound(roundNumber);

    // 選択結果を取得（得点計算後の最新データ）
    const selections = await getSelectionsByRound(roundNumber);

    return NextResponse.json(selections);
  } catch (error) {
    console.error('結果取得エラー:', error);
    return NextResponse.json(
      { error: '結果の取得に失敗しました' },
      { status: 500 }
    );
  }
}

