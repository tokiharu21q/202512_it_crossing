'use client';

import { useState, useLayoutEffect, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { areaNames } from '@/data/cards';
import { themeColors, getButtonStyle, getRoundBackgroundGradient, getRoundTimerColor, getRoundTextColor } from '@/lib/theme';

type GameStatus = 'waiting' | 'countdown' | 'playing' | 'finished';

export default function ControlPage() {
  const router = useRouter();
  const [waitingCount, setWaitingCount] = useState<number>(0);
  const [currentRound, setCurrentRound] = useState<number | null>(null);
  const [gameStatus, setGameStatus] = useState<GameStatus>('waiting');
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [countdown, setCountdown] = useState<number>(5);
  const [timer, setTimer] = useState<number>(15);

  // ゲーム状態を取得する関数（共通化）
  const fetchGameState = async () => {
    try {
      // ゲーム状態を取得
      const response = await fetch('/api/game/state');
      if (!response.ok) {
        throw new Error('ゲーム状態の取得に失敗しました');
      }
      const gameState = await response.json();
      const newStatus = gameState.gameStatus || 'waiting';
      const newRound = gameState.currentRound || 1;
      
      setCurrentRound(newRound);
      setGameStatus(newStatus);
      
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
      // ゲーム状態が存在しない場合、GET /api/game/stateが自動的に作成する
    } catch (error) {
      console.error('ゲーム状態取得エラー:', error);
    }
  };

  // ページ読み込み時にゲーム状態を確認・作成
  useLayoutEffect(() => {
    fetchGameState();
  }, []);

  // 参加者数を取得する関数
  const fetchParticipantCount = async () => {
    try {
      const response = await fetch('/api/participants/count');
      if (!response.ok) {
        throw new Error('待機人数の取得に失敗しました');
      }
      const data = await response.json();
      setWaitingCount(data.count);
    } catch (error) {
      console.error('待機人数取得エラー:', error);
    }
  };

  // 初回読み込み時に参加者数を取得
  useEffect(() => {
    fetchParticipantCount();
  }, []);

  // Supabase Realtimeでゲーム状態を監視
  useEffect(() => {
    // game_statesテーブルの変更を監視
    const channel = supabase
      .channel('control-game-state-changes')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE', // 存在する1つのレコードに対してupdateしか行わないため
          schema: 'public',
          table: 'game_states',
        },
        (payload) => {
          console.log('ゲーム状態変更（進行側）:', payload);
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

  // Supabase Realtimeで参加者数を監視（1回戦かつ待機中のみ）
  useEffect(() => {
    // 1回戦かつ待機中の場合のみ監視
    if (currentRound === 1 && gameStatus === 'waiting') {
      // participantsテーブルの変更を監視
      const channel = supabase
        .channel('participant-count-changes')
        .on(
          'postgres_changes',
          {
            event: '*', // INSERT, UPDATE, DELETEすべてを監視
            schema: 'public',
            table: 'participants',
          },
          (payload) => {
            console.log('参加者数変更:', payload);
            // 最新の参加者数を取得
            fetchParticipantCount();
          }
        )
        .subscribe();

      // クリーンアップ
      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [currentRound, gameStatus]);

  // ゲーム開始
  const handleStartGame = async () => {
    try {
      const response = await fetch('/api/game/start', {
        method: 'POST',
      });
      if (!response.ok) {
        throw new Error('ゲームの開始に失敗しました');
      }
      const gameState = await response.json();
      setGameStatus(gameState.gameStatus || 'waiting');
      if (gameState.startTime) {
        setStartTime(new Date(gameState.startTime));
      } else {
        setStartTime(null);
      }
    } catch (error) {
      console.error('ゲーム開始エラー:', error);
      alert('ゲームの開始に失敗しました。');
    }
  };

  // カウントダウンとタイマーの計算
  useEffect(() => {
    if (gameStatus === 'countdown' && startTime) {
      const interval = setInterval(() => {
        const now = new Date();
        const elapsed = Math.floor((now.getTime() - startTime.getTime()) / 1000);
        const remaining = Math.max(0, 5 - elapsed);
        setCountdown(remaining);
        
        if (remaining === 0) {
          // カウントダウン終了後にgameStateを'playing'に変更
          const startPlaying = async () => {
            try {
              const response = await fetch('/api/game/state', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  gameStatus: 'playing',
                }),
              });
              if (!response.ok) {
                throw new Error('ゲーム状態の更新に失敗しました');
              }
              const gameState = await response.json();
              setGameStatus(gameState.gameStatus || 'playing');
            } catch (error) {
              console.error('ゲーム開始エラー:', error);
            }
          };
          startPlaying();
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
        const remaining = Math.max(0, 15 - (elapsed - 5));
        setTimer(remaining);
        
        if (remaining === 0) {
          // タイマー終了後にgameStateを'finished'に変更
          const finishGame = async () => {
            try {
              const response = await fetch('/api/game/state', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  gameStatus: 'finished',
                }),
              });
              if (!response.ok) {
                throw new Error('ゲーム状態の更新に失敗しました');
              }
              const gameState = await response.json();
              setGameStatus(gameState.gameStatus || 'finished');
            } catch (error) {
              console.error('ゲーム終了エラー:', error);
            }
          };
          finishGame();
        }
      }, 100);
      return () => clearInterval(interval);
    }
  }, [gameStatus, startTime]);

  // 現在のラウンドのエリア名を取得
  const areaName = useMemo(() => {
    if (currentRound === null) return null;
    return areaNames[currentRound as keyof typeof areaNames] || areaNames[1];
  }, [currentRound]);

  // 得点発表ボタンをクリックしたときの処理
  const handleResultClick = async () => {
    try {
      // 現在のゲーム状態を取得
      const response = await fetch('/api/game/state');
      if (!response.ok) {
        throw new Error('ゲーム状態の取得に失敗しました');
      }
      const gameState = await response.json();
      
      // 現在の回戦を取得
      const currentRound = gameState.currentRound;
      
      // 結果発表画面に遷移（回戦数をURLパラメータとして渡す）
      router.push(`/result?round=${currentRound}`);
    } catch (error) {
      console.error('得点発表エラー:', error);
      alert('得点発表の準備に失敗しました。');
    }
  };

  const buttonStyle = getButtonStyle('primary');
  const round = currentRound || 1;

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

  return (
    <div className="min-h-screen flex flex-col items-center justify-center" style={backgroundStyle}>
      <div className="w-full max-w-4xl space-y-8 p-8">
        {/* カウントダウン表示（5秒） - countdownの時はこれだけ表示 */}
        {gameStatus === 'countdown' ? (
          <div className="text-center">
            <div 
              className="text-8xl font-bold px-8 py-6 rounded-lg inline-block" 
              style={{ 
                color: getRoundTimerColor(round, 'countdown'),
                backgroundColor: 'rgba(255, 255, 255, 0.8)'
              }}
            >
              {countdown}
            </div>
          </div>
        ) : (
          <>
            <div className="text-center">
              <h2 
                className="text-2xl font-bold px-6 py-3 rounded-lg inline-block" 
                style={{ 
                  color: currentRound === 2 ? '#000000' : getRoundTextColor(round),
                  backgroundColor: 'rgba(255, 255, 255, 0.8)'
                }}
              >
                {currentRound !== null && areaName !== null
                  ? (gameStatus === 'finished' 
                      ? (currentRound === 5 
                          ? `おつかれさまでした！` 
                          : `${areaName}おしまい！`)
                      : gameStatus === 'playing'
                        ? `${areaName}でなかまを集めよう！`
                        : currentRound === 1 
                          ? `はじめは...${areaName}！`
                          : currentRound === 5  
                            ? `ラストは...${areaName}！`
                            : `次は...${areaName}！`)
                  : '次のエリアにいどう中...'}
              </h2>
            </div>

            {/* 待機人数表示（1回戦かつ待機中のみ表示）
            {currentRound === 1 && gameStatus === 'waiting' && (
              <div className="rounded-lg shadow-lg p-6 text-center" style={{ backgroundColor: themeColors.background.white }}>
                <p className="text-lg mb-2" style={{ color: themeColors.text.default }}></p>
                <p className="text-4xl font-bold" style={{ color: themeColors.text.default }}>{waitingCount}人</p>
              </div>
            )} */}

            {/* ボタン群（待機中のみ表示） */}
            {gameStatus === 'waiting' && (
              <div className="flex justify-center">
                <button
                  onClick={handleStartGame}
                  className="px-6 py-4 text-white text-lg font-semibold rounded-lg transition-colors"
                  style={{ backgroundColor: buttonStyle.backgroundColor, color: buttonStyle.color }}
                  onMouseEnter={buttonStyle.onMouseEnter}
                  onMouseLeave={buttonStyle.onMouseLeave}
                >
                  ゲーム開始
                </button>
              </div>
            )}

            {/* 15秒タイマー表示 */}
            {gameStatus === 'playing' && (
              <div className="text-center">
                <div 
                  className="px-8 py-6 rounded-lg inline-block"
                  style={{ backgroundColor: 'rgba(255, 255, 255, 0.8)' }}
                >
                  <div className="text-6xl font-bold" style={{ color: getRoundTimerColor(round, 'playing') }}>
                    {timer}
                  </div>
                  <p className="text-xl mt-2" style={{ color: getRoundTimerColor(round, 'label') }}>秒</p>
                </div>
              </div>
            )}

            {/* 得点発表ボタン（ゲーム終了時のみ表示） */}
            {gameStatus === 'finished' && (
              <div className="text-center">
                <button
                  onClick={handleResultClick}
                  className="px-8 py-4 text-white text-xl font-semibold rounded-lg transition-colors"
                  style={{ backgroundColor: buttonStyle.backgroundColor, color: buttonStyle.color }}
                  onMouseEnter={buttonStyle.onMouseEnter}
                  onMouseLeave={buttonStyle.onMouseLeave}
                >
                集まったなかまの数は...!?
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

