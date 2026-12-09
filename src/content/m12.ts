import type { Module } from './types';

const m12: Module = {
  id: 'migration-engineering',
  title: 'Migration Engineering',
  color: 'peach',
  blurb: 'Inventory, crypto-agility, hybrids, HSMs and PKI, real deadlines, and a full plan for a fictional company.',
  lessons: [
    {
      id: 'inventory-cbom',
      title: 'Inventory and the CBOM',
      subtitle: 'You cannot migrate what you cannot find. Build a cryptographic bill of materials system by system.',
      minutes: 13,
      level: 'intermediate',
      scene: 'v2-cbom',
      learn: ['What a cryptographic inventory records', 'Where crypto hides in a typical company', 'What a CBOM is', 'How to classify what is at risk'],
      steps: [
        {
          label: 'Start',
          tag: 'setup',
          title: 'Meet Kestrel Freight',
          body: [
            'Kestrel Freight is a fictional logistics company: a web shop, a partner API, branch VPNs, admin SSH, a customer database, backups, code signing and a fleet of GPS trackers.',
            'Every one of these uses cryptography. Nobody has a full list. That is normal, and it is the first problem to fix.',
          ],
          s: { beat: 0 },
        },
        {
          label: 'Hidden',
          tag: 'concept',
          title: 'Crypto hides everywhere',
          body: [
            'Obvious places: TLS endpoints, VPNs, SSH. Less obvious: libraries inside applications, database encryption key wrapping, backup tools, firmware signing, smart cards, vendor appliances, SaaS integrations.',
            'Much of it is in products you buy. For those, the inventory entry is a question to the vendor.',
          ],
          s: { beat: 0 },
        },
        {
          label: 'Scan',
          tag: 'try',
          title: 'Scan the estate',
          body: [
            'Step to the scan beat. Each system now shows its main algorithm. Click any system to see its full record.',
            'Real scanning combines network scans (what do TLS and SSH endpoints offer), code and binary scans (which crypto libraries and calls), and configuration and certificate stores.',
          ],
          s: { beat: 1 },
        },
        {
          label: 'Record',
          tag: 'concept',
          title: 'What each record holds',
          body: [
            'For each use of cryptography: the algorithm and key size, what it protects (key exchange, signature, encryption), where it runs, which library or product provides it, who owns it, and how long the protected data or trust must last.',
            'The last field is what turns a list into a priority order.',
          ],
          s: { beat: 1 },
          note: {
            title: 'Example record',
            lines: [{ text: 'System: Branch VPN' }, { text: 'Algorithm: IKEv2, DH group 14' }, { text: 'Protects: key exchange for branch traffic' }, { text: 'Data life: 10 years', tone: 'warn' }],
          },
        },
        {
          label: 'CBOM',
          tag: 'concept',
          title: 'Cryptographic bill of materials',
          body: [
            'A **CBOM** records cryptographic assets in a machine-readable format, alongside a software bill of materials. The CycloneDX standard supports CBOMs covering algorithms, keys, certificates and protocols.',
            'A machine-readable inventory can be regenerated in CI and diffed between releases, so it does not go stale.',
          ],
          s: { beat: 1 },
        },
        {
          label: 'Classify',
          tag: 'concept',
          title: 'Quantum-vulnerable or not',
          body: [
            'Step on to classify. Public-key algorithms (RSA, Diffie-Hellman, ECDH, ECDSA, EdDSA) are broken by Shor’s algorithm and turn orange. Symmetric encryption like AES-256 stays green.',
            'Watch for hybrids of the two: the customer database uses AES, but its keys are wrapped with RSA. The wrap is the weak link.',
          ],
          s: { beat: 2 },
        },
        {
          label: 'Use',
          tag: 'insight',
          title: 'Key exchange versus signatures',
          body: [
            'Key exchange is exposed **today**: recorded traffic can be decrypted later. Signatures are exposed only once someone can forge them in real time, unless they protect something long-lived like firmware or root certificates.',
            'So the same "RSA" entry can be urgent in one place and relaxed in another.',
          ],
          scene: 'v2-hndl',
          s: { beat: 4, lane: 'both' },
        },
        {
          label: 'Owners',
          tag: 'warning',
          title: 'Every entry needs an owner',
          body: [
            'An inventory without owners is a report nobody acts on. Click the systems: each has a team or a vendor next to it.',
            'For vendor products, record the vendor’s post-quantum roadmap and the contract renewal date. Those dates often decide when you can migrate.',
          ],
          s: { beat: 2 },
        },
        {
          label: 'Keep it fresh',
          tag: 'try',
          title: 'Make it continuous',
          body: [
            'Run discovery on a schedule. Fail builds that introduce new quantum-vulnerable crypto without an exception. Re-check after every major vendor update.',
            'The inventory is also how you will measure progress for the next decade.',
          ],
          s: { beat: 2 },
        },
        {
          label: 'Guidance',
          tag: 'insight',
          title: 'What agencies ask for first',
          body: [
            'The UK NCSC’s timeline asks organisations to finish discovery and an initial plan by **2028**. The EU coordinated roadmap asks member states to start inventories and first steps by the end of **2026**.',
            'Inventory is step one everywhere.',
          ],
          s: { beat: 2 },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Find, record, classify, own',
          body: [
            'Inventory every use of cryptography, record algorithm, purpose, location, owner and data lifetime, and keep it machine-readable as a CBOM. Classify by quantum risk and by whether it protects key exchange or signatures.',
          ],
          s: { beat: 2 },
        },
      ],
      quiz: [
        { q: 'Which field turns an inventory into a priority list?', options: ['Algorithm name', 'How long the data or trust must last', 'Server hostname'], answer: 1, why: 'That is x in Mosca’s inequality.' },
        { q: 'A database uses AES-256 with keys wrapped by RSA-2048. What is quantum-vulnerable?', options: ['AES-256', 'The RSA key wrap', 'Neither'], answer: 1, why: 'Break the wrap and you get the AES keys.' },
        { q: 'What is a CBOM?', options: ['A machine-readable record of cryptographic assets', 'A type of certificate', 'A new algorithm'], answer: 0, why: 'CycloneDX supports it alongside SBOMs.' },
      ],
      next: 'Crypto-agility and hybrids',
      sources: [
        { label: 'CycloneDX: Cryptography Bill of Materials', url: 'https://cyclonedx.org/capabilities/cbom/' },
        { label: 'NCSC: timelines for migration to PQC', url: 'https://www.ncsc.gov.uk/guidance/pqc-migration-timelines' },
        { label: 'EU coordinated implementation roadmap', url: 'https://digital-strategy.ec.europa.eu/en/library/coordinated-implementation-roadmap-transition-post-quantum-cryptography' },
      ],
    },
    {
      id: 'agility-hybrid',
      title: 'Crypto-Agility, Hybrid or PQ-Only',
      subtitle: 'Design so the next algorithm change is a config change, and decide when to combine algorithms.',
      minutes: 12,
      level: 'intermediate',
      scene: 'v2-tls',
      learn: ['What crypto-agility means in practice', 'Why hybrids are used today', 'What hybrids cost', 'When PQ-only makes sense'],
      steps: [
        {
          label: 'Lesson',
          tag: 'setup',
          title: 'Migrations take years',
          body: [
            'Moving off SHA-1 and old TLS versions took the industry well over a decade. Hard-coded algorithms, fixed-size fields and protocols without negotiation made each step slow.',
            'Post-quantum migration is bigger. The goal is to make this one, and the next, cheaper.',
          ],
          s: { beat: 0, mode: 'classical' },
        },
        {
          label: 'Agility',
          tag: 'concept',
          title: 'What agility means',
          body: [
            '**Crypto-agility** is the ability to change algorithms without redesigning the system: algorithm choice in configuration, protocols that negotiate, identifiers instead of hard-coded sizes, and libraries behind a clean interface.',
            'TLS is agile: a browser and server agreed on X25519MLKEM768 just by adding a new group code.',
          ],
          s: { beat: 0, mode: 'hybrid' },
        },
        {
          label: 'Sizes',
          tag: 'warning',
          title: 'Hidden size limits',
          body: [
            'Agility breaks on assumptions: a database column sized for a 256-byte RSA signature, a 1-packet UDP message, a smart card with 2 KB free, a log line truncated at 1024 characters.',
            'Toggle **PQ certs** and look at the flight sizes. Any field sized for classical crypto needs checking.',
          ],
          s: { beat: 2, mode: 'hybrid', pqCerts: true },
        },
        {
          label: 'Hybrid',
          tag: 'concept',
          title: 'Hybrid: both at once',
          body: [
            'A **PQ/T hybrid** combines a post-quantum and a traditional algorithm so the result is secure if either one holds. X25519MLKEM768 is the hybrid key exchange deployed in TLS today.',
            'The traditional half is a hedge in case of an unexpected weakness, or a bug, in the newer post-quantum code.',
          ],
          s: { beat: 1, mode: 'hybrid' },
        },
        {
          label: 'Costs',
          tag: 'warning',
          title: 'Hybrids are not free',
          body: [
            'The UK NCSC notes that hybrid schemes are more complex to implement and maintain and less efficient. It also lists reasons you may still need them: interoperability during a phased rollout, implementation security, and protocol constraints.',
            'An example of a protocol constraint it gives: avoiding IP fragmentation in IKEv2.',
          ],
          s: { beat: 1, mode: 'hybrid' },
        },
        {
          label: 'PQ-only',
          tag: 'concept',
          title: 'PQ-only key exchange',
          body: [
            'Switch the scene to **PQ-only**. The IETF document for pure ML-KEM in TLS 1.3, draft-ietf-tls-mlkem, has been approved and is in the RFC Editor queue.',
            'PQ-only saves a few bytes and some complexity, and drops the classical hedge.',
          ],
          s: { beat: 1, mode: 'pq' },
        },
        {
          label: 'Signatures',
          tag: 'concept',
          title: 'Hybrid signatures',
          body: [
            'For certificates the IETF has standardised **composite ML-DSA** (RFC 10073): one certificate carries an ML-DSA key and a traditional key, and both signatures must verify.',
            'Plain ML-DSA certificates are defined separately in RFC 9881. Which one to use depends on your relying parties and policy.',
          ],
          scene: 'v2-pki',
          s: { beat: 4, alg: 'mldsa44' },
        },
        {
          label: 'Combiner',
          tag: 'insight',
          title: 'How to combine matters',
          body: [
            'A hybrid is only as good as the way it combines secrets. TLS concatenates the two secrets and feeds them into its key schedule with the transcript. IKEv2 chains each exchange into the next key.',
            'Do not invent your own combiner. Use one from a standard.',
          ],
          s: { beat: 1, mode: 'hybrid' },
        },
        {
          label: 'Decide',
          tag: 'try',
          title: 'A simple rule set',
          body: [
            'Key exchange on the internet today: hybrid, as browsers and CDNs do. Internal systems you fully control: follow your regulator’s profile, hybrid or PQ-only. Signatures: plan per use case, since certificate size and ecosystem support vary.',
          ],
          s: { beat: 4, mode: 'hybrid' },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Agile first, then choose',
          body: [
            'Build agility: negotiation, config-driven algorithms and no hidden size limits. Use hybrids where interoperability or the hedge matters, and PQ-only where policy and maturity allow. Always use standard combiners.',
          ],
          s: { beat: 4, mode: 'hybrid' },
        },
      ],
      quiz: [
        { q: 'What makes a system crypto-agile?', options: ['Using the newest algorithm', 'Being able to change algorithms through configuration and negotiation', 'Encrypting twice'], answer: 1, why: 'Agility is about the cost of change.' },
        { q: 'According to the NCSC, what is a cost of hybrid schemes?', options: ['They are weaker', 'More complexity and lower efficiency', 'They are banned'], answer: 1, why: 'It lists reasons you may still need them.' },
        { q: 'What does a composite ML-DSA certificate require?', options: ['Only the ML-DSA signature', 'Both component signatures to verify', 'Either signature'], answer: 1, why: 'Breaking it requires breaking both.' },
      ],
      next: 'HSMs and PKI',
      sources: [
        { label: 'NCSC: next steps in preparing for PQC', url: 'https://www.ncsc.gov.uk/whitepaper/next-steps-preparing-for-post-quantum-cryptography' },
        { label: 'draft-ietf-tls-mlkem', url: 'https://datatracker.ietf.org/doc/draft-ietf-tls-mlkem/' },
        { label: 'RFC 10073: composite ML-DSA for X.509', url: 'https://datatracker.ietf.org/doc/rfc10073/' },
        { label: 'RFC 9881: ML-DSA in X.509', url: 'https://datatracker.ietf.org/doc/rfc9881/' },
      ],
    },
    {
      id: 'hsm-pki',
      title: 'HSMs and PKI Planning',
      subtitle: 'Roots of trust live for decades. Plan keys, firmware, certificates and devices together.',
      minutes: 13,
      level: 'advanced',
      scene: 'v2-hsm',
      learn: ['Why HSMs are on the critical path', 'How to plan a post-quantum CA hierarchy', 'What the IETF has standardised for X.509', 'How to handle devices already in the field'],
      steps: [
        {
          label: 'Root',
          tag: 'setup',
          title: 'Keys that outlive projects',
          body: [
            'Root CA keys, code-signing keys and device identity keys can be trusted for 10 to 25 years. A signature made today may still need to verify in 2040.',
            'These keys live in **HSMs**, so the HSMs have to support post-quantum algorithms first.',
          ],
          s: { beat: 1, alg: 'mldsa65' },
        },
        {
          label: 'Firmware',
          tag: 'concept',
          title: 'HSM firmware comes first',
          body: [
            'Ask each HSM vendor which post-quantum algorithms are supported, in which firmware, and with which FIPS 140-3 validation status. Upgrading HSM firmware in a regulated environment can take a year.',
            'This is often the longest lead-time item in the whole plan.',
          ],
          s: { beat: 1, alg: 'mldsa65' },
        },
        {
          label: 'Entropy',
          tag: 'concept',
          title: 'Keys made inside',
          body: [
            'Play the scene: entropy flows from the QRNG into the HSM, keys are generated inside, and only public keys leave. Turn on **Export probe** to see the HSM refuse to release a private key.',
            'Post-quantum private keys are bigger but the rule is the same: they never leave the module in the clear.',
          ],
          s: { beat: 1, alg: 'mldsa65', probe: true },
        },
        {
          label: 'X.509',
          tag: 'concept',
          title: 'The certificate formats exist',
          body: [
            'The IETF LAMPS working group has published X.509 identifiers for ML-DSA (RFC 9881), SLH-DSA (RFC 9909) and ML-KEM (RFC 9935), plus composite ML-DSA (RFC 10073).',
            'Formats are no longer the blocker. Software and device support is.',
          ],
          scene: 'v2-pki',
          s: { beat: 0, alg: 'mldsa65' },
        },
        {
          label: 'Hierarchy',
          tag: 'concept',
          title: 'Plan a parallel hierarchy',
          body: [
            'A common plan: stand up a new post-quantum root and intermediates alongside the existing ones, and issue dual or composite certificates while relying parties catch up.',
            'Pick algorithms per tier: a conservative choice like SLH-DSA or ML-DSA-87 for a root that signs rarely, ML-DSA-65 or -44 for issuing CAs.',
          ],
          scene: 'v2-pki',
          s: { beat: 4, alg: 'mldsa65' },
        },
        {
          label: 'Root size',
          tag: 'insight',
          title: 'Roots can afford big signatures',
          body: [
            'A root key signs a handful of intermediates in its lifetime, and its signature is checked against a trust store, not sent in every handshake. A large, slow but very conservative scheme costs little there.',
            'Leaf and intermediate signatures travel in every handshake, so size matters more lower down.',
          ],
          scene: 'v2-pki',
          s: { beat: 4, alg: 'slh128s' },
        },
        {
          label: 'Devices',
          tag: 'warning',
          title: 'Devices already in the field',
          body: [
            'Trackers and routers verify firmware with a public key burned in at the factory. If that key is ECDSA, a future forger could push malicious updates. Devices need a way to accept a new post-quantum verification key, signed by the old one, while the old one is still safe.',
            'Devices without that path will need replacing. Count them now.',
          ],
          scene: 'v2-iot',
          s: { beat: 2, alg: 'mldsa44', ram: 32, kbps: 20 },
        },
        {
          label: 'Tamper',
          tag: 'try',
          title: 'Verify before install',
          body: [
            'Turn on **Tamper** and play. The update’s signature fails and the device keeps its current firmware. That check is only as strong as the signature algorithm behind it.',
          ],
          s: { beat: 4, alg: 'mldsa65', tamper: true },
        },
        {
          label: 'Stateful',
          tag: 'concept',
          title: 'LMS and XMSS for firmware',
          body: [
            'For firmware signing with a single, well-guarded signer, the stateful schemes LMS and XMSS are an option today, under SP 800-208 and its hardware module rules. The implementation security module covers the state handling they need.',
          ],
          s: { beat: 3, alg: 'slh128s' },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Start with the roots',
          body: [
            'HSM firmware and validation are long-lead items. X.509 formats for ML-DSA, SLH-DSA, ML-KEM and composites are standardised. Build a parallel post-quantum hierarchy, give field devices a key-rollover path, and count the ones that cannot be updated.',
          ],
          scene: 'v2-pki',
          s: { beat: 4, alg: 'mldsa65' },
        },
      ],
      quiz: [
        { q: 'Why is HSM firmware often the longest lead-time item?', options: ['HSMs are slow', 'PQ support needs vendor firmware and validation before keys can be made', 'HSMs cannot store big keys'], answer: 1, why: 'Root keys must be generated inside supporting HSMs.' },
        { q: 'Which RFC defines ML-DSA identifiers for X.509?', options: ['RFC 9881', 'RFC 8446', 'RFC 9000'], answer: 0, why: 'RFC 9909 covers SLH-DSA, RFC 9935 ML-KEM.' },
        { q: 'Why can a root CA use a large signature scheme?', options: ['Roots are never checked', 'Root signatures are rare and not sent in every handshake', 'Large signatures are faster'], answer: 1, why: 'Size matters most at leaf and intermediate level.' },
      ],
      next: 'Deadlines and Mosca',
      sources: [
        { label: 'RFC 9881: ML-DSA in X.509', url: 'https://datatracker.ietf.org/doc/rfc9881/' },
        { label: 'RFC 9909: SLH-DSA in X.509', url: 'https://datatracker.ietf.org/doc/rfc9909/' },
        { label: 'RFC 9935: ML-KEM in X.509', url: 'https://datatracker.ietf.org/doc/rfc9935/' },
        { label: 'NIST SP 800-208', url: 'https://csrc.nist.gov/pubs/sp/800/208/final' },
      ],
    },
    {
      id: 'deadlines-mosca',
      title: 'Deadlines and Mosca’s Inequality',
      subtitle: 'What NIST, the UK, the EU and the US government actually require, and how to rank your own systems.',
      minutes: 12,
      level: 'intermediate',
      scene: 'v2-cbom',
      learn: ['What NIST IR 8547 says', 'The UK and EU timelines', 'The US federal requirement', 'How to apply Mosca’s inequality'],
      steps: [
        {
          label: 'Why dates',
          tag: 'setup',
          title: 'Deadlines move budgets',
          body: [
            'Nobody knows when a cryptographically relevant quantum computer will exist. Regulators set dates anyway, because migrations take a decade and need to start before the threat is certain.',
            'Check every date at its source. Secondary summaries often get them wrong.',
          ],
          s: { beat: 2, z: 12 },
        },
        {
          label: 'NIST',
          tag: 'concept',
          title: 'NIST IR 8547',
          body: [
            'NIST IR 8547, finalised in October 2026, sets the transition for US federal systems: quantum-vulnerable public-key algorithms such as RSA, ECDSA, EdDSA, DH and ECDH are **deprecated after 2030** and **disallowed after 2035**.',
            '"Deprecated" means use is allowed but carries risk. "Disallowed" means it may not be used.',
          ],
          s: { beat: 2, z: 12 },
          stats: [
            { label: 'Deprecated', value: 'after 2030', tone: 'warn' },
            { label: 'Disallowed', value: 'after 2035', tone: 'bad' },
          ],
        },
        {
          label: 'OMB',
          tag: 'concept',
          title: 'US federal agencies',
          body: [
            'OMB memorandum M-26-15 tells agencies to use post-quantum key establishment on their most sensitive systems by **31 December 2030**, and post-quantum signatures by **31 December 2031**.',
          ],
          s: { beat: 2, z: 12 },
        },
        {
          label: 'UK',
          tag: 'concept',
          title: 'UK NCSC timeline',
          body: [
            'The NCSC’s timeline (March 2025) has three milestones: by **2028**, finish discovery and assessment and build an initial plan. By **2031**, complete the highest-priority migrations. By **2035**, complete migration of all systems.',
          ],
          s: { beat: 3, z: 12 },
          stats: [
            { label: '2028', value: 'discover, plan' },
            { label: '2031', value: 'priority done' },
            { label: '2035', value: 'all done' },
          ],
        },
        {
          label: 'EU',
          tag: 'concept',
          title: 'EU coordinated roadmap',
          body: [
            'The EU roadmap (June 2025) asks member states to start the transition by the end of **2026**, move high-risk use cases by the end of **2030**, and medium-risk use cases by **2035**.',
          ],
          s: { beat: 3, z: 12 },
        },
        {
          label: 'Mosca',
          tag: 'concept',
          title: 'Mosca’s inequality',
          body: [
            'Michele Mosca’s rule: let **x** be how long data must stay secret, **y** how long migration takes, and **z** how long until a CRQC exists. If $x + y > z$, data you send before migrating will still matter when it can be broken.',
            'In the scene, the bars under each system show x (blue) and y (orange). The red line is z.',
          ],
          s: { beat: 3, z: 12 },
        },
        {
          label: 'Slide z',
          tag: 'try',
          title: 'Move the threat date',
          body: [
            'Drag **z** down to 8 and watch more systems go red. Drag it up to 25 and most turn yellow.',
            'You do not need to know z. Use a range. Anything red at a pessimistic z deserves attention now.',
          ],
          s: { beat: 3, z: 8 },
        },
        {
          label: 'Signatures',
          tag: 'insight',
          title: 'Signatures use a different clock',
          body: [
            'For signatures, x is how long the signed object must be trusted: a firmware image in a 12-year device, a root certificate. Key exchange is threatened by recording now. Signatures are threatened when forgery is possible during their lifetime.',
          ],
          s: { beat: 3, z: 12 },
          deeper: [
            {
              title: 'Two inequalities',
              body: [
                'Confidentiality: $x_{\\text{secret}} + y > z$ means act now, because recording starts today.',
                'Authenticity: the risk is $t_{\\text{now}} + y + x_{\\text{trust}} > t_{\\text{now}} + z$ for objects that must be trusted for $x_{\\text{trust}}$ after deployment. Same shape, different meaning of x.',
              ],
            },
          ],
        },
        {
          label: 'Rank',
          tag: 'try',
          title: 'Rank Kestrel’s systems',
          body: [
            'Step to the waves beat. Systems where $x + y > z$ and key exchange is at stake go into wave 1. Long-lived signatures go in wave 2. Everything else is wave 3.',
            'Click a system to see its numbers.',
          ],
          s: { beat: 4, z: 12 },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Dates plus your own maths',
          body: [
            'NIST: deprecated after 2030, disallowed after 2035. NCSC: plan by 2028, priority by 2031, done by 2035. EU: start by end 2026, high-risk by end 2030. US agencies: PQ key establishment for sensitive systems by end 2030. Use Mosca to rank your own systems inside those dates.',
          ],
          s: { beat: 4, z: 12 },
        },
      ],
      quiz: [
        { q: 'Under NIST IR 8547, when are quantum-vulnerable algorithms disallowed?', options: ['After 2030', 'After 2035', 'After 2040'], answer: 1, why: 'They are deprecated after 2030.' },
        { q: 'What does the NCSC ask organisations to finish by 2028?', options: ['Full migration', 'Discovery and an initial plan', 'Nothing'], answer: 1, why: 'Priority migrations by 2031, all by 2035.' },
        { q: 'Data must stay secret 10 years, migration takes 4, a CRQC may come in 12. Act now?', options: ['Yes, 10 + 4 > 12', 'No'], answer: 0, why: 'x + y > z.' },
      ],
      next: 'A migration plan',
      sources: [
        { label: 'NIST IR 8547', url: 'https://csrc.nist.gov/pubs/ir/8547/final' },
        { label: 'NCSC: timelines for migration to PQC', url: 'https://www.ncsc.gov.uk/guidance/pqc-migration-timelines' },
        { label: 'EU coordinated implementation roadmap', url: 'https://digital-strategy.ec.europa.eu/en/library/coordinated-implementation-roadmap-transition-post-quantum-cryptography' },
      ],
    },
    {
      id: 'migration-plan',
      title: 'A Migration Plan for Kestrel Freight',
      subtitle: 'Put it all together: inventory, priorities, waves, owners, dates and how to measure progress.',
      minutes: 14,
      level: 'advanced',
      scene: 'v2-cbom',
      learn: ['How to turn an inventory into waves', 'What goes in each wave for a real company', 'Which risks to plan for', 'How to track progress'],
      steps: [
        {
          label: 'Brief',
          tag: 'setup',
          title: 'The brief',
          body: [
            'Kestrel Freight’s board asks for a post-quantum plan aligned with the UK NCSC timeline: plan by 2028, priority systems by 2031, everything by 2035.',
            'You have the inventory from earlier. Assume a pessimistic z of 10 years for planning.',
          ],
          s: { beat: 0, z: 10 },
        },
        {
          label: 'Map',
          tag: 'try',
          title: 'Look at the whole estate',
          body: [
            'Step through scan and classify. Seven systems use quantum-vulnerable public-key crypto. The customer database’s AES encryption is fine, but its backups wrap keys with RSA.',
          ],
          s: { beat: 2, z: 10 },
        },
        {
          label: 'Rank',
          tag: 'concept',
          title: 'Run Mosca',
          body: [
            'With z = 10, the branch VPN (x = 10), backups (x = 15) and partner API (x = 7, y = 4) fail $x + y > z$ for key exchange. These carry data that must stay secret a long time.',
            'Code signing and trackers fail too, but they are signatures.',
          ],
          s: { beat: 3, z: 10 },
        },
        {
          label: 'Wave 1',
          tag: 'concept',
          title: 'Wave 1: stop the harvest',
          body: [
            'Turn on hybrid key exchange where recorded traffic matters: the VPN (IKEv2 with an ML-KEM additional key exchange), the partner API (TLS with X25519MLKEM768), and backup key wrapping (ML-KEM based).',
            'Most of this is configuration plus library and firmware upgrades.',
          ],
          s: { beat: 4, z: 10 },
        },
        {
          label: 'Quick wins',
          tag: 'insight',
          title: 'Free wins along the way',
          body: [
            'The web shop sits behind a CDN that already offers hybrid TLS. Admin SSH needs OpenSSH 10.0 or later on both ends to get mlkem768x25519-sha256 by default.',
            'Low effort, real protection. Do these in the first quarter.',
          ],
          scene: 'v2-tls',
          s: { beat: 4, mode: 'hybrid' },
        },
        {
          label: 'Wave 2',
          tag: 'concept',
          title: 'Wave 2: long-lived signatures',
          body: [
            'Code signing and tracker firmware. Upgrade HSM firmware, create post-quantum signing keys, and ship a firmware update that installs a new ML-DSA or LMS verification key, signed with the current ECDSA key while it is still trustworthy.',
            'Trackers that cannot take the update go on a replacement schedule.',
          ],
          scene: 'v2-iot',
          s: { beat: 2, alg: 'mldsa44', ram: 32, kbps: 20 },
        },
        {
          label: 'Wave 3',
          tag: 'concept',
          title: 'Wave 3: everything else',
          body: [
            'Web PKI certificates, internal mTLS certificates, SSH host keys and the long tail. Many of these depend on vendors and browsers moving first. Track them, and move as support arrives.',
          ],
          s: { beat: 4, z: 10 },
        },
        {
          label: 'Risks',
          tag: 'warning',
          title: 'Plan for what will go wrong',
          body: [
            'Middleboxes that choke on larger handshakes, UDP fragmentation on VPN links, HSM firmware delays, vendors with no roadmap, devices that cannot be updated. Each needs a test, a fallback and an owner.',
          ],
          scene: 'v2-sdwan',
          s: { beat: 0, inInit: true, level: '1024' },
        },
        {
          label: 'Measure',
          tag: 'concept',
          title: 'Measure progress',
          body: [
            'Report a few numbers each quarter: share of external TLS connections using hybrid key exchange, share of VPN tunnels with an ML-KEM exchange, number of quantum-vulnerable signing keys left, devices without an update path.',
            'The CBOM, regenerated in CI, is where these numbers come from.',
          ],
          s: { beat: 4, z: 10 },
        },
        {
          label: 'Timeline',
          tag: 'concept',
          title: 'Fit it to the dates',
          body: [
            'Wave 1 done well before 2031. Wave 2 keys created early, rollout through 2031. Wave 3 complete by 2035. Re-run Mosca every year with new estimates and adjust.',
          ],
          s: { beat: 4, z: 10 },
          note: {
            title: 'Kestrel plan',
            lines: [{ text: '2026 to 2028: inventory, wave 1, HSM upgrades' }, { text: '2028 to 2031: wave 2, tracker key rollover', tone: 'warn' }, { text: '2031 to 2035: wave 3, retire classical keys', tone: 'good' }],
          },
        },
        {
          label: 'Agility',
          tag: 'insight',
          title: 'Leave it agile',
          body: [
            'Every change in the plan should leave the system easier to change again: algorithm in config, sizes not hard-coded, vendor contracts that require updates. HQC or a successor might be needed one day.',
          ],
          s: { beat: 4, z: 10 },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'A plan the board can track',
          body: [
            'Inventory, rank with Mosca, then three waves: stop the harvest, protect long-lived signatures, then the long tail. Name owners and risks, measure quarterly from the CBOM, and fit it to the NCSC dates.',
          ],
          s: { beat: 4, z: 10 },
        },
      ],
      quiz: [
        { q: 'What goes in wave 1?', options: ['Web certificates', 'Key exchange for data that must stay secret a long time', 'Password hashing'], answer: 1, why: 'Recorded traffic is the threat today.' },
        { q: 'How can field devices move to a new PQ verification key?', options: ['They cannot', 'A firmware update signed with the current key installs the new one', 'By rebooting'], answer: 1, why: 'Do it while the current key is still trustworthy.' },
        { q: 'Where should progress numbers come from?', options: ['Manual surveys', 'The CBOM regenerated in CI', 'Vendor marketing'], answer: 1, why: 'A machine-readable inventory gives repeatable numbers.' },
      ],
      next: 'The quantum toolbox',
      sources: [
        { label: 'NCSC: timelines for migration to PQC', url: 'https://www.ncsc.gov.uk/guidance/pqc-migration-timelines' },
        { label: 'NIST IR 8547', url: 'https://csrc.nist.gov/pubs/ir/8547/final' },
        { label: 'RFC 9370: multiple key exchanges in IKEv2', url: 'https://www.rfc-editor.org/info/rfc9370' },
      ],
    },
  ],
};

export default m12;
