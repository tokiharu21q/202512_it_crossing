'use client';

import { useRouter } from 'next/navigation';
import { themeColors, getBackgroundGradient, getButtonStyle } from '@/lib/theme';

export default function StaffRollPage() {
  const router = useRouter();

  const handleBackClick = async () => {
    try {
      // すべての選択を削除
      const deleteResponse = await fetch('/api/game/selections', {
        method: 'DELETE',
      });

      if (!deleteResponse.ok) {
        throw new Error('選択の削除に失敗しました');
      }

      // 全参加者のtotalPointsを0にリセット
      const resetPointsResponse = await fetch('/api/participants/reset-points', {
        method: 'POST',
      });

      if (!resetPointsResponse.ok) {
        throw new Error('ポイントのリセットに失敗しました');
      }

      // ゲーム状態を初期化（waiting状態、1回戦にリセット）
      const stateResponse = await fetch('/api/game/state', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          currentRound: 1,
          gameStatus: 'waiting',
          startTime: null,
        }),
      });

      if (!stateResponse.ok) {
        throw new Error('ゲーム状態の初期化に失敗しました');
      }

      // 成功したら進行用画面に戻る
      router.push('/admin');
    } catch (error) {
      console.error('初期化エラー:', error);
      alert('初期化に失敗しました。');
    }
  };

  const buttonStyle = getButtonStyle('primary');

  const backgroundStyle = {
    backgroundImage: 'url(/image/title.jpg)',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center" style={backgroundStyle}>
      <div className="w-full max-w-2xl space-y-8 p-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold" style={{ color: themeColors.text.default }}>
            あそんでくれてありがとう！
          </h1>
        </div>

        <div className="rounded-lg shadow-lg p-8 space-y-6" style={{ backgroundColor: themeColors.background.white }}>
          <div className="text-center space-y-4">
            {/* 原案 */}
            <div>
              <p className="text-medium mb-2" style={{ color: themeColors.text.default }}>げーむをかんがえたひと</p>
              <p className="text-xl font-semibold" style={{ color: themeColors.text.default }}>
                さがわ たく
              </p>
            </div>

            {/* 開発 */}
            <div>
              <p className="text-medium mb-2" style={{ color: themeColors.text.default }}>かいはつしたひと</p>
              <p className="text-xl font-semibold" style={{ color: themeColors.text.default }}>
                やまうち りょうた
              </p>
            </div>

            {/* SpecialThanks */}
            <div className="pt-4 border-t" style={{ borderColor: themeColors.border.default }}>
              <p className="text-3xl mb-2" style={{ color: themeColors.text.default }}>SpecialThanks！</p>
              <p className="text-3xl font-medium" style={{ color: themeColors.text.default }}>
                あつまってくれたみなさま
              </p>
            </div>
          </div>
        </div>

        {/* 戻るボタン */}
        <div className="text-center">
          <button
            onClick={handleBackClick}
            className="px-8 py-4 text-white text-xl font-semibold rounded-lg transition-colors"
            style={{ backgroundColor: buttonStyle.backgroundColor, color: buttonStyle.color }}
            onMouseEnter={buttonStyle.onMouseEnter}
            onMouseLeave={buttonStyle.onMouseLeave}
          >
            ホームにもどる
          </button>
        </div>
      </div>
    </div>
  );
}

