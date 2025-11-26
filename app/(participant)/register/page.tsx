'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { themeColors, getBackgroundGradient, getButtonStyle, getInputStyle } from '@/lib/theme';

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(1); // 1: 会社の名前, 2: 名前, 3: ひとこと
  const [affiliation, setAffiliation] = useState('');
  const [name, setName] = useState('');
  const [motivation, setMotivation] = useState('');
  const [isTransitioning, setIsTransitioning] = useState(false);

  // ステップ1: 会社の名前 → 次へ
  const handleNextStep1 = () => {
    if (affiliation.trim()) {
      setIsTransitioning(true);
      setTimeout(() => {
        setStep(2);
        setIsTransitioning(false);
      }, 400);
    } else {
      alert('会社の名前を入力してください');
    }
  };

  // ステップ2: 名前 → 次へ
  const handleNextStep2 = () => {
    if (name.trim()) {
      setIsTransitioning(true);
      setTimeout(() => {
        setStep(3);
        setIsTransitioning(false);
      }, 400);
    } else {
      alert('名前を入力してください');
    }
  };

  // ステップ2: 名前 ← 戻る
  const handleBackToStep1 = () => {
    setIsTransitioning(true);
    setTimeout(() => {
      setStep(1);
      setIsTransitioning(false);
    }, 400);
  };

  // ステップ3: ひとこと ← 戻る
  const handleBackToStep2 = () => {
    setIsTransitioning(true);
    setTimeout(() => {
      setStep(2);
      setIsTransitioning(false);
    }, 400);
  };

  const handleEntryClick = async () => {
    // バリデーション：名前と所属は必須
    if (!name.trim()) {
      alert('名前を入力してください');
      return;
    }

    if (!affiliation.trim()) {
      alert('会社の名前を入力してください');
      return;
    }

    try {
      // APIを呼び出して参加者を作成
      const response = await fetch('/api/participants', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          affiliation: affiliation.trim() || undefined,
          motivation: motivation.trim() || undefined,
        }),
      });

      if (!response.ok) {
        throw new Error('参加者の作成に失敗しました');
      }

      const participant = await response.json();
      
      // 参加者IDをlocalStorageに保存（後でゲーム画面で使う）
      localStorage.setItem('participantId', participant.id);
      
      // ゲーム画面に遷移
      router.push('/game');
    } catch (error) {
      console.error('参加者登録エラー:', error);
      alert('参加者登録に失敗しました。もう一度お試しください。');
    }
  };

  const primaryButtonStyle = getButtonStyle('primary');
  const secondaryButtonStyle = getButtonStyle('secondary');
  const inputStyleConfig = getInputStyle();

  const backgroundStyle = {
    backgroundImage: 'url(/image/title.jpg)',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center" style={backgroundStyle}>
      <div className=" max-w-md space-y-6 p-8 rounded-lg shadow-lg" style={{ backgroundColor: themeColors.background.white }}>
        <h1 className="text-3xl font-bold text-center" style={{ color: themeColors.text.default }}>
          さんかとうろく
        </h1>
        
        {/* ステップ1: 会社の名前 */}
        {step === 1 && (
          <div className={`space-y-4 ${isTransitioning ? 'animate-bounce-out' : 'animate-bounce-in'}`}>
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: themeColors.text.default }}>
                会社の名前をきめよう！
              </label>
              <input
                type="text"
                value={affiliation}
                onChange={(e) => setAffiliation(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleNextStep1();
                  }
                }}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 text-black text-sm placeholder:text-gray-500"
                style={inputStyleConfig.style}
                onFocus={inputStyleConfig.onFocus}
                onBlur={inputStyleConfig.onBlur}
                placeholder="例：オットセイ水産株式会社"
                autoFocus
              />
            </div>
            <button
              onClick={handleNextStep1}
              className="w-full px-6 py-3 text-white text-lg font-semibold rounded-lg transition-colors"
              style={{ backgroundColor: primaryButtonStyle.backgroundColor, color: primaryButtonStyle.color }}
              onMouseEnter={primaryButtonStyle.onMouseEnter}
              onMouseLeave={primaryButtonStyle.onMouseLeave}
                >
              つぎへ
            </button>
          </div>
        )}

        {/* ステップ2: 名前 */}
        {step === 2 && (
          <div className={`space-y-4 ${isTransitioning ? 'animate-bounce-out' : 'animate-bounce-in'}`}>
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: themeColors.text.default }}>
                あなたの名前をおしえてください！
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleNextStep2();
                  }
                }}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 text-black text-sm placeholder:text-gray-500"
                style={inputStyleConfig.style}
                onFocus={inputStyleConfig.onFocus}
                onBlur={inputStyleConfig.onBlur}
                placeholder="例：ぺんきちCEO"
                autoFocus
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleBackToStep1}
                className="flex-1 px-6 py-3 text-white text-lg font-semibold rounded-lg transition-colors"
                style={{ backgroundColor: secondaryButtonStyle.backgroundColor, color: secondaryButtonStyle.color }}
                onMouseEnter={secondaryButtonStyle.onMouseEnter}
                onMouseLeave={secondaryButtonStyle.onMouseLeave}
              >
                もどる
              </button>
              <button
                onClick={handleNextStep2}
                className="flex-1 px-6 py-3 bg-green-600 text-white text-lg font-semibold rounded-lg hover:bg-green-700 transition-colors"
                style={{ backgroundColor: primaryButtonStyle.backgroundColor, color: primaryButtonStyle.color }}
                onMouseEnter={primaryButtonStyle.onMouseEnter}
                onMouseLeave={primaryButtonStyle.onMouseLeave}
              >
                つぎへ
              </button>
            </div>
          </div>
        )}

        {/* ステップ3: ひとこと */}
        {step === 3 && (
          <div className={`space-y-4 ${isTransitioning ? 'animate-bounce-out' : 'animate-bounce-in'}`}>
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: themeColors.text.default }}>
                なにかひとこと！
              </label>
              <textarea
                value={motivation}
                onChange={(e) => setMotivation(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                    handleEntryClick();
                  }
                }}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 text-black placeholder:text-gray-500 resize-none"
                style={{
                  ...inputStyleConfig.style,
                  minHeight: '100px',
                  fontFamily: 'Arial, Helvetica, sans-serif'
                }}
                onFocus={inputStyleConfig.onFocus}
                onBlur={inputStyleConfig.onBlur}
                placeholder="例：1位を目指すぞなも！"
                autoFocus
                rows={4}
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleBackToStep2}
                className="flex-1 px-6 py-3 text-white text-lg font-semibold rounded-lg transition-colors"
                style={{ backgroundColor: secondaryButtonStyle.backgroundColor, color: secondaryButtonStyle.color }}
                onMouseEnter={secondaryButtonStyle.onMouseEnter}
                onMouseLeave={secondaryButtonStyle.onMouseLeave}
              >
                もどる
              </button>
              <button
                onClick={handleEntryClick}
                className="flex-2 px-4 py-3 bg-green-600 text-white text-xl font-semibold rounded-lg hover:bg-green-700 transition-colors whitespace-nowrap"
                style={{ backgroundColor: primaryButtonStyle.backgroundColor, color: primaryButtonStyle.color }}
                onMouseEnter={primaryButtonStyle.onMouseEnter}
                onMouseLeave={primaryButtonStyle.onMouseLeave}
              >
                さんかとうろく
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
