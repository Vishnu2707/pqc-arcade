import { motion } from 'framer-motion';
import { Globe, GraduationCap, MapPin } from 'lucide-react';
import { GitHubIcon, LinkedInIcon } from '../components/icons';
import { useI18n } from '../i18n';

const FOCUS = [
  { k: 'PQC migration', d: 'Discovery, CBOMs and readiness against FIPS 203, 204 and 205.', tint: 'bg-mint' },
  { k: 'Telecom and network PQC', d: 'Hybrid IKEv2, WireGuard with Rosenpass, SD-WAN key rotation.', tint: 'bg-sky' },
  { k: 'Quantum-safe hardware', d: 'HSM and QRNG designs, key isolation, signed firmware.', tint: 'bg-lilac' },
  { k: 'Vulnerability research', d: 'CVE-recognised findings in post-quantum libraries.', tint: 'bg-rose' },
  { k: 'Formal assurance', d: 'Checking migration paths and protocols before they ship.', tint: 'bg-peach' },
  { k: 'Teaching', d: 'Systems security, applied cryptography and secure design.', tint: 'bg-lemon' },
];

const WORK = [
  {
    t: 'Enterprise PQC migration platform',
    d: 'Architected a platform that discovers cryptographic assets, maps them onto the network, checks migration paths with formal assurance, and produces CBOMs and readiness reports against NIST FIPS 203, 204 and 205.',
  },
  {
    t: '500+ endpoints assessed',
    d: 'Assessed more than 500 TLS and crypto endpoints for energy operators in Europe, separating observed from confirmed hybrid deployments to set evidence-based migration priorities.',
  },
  {
    t: 'Quantum consortium',
    d: 'Delivered formal assurance and QKD network security analysis for a £2.5m Innovate UK quantum consortium. Leads a telecom edition of the migration platform and a quantum protocol modelling tool with layered formal assurance.',
  },
  {
    t: 'Quantum-safe hardware',
    d: 'Designed a hardware security module concept for a 5G router, and built QRNG and HSM emulators for hybrid X25519 + ML-KEM IKEv2, hardware-backed key isolation and signed firmware updates.',
  },
  {
    t: 'PQC on deployed SD-WAN',
    d: 'Led a PQC rollout to deployed SD-WAN endpoints for a European telecom operator, using Rosenpass with WireGuard and automated key rotation across 50+ devices.',
  },
  {
    t: 'Teaching',
    d: 'University lecturer in computing and module leader for Systems Security (applied cryptography, network security, secure system design). Supervises security dissertations.',
  },
];

const SCHOLAR = 'https://scholar.google.com/citations?user=Qqiq1jcAAAAJ&hl=en';
const OPENSHIELD = 'https://github.com/OWASP/openshield';

const TALKS = ['ACM PQQS 2026, San Jose', 'QUANTICS 2026, Porto: speaker and session chair', 'OWASP London Chapter'];

export default function Developer() {
  const { t } = useI18n();
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-6 text-xs font-bold tracking-[0.2em] text-ink-soft uppercase">{t('dev.title')}</div>

      <section className="arcade grid gap-8 p-6 md:grid-cols-[180px_1fr] md:p-8" aria-labelledby="dev-name">
        <motion.img
          initial={{ rotate: -4, scale: 0.9 }}
          animate={{ rotate: 0, scale: 1 }}
          src="https://github.com/Vishnu2707.png?size=400"
          alt="Vishnu Ajith"
          className="w-full rounded-xl border-2 border-ink shadow-[4px_4px_0_var(--shadow)]"
        />
        <div>
          <h1 id="dev-name" className="font-display text-4xl font-bold">
            Vishnu Ajith
          </h1>
          <div className="mt-1 text-ink-soft">Applied cryptography and post-quantum security engineer</div>
          <div className="mt-1 flex items-center gap-1 text-xs text-ink-soft">
            <MapPin size={13} /> London, UK
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href="https://github.com/Vishnu2707" target="_blank" rel="noreferrer" className="btn bg-ink !text-paper text-xs">
              <GitHubIcon /> GitHub
            </a>
            <a href="https://www.linkedin.com/in/vishnu-ajith-6206b91b1" target="_blank" rel="noreferrer" className="btn bg-sky text-xs">
              <LinkedInIcon /> LinkedIn
            </a>
            <a href="https://portfolio-website-vish.vercel.app/" target="_blank" rel="noreferrer" className="btn bg-lemon text-xs">
              <Globe size={14} /> {t('dev.portfolio')}
            </a>
            <a href={SCHOLAR} target="_blank" rel="noreferrer" className="btn bg-mint text-xs">
              <GraduationCap size={14} /> Google Scholar
            </a>
          </div>
        </div>
      </section>

      <h2 className="mt-10 mb-4 font-display text-2xl font-bold">{t('dev.focus')}</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {FOCUS.map((f) => (
          <div key={f.k} className={`arcade-sm p-4 ${f.tint}`}>
            <div className="font-bold">{f.k}</div>
            <p className="mt-1 text-[12.5px]">{f.d}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-10 mb-4 font-display text-2xl font-bold">{t('dev.work')}</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {WORK.map((w) => (
          <div key={w.t} className="arcade p-5">
            <h3 className="font-display text-lg font-bold">{w.t}</h3>
            <p className="mt-2 text-[13px] text-ink-soft">{w.d}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-10 mb-4 font-display text-2xl font-bold">{t('dev.oss')}</h2>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="arcade p-5">
          <h3 className="mb-2 font-bold">{t('dev.vulns')}</h3>
          <p className="text-[13px]">CVE-recognised vulnerabilities identified in Open Quantum Safe (liboqs), Cloudflare CIRCL and Bouncy Castle (bc-java).</p>
        </div>
        <div className="arcade p-5">
          <h3 className="mb-2 font-bold">Open Quantum Safe</h3>
          <p className="text-[13px]">Core contributor to Open Quantum Safe (OQS).</p>
        </div>
        <div className="arcade p-5 md:col-span-2">
          <h3 className="mb-2 font-bold">OWASP</h3>
          <ul className="space-y-2 text-[13px]">
            <li className="flex flex-wrap items-center gap-2">
              <span className="text-lilac-ink" aria-hidden>
                ▸
              </span>
              Project leader of OWASP OpenShield
              <a href={OPENSHIELD} target="_blank" rel="noreferrer" className="btn bg-ink !text-paper ml-1 !px-2.5 !py-1 text-[11px]">
                <GitHubIcon /> GitHub
              </a>
            </li>
            <li className="flex gap-2">
              <span className="text-lilac-ink" aria-hidden>
                ▸
              </span>
              Core maintainer of the OWASP Quantum Security Project
            </li>
          </ul>
        </div>
      </div>
      <div className="arcade mt-4 p-5">
        <h3 className="mb-2 font-bold">{t('dev.talks')}</h3>
        <div className="flex flex-wrap gap-2 text-[12px]">
          {TALKS.map((x) => (
            <span key={x} className="chip">
              {x}
            </span>
          ))}
        </div>
      </div>

    </div>
  );
}
