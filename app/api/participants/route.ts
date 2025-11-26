// 参加者関連のAPI Route
// POST /api/participants - 参加者を作成
// GET /api/participants - 全参加者を取得

import { NextRequest, NextResponse } from 'next/server';
import { createParticipant, getAllParticipants } from '@/lib/participants';

// POST: 参加者を作成
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, affiliation, motivation } = body;
    // 分割代入:study.mdのQ15を参照

    // バリデーション
    if (!name || typeof name !== 'string') {
      return NextResponse.json(
        { error: '名前は必須です' },
        { status: 400 }
      );
    }

    // 参加者を作成
    const participant = await createParticipant({
      name,
      affiliation,
      motivation,
    });
    //{ name, affiliation, motivation }: オブジェクトを渡す（name: nameの短縮形）

    return NextResponse.json(participant, { status: 201 });
  } catch (error) {
    console.error('参加者作成エラー:', error);
    return NextResponse.json(
      { error: '参加者の作成に失敗しました' },
      { status: 500 }
    );
  }
}

// GET: 全参加者を取得
export async function GET() {
  try {
    const participants = await getAllParticipants();
    return NextResponse.json(participants);
  } catch (error) {
    console.error('参加者取得エラー:', error);
    return NextResponse.json(
      { error: '参加者の取得に失敗しました' },
      { status: 500 }
    );
  }
}

