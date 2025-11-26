'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { themeColors, getBackgroundGradient, getButtonStyle } from '@/lib/theme';

interface Ranking {
  rank: number;
  id: string;
  name: string;
  affiliation: string | null;
  motivation: string | null;
  totalPoints: number;
}

export default function Award1stPage() {
  const router = useRouter();
  const [participants, setParticipants] = useState<Ranking[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // ページ読み込み時に1位の参加者データを取得
  useEffect(() => {
    const fetchRanking = async () => {
      try {
        const response = await fetch('/api/game/ranking');
        if (!response.ok) {
          throw new Error('順位の取得に失敗しました');
        }
        const rankings: Ranking[] = await response.json();
        // 1位の参加者を取得（同率タイの場合は複数人）
        const firstPlace = rankings.filter((r) => r.rank === 1);
        setParticipants(firstPlace);
      } catch (error) {
        console.error('順位取得エラー:', error);
        alert('順位の取得に失敗しました。');
      } finally {
        setLoading(false);
      }
    };

    fetchRanking();
  }, []);

  const handleNextClick = () => {
    router.push('/final-ranking');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl" style={{ color: themeColors.text.default }}>No.1は...!?!?</p>
      </div>
    );
  }

  // 参加者データが見つからない場合でも、メッセージと「次へ」ボタンを表示
  if (participants.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center" style={getBackgroundGradient()}>
        <div className="w-full max-w-3xl space-y-8 p-8">
          <div className="text-center">
            <h1 className="text-5xl font-bold" style={{ color: themeColors.text.default }}>
              No.1
            </h1>
          </div>
          <div className="rounded-lg shadow-lg p-8 text-center" style={{ backgroundColor: themeColors.background.white }}>
            <p className="text-xl mb-8" style={{ color: themeColors.text.default }}>1位の参加者データが見つかりません</p>
            <button
              onClick={handleNextClick}
              className="px-8 py-4 text-white text-xl font-semibold rounded-lg transition-colors"
              style={{ backgroundColor: getButtonStyle('primary').backgroundColor, color: getButtonStyle('primary').color }}
              onMouseEnter={getButtonStyle('primary').onMouseEnter}
              onMouseLeave={getButtonStyle('primary').onMouseLeave}
            >
              つぎへ
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 同率タイの場合は最初の参加者のポイントを使用
  const totalPoints = participants[0]?.totalPoints || 0;

  const buttonStyle = getButtonStyle('primary');

  return (
    <div className="min-h-screen flex flex-col items-center justify-center" style={getBackgroundGradient()}>
      <div className="w-full max-w-3xl space-y-8 p-8">
        <div className="text-center">
          <h1 className="text-5xl font-bold" style={{ color: themeColors.text.default }}>
            おめでとう！
          </h1>
        </div>

        <div className="rounded-lg shadow-lg p-8 space-y-6" style={{ backgroundColor: themeColors.background.white }}>
          {/* 順位 */}
          <div className="text-center">
            <span className="text-6xl font-bold" style={{ color: themeColors.award.first.rank }}>No.1</span>
            {participants.length > 0 && (
              <p className="text-4xl font-bold mt-2" style={{ color: themeColors.award.first.rank, fontFamily: 'Arial, Helvetica, sans-serif' }}>
                {participants[0].name}社長
              </p>
            )}
            {participants.length > 1 && (
              <p className="text-lg mt-2" style={{ color: themeColors.text.default }}>（{participants.length}名）</p>
            )}
          </div>

          {/* 獲得pt */}
          <div className="text-center">
            <p className="text-2xl font-semibold" style={{ color: themeColors.award.first.points }}>あつめたなかまの数</p>
            <p className="text-4xl font-bold" style={{ color: themeColors.award.first.points }}>
              {parseInt(String(totalPoints))}ひき
            </p>
          </div>

          {/* 参加者情報（複数人表示） */}
          <div className="space-y-6">
            {participants.map((participant, index) => (
              <div key={participant.id} className={index > 0 ? 'border-t pt-6' : ''}>
                <div className="space-y-3">
                  <div>
                    <p className="text-medium mb-1" style={{ color: themeColors.text.default }}>会社名</p>
                    <p className="text-xl font-medium" style={{ color: themeColors.text.default, fontFamily: 'Arial, Helvetica, sans-serif' }}>
                      {participant.affiliation || ''}
                    </p>
                  </div>
                  <div>
                    <p className="text-medium mb-1" style={{ color: themeColors.text.default }}>名前</p>
                    <p className="text-xl font-medium" style={{ color: themeColors.text.default, fontFamily: 'Arial, Helvetica, sans-serif' }}>{participant.name} 社長</p>
                  </div>
                  <div>
                    <p className="text-medium mb-1" style={{ color: themeColors.text.default }}>なにかひとこと</p>
                    <p className="text-xl font-medium" style={{ color: themeColors.text.default, fontFamily: 'Arial, Helvetica, sans-serif' }}>
                      {participant.motivation || ''}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* 景品情報 */}
          <div className="border-t pt-6 space-y-3">
            <div>
              <p className="text-medium mb-1" style={{ color: themeColors.text.default }}>けいひん</p>
              <p className="text-3xl font-bold" style={{ color: themeColors.award.first.points }}>xxxxx</p>
            </div>
            <div>
              <div className="w-full h-48 rounded-lg flex items-center justify-center" style={{ backgroundColor: themeColors.background.light }}>
                <p style={{ color: themeColors.text.default }}>景品画像（ダミー）</p>
              </div>
            </div>
          </div>
        </div>

        {/* 次へボタン */}
        <div className="text-center">
          <button
            onClick={handleNextClick}
            className="px-8 py-4 text-white text-xl font-semibold rounded-lg transition-colors"
            style={{ backgroundColor: buttonStyle.backgroundColor, color: buttonStyle.color }}
            onMouseEnter={buttonStyle.onMouseEnter}
            onMouseLeave={buttonStyle.onMouseLeave}
          >
            さいしゅうけっか
          </button>
        </div>
      </div>
    </div>
  );
}

