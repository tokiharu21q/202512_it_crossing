// 待機人数取得API Route
// GET /api/participants/count - 待機中の参加者人数を取得

import { NextResponse } from 'next/server';
import { getAllParticipants } from '@/lib/participants';

// GET: 待機中の参加者人数を取得
export async function GET() {
  try {
    const participants = await getAllParticipants();
    return NextResponse.json({ count: participants.length });
  } catch (error) {
    console.error('参加者人数取得エラー:', error);
    return NextResponse.json(
      { error: '参加者人数の取得に失敗しました' },
      { status: 500 }
    );
  }
}

