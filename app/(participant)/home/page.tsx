'use client';

import { useRouter } from 'next/navigation';
import { themeColors, getBackgroundGradient, getButtonStyle } from '@/lib/theme';

export default function HomePage() {
  const router = useRouter();

  const handlePlayClick = () => {
    router.push('/register');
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
      <div className="text-center space-y-8">
        <h1 className="text-4xl font-bold font-memoir flex flex-wrap justify-center gap-2">
          <span className="px-2 py-2 rounded" style={{ backgroundColor: '#FF6B20', color: '#FFFFFF' }}>あ</span>
          <span className="px-2 py-2 rounded" style={{ backgroundColor: '#04B0A3', color: '#FFFFFF' }}>つ</span>
          <span className="px-2 py-2 rounded" style={{ backgroundColor: '#FF5693', color: '#FFFFFF' }}>め</span>
          <span className="px-2 py-2 rounded" style={{ backgroundColor: '#0A86C2', color: '#FFFFFF' }}>よ</span>
          <span className="px-2 py-2 rounded" style={{ backgroundColor: '#C2CF19', color: '#FFFFFF' }}>う</span>
          <span className="px-2 py-2 rounded" style={{ backgroundColor: '#38A448', color: '#FFFFFF' }}>！</span>
          <span className="w-full basis-full"></span>
          <span className="px-2 py-2 rounded" style={{ backgroundColor: '#0A86C2', color: '#FFFFFF' }}>I</span>
          <span className="px-2 py-2 rounded" style={{ backgroundColor: '#0A86C2', color: '#FFFFFF' }}>T</span>
          <span className="px-2 py-2 rounded" style={{ backgroundColor: '#FF6B20', color: '#FFFFFF' }}>の</span>
          <span className="px-2 py-2 rounded" style={{ backgroundColor: '#04B0A3', color: '#FFFFFF' }}>も</span>
          <span className="px-2 py-2 rounded" style={{ backgroundColor: '#FBA901', color: '#FFFFFF' }}>り</span>
        </h1>
        <button
          onClick={handlePlayClick}
          className="px-8 py-4 text-white text-xl font-semibold rounded-lg transition-colors"
          style={{ backgroundColor: buttonStyle.backgroundColor, color: buttonStyle.color }}
          onMouseEnter={buttonStyle.onMouseEnter}
          onMouseLeave={buttonStyle.onMouseLeave}
        >
          Play
        </button>
      </div>
    </div>
  );
}

