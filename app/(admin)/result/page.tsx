'use client';

import { useState, useEffect, useMemo, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { themeColors, getButtonStyle, getRoundBackgroundGradient, getRoundTextColor, getRoundCardStyle } from '@/lib/theme';
import { areaNames, areaAnimals, areaAnimalImages, cardConfig } from '@/data/cards';

interface Selection {
  id: string;
  cardValue: number;
  points: number;
  participant: {
    id: string;
    name: string;
    affiliation: string | null;
  };
}

function ResultContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [round, setRound] = useState<number>(1);
  const [selections, setSelections] = useState<Selection[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // ページ読み込み時にデータを取得
  useEffect(() => {
    const fetchResult = async () => {
      try {
        // URLパラメータから回戦数を取得
        const roundParam = searchParams.get('round');
        //searchParams.get('round'): URLパラメータ?round=1からroundの値を取得
        const roundNumber = roundParam ? parseInt(roundParam, 10) : 1;
        //parseInt(roundParam, 10): 文字列を数値に変換
        //値がない場合は1をデフォルト値として使用
        setRound(roundNumber);

        // その回戦の結果を取得
        const response = await fetch(`/api/game/result?round=${roundNumber}`);
        if (!response.ok) {
          throw new Error('結果の取得に失敗しました');
        }
        const data = await response.json();
        setSelections(data);
        //21行目setSelections(data)でdataをsetSelectionsに代入
      } catch (error) {
        console.error('結果取得エラー:', error);
        alert('結果の取得に失敗しました。');
      } finally {
        setLoading(false);
      }
    };
    // ここまでが定義

    fetchResult();
    //ここで呼び出し
  }, [searchParams]); 
  //searchParamsが変化したら再レンダリング。URLのクエリパラメータを変更してみよう。画面が変わるぞ。

  // カード別選択人数とポイントを集計
  //reduce: 配列を1つのオブジェクトに集計
  //cardValueの値が同じ行をカウントし、ポイントも取得
  //例: { 3: { count: 2, points: 1.0 }, 5: { count: 3, points: 1.67 }, 10: { count: 1, points: 10.0 } }
  
  const cardData = selections.reduce((acc, selection) => {
    const cardValue = selection.cardValue;
    if (!acc[cardValue]) {
      acc[cardValue] = {
        count: 0,
        points: selection.points,
      };
    }
    acc[cardValue].count += 1;
    return acc;
  }, {} as Record<number, { count: number; points: number }>);

  const handleMidRankingClick = () => {
    router.push('/mid-ranking');
  };

  const handleFinalRankingClick = () => {
    router.push('/semifinal-ranking');
  };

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

  // 現在のラウンドのエリア名を取得（Hooksは条件分岐の前に配置する必要がある）
  const areaName = useMemo(() => {
    return areaNames[round as keyof typeof areaNames] || areaNames[1];
  }, [round]);

  const buttonStyle = getButtonStyle('primary');

  // ラウンドごとの背景画像マッピング
  const backgroundImages: Record<number, string> = {
    1: '/image/town.jpg',
    2: '/image/grass.jpg',
    3: '/image/forest.jpg',
    4: '/image/sea.jpg',
    5: '/image/mountain.png',
  };

  // 背景スタイルを決定（全ラウンドで背景画像を使用）
  const backgroundStyle = backgroundImages[round]
    ? {
        backgroundImage: round === 5 
          ? `url(${backgroundImages[round]}), url(/image/sky.jpg)`
          : `url(${backgroundImages[round]})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }
    : getRoundBackgroundGradient(round);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={backgroundStyle}>
        <p 
          className="text-xl px-6 py-3 rounded-lg inline-block" 
          style={{ 
            color: round === 2 ? '#000000' : getRoundTextColor(round),
            backgroundColor: 'rgba(255, 255, 255, 0.8)'
          }}
        >
          なかまを集めています...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center" style={backgroundStyle}>
      <div className="w-full max-w-4xl space-y-8 p-8">
        <div className="text-center">
          <h2 
            className="text-3xl font-bold px-6 py-3 rounded-lg inline-block" 
            style={{ 
              color: round === 2 ? '#000000' : getRoundTextColor(round),
              backgroundColor: 'rgba(255, 255, 255, 0.8)'
            }}
          >
            {areaName}で集まったなかま
          </h2>
        </div>

        {/* カード別選択人数とポイント */}
        <div className="rounded-lg shadow-lg p-6" style={{ backgroundColor: themeColors.background.white }}>
          <div className="space-y-3">
            {Object.entries(cardData)
              .sort(([a], [b]) => parseInt(a) - parseInt(b))
              .map(([cardValue, data]) => {
                // cardValueからareaAnimalsのインデックスを取得
                const cardValueNum = parseInt(cardValue);
                const roundCards = (cardConfig[round as keyof typeof cardConfig] as readonly number[]) || cardConfig[1];
                const animalIndex = roundCards.indexOf(cardValueNum);
                const roundAnimals = areaAnimals[round as keyof typeof areaAnimals];
                const animal = animalIndex !== -1 && roundAnimals 
                  ? roundAnimals[animalIndex] 
                  : null;
                const roundAnimalImages = areaAnimalImages[round as keyof typeof areaAnimalImages];
                const animalImage = animalIndex !== -1 && roundAnimalImages 
                  ? roundAnimalImages[animalIndex] 
                  : null;
                
                const cardStyle = getRoundCardStyle(round, false);
                const textColor = getRoundTextColor(round, cardStyle.backgroundColor);
                
                return (
                  <div
                    key={cardValue}
                    className="flex items-center justify-between p-3 rounded"
                    style={{ backgroundColor: cardStyle.backgroundColor }}
                  >
                    {/* テキストレイヤー */}
                    <div className="flex items-center">
                      {animalImage && (
                        <img 
                          src={`/image/${animalImage}`}
                          alt={animal || ''}
                          className="mr-2 w-8 h-8 object-contain"
                        />
                      )}
                      <span className="text-lg font-medium" style={{ color: textColor }}>
                        {animal ? `${animal}チームをえらんだ人` : `${cardValue}点カード`}
                      </span>
                      <span className="text-xl font-bold ml-2" style={{ color: textColor }}>
                        {data.count}人
                      </span>
                    </div>
                    <span className="text-xl font-bold" style={{ color: textColor }}>
                      {parseInt(String(data.points))}ひき
                      {/* parseInt(String(data.points)): 小数点を切り捨てて整数に変換 */}
                    </span>
                  </div>
                );
              })}
            {Object.keys(cardData).length === 0 && (
              <p className="text-center py-4" style={{ color: getRoundTextColor(round) }}>
                カードを選択した人がいません
              </p>
            )}
          </div>
        </div>

        {/* ボタン群 */}
        <div className="flex justify-center gap-4">
          {/* 3回戦時の「中間順位発表」ボタン */}
          {round === 3 && (
            <button
              onClick={handleMidRankingClick}
              className="px-6 py-3 text-white text-lg font-semibold rounded-lg transition-colors"
              style={{ backgroundColor: buttonStyle.backgroundColor, color: buttonStyle.color }}
              onMouseEnter={buttonStyle.onMouseEnter}
              onMouseLeave={buttonStyle.onMouseLeave}
            >
              ここまでのなかまの数は...!?
            </button>
          )}
          
          {/* 5回戦時の「最終順位発表」ボタン */}
          {round === 5 && (
            <button
              onClick={handleFinalRankingClick}
              className="px-6 py-3 text-white text-lg font-semibold rounded-lg transition-colors"
              style={{ backgroundColor: buttonStyle.backgroundColor, color: buttonStyle.color }}
              onMouseEnter={buttonStyle.onMouseEnter}
              onMouseLeave={buttonStyle.onMouseLeave}
            >
              けっかはっぴょう!
            </button>
          )}

          {/* 1回戦、2回戦、4回戦の時に「次のエリアへ進む」ボタンを表示 */}
          {(round === 1 || round === 2 || round === 4) && (
            <button
              onClick={handleNextRoundClick}
              className="px-6 py-3 text-white text-lg font-semibold rounded-lg transition-colors"
              style={{ backgroundColor: buttonStyle.backgroundColor, color: buttonStyle.color }}
              onMouseEnter={buttonStyle.onMouseEnter}
              onMouseLeave={buttonStyle.onMouseLeave}
            >
              次のエリアへ進む
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ResultPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl px-6 py-3 rounded-lg inline-block" style={{ backgroundColor: 'rgba(255, 255, 255, 0.8)' }}>
          読み込み中...
        </p>
      </div>
    }>
      <ResultContent />
    </Suspense>
  );
}
