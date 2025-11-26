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
// interfaceとは、型を定義するためのキーワード。typeと違い、型を複数定義できる。

export default function MidRankingPage() {
  const router = useRouter();
  const [rankings, setRankings] = useState<Ranking[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // ページ読み込み時に順位データを取得
  useEffect(() => {
    const fetchRankings = async () => {
      try {
        const response = await fetch('/api/game/ranking');
        if (!response.ok) {
          throw new Error('順位の取得に失敗しました');
        }
        const data = await response.json();
        setRankings(data);
      } catch (error) {
        console.error('順位取得エラー:', error);
        alert('順位の取得に失敗しました。');
      } finally {
        setLoading(false);
      }
    };

    fetchRankings();
  }, []);

  // 次の回戦に進む
  const handleNextRoundClick = async () => {
    try {
      const response = await fetch('/api/game/next-round', {
        method: 'POST',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || '次の回戦への進行に失敗しました');
      }

      // 成功したら進行用画面に戻る
      router.push('/control');
    } catch (error) {
      console.error('回戦進行エラー:', error);
      if (error instanceof Error) {
        alert(error.message);
      } else {
        alert('次の回戦への進行に失敗しました。');
      }
    }
  };

  // 順位に応じたスタイルを返す関数
  const getRankStyle = (rank: number) => {
    if (rank === 1) {
      return {
        container: 'rounded-lg p-4',
        rankText: 'text-4xl font-bold',
        nameText: 'text-3xl font-bold',
        pointsText: 'text-4xl font-bold',
        containerStyle: { backgroundColor: themeColors.ranking.first.background },
        rankTextStyle: { color: themeColors.ranking.first.rank },
        nameTextStyle: { color: themeColors.ranking.first.name, fontFamily: 'Arial, Helvetica, sans-serif' },
        pointsTextStyle: { color: themeColors.ranking.first.points },
      };
    } else if (rank === 2) {
      return {
        container: 'rounded-lg p-4',
        rankText: 'text-3xl font-bold',
        nameText: 'text-2xl font-bold',
        pointsText: 'text-3xl font-bold',
        containerStyle: { backgroundColor: themeColors.ranking.second.background },
        rankTextStyle: { color: themeColors.ranking.second.rank },
        nameTextStyle: { color: themeColors.ranking.second.name, fontFamily: 'Arial, Helvetica, sans-serif' },
        pointsTextStyle: { color: themeColors.ranking.second.points },
      };
    } else if (rank === 3) {
      return {
        container: 'rounded-lg p-4',
        rankText: 'text-2xl font-bold',
        nameText: 'text-xl font-bold',
        pointsText: 'text-2xl font-bold',
        containerStyle: { backgroundColor: themeColors.ranking.third.background },
        rankTextStyle: { color: themeColors.ranking.third.rank },
        nameTextStyle: { color: themeColors.ranking.third.name, fontFamily: 'Arial, Helvetica, sans-serif' },
        pointsTextStyle: { color: themeColors.ranking.third.points },
      };
    } else {
      return {
        container: 'border-b p-3',
        rankText: 'text-lg font-medium',
        nameText: 'text-lg font-medium',
        pointsText: 'text-lg font-medium',
        containerStyle: { backgroundColor: themeColors.ranking.other.background },
        rankTextStyle: { color: themeColors.ranking.other.rank },
        nameTextStyle: { color: themeColors.ranking.other.name, fontFamily: 'Arial, Helvetica, sans-serif' },
        pointsTextStyle: { color: themeColors.ranking.other.points },
      };
    }
  };

  const backgroundStyle = {
    backgroundImage: 'url(/image/title.jpg)',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={backgroundStyle}>
        <p className="text-xl" style={{ color: themeColors.text.default }}>なかまを数えています...</p>
      </div>
    );
  }

  const buttonStyle = getButtonStyle('primary');

  return (
    <div className="min-h-screen flex flex-col items-center justify-center" style={backgroundStyle}>
      <div className="w-full max-w-4xl space-y-8 p-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold" style={{ color: themeColors.text.default }}>
            ここまでのなかまの数は...!?
          </h1>
        </div>

        {/* 順位表 */}
        <div className="rounded-lg shadow-lg p-6" style={{ backgroundColor: themeColors.background.white }}>
          <div className="space-y-4 max-h-[600px] overflow-y-auto">
            {rankings.length > 0 ? (
              rankings.map((ranking) => {
                const style = getRankStyle(ranking.rank);
                return (
                  <div
                    key={ranking.id}
                    className={`flex justify-between items-center ${style.container}`}
                    style={style.containerStyle}
                  >
                    <span className={style.rankText} style={style.rankTextStyle}>No.{ranking.rank}</span>
                    <span className={style.nameText} style={style.nameTextStyle}>{ranking.name}</span>
                    <span className={style.pointsText} style={style.pointsTextStyle}>
                      {parseInt(String(ranking.totalPoints))}ぴき
                    </span>
                  </div>
                );
              })
            ) : (
              <p className="text-center py-4" style={{ color: themeColors.text.default }}>
                順位データがありません
              </p>
            )}
          </div>
        </div>

        {/* 次のエリアへ進むボタン */}
        <div className="text-center">
          <button
            onClick={handleNextRoundClick}
            className="px-8 py-4 text-white text-xl font-semibold rounded-lg transition-colors"
            style={{ backgroundColor: buttonStyle.backgroundColor, color: buttonStyle.color }}
            onMouseEnter={buttonStyle.onMouseEnter}
            onMouseLeave={buttonStyle.onMouseLeave}
          >
            次のエリアへ進む
          </button>
        </div>
      </div>
    </div>
  );
}

