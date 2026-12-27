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
            onClick={() => navigate(window.history.state?.idx > 0 ? -1 : '/home')}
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
            <section aria-labelledby="listen-about-heading" className="space-y-2">
              <h2 id="listen-about-heading" className="text-lg font-semibold">Listen</h2>
              <p style={{ color: 'var(--ink-muted)' }}>What you type there is never saved or sent. It stays only on the screen and disappears when you leave or tap “Let it go.” The penguin uses pre-written words and is not a person. It reads English only and can miss things. If you write something that sounds very heavy, the penguin will say so and ask you to tell someone close to you.</p>
            </section>
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Lock size={17} aria-hidden="true" />
              <span>What is stored and what isn't</span>
            </h2>
            <ul className="list-disc pl-5 space-y-2" style={{ color: 'var(--ink-muted)' }}>
              <li>
                <strong style={{ color: 'var(--ink)' }}>Feelings:</strong> The feeling you choose is never stored or sent. It lives only in this tab while you browse and is not in the address bar.
              </li>
              <li>
                <strong style={{ color: 'var(--ink)' }}>Saved on this device (localStorage):</strong> Companion choice, day or night choice, the two names, outfit settings, letters you keep, copies of letters you wrote, pinned letters, notes to myself, and your pebble jar (gratitude notes, good moments, kept pebble gifts, pebble count, and the dates and link hashes used to avoid counting activity twice). Sound is not remembered.
              </li>
              <li>
                <strong style={{ color: 'var(--ink)' }}>Letters you send:</strong> The letter is inside the link after the # sign, which browsers do not send to the website's server. Anyone with the full link can read it, and the app you use to send the link (a chat app, for example) can see it too. Nothing is stored on a server, so the app cannot tell you when a letter is opened. A shared link cannot be taken back or deleted.
              </li>
              <li>
                <strong style={{ color: 'var(--ink)' }}>The site:</strong> No accounts, no analytics, no ads.
              </li>
              <li>Fonts load from Google Fonts, which can see your IP address.</li>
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
