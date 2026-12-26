import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock } from 'lucide-react';
import { useCompanion, COMPANIONS } from '../context/CompanionContext';
import AppShell from '../components/AppShell';
import CompanionFigure from '../components/CompanionFigure';

export default function AboutScreen() {
  const navigate = useNavigate();
  const { companion } = useCompanion();
  const activeCompanion = companion || COMPANIONS.sunshine;

  return (
    <AppShell>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <button
            type="button"
            onClick={() => navigate('/home')}
            className="btn-secondary"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back</span>
          </button>
        </div>

        <div
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--border)',
          }}
          className="p-7 sm:p-9 rounded-2xl border space-y-6"
        >
          <div className="flex items-center gap-4">
            <CompanionFigure
              companion={activeCompanion.id}
              size={44}
              interactive={false}
            />
            <div>
              <h1 className="text-2xl font-semibold">About and privacy</h1>
              <p style={{ color: 'var(--ink-muted)' }} className="text-base">
                A quiet space to read, write, and take a breath.
              </p>
            </div>
          </div>

          <div className="space-y-3 text-base leading-relaxed">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Lock size={17} aria-hidden="true" />
              <span>What is stored and what isn't</span>
            </h2>
            <ul className="list-disc pl-5 space-y-2" style={{ color: 'var(--ink-muted)' }}>
              <li>
                <strong style={{ color: 'var(--ink)' }}>Feelings are never stored:</strong> Choosing a feeling never saves to your browser or sends anything over the network.
              </li>
              <li>
                <strong style={{ color: 'var(--ink)' }}>This device:</strong> Your penguin choice, appearance, sender unlock, and any letters you keep are stored in this browser on this device.
              </li>
              <li>
                <strong style={{ color: 'var(--ink)' }}>Letters:</strong> A shared letter travels inside its link and is not stored on a server. Anyone with the complete link can read it.
              </li>
            </ul>
          </div>

          <p
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--border)',
              color: 'var(--ink)',
            }}
            className="p-4 rounded-xl border text-base leading-relaxed"
          >
            Someone Cares is not a replacement for professional help. If you're in danger, please reach out to someone you trust or your local emergency services.
          </p>
        </div>
      </div>
    </AppShell>
  );
}
