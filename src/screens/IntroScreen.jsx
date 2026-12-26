import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useCompanion } from '../context/CompanionContext';
import { useTheme } from '../context/ThemeContext';
import CompanionFigure from '../components/CompanionFigure';
import { getNames } from '../utils/personNames';

export default function IntroScreen() {
  const navigate = useNavigate();
  const { companion } = useCompanion();
  const { mode } = useTheme();

  useEffect(() => {
    if (companion) {
      navigate(getNames() ? '/home' : '/names?first=1', { replace: true });
    }
  }, [companion, navigate]);

  return (
    <div
      data-companion="sunshine"
      data-mode={mode}
      style={{
        backgroundColor: 'var(--bg-page)',
        color: 'var(--ink)',
      }}
      className="min-h-screen flex flex-col items-center justify-center p-6"
    >
      <div className="w-full max-w-md text-center space-y-8">
        <div className="flex items-center justify-center gap-6">
          <CompanionFigure companion="sunshine" size={56} interactive={false} />
          <CompanionFigure companion="moonlight" size={56} interactive={false} />
        </div>

        <div className="space-y-3">
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
            Someone Cares
          </h1>
          <p
            style={{ color: 'var(--ink-muted)' }}
            className="text-base sm:text-lg leading-relaxed"
          >
            A quiet space to read a comforting letter, write something kind, or take a slow breath.
          </p>
        </div>

        <div className="pt-2 flex flex-col items-center gap-4">
          <button
            type="button"
            onClick={() => navigate('/names?first=1')}
            className="btn-primary px-8"
          >
            <span>Get started</span>
            <ArrowRight size={17} aria-hidden="true" />
          </button>

          <p style={{ color: 'var(--ink-muted)' }} className="text-sm">
            Free, English-only, and never stores how you feel.
          </p>
        </div>
      </div>
    </div>
  );
}
