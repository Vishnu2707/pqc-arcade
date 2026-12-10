import { motion } from 'framer-motion';
import { Globe, MapPin } from 'lucide-react';
import { GitHubIcon, LinkedInIcon } from '../components/icons';
import { Rich } from '../components/ui';
import { useI18n } from '../i18n';

const FOCUS = [
  { k: 'PQC migration', d: 'Discovery, CBOMs and readiness against FIPS 203, 204 and 205.', tint: 'bg-mint' },
  { k: 'Telecom and network PQC', d: 'Hybrid IKEv2, WireGuard with Rosenpass, SD-WAN key rotation.', tint: 'bg-sky' },
  { k: 'Quantum-safe hardware', d: 'HSM and QRNG designs, key isolation, signed firmware.', tint: 'bg-lilac' },
  { k: 'Vulnerability research', d: 'Public disclosures in post-quantum and TPM libraries.', tint: 'bg-rose' },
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

const DISCLOSURES = [
  'CVE-2026-46344 in liboqs: out-of-bounds read in XMSS/XMSS^MT signature verification through an OID-controlled parameter mismatch, fixed in liboqs 0.16.0.',
  'A double-free, GHSA-f3r6-67rf-55fx.',
  'A heap overflow in OQS_MEM_aligned_alloc, fixed across liboqs, oqs-provider and Cloudflare CIRCL.',
  'A Dilithium signature malleability bug in CIRCL.',
  'Two wolfTPM vulnerabilities, fixed in PRs #620 and #621.',
];
const UPSTREAM = ['Merged XMSS and LMS fuzz harnesses into liboqs.', 'Fixed a ~50% P-curve hybrid KEM keygen regression in oqs-provider (PR #778).'];
const COMMUNITY = [
  'Founder and project leader of OWASP OpenShield: an open-source Azure cloud security posture tool with 45+ scanner rules, mappings to CIS, NIST, ISO 27001, SOC 2 and NCSC PQC guidance, CVE correlation and CBOM quantum-risk scoring. OpenSSF Silver badge.',
  'Core maintainer of the OWASP Quantum Security Project (QS01 to QS10 knowledge base).',
];
const TALKS = ['ACM PQQS 2026, San Jose', 'QUANTICS 2026, Porto: speaker and session chair', 'OWASP London Chapter'];

const RESEARCH = [
  ['Assurance of stateful hash-based signature verification in liboqs', 'ACM PQQS'],
  ['Formal assurance of post-quantum migration paths, including hybrid deployments in cloud', 'Springer QUANTICS, IEEE IDSTA, IACR ePrint'],
  ['Detecting post-quantum and hybrid TLS deployments from raw TLS records', 'IACR ePrint'],
  ['Cross-layer posture assessment of PQC infrastructure', 'IEEE DASC'],
  ['A post-quantum secure DevOps pipeline with Falcon, Dilithium and Kyber', ''],
  ['Cloud governance for healthcare IoT', 'IEEE HealthCom'],
  ['Container and IoT security', 'MDPI'],
];

interface Note {
  title: string;
  statement: string;
  proof: string;
  why: string;
  cite: string;
}

const NOTEBOOK: Note[] = [
  {
    title: 'Decryption correctness for LWE and ML-KEM',
    statement:
      'Let $q$ be odd and let a message bit be encoded as $\\lceil q/2 \\rfloor \\cdot m$. Decryption computes $w = v - \\langle s, u \\rangle = \\lceil q/2 \\rfloor \\cdot m + n \\pmod q$, where $n$ collects all noise (and, in ML-KEM, compression error). If the centred value of $n$ satisfies $|n| < \\lceil q/4 \\rfloor$, then $\\mathrm{Compress}_1(w) = \\lceil 2w/q \\rfloor \\bmod 2 = m$. ML-KEM applies this to each of the 256 coefficients, with $\\lceil q/4 \\rfloor = 832$ for $q = 3329$.',
    proof:
      '$\\mathrm{Compress}_1(w)=1$ exactly when $w \\in [q/4, 3q/4)$. If $m=0$, then $w \\equiv n$ with $|n| < q/4$, so $w$ lies in $[0,q/4)$ or $(3q/4,q)$ and the output is $0$. If $m=1$, then $w = (q+1)/2 + n$. The lower end needs $n \\ge -q/4 - 1/2$, which holds. The upper end needs $n < q/4 - 1/2$; for integer $n$ and odd $q$ this is the same as $n < \\lceil q/4 \\rfloor$. So the output is $1$. The rounding matters: for $q=3329$ the value $n = 832$ already fails.',
    why: 'This is why ML-KEM parameters are chosen so the probability that any coefficient of the noise reaches the bound is tiny (about $2^{-164}$ for ML-KEM-768, per FIPS 203). Decryption failures are not just errors; they can leak information about the secret.',
    cite: 'NIST FIPS 203 (2024); O. Regev, J. ACM 56(6), 2009.',
  },
  {
    title: 'Regev’s reduction (statement only)',
    statement:
      'Let $n, q$ be integers and $\\alpha \\in (0,1)$ with $\\alpha q > 2\\sqrt{n}$. If there is an efficient algorithm that solves $\\mathrm{LWE}_{q,\\bar\\Psi_\\alpha}$ (error from a rounded Gaussian of width $\\alpha q$), then there is an efficient quantum algorithm that approximates $\\mathrm{GapSVP}$ and $\\mathrm{SIVP}$ to within $\\tilde O(n/\\alpha)$ in the worst case on $n$-dimensional lattices.',
    proof:
      'Regev builds an iterative quantum procedure: an LWE oracle lets one turn samples of a wide discrete Gaussian on the dual lattice into narrower samples on the primal lattice, using the quantum Fourier transform. Repeating this reaches short vectors. The reduction is quantum; later work (Peikert 2009, Brakerski et al. 2013) gives classical reductions for some parameters.',
    why: 'It ties average-case LWE, which schemes use, to worst-case lattice problems. ML-KEM rests on Module-LWE, which has a related reduction (Langlois and Stehlé 2015). Concrete parameters are still set by the best known attacks, not by the tightness of these reductions.',
    cite: 'O. Regev, “On lattices, learning with errors, random linear codes, and cryptography”, STOC 2005 and J. ACM 56(6), 2009.',
  },
  {
    title: 'Fujisaki-Okamoto with implicit rejection',
    statement:
      'Let PKE be IND-CPA secure (OW-CPA suffices for the derandomised variant) and $\\delta$-correct. The modular FO transform with implicit rejection, which re-encrypts on decapsulation and returns a pseudorandom key $J(z, c)$ when the check fails, gives an IND-CCA secure KEM in the random oracle model. The loss in the bound includes terms proportional to $\\delta$ times the number of oracle queries. Security proofs in the quantum random oracle model also exist, with looser bounds.',
    proof:
      'The re-encryption check means only honestly formed ciphertexts decapsulate to a real key, so a decapsulation oracle can be simulated from random oracle queries alone. With implicit rejection the output on a bad ciphertext looks like a random key, so the adversary cannot tell rejections apart from successes.',
    why: 'Without the transform, lattice PKEs fall to chosen-ciphertext and reaction attacks that learn the secret from decryption behaviour. FIPS 203 uses implicit rejection, which is why a tampered ciphertext gives a random-looking key and no error.',
    cite: 'Fujisaki and Okamoto, CRYPTO 1999; Hofheinz, Hövelmanns and Kiltz, TCC 2017; Jiang et al., CRYPTO 2018 (QROM).',
  },
  {
    title: 'Rejection sampling hides the secret in Fiat-Shamir with aborts',
    statement:
      'Let each coefficient of $y$ be uniform on $[-\\gamma_1 + 1, \\gamma_1]$, let $\\|c s_1\\|_\\infty \\le \\beta$, and set $z = y + c s_1$. If we output $z$ only when $\\|z\\|_\\infty < \\gamma_1 - \\beta$, then the output is uniform on $[-(\\gamma_1-\\beta-1), \\gamma_1-\\beta-1]$ in every coefficient, independent of $c s_1$.',
    proof:
      'Fix any $t$ in the accepted box. Then $t - c s_1$ has coefficients in $[-\\gamma_1 + 1, \\gamma_1]$, because $|t_i| \\le \\gamma_1 - \\beta - 1$ and $|(cs_1)_i| \\le \\beta$. So $\\Pr[z = t] = \\Pr[y = t - c s_1]$, the same constant for every $t$ in the box. Conditioned on acceptance, $z$ is uniform on the box, and its law does not depend on $s_1$. The general form is Lyubashevsky’s rejection sampling lemma.',
    why: 'This is why ML-DSA signing loops: rejected attempts are thrown away so published signatures leak nothing about the secret key. ML-DSA also rejects on the low bits of $w - cs_2$, which the full proof handles the same way.',
    cite: 'V. Lyubashevsky, ASIACRYPT 2009 and EUROCRYPT 2012; NIST FIPS 204 (2024).',
  },
  {
    title: 'Hash-based signatures from hash function security',
    statement:
      'A Lamport one-time signature on $\\ell$-bit digests is existentially unforgeable under a one-time chosen-message attack if $f$ is one-way: any forger with success $\\varepsilon$ gives an inverter with success at least $\\varepsilon / (2\\ell)$. A Merkle tree over $2^h$ one-time keys gives a stateful many-time scheme that is unforgeable if the one-time scheme is, and the tree hash is collision resistant (second-preimage resistance suffices with the bitmasks used in XMSS).',
    proof:
      'Lamport: the reduction places the challenge $y$ at a random one of the $2\\ell$ public slots and knows every other preimage. It can answer the signing query unless that query needs the planted slot. A forgery on a new digest must open a slot the query did not, which is the planted one with probability at least $1/(2\\ell)$. Merkle: a forgery either reuses an authentication path, giving a one-time forgery, or presents a different path to the same root, giving a collision.',
    why: 'This is the basis of SLH-DSA, LMS and XMSS, whose security needs only hash assumptions. It also shows why state matters: signing two messages with one Lamport key reveals both preimages at some positions and allows forgeries.',
    cite: 'L. Lamport, SRI report CSL-98, 1979; R. Merkle, CRYPTO 1989; Buchmann, Dahmen and Hülsing, PQCrypto 2011; NIST SP 800-208.',
  },
  {
    title: 'Mosca’s inequality',
    statement:
      'Let $x$ be how long data must stay secret, $y$ how long migration takes, and $z$ the time until a cryptographically relevant quantum computer exists. If $x + y > z$, data protected with quantum-vulnerable cryptography during the migration is exposed for $x + y - z$ years.',
    proof:
      'Data sent just before migration ends, at time $y$, must stay secret until $y + x$. An attacker who recorded it can decrypt from time $z$. If $z < x + y$, the interval $[z, x + y)$ is non-empty. Worked example: records kept secret for $x = 10$ years, migration takes $y = 6$, and $z = 12$. Then $16 > 12$: four years of exposure, so migration should have started four years ago.',
    why: 'It turns an uncertain date into a planning rule. The model is simple and $z$ is uncertain, so it is best run with several values of $z$.',
    cite: 'M. Mosca, “Cybersecurity in an era with quantum computers: will we be ready?”, IEEE Security & Privacy 16(5), 2018.',
  },
];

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
          <h3 className="mb-2 font-bold">{t('dev.disclosures')}</h3>
          <ul className="space-y-1.5 text-[13px]">
            {DISCLOSURES.map((d) => (
              <li key={d} className="flex gap-2">
                <span className="text-rose-ink" aria-hidden>
                  ▸
                </span>
                {d}
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-4">
          <div className="arcade p-5">
            <h3 className="mb-2 font-bold">{t('dev.upstream')}</h3>
            <ul className="space-y-1.5 text-[13px]">
              {UPSTREAM.map((d) => (
                <li key={d} className="flex gap-2">
                  <span className="text-mint-ink" aria-hidden>
                    ▸
                  </span>
                  {d}
                </li>
              ))}
            </ul>
          </div>
          <div className="arcade p-5">
            <h3 className="mb-2 font-bold">OWASP</h3>
            <ul className="space-y-1.5 text-[13px]">
              {COMMUNITY.map((d) => (
                <li key={d} className="flex gap-2">
                  <span className="text-lilac-ink" aria-hidden>
                    ▸
                  </span>
                  {d}
                </li>
              ))}
            </ul>
          </div>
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

      <h2 className="mt-10 mb-4 font-display text-2xl font-bold">{t('dev.research')}</h2>
      <ul className="arcade divide-y-2 divide-line">
        {RESEARCH.map(([topic, venue]) => (
          <li key={topic} className="flex flex-wrap items-baseline justify-between gap-2 px-5 py-3 text-[13px]">
            <span>{topic}</span>
            {venue && <span className="chip bg-paper-2 text-[11px]">{venue}</span>}
          </li>
        ))}
      </ul>

      <h2 className="mt-10 mb-2 font-display text-2xl font-bold">{t('dev.maths')}</h2>
      <p className="mb-4 text-sm text-ink-soft">{t('dev.mathsSub')}</p>
      <div className="space-y-4">
        {NOTEBOOK.map((n, i) => (
          <article key={n.title} className="arcade p-5 md:p-6">
            <div className="mb-1 font-pixel text-[10px] text-ink-soft">
              {t('dev.note')} {i + 1}
            </div>
            <h3 className="font-display text-xl font-bold">{n.title}</h3>
            <p className="mt-3 text-[14px] leading-relaxed">
              <b>{t('dev.statement')}.</b> <Rich text={n.statement} />
            </p>
            <details className="mt-3 rounded-lg border-2 border-line bg-paper-2 p-3 text-[13.5px] leading-relaxed">
              <summary className="cursor-pointer font-bold">{t('dev.proof')}</summary>
              <p className="mt-2">
                <Rich text={n.proof} />
              </p>
            </details>
            <p className="mt-3 rounded-lg bg-mint p-3 text-[13px]">
              <b>{t('dev.why')}</b> <Rich text={n.why} />
            </p>
            <p className="mt-2 text-[11.5px] text-ink-soft">{n.cite}</p>
          </article>
        ))}
      </div>

      <p className="mt-10 text-[12px] text-ink-soft">
        {t('dev.openSource')}{' '}
        <a className="underline" href="https://github.com/Vishnu2707/pqc-arcade" target="_blank" rel="noreferrer">
          github.com/Vishnu2707/pqc-arcade
        </a>
      </p>
    </div>
  );
}
