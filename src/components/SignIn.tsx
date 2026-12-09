import { useState } from 'react';
import { LogOut, ShieldCheck } from 'lucide-react';
import { useI18n } from '../i18n';
import { useProgress } from '../store/progress';
import { GitHubIcon } from './icons';

function GoogleIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 48 48" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

/** Sign-in card shown only where badges are issued (challenges and the badge cabinet). */
export default function SignInPanel({ compact }: { compact?: boolean }) {
  const { t } = useI18n();
  const { user, authConfigured, signIn, signOut, state } = useProgress();
  const [err, setErr] = useState('');
  if (user)
    return (
      <div className="arcade p-5">
        <div className="flex items-center gap-3">
          {user.photo ? <img src={user.photo} alt="" className="h-9 w-9 rounded-lg border-2 border-ink" /> : <ShieldCheck size={20} />}
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-bold">{user.name}</div>
            <div className="text-[11px] text-ink-soft">{t('auth.signedInBadges')}</div>
          </div>
          <button className="p-1" onClick={() => signOut()} title={t('auth.signout')} aria-label={t('auth.signout')}>
            <LogOut size={15} />
          </button>
        </div>
      </div>
    );
  return (
    <div className={`arcade p-5 ${state.pending.length ? 'bg-lemon' : ''}`}>
      <div className="mb-1 flex items-center gap-2 text-sm font-bold">
        <ShieldCheck size={16} /> {t('auth.claimTitle')}
      </div>
      <p className="mb-3 text-[12px] text-ink-soft">{authConfigured ? t('auth.claimWhy') : t('auth.notConfigured')}</p>
      {authConfigured && (
        <div className={compact ? 'flex flex-wrap gap-2' : 'space-y-2'}>
          <button className="btn w-full justify-center bg-ink !text-paper text-xs" onClick={() => signIn('github').catch((e) => setErr(String(e.message ?? e)))}>
            <GitHubIcon /> {t('auth.github')}
          </button>
          <button className="btn w-full justify-center text-xs" onClick={() => signIn('google').catch((e) => setErr(String(e.message ?? e)))}>
            <GoogleIcon /> {t('auth.google')}
          </button>
        </div>
      )}
      {state.pending.length > 0 && <p className="mt-3 text-[12px] font-bold">{t('auth.pending', { n: state.pending.length })}</p>}
      {err && <p className="mt-2 text-[11px] text-rose-ink">{err}</p>}
    </div>
  );
}
