'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { getCardsForRound, areaNames, areaAnimals, areaAnimalImages, cardConfig } from '@/data/cards';
import { themeColors, getButtonStyle, getRoundBackgroundGradient, getRoundCardStyle, getRoundCardHoverColor, getRoundTimerColor, getRoundTextColor } from '@/lib/theme';

type GameStatus = 'waiting' | 'countdown' | 'playing' | 'finished';

export default function GamePage() {
  const router = useRouter();
  const [selectedCard, setSelectedCard] = useState<number | null>(null);
  const [gameStatus, setGameStatus] = useState<GameStatus>('waiting');
  const [currentRound, setCurrentRound] = useState<number>(1);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [countdown, setCountdown] = useState<number>(5);
  const [timer, setTimer] = useState<number>(15);

  // ゲーム状態を取得する関数
  const fetchGameState = async () => {
    try {
      const response = await fetch('/api/game/state');
      if (!response.ok) {
        throw new Error('ゲーム状態の取得に失敗しました');
      }
      const gameState = await response.json();
      const newStatus = gameState.gameStatus || 'waiting';
      const newRound = gameState.currentRound || 1;
      const newStartTime = gameState.startTime ? new Date(gameState.startTime) : null;
      
      setGameStatus(newStatus);
      setCurrentRound(newRound);
      
      // startTimeの更新: 新しいstartTimeがある場合のみ更新
      // gameStatusが'playing'や'countdown'の時は、既存のstartTimeを保持
      setStartTime(prev => {
        if (gameState.startTime) {
          return new Date(gameState.startTime);
        } else if (newStatus === 'waiting' || newStatus === 'finished') {
          // waitingやfinishedの時のみstartTimeをnullにする
          return null;
        } else {
          // それ以外（playingやcountdown）の時は、既存のstartTimeを保持
          return prev;
        }
      });
    } catch (error) {
      console.error('ゲーム状態取得エラー:', error);
    }
  };

  // 初回読み込み時にゲーム状態を取得
  useEffect(() => {
    fetchGameState();
  }, []);

  // Supabase Realtimeでゲーム状態を監視
  useEffect(() => {
    // game_statesテーブルの変更を監視
    const channel = supabase
      .channel('game-state-changes')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE', // 存在する1つのレコードに対してupdateしか行わないため
          schema: 'public',
          table: 'game_states',
        },
        (payload) => {
          console.log('ゲーム状態変更:', payload);
          // 最新のゲーム状態を取得
          fetchGameState();
        }
      )
      .subscribe();

    // クリーンアップ
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // currentRoundが変更されたときにselectedCardをリセット
  useEffect(() => {
    setSelectedCard(null);
  }, [currentRound]);

  // 現在のラウンドのカードを取得
  const cards = useMemo(() => getCardsForRound(currentRound), [currentRound]);
  //useMemoとは、依存配列が変更されたときに、コールバック関数を実行して結果を返す。

  // 現在のラウンドのエリア名を取得
  const areaName = useMemo(() => {
    return areaNames[currentRound as keyof typeof areaNames] || areaNames[1];
  }, [currentRound]);

  // カウントダウンとタイマーの計算
  useEffect(() => {
    if (gameStatus === 'countdown' && startTime) {
      const interval = setInterval(() => {
        const now = new Date();
        const elapsed = Math.floor((now.getTime() - startTime.getTime()) / 1000);
        const remaining = Math.max(0, 5 - elapsed);
        setCountdown(remaining);
        
        if (remaining === 0) {
          setGameStatus('playing');
        }
      }, 100);
      return () => clearInterval(interval);
    }
  }, [gameStatus, startTime]);

  useEffect(() => {
    if (gameStatus === 'playing' && startTime) {
      const interval = setInterval(() => {
        const now = new Date();
        const elapsed = Math.floor((now.getTime() - startTime.getTime()) / 1000);
        // elapsedが5秒未満の場合は0秒から開始（負の値を防ぐ）
        const gameElapsed = Math.max(0, elapsed - 5);
        const remaining = Math.max(0, 15 - gameElapsed);
        setTimer(remaining);
        
        if (remaining === 0) {
          setGameStatus('finished');
        }
      }, 100);
      return () => clearInterval(interval);
    }
  }, [gameStatus, startTime]);

  // カードをクリックしたときの処理
  const handleCardClick = async (cardValue: number) => {
    // ゲーム中でない場合はカードをクリックできない
    if (gameStatus !== 'playing') {
      return;
    }
    // 選択したカードが同じカードであれば何もしない
    if (selectedCard === cardValue) {
      return;
    }

    // localStorageから参加者IDを取得
    const participantId = localStorage.getItem('participantId');
    if (!participantId) {
      alert('参加者IDが見つかりません。再度登録してください。');
      return;
    }

    try {
      // 楽観的UI更新: API呼び出し前に先に状態を更新
      const previousSelectedCard = selectedCard;
      setSelectedCard(cardValue);
      // APIを呼び出して選択を記録
      const response = await fetch(
        `/api/participants/${participantId}/selection`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            cardValue: cardValue,
          }),
        }
      );
      if (!response.ok) {
        throw new Error('選択の記録に失敗しました');
      }

      // 選択成功：選択されたカードをstateに保存（視覚的なフィードバック用）
      setSelectedCard(cardValue);
    } catch (error) {
      console.error('選択エラー:', error);
      alert('選択の記録に失敗しました。');
    }
  };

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
  const backgroundStyle = backgroundImages[currentRound]
    ? {
        backgroundImage: currentRound === 5 
          ? `url(${backgroundImages[currentRound]}), url(/image/sky.jpg)`
          : `url(${backgroundImages[currentRound]})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }
    : getRoundBackgroundGradient(currentRound);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center" style={backgroundStyle}>
      <div className="w-full max-w-4xl space-y-8 p-8">
        {/* カウントダウン表示（5秒） - countdownの時はこれだけ表示 */}
        {gameStatus === 'countdown' ? (
          <div className="text-center">
            <div 
              className="text-8xl font-bold px-8 py-6 rounded-lg inline-block" 
              style={{ 
                color: getRoundTimerColor(currentRound, 'countdown'),
                backgroundColor: 'rgba(255, 255, 255, 0.8)'
              }}
            >
              {countdown}
            </div>
          </div>
        ) : (
          <>
            {gameStatus !== 'finished' && (
              <div className="text-center">
                <h2 
                  className="text-2xl font-bold px-4 py-3 rounded-lg inline-block" 
                  style={{ 
                    color: currentRound === 2 ? '#000000' : getRoundTextColor(currentRound),
                    backgroundColor: 'rgba(255, 255, 255, 0.8)'
                  }}
                >
                  {areaName}にきたぞ！
                </h2>
              </div>
            )}

            {/* 15秒タイマー表示とカード表示 */}
            {gameStatus === 'playing' && (
              <>
                <div className="text-center">
                  <div 
                    className="px-8 py-6 rounded-lg inline-block"
                    style={{ backgroundColor: 'rgba(255, 255, 255, 0.8)' }}
                  >
                    <div className="text-6xl font-bold" style={{ color: getRoundTimerColor(currentRound, 'playing') }}>
                      {timer}
                    </div>
                    <p className="text-xl mt-2" style={{ color: getRoundTimerColor(currentRound, 'label') }}>秒</p>
                  </div>
                </div>

                {/* カード表示 */}
                <div className={`grid gap-6 mt-8 ${
                  cards.length === 2 ? 'grid-cols-2' :
                  cards.length === 3 ? 'grid-cols-3' :
                  cards.length === 4 ? 'grid-cols-2' :
                  cards.length === 5 ? 'grid-cols-3' :
                  cards.length === 6 ? 'grid-cols-3' :
                  'grid-cols-1'
                }`}>
                    {cards.map((cardValue, index) => {
                      const isSelected = selectedCard === cardValue;
                      const cardStyle = getRoundCardStyle(currentRound, isSelected);
                      // cardValueからareaAnimalsのインデックスを取得
                      const roundCards = (cardConfig[currentRound as keyof typeof cardConfig] as readonly number[]) || cardConfig[1];
                      const animalIndex = roundCards.indexOf(cardValue);
                      const roundAnimals = areaAnimals[currentRound as keyof typeof areaAnimals];
                      const animal = animalIndex !== -1 && roundAnimals 
                        ? roundAnimals[animalIndex] 
                        : null;
                      const roundAnimalImages = areaAnimalImages[currentRound as keyof typeof areaAnimalImages];
                      const animalImage = animalIndex !== -1 && roundAnimalImages 
                        ? roundAnimalImages[animalIndex] 
                        : null;
                      // 5枚のカードで5枚目（インデックス4）の場合、3枚目と同じ列に配置
                      const colStartClass = cards.length === 5 && index === 4 ? 'col-start-3' : '';
                      return (
                        <div key={cardValue} className={`flex flex-col items-center ${colStartClass}`}>
                          {animal && (
                            <div 
                              className="text-sm mb-2 px-3 py-1 rounded-lg text-center" 
                              style={{ 
                                color: '#000000',
                                backgroundColor: 'rgba(255, 255, 255, 0.8)'
                              }}
                            >
                              {animal}<br></br>チーム
                            </div>
                          )}
                          <div
                            onClick={() => handleCardClick(cardValue)}
                            className={`rounded-lg shadow-lg p-4 cursor-pointer transition-all flex items-center justify-center ${
                              isSelected
                                ? 'transform scale-[1.2]'
                                : ''
                            }`}
                            style={{
                              backgroundColor: cardStyle.backgroundColor,
                              border: isSelected ? `3px solid ${cardStyle.borderColor}` : `1px solid ${cardStyle.borderColor}`,
                              width: '90px',
                              height: '90px'
                            }}
                            onMouseEnter={(e) => {
                              if (!isSelected) {
                                e.currentTarget.style.backgroundColor = getRoundCardHoverColor(currentRound);
                              }
                            }}
                            onMouseLeave={(e) => {
                              if (!isSelected) {
                                e.currentTarget.style.backgroundColor = cardStyle.backgroundColor;
                              }
                            }}
                          >
                            <div className="flex flex-col items-center">
                              <div className="text-4xl font-bold" style={{ color: cardStyle.textColor }}>{cardValue}</div>
                              <div className="text-sm" style={{ color: cardStyle.textColor }}>ひき</div>
                            </div>
                          </div>
                          {animalImage && (
                            <img 
                              src={`/image/${animalImage}`}
                              alt={animal || ''}
                              className="mt-2 object-contain"
                              style={{ height: '70px', width: 'auto' }}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
              </>
            )}

            {/* ゲーム終了状態 */}
            {gameStatus === 'finished' && (
              <div className="text-center space-y-4 flex flex-col items-center">
                <p 
                  className="text-3xl font-semibold px-6 py-3 rounded-lg" 
                  style={{ 
                    color: currentRound === 2 ? '#000000' : getRoundTextColor(currentRound),
                    backgroundColor: 'rgba(255, 255, 255, 0.8)'
                  }}
                >
                  {areaName}<br></br>おしまい！
                </p>
                {currentRound === 5 && (
                  <button
                    onClick={() => router.push('/end')}
                    className="px-8 py-4 text-white text-xl font-semibold rounded-lg transition-colors"
                    style={{ backgroundColor: buttonStyle.backgroundColor, color: buttonStyle.color }}
                    onMouseEnter={buttonStyle.onMouseEnter}
                    onMouseLeave={buttonStyle.onMouseLeave}
                  >
                    あそんでくれて<br></br>ありがとう！
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

