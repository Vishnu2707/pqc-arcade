import type { Module } from './types';

const m13: Module = {
  id: 'quantum-toolbox',
  title: 'PQC and the Quantum Toolbox',
  color: 'mint',
  blurb: 'QKD, quantum random numbers and what a code-breaking quantum computer would really need.',
  lessons: [
    {
      id: 'qkd-basics',
      title: 'How QKD Works',
      subtitle: 'Send single photons, compare notes, and catch an eavesdropper by the errors she leaves behind.',
      minutes: 12,
      level: 'intermediate',
      scene: 'v2-qkd',
      learn: ['How the BB84 protocol works', 'Why measuring disturbs the photons', 'How errors reveal an eavesdropper', 'Why distance is a problem'],
      steps: [
        {
          label: 'Idea',
          tag: 'setup',
          title: 'Physics instead of maths',
          body: [
            'PQC protects keys with problems believed hard to solve. **Quantum key distribution** (QKD) takes a different route: it uses the physics of single photons so that eavesdropping leaves a detectable trace.',
            'The best-known protocol is **BB84**, published by Bennett and Brassard in 1984.',
          ],
          s: { beat: 0 },
        },
        {
          label: 'Send',
          tag: 'concept',
          title: 'Alice picks bits and bases',
          body: [
            'For each photon, Alice picks a random bit and a random basis: **+** (vertical or horizontal) or **×** (the two diagonals). She sends one photon polarised to encode that bit in that basis.',
            'Look at the first two rows of the table.',
          ],
          s: { beat: 0 },
        },
        {
          label: 'Measure',
          tag: 'concept',
          title: 'Bob guesses a basis',
          body: [
            'Bob does not know Alice’s bases, so he picks his own at random for each photon. If he picks the same basis, he reads Alice’s bit correctly. If not, his result is a coin flip.',
          ],
          s: { beat: 1 },
        },
        {
          label: 'Sift',
          tag: 'concept',
          title: 'Sifting',
          body: [
            'Over an ordinary, public channel, Alice and Bob tell each other which **bases** they used, not the bits. They keep only positions where the bases matched, about half. These become the raw key.',
            'Faded columns in the scene are thrown away.',
          ],
          s: { beat: 2 },
        },
        {
          label: 'Eve',
          tag: 'warning',
          title: 'Eve has to guess too',
          body: [
            'Turn on **Eve on the fibre**. To learn a bit, Eve must measure the photon, and she also has to guess the basis. When she guesses wrong she sends Bob a photon in the wrong basis.',
            'Measuring changes the photon. She cannot copy an unknown quantum state and pass the original along.',
          ],
          s: { beat: 2, eve: true },
        },
        {
          label: 'Errors',
          tag: 'concept',
          title: 'Errors give her away',
          body: [
            'Alice and Bob publicly compare a sample of their kept bits. With no Eve, they match apart from equipment noise. With an intercept-resend Eve, about **25%** of kept bits disagree.',
            'If the error rate is too high, they discard the key and try again.',
          ],
          s: { beat: 3, eve: true },
          deeper: [
            {
              title: 'Where 25% comes from',
              body: [
                'Eve picks the wrong basis with probability $\\tfrac12$. Then Bob, measuring in Alice’s basis, gets a random result, wrong with probability $\\tfrac12$. So the error rate on kept bits is $\\tfrac12 \\cdot \\tfrac12 = \\tfrac14$.',
              ],
            },
          ],
        },
        {
          label: 'Clean up',
          tag: 'concept',
          title: 'Error correction and privacy amplification',
          body: [
            'Even without Eve, a few bits differ. Alice and Bob run **error correction** over the public channel, then **privacy amplification**: hashing the key down so any partial knowledge Eve has becomes useless.',
          ],
          s: { beat: 3 },
        },
        {
          label: 'Auth',
          tag: 'warning',
          title: 'The catch: authentication',
          body: [
            'All the public talk about bases and errors must be **authenticated**. Otherwise Eve sits in the middle and runs QKD separately with each side. QKD itself provides no authentication.',
            'So QKD still needs a pre-shared key or a signature scheme, and for a quantum-safe system that means symmetric keys or PQC.',
          ],
          s: { beat: 4 },
        },
        {
          label: 'Distance',
          tag: 'warning',
          title: 'Photons fade',
          body: [
            'Telecom fibre loses about 0.2 dB per kilometre. Slide **km** up and watch the arriving fraction collapse. Photons cannot be amplified without destroying the quantum state.',
            'Long links are built from **trusted relays** that receive the key, then forward it on a new hop. Turn one on: it holds the key in the clear.',
          ],
          s: { beat: 5, km: 300, relay: true },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Detect, do not prevent',
          body: [
            'BB84 lets Alice and Bob detect an eavesdropper through errors, then distil a shared key. It needs single-photon hardware, an authenticated classical channel, and trusted relays over long distances.',
          ],
          s: { beat: 5, relay: true },
        },
      ],
      quiz: [
        { q: 'In BB84, what do Alice and Bob reveal publicly during sifting?', options: ['Their bits', 'Their bases', 'Their keys'], answer: 1, why: 'Revealing bits would leak the key.' },
        { q: 'What error rate does an intercept-resend eavesdropper cause on kept bits?', options: ['About 1%', 'About 25%', '50%'], answer: 1, why: '½ wrong basis × ½ wrong result.' },
        { q: 'Does QKD authenticate the two parties?', options: ['Yes', 'No, it needs separate authentication'], answer: 1, why: 'Without it, a man in the middle works.' },
      ],
      next: 'QKD or PQC?',
      sources: [
        { label: 'NCSC: quantum networking technologies', url: 'https://www.ncsc.gov.uk/whitepaper/quantum-networking-technologies' },
      ],
    },
    {
      id: 'qkd-vs-pqc',
      title: 'QKD or PQC?',
      subtitle: 'What each one solves, what each needs, and what security agencies recommend.',
      minutes: 11,
      level: 'intermediate',
      scene: 'v2-qkd',
      learn: ['What problem each technology solves', 'Practical limits of QKD', 'The UK NCSC position', 'Where QKD can still fit'],
      steps: [
        {
          label: 'Same goal',
          tag: 'setup',
          title: 'Both protect keys from quantum attack',
          body: [
            'PQC and QKD both aim to let two parties agree a key that a quantum computer cannot recover. They get there in very different ways.',
            'PQC is software running over any network. QKD is dedicated optical hardware on dedicated links.',
          ],
          s: { beat: 0 },
        },
        {
          label: 'PQC',
          tag: 'concept',
          title: 'What PQC gives you',
          body: [
            'Key exchange and signatures, over the internet, through existing protocols like TLS and SSH, as a software update. It covers authentication too.',
            'Its security rests on maths problems believed hard. That is the same kind of assumption all public-key crypto has always made.',
          ],
          scene: 'v2-tls',
          s: { beat: 4, mode: 'hybrid' },
        },
        {
          label: 'QKD',
          tag: 'concept',
          title: 'What QKD gives you',
          body: [
            'Key agreement whose security in theory rests on physics, plus detection of eavesdropping on the link. No signatures, no authentication.',
          ],
          s: { beat: 3, eve: true },
        },
        {
          label: 'Limits',
          tag: 'warning',
          title: 'Practical limits',
          body: [
            'Point-to-point fibre or free-space links, limited distance, trusted relays that see the keys, special hardware at each end, and no way to run it over today’s internet routing.',
            'The physics is sound, but real devices have been attacked through their imperfections.',
          ],
          s: { beat: 5, km: 200, relay: true },
        },
        {
          label: 'Hardware',
          tag: 'warning',
          title: 'Implementations are the weak spot',
          body: [
            'The NCSC notes that making QKD implementations secure against sophisticated attackers is much harder when quantum and classical parts are combined with existing network infrastructure.',
            'Security proofs cover an ideal protocol. Detectors, lasers and timing in a real box do not always match the model.',
          ],
          s: { beat: 4 },
        },
        {
          label: 'NCSC',
          tag: 'concept',
          title: 'The UK NCSC position',
          body: [
            'In its 2025 white paper, the NCSC states that it **will not support the use of QKD for government or military applications**, and that PQC is the best mitigation to the threat from quantum computers.',
            'For other sectors, it recommends that QKD should not be solely relied upon for generating and distributing keys.',
          ],
          s: { beat: 4 },
          stats: [{ label: 'Primary mitigation', value: 'PQC', tone: 'good' }],
        },
        {
          label: 'Auth',
          tag: 'insight',
          title: 'Authentication needs PQC anyway',
          body: [
            'The NCSC also points out that QKD provides no authentication, so a QKD system needs either PQC or pre-shared symmetric keys to authenticate. PQC is needed in nearly every design.',
          ],
          s: { beat: 4 },
        },
        {
          label: 'Fit',
          tag: 'concept',
          title: 'Where QKD can fit',
          body: [
            'Controlled environments with short, fixed links and pre-shared keys for authentication, where an organisation wants an extra, independent layer and accepts the cost and complexity.',
            'In those cases, combine it with PQC rather than replacing PQC.',
          ],
          s: { beat: 2 },
        },
        {
          label: 'Compare',
          tag: 'try',
          title: 'Side by side',
          body: [
            'Turn on Eve and a relay in the QKD scene, then think about the TLS scene: which one could you deploy to a million phones next month?',
          ],
          note: {
            title: 'Quick comparison',
            lines: [{ text: 'PQC: software, any network, signatures too', tone: 'good' }, { text: 'QKD: special hardware, short links, keys only', tone: 'warn' }, { text: 'QKD needs PQC or pre-shared keys to authenticate' }],
          },
          s: { beat: 5, eve: true, relay: true },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'PQC first',
          body: [
            'QKD detects eavesdropping using physics but needs special hardware, short links, trusted relays and separate authentication. The UK NCSC recommends PQC as the primary mitigation and will not support QKD for government or military use.',
          ],
          s: { beat: 5, relay: true },
        },
      ],
      quiz: [
        { q: 'What is the UK NCSC’s primary recommended mitigation against quantum attack?', options: ['QKD', 'PQC', 'Longer RSA keys'], answer: 1, why: 'It will not support QKD for government or military use.' },
        { q: 'Why does a QKD system usually still need PQC?', options: ['To speed it up', 'QKD has no authentication', 'To store keys'], answer: 1, why: 'Or pre-shared symmetric keys.' },
        { q: 'What does a trusted relay in a long QKD link see?', options: ['Nothing', 'The key in the clear', 'Only errors'], answer: 1, why: 'It decrypts and re-sends the key.' },
      ],
      next: 'Quantum random numbers',
      sources: [
        { label: 'NCSC: quantum networking technologies', url: 'https://www.ncsc.gov.uk/whitepaper/quantum-networking-technologies' },
      ],
    },
    {
      id: 'qrng',
      title: 'Quantum Random Number Generators',
      subtitle: 'Randomness from quantum measurement: what it adds, what it does not, and how it plugs in.',
      minutes: 10,
      level: 'beginner',
      scene: 'v2-hsm',
      learn: ['What a QRNG measures', 'How it fits into an RBG', 'What QRNGs do and do not change', 'How to evaluate one'],
      steps: [
        {
          label: 'Need',
          tag: 'setup',
          title: 'Every key starts as random bits',
          body: [
            'ML-KEM, ML-DSA and SLH-DSA keys all come from random seeds. If the seed is guessable, the key is too. Randomness is the foundation under every algorithm in this course.',
          ],
          s: { beat: 0, alg: 'mldsa65' },
        },
        {
          label: 'Classical',
          tag: 'concept',
          title: 'Classical entropy sources',
          body: [
            'Computers gather entropy from physical noise: thermal noise in circuits, jitter between clocks. Modern CPUs include hardware sources. This raw noise is tested and fed into a DRBG.',
            'The NCSC notes that classical RNGs have met these needs for many years and continue to do so.',
          ],
          s: { beat: 0, alg: 'mldsa65' },
        },
        {
          label: 'Quantum',
          tag: 'concept',
          title: 'What a QRNG measures',
          body: [
            'A QRNG measures a quantum process whose outcome is unpredictable in principle: for example, which way a photon goes at a beam splitter, or vacuum fluctuations of light.',
            'Play the scene: the QRNG feeds entropy into the HSM, which generates keys inside.',
          ],
          s: { beat: 0, alg: 'mldsa65' },
        },
        {
          label: 'Same pipeline',
          tag: 'concept',
          title: 'It plugs into the same pipeline',
          body: [
            'A QRNG is an **entropy source**. Its raw output still needs health tests and conditioning, and still feeds a DRBG, as described in NIST SP 800-90B and SP 800-90C.',
            'Real hardware has bias and drift, quantum or not.',
          ],
          s: { beat: 1, alg: 'mldsa65' },
        },
        {
          label: 'Not PQC',
          tag: 'warning',
          title: 'A QRNG does not make crypto quantum-safe',
          body: [
            'An RSA key generated from perfect quantum randomness is still broken by Shor’s algorithm. Quantum-safe comes from the algorithm. Good randomness is necessary, but it is not the same thing.',
          ],
          s: { beat: 1, alg: 'mldsa65' },
        },
        {
          label: 'Benefits',
          tag: 'insight',
          title: 'What QRNGs might add',
          body: [
            'The NCSC highlights possible benefits: quantum sources can in theory produce entropy at much higher rates, and precise modelling of the quantum components may allow fast detection when a source degrades.',
            'It wants research to focus on assurance of the raw source and its integration into engineered devices.',
          ],
          s: { beat: 1, alg: 'mldsa65' },
        },
        {
          label: 'Evaluate',
          tag: 'try',
          title: 'Questions to ask a vendor',
          body: [
            'Has the entropy source been assessed against SP 800-90B? What health tests run, and what happens on failure? How is the output conditioned? Which DRBG does it feed? Is it inside the security boundary of a validated module?',
          ],
          s: { beat: 2, alg: 'mldsa65' },
        },
        {
          label: 'Placement',
          tag: 'concept',
          title: 'Where it sits',
          body: [
            'In an HSM or appliance, the QRNG belongs inside the tamper-resistant boundary, next to the DRBG. Random numbers sent over a network from a remote QRNG become just another secret to protect in transit.',
          ],
          s: { beat: 1, alg: 'mldsa65', probe: true },
        },
        {
          label: 'Lesson',
          tag: 'insight',
          title: 'Failures are rarely the source',
          body: [
            'Most real randomness failures came from software: bad seeding, cloned VM state, removed entropy. A better source does not fix those. Good engineering around the source does.',
          ],
          s: { beat: 2, alg: 'mldsa65' },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'A source, not a solution',
          body: [
            'A QRNG is an entropy source based on quantum measurement. It needs the same testing, conditioning and DRBG as any other source, and it does not make public-key algorithms quantum-safe.',
          ],
          s: { beat: 4, alg: 'mldsa65' },
        },
      ],
      quiz: [
        { q: 'Does a QRNG make RSA quantum-safe?', options: ['Yes', 'No, Shor still breaks RSA'], answer: 1, why: 'Quantum safety comes from the algorithm.' },
        { q: 'Where does a QRNG fit in a random bit generator?', options: ['It replaces the DRBG', 'As the entropy source feeding a DRBG', 'Only in QKD'], answer: 1, why: 'Same structure as SP 800-90C.' },
        { q: 'What benefit does the NCSC mention for quantum sources?', options: ['Potentially higher generation rates', 'They need no testing', 'They are cheaper'], answer: 0, why: 'Also faster detection of degradation.' },
      ],
      next: 'What a CRQC needs',
      sources: [
        { label: 'NCSC: quantum networking technologies', url: 'https://www.ncsc.gov.uk/whitepaper/quantum-networking-technologies' },
        { label: 'NIST SP 800-90B', url: 'https://csrc.nist.gov/pubs/sp/800/90/b/final' },
        { label: 'NIST SP 800-90C', url: 'https://csrc.nist.gov/pubs/sp/800/90/c/final' },
      ],
    },
    {
      id: 'crqc-resources',
      title: 'What a CRQC Would Need',
      subtitle: 'Physical qubits, error rates, error correction and the published estimates for breaking RSA-2048.',
      minutes: 12,
      level: 'advanced',
      scene: 'v2-crqc',
      learn: ['Physical versus logical qubits', 'Why error rates matter as much as qubit counts', 'The 2019 and 2025 RSA-2048 estimates', 'How to read headlines about qubit counts'],
      steps: [
        {
          label: 'CRQC',
          tag: 'setup',
          title: 'A cryptographically relevant quantum computer',
          body: [
            'A **CRQC** is a quantum computer big and reliable enough to run Shor’s algorithm against real key sizes, like RSA-2048 or P-256.',
            'Headlines count qubits. What matters is how many, how good, and how fast.',
          ],
          s: { beat: 0 },
        },
        {
          label: 'Noise',
          tag: 'concept',
          title: 'Physical qubits are noisy',
          body: [
            'Every operation on a physical qubit has some chance of error. Shor’s algorithm for RSA-2048 needs billions of operations, so raw qubits fail long before the end.',
          ],
          s: { beat: 0 },
        },
        {
          label: 'Logical',
          tag: 'concept',
          title: 'Error correction builds logical qubits',
          body: [
            'Quantum error correction spreads one **logical qubit** across many physical ones and keeps fixing errors as they happen. The **surface code** is the leading approach.',
            'Step to the second beat and move the **gate error** slider. Below about 1% error, more physical qubits per logical one push the logical error down fast. Above it, they make things worse.',
          ],
          s: { beat: 1, errBp: 10 },
          deeper: [
            {
              title: 'The rule of thumb in the scene',
              body: [
                'A common approximation for the surface code is $p_L \\approx 0.1\\,(p/p_{th})^{(d+1)/2}$ with threshold $p_{th} \\approx 1\\%$ and code distance d, using about $2(d+1)^2$ physical qubits per logical qubit.',
                'At $p = 0.1\\%$, each step of 2 in d cuts $p_L$ by 10×. It is a rough guide, not a resource estimate.',
              ],
            },
          ],
        },
        {
          label: '2019',
          tag: 'concept',
          title: '2019: 20 million qubits, 8 hours',
          body: [
            'Gidney and Ekerå estimated in 2019 that RSA-2048 could be factored in about **8 hours** using **20 million** noisy qubits, under assumptions including a 0.1% gate error rate.',
          ],
          s: { beat: 2 },
        },
        {
          label: '2025',
          tag: 'warning',
          title: '2025: under a million, under a week',
          body: [
            'In May 2025 Gidney published a new estimate: RSA-2048 in **less than a week** with **fewer than one million** noisy qubits. It assumes a 0.1% gate error rate, a 1 µs surface code cycle and a 10 µs control reaction time.',
            'Better algorithms and error-correction tricks cut the qubit count by about 20× in six years, trading some running time.',
          ],
          s: { beat: 3 },
          stats: [
            { label: 'Qubits', value: '< 1 million', tone: 'warn' },
            { label: 'Time', value: '< 1 week' },
          ],
        },
        {
          label: 'Your machine',
          tag: 'try',
          title: 'Set a machine',
          body: [
            'Step to the last beat. Use the sliders to describe a hypothetical machine. The scene tells you whether its qubit count and error rate reach the 2025 estimate’s assumptions.',
            'Try 100,000 qubits at 0.1%, then 1,000,000 at 0.5%. Both fall short, for different reasons.',
          ],
          s: { beat: 4, logQ: 5, errBp: 10 },
        },
        {
          label: 'Headlines',
          tag: 'insight',
          title: 'Reading qubit headlines',
          body: [
            'A chip with many qubits but high error rates is far from a CRQC. A chip with few, very good qubits is also far. Watch for error rates, error-corrected logical qubits, and how long they can run.',
            'Also watch for algorithm papers like the 2025 one: they move the target without any new hardware.',
          ],
          s: { beat: 4, logQ: 6, errBp: 50 },
        },
        {
          label: 'Speed',
          tag: 'concept',
          title: 'Time matters too',
          body: [
            'The estimates assume fast operations: microsecond cycles and quick classical decoding of errors. A machine with slower cycles would need proportionally longer, or more qubits to parallelise.',
          ],
          s: { beat: 4, logQ: 6, errBp: 10 },
        },
        {
          label: 'Plan',
          tag: 'insight',
          title: 'What this means for planning',
          body: [
            'Resource estimates have fallen sharply over time and could fall again. Nobody can name the year a CRQC arrives. That uncertainty is exactly why migration deadlines sit in the early to mid 2030s and why harvest-now attacks matter today.',
          ],
          scene: 'v2-hndl',
          s: { beat: 4, lane: 'both' },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Count good qubits, not just qubits',
          body: [
            'Breaking RSA-2048 needs error-corrected qubits. Estimates went from 20 million qubits in 2019 to under a million in 2025, both assuming 0.1% error. Watch error rates and algorithm papers, and keep migrating.',
          ],
          s: { beat: 4, logQ: 6, errBp: 10 },
        },
      ],
      quiz: [
        { q: 'What did Gidney’s 2025 paper estimate for RSA-2048?', options: ['20 million qubits, 8 hours', 'Under 1 million noisy qubits, under a week', '1000 qubits, 1 day'], answer: 1, why: 'Assuming 0.1% gate error and 1 µs cycles.' },
        { q: 'Why are logical qubits needed?', options: ['Physical qubits are too slow', 'Physical qubits are too error-prone for billions of operations', 'They are cheaper'], answer: 1, why: 'Error correction makes long computations possible.' },
        { q: 'What can lower the resources needed without new hardware?', options: ['Better algorithms and error-correction techniques', 'Longer keys', 'Nothing'], answer: 0, why: 'The 2025 estimate came from algorithmic improvements.' },
      ],
      sources: [
        { label: 'Gidney 2025: RSA-2048 with less than a million noisy qubits', url: 'https://arxiv.org/abs/2505.15917' },
        { label: 'Gidney and Ekerå 2019: RSA-2048 in 8 hours with 20 million qubits', url: 'https://arxiv.org/abs/1905.09749' },
      ],
    },
  ],
};

export default m13;
