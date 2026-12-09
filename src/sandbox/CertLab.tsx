import { useMemo, useState } from 'react';
import { AlertTriangle, FileKey2, ShieldCheck, HelpCircle } from 'lucide-react';
import { useI18n } from '../i18n';
import { inspect, pemBlocks, type AlgInfo, type CertInfo } from './der';
import { SAMPLES } from './samples';

function Flag({ a }: { a: AlgInfo }) {
  const { t } = useI18n();
  const cls = a.quantum === 'pq' ? 'bg-mint' : a.quantum === 'vulnerable' ? 'bg-rose' : 'bg-paper-2';
  const Icon = a.quantum === 'pq' ? ShieldCheck : a.quantum === 'vulnerable' ? AlertTriangle : HelpCircle;
  return (
    <span className={`chip ${cls}`}>
      <Icon size={12} /> {t(`sb.cert.q.${a.quantum}`)}
    </span>
  );
}

export default function CertLab() {
  const { t } = useI18n();
  const [text, setText] = useState(SAMPLES[2].pem);
  const parsed = useMemo(() => {
    const blocks = pemBlocks(text);
    return blocks.map((der) => {
      try {
        return inspect(der);
      } catch (e) {
        return String(e);
      }
    });
  }, [text]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold">{t('sb.cert.samples')}</span>
        {SAMPLES.map((s) => (
          <button key={s.label} className="btn text-xs" onClick={() => setText(s.pem)}>
            <FileKey2 size={13} /> {s.label}
          </button>
        ))}
      </div>
      <label className="block text-xs font-bold">
        {t('sb.cert.paste')}
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          spellCheck={false}
          rows={7}
          className="arcade-sm mt-1 block w-full px-3 py-2 font-mono text-[11px] font-normal"
          placeholder="-----BEGIN CERTIFICATE-----"
        />
      </label>
      <p className="text-[11px] text-ink-soft">{t('sb.cert.local')}</p>
      {parsed.length === 0 && text.trim() && <p className="arcade-sm bg-rose p-3 text-sm">{t('sb.cert.none')}</p>}
      <div className="space-y-3">
        {parsed.map((c, i) =>
          typeof c === 'string' ? (
            <p key={i} className="arcade-sm bg-rose p-3 text-sm">
              {t('sb.cert.bad', { n: i + 1 })} {c}
            </p>
          ) : (
            <Card key={i} c={c} i={i} />
          ),
        )}
      </div>
    </div>
  );
}

function Card({ c, i }: { c: CertInfo; i: number }) {
  const { t } = useI18n();
  const rows: [string, React.ReactNode][] = [
    [t('sb.cert.subject'), c.subject || '-'],
    [t('sb.cert.issuer'), `${c.issuer || '-'}${c.selfSigned ? ` (${t('sb.cert.self')})` : ''}`],
    [t('sb.cert.valid'), `${c.notBefore} → ${c.notAfter}`],
    [
      t('sb.cert.key'),
      <span key="k" className="flex flex-wrap items-center gap-2">
        <b>
          {c.keyAlg.name}
          {c.keyDetail && ` ${c.keyDetail}`}
        </b>
        <span className="font-mono">{c.keyBytes.toLocaleString()} B</span>
        <Flag a={c.keyAlg} />
      </span>,
    ],
    [
      t('sb.cert.sig'),
      <span key="s" className="flex flex-wrap items-center gap-2">
        <b>{c.sigAlg.name}</b>
        <span className="font-mono">{c.sigBytes.toLocaleString()} B</span>
        <Flag a={c.sigAlg} />
      </span>,
    ],
    [t('sb.cert.size'), `${c.size.toLocaleString()} B`],
  ];
  const vuln = c.keyAlg.quantum === 'vulnerable' || c.sigAlg.quantum === 'vulnerable';
  return (
    <div className="arcade p-4">
      <div className="mb-2 text-[11px] font-bold tracking-widest text-ink-soft uppercase">{t('sb.cert.n', { n: i + 1 })}</div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[13px]">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-ink-soft">{k}</dt>
            <dd className="break-all">{v}</dd>
          </div>
        ))}
      </dl>
      <p className={`mt-3 rounded-lg border-2 border-ink p-2 text-[12px] ${vuln ? 'bg-rose' : 'bg-mint'}`}>{vuln ? t('sb.cert.verdictBad') : t('sb.cert.verdictOk')}</p>
    </div>
  );
}
