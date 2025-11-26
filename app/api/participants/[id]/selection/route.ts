// 選択関連のAPI Route
// POST /api/participants/[id]/selection - 参加者の選択を記録

import { NextRequest, NextResponse } from 'next/server';
import { createSelection } from '@/lib/selections';
import { getGameState } from '@/lib/gameState';

// POST: 参加者の選択を記録
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const participantId = id;

    if (!participantId) {
      return NextResponse.json(
        { error: '参加者IDが指定されていません' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { cardValue } = body;

    // バリデーション
    if (!cardValue || typeof cardValue !== 'number') {
      return NextResponse.json(
        { error: 'カードの数字は必須です' },
        { status: 401 }
      );
    }

    // 現在のゲーム状態を取得
    const gameState = await getGameState();
    if (!gameState) {
      return NextResponse.json(
        { error: 'ゲーム状態が見つかりません' },
        { status: 404 }
      );
    }

    // 選択を記録
    const selection = await createSelection({
      participantId,
      round: gameState.currentRound,
      cardValue,
    });

    return NextResponse.json(selection, { status: 201 });
  } catch (error) {
    console.error('選択記録エラー:', error);
    return NextResponse.json(
      { error: '選択の記録に失敗しました' },
      { status: 500 }
    );
  }
}

