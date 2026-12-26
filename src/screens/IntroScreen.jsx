import { Link } from 'react-router-dom';
import { useCompanion } from '../context/CompanionContext';
import { useTheme } from '../context/ThemeContext';
import CompanionFigure from '../components/CompanionFigure';

export default function IntroScreen() {
  const { companion } = useCompanion();
  const { mode } = useTheme();
  const readTo = companion ? '/home' : '/pick-companion?next=%2Fhome';
  const writeTo = companion ? '/write' : '/pick-companion?next=%2Fwrite';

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
            Comfort letters for anyone, and private letters between two people.
          </p>
        </div>

        <div className="pt-2 flex flex-col items-center gap-4">
          <Link to={readTo} className="btn-primary px-8">I need a letter</Link>
          <Link to={writeTo} className="btn-secondary px-8">Write a letter</Link>

          <p style={{ color: 'var(--ink-muted)' }} className="text-sm">
            Free, English-only, and never stores how you feel.
          </p>
        </div>
        <footer><Link to="/about" className="btn-secondary">About and privacy</Link></footer>
      </div>
    </div>
  );
}
