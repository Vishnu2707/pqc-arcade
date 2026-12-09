import { motion } from 'framer-motion';
import { ExternalLink, MapPin } from 'lucide-react';
import { GitHubIcon, LinkedInIcon } from '../components/icons';
import { useI18n } from '../i18n';

const PROJECTS = [
  { name: 'liboqs', desc: 'C library for quantum-resistant cryptography (Open Quantum Safe).', url: 'https://github.com/open-quantum-safe/liboqs' },
  { name: 'oqs-provider', desc: 'OpenSSL provider for post-quantum algorithms.', url: 'https://github.com/open-quantum-safe/oqs-provider' },
  { name: 'OWASP Quantum Security', desc: 'Community guidance for quantum security risks.', url: 'https://github.com/OWASP/quantum-security-project' },
  { name: 'OpenShield', desc: 'Cloud security posture and cryptographic inventory.', url: 'https://github.com/OWASP/openshield' },
  { name: 'quantum-safe-devops-pipeline', desc: 'Post-quantum signing and measurement in CI/CD.', url: 'https://github.com/Vishnu2707/quantum-safe-devops-pipeline' },
  { name: 'lattence', desc: 'Cryptographic inventory and migration assessment.', url: 'https://github.com/Vishnu2707/lattence' },
];

const FOCUS = [
  'Post-quantum cryptography: ML-KEM, ML-DSA and hybrid designs',
  'Quantum-safe DevOps: PQC in build, deploy and runtime checks',
  'Formal verification: symbolic models of post-quantum migration paths (Tamarin)',
  'Testing: known-answer tests and fuzzing for signature verification',
  'Developer tooling and teaching that make crypto approachable',
];

export default function Developer() {
  const { t } = useI18n();
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-6 text-xs font-bold tracking-[0.2em] text-ink-soft uppercase">{t('dev.title')}</div>
      <div className="arcade grid gap-8 p-6 md:grid-cols-[200px_1fr] md:p-8">
        <motion.img initial={{ rotate: -4, scale: 0.9 }} animate={{ rotate: 0, scale: 1 }} src="https://github.com/Vishnu2707.png?size=400" alt="Vishnu Ajith" className="w-full rounded-xl border-2 border-ink shadow-[4px_4px_0_var(--shadow)]" />
        <div>
          <h1 className="font-display text-4xl font-bold">Vishnu Ajith</h1>
          <div className="mt-1 text-ink-soft">Post-Quantum Security Engineer</div>
          <div className="mt-1 flex items-center gap-1 text-xs text-ink-soft">
            <MapPin size={13} /> London, UK
          </div>
          <p className="mt-4 text-[14px] leading-relaxed">
            I build and test post-quantum cryptography tooling for engineers moving existing systems to quantum-safe protocols. My work spans hybrid TLS, cryptographic inventory and signing in CI/CD. My research uses Tamarin to model migration paths and known-answer tests to strengthen signature verification. I also teach, turning cloud, security and DevOps concepts into hands-on missions.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href="https://github.com/Vishnu2707" target="_blank" rel="noreferrer" className="btn bg-ink !text-paper text-xs">
              <GitHubIcon /> github.com/Vishnu2707
            </a>
            <a href="https://www.linkedin.com/in/vishnu-ajith-6206b91b1/" target="_blank" rel="noreferrer" className="btn bg-sky text-xs">
              <LinkedInIcon /> LinkedIn
            </a>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="arcade bg-[#14141c] p-5 font-mono text-[12.5px] text-[#b8f0c8]">
          <div className="mb-2 flex gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#ff5f56]" />
            <span className="h-3 w-3 rounded-full bg-[#ffbd2e]" />
            <span className="h-3 w-3 rounded-full bg-[#27c93f]" />
          </div>
          <div>&gt; whoami</div>
          <div className="text-[#eee9dc]">vishnu-ajith · player one</div>
          <div className="mt-2">&gt; cat focus.txt</div>
          <div className="text-[#eee9dc]">ML-KEM · ML-DSA · hybrid TLS · Tamarin · CBOM</div>
          <div className="mt-2">&gt; ls projects/</div>
          <div className="text-[#eee9dc]">pqc-arcade  quantum-safe-devops-pipeline  openshield  lattence</div>
          <div className="mt-2">
            &gt; <span className="animate-pulse">_</span>
          </div>
        </div>
        <div className="arcade p-5">
          <h2 className="mb-3 font-display text-xl font-bold">Research focus</h2>
          <ul className="space-y-2 text-[13px]">
            {FOCUS.map((f) => (
              <li key={f} className="flex gap-2">
                <span className="text-mint-ink">▸</span> {f}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <h2 className="mt-10 mb-4 font-display text-2xl font-bold">Projects and contributions</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {PROJECTS.map((p) => (
          <a key={p.name} href={p.url} target="_blank" rel="noreferrer" className="arcade group p-5 transition hover:-translate-y-1">
            <div className="flex items-center justify-between font-bold">
              {p.name} <ExternalLink size={14} className="opacity-50 group-hover:opacity-100" />
            </div>
            <p className="mt-2 text-[12.5px] text-ink-soft">{p.desc}</p>
          </a>
        ))}
      </div>
    </div>
  );
}
