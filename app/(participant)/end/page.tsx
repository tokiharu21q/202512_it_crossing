'use client';

import { useRouter } from 'next/navigation';
import { themeColors, getBackgroundGradient, getButtonStyle } from '@/lib/theme';

export default function EndPage() {
  const router = useRouter();

  const handleBackToHome = () => {
    router.push('/home');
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
        <h1 className="text-4xl font-bold text-center" style={{ color: themeColors.text.default }}>
          あそんでくれて<br></br>ありがとう！
        </h1>

        <div className="rounded-lg shadow-lg p-8 space-y-6" style={{ backgroundColor: themeColors.background.white }}>
          {/* ダミー: GitHubリポジトリURL */}
          <div>
            <h2 className="text-xl font-semibold mb-2" style={{ color: themeColors.text.default }}>
              GitHubリポジトリ
            </h2>
            <a
              href="#"
              className="underline"
              style={{ color: themeColors.link }}
              onMouseEnter={(e) => e.currentTarget.style.color = themeColors.text.default}
              onMouseLeave={(e) => e.currentTarget.style.color = themeColors.link}
            >
              https://github.com/example/202512_eoyGame
            </a>
            <p className="text-sm mt-1" style={{ color: themeColors.text.default }}>
              ※ ダミーURLです
            </p>
          </div>

          {/* ダミー: 制作ログページURL */}
          <div>
            <h2 className="text-xl font-semibold mb-2" style={{ color: themeColors.text.default }}>
              せいさくログ
            </h2>
            <a
              href="#"
              className="underline"
              style={{ color: themeColors.link }}
              onMouseEnter={(e) => e.currentTarget.style.color = themeColors.text.default}
              onMouseLeave={(e) => e.currentTarget.style.color = themeColors.link}
            >
              https://zenn.dev/example/articles/202512_eoyGame
            </a>
            <p className="text-sm mt-1" style={{ color: themeColors.text.default }}>
              ※ ダミーURLです（Zennの予定）
            </p>
          </div>

          {/* 開発後記 */}
          <div>
            <h2 className="text-xl font-semibold mb-2" style={{ color: themeColors.text.default }}>
              開発後記
            </h2>
            <p className="leading-relaxed" style={{ color: themeColors.text.default }}>
              このゲームは忘年会の景品大会のために開発されました。
              <br />
              <br />
              個人開発やグループでの課外活動など、グループ独自の取り組みを作る仲間を募っています。
              <br />
              例えば、定期情報共有会の開催など、一緒に活動できる方を探しています。
            </p>
          </div>
        </div>

        {/* ホームに戻るボタン */}
        <div className="text-center">
          <button
            onClick={handleBackToHome}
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

