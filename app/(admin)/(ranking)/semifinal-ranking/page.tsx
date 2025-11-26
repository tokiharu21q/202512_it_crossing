'use client';

import { useState, useEffect, useRef } from 'react';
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

interface RankingRowProps {
  ranking: Ranking;
  style: {
    container: string;
    rankText: string;
    nameText: string;
    pointsText: string;
    containerStyle: React.CSSProperties;
    rankTextStyle: React.CSSProperties;
    nameTextStyle: React.CSSProperties;
    pointsTextStyle: React.CSSProperties;
  };
}

function RankingRow({ ranking, style }: RankingRowProps) {
  const nameRef = useRef<HTMLSpanElement>(null);
  const nameContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const adjustTextSize = () => {
      if (nameRef.current && nameContainerRef.current) {
        const containerWidth = nameContainerRef.current.offsetWidth;
        const textWidth = nameRef.current.scrollWidth;
        
        if (textWidth > containerWidth) {
          const scale = containerWidth / textWidth;
          nameRef.current.style.transform = `scale(${scale})`;
          nameRef.current.style.transformOrigin = 'left center';
        } else {
          nameRef.current.style.transform = 'scale(1)';
        }
      }
    };

    // 少し遅延を入れて、レンダリング後に実行
    const timeoutId = setTimeout(adjustTextSize, 0);
    window.addEventListener('resize', adjustTextSize);
    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('resize', adjustTextSize);
    };
  }, [ranking.affiliation, ranking.name]);

  return (
    <div
      className={`flex items-center justify-between gap-4 ${style.container}`}
      style={style.containerStyle}
    >
      <span className={style.rankText} style={style.rankTextStyle}>No.{ranking.rank}</span>
      <div 
        ref={nameContainerRef}
        className="flex-shrink-0 overflow-hidden"
        style={{ 
          width: '400px',
          minWidth: 0
        }}
      >
        <span 
          ref={nameRef}
          className={style.nameText} 
          style={{
            ...style.nameTextStyle,
            display: 'inline-block',
            whiteSpace: 'nowrap',
            transformOrigin: 'left center',
          }}
        >
          <span style={{ fontFamily: 'Arial, Helvetica, sans-serif' }}>{ranking.affiliation || '会社名'} </span>
          <span style={{ fontFamily: 'Arial, Helvetica, sans-serif' }}>{ranking.name}</span> 社長
        </span>
      </div>
      <span className={`${style.pointsText} flex-shrink-0`} style={style.pointsTextStyle}>
        {parseInt(String(ranking.totalPoints))}ひき
      </span>
    </div>
  );
}

export default function FinalRankingPage() {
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

  const handleAwardClick = () => {
    router.push('/award-3rd');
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
        nameTextStyle: { color: themeColors.ranking.first.name },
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
        nameTextStyle: { color: themeColors.ranking.second.name },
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
        nameTextStyle: { color: themeColors.ranking.third.name },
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
        nameTextStyle: { color: themeColors.ranking.other.name },
        pointsTextStyle: { color: themeColors.ranking.other.points },
      };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl" style={{ color: themeColors.text.default }}>読み込み中...</p>
      </div>
    );
  }

  const buttonStyle = getButtonStyle('primary');

  const backgroundStyle = {
    backgroundImage: 'url(/image/title.jpg)',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center" style={backgroundStyle}>
      <div className="w-full max-w-4xl space-y-8 p-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold" style={{ color: themeColors.text.default }}>
            けっかはっぴょう！
          </h1>
        </div>

        {/* 順位表 */}
        <div className="rounded-lg shadow-lg p-6" style={{ backgroundColor: themeColors.background.white }}>
          <div className="space-y-4 max-h-[600px] overflow-y-auto">
            {rankings.length > 0 ? (
              rankings
                .filter((ranking) => ranking.rank > 3)
                .map((ranking) => {
                  const style = getRankStyle(ranking.rank);
                  return (
                    <RankingRow 
                      key={ranking.id}
                      ranking={ranking}
                      style={style}
                    />
                  );
                })
            ) : (
              <p className="text-center py-4" style={{ color: themeColors.text.default }}>
                順位データがありません
              </p>
            )}
          </div>
        </div>

        {/* ボタン群 */}
        <div className="flex flex-col items-center gap-4">
          {/* 表彰画面へボタン */}
          <button
            onClick={handleAwardClick}
            className="px-8 py-4 text-white text-xl font-semibold rounded-lg transition-colors"
            style={{ backgroundColor: buttonStyle.backgroundColor, color: buttonStyle.color }}
            onMouseEnter={buttonStyle.onMouseEnter}
            onMouseLeave={buttonStyle.onMouseLeave}
          >
            トップ3のはっぴょう!
          </button>

        </div>
      </div>
    </div>
  );
}

