// ゲーム選択関連のAPI Route
// DELETE /api/game/selections - すべての選択を削除

import { NextResponse } from 'next/server';
import { deleteAllSelections } from '@/lib/selections';

// DELETE: すべての選択を削除
export async function DELETE() {
  try {
    const result = await deleteAllSelections();
    return NextResponse.json({
      message: 'すべての選択を削除しました',
      deletedCount: result.count,
    });
  } catch (error) {
    console.error('選択削除エラー:', error);
    return NextResponse.json(
      { error: '選択の削除に失敗しました' },
      { status: 500 }
    );
  }
}

