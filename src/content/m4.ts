import type { Module } from './types';

const m4: Module = {
  id: 'quantum',
  title: 'Why Quantum Computers Matter',
  color: 'sky',
  blurb: 'What qubits really do, how Shor finds periods, and what stays safe.',
  lessons: [
    {
      id: 'harvest-now',
      title: 'Harvest Now, Decrypt Later',
      subtitle: 'Eve does not need a quantum computer today. She only needs a hard drive and patience.',
      minutes: 9,
      level: 'beginner',
      scene: 'messaging',
      learn: [
        'What "harvest now, decrypt later" means',
        'Which data is at risk today',
        "Mosca's inequality for deciding when to act",
      ],
      steps: [
        {
          label: 'Today',
          tag: 'setup',
          title: 'Encrypted and safe, for now',
          body: [
            'Today Alice and Bob use RSA or elliptic curves to agree on a key, then AES to encrypt. Eve sees only ciphertext.',
            'Breaking that key exchange with a normal computer would take longer than the age of the universe.',
          ],
          scene: 'v2-hndl',
          s: { beat: 0, lane: 'classical' },
          stats: [
            { label: 'Year', value: '2026' },
            { label: 'Eve can read', value: 'no', tone: 'good' },
          ],
        },
        {
          label: 'Record',
          tag: 'warning',
          title: 'Eve keeps a copy',
          body: [
            'Storage is cheap. Eve can simply **record** the encrypted traffic, including the key-exchange messages at the start of each session, and put it on a shelf.',
            'Intelligence agencies and well-funded groups are widely assumed to do this for high-value traffic.',
          ],
          scene: 'v2-hndl',
          s: { beat: 1, lane: 'classical' },
          stats: [
            { label: 'Year', value: '2026' },
            { label: 'Archived', value: '1 session', tone: 'warn' },
          ],
        },
        {
          label: 'Wait',
          tag: 'concept',
          title: 'Years pass',
          body: [
            'The archive grows. Nothing happens for years. The data was safe when it was sent, and it still is, for now.',
            'Experts disagree on when a quantum computer able to break RSA-2048 will exist, a **cryptographically relevant quantum computer** (CRQC). Published estimates vary widely, and nobody can name a date with confidence.',
          ],
          scene: 'v2-hndl',
          s: { beat: 2, lane: 'both' },
          stats: [
            { label: 'Year', value: '203x?' },
            { label: 'Archived', value: 'millions', tone: 'warn' },
          ],
        },
        {
          label: 'Decrypt',
          tag: 'warning',
          title: 'Then the lock opens',
          body: [
            'Once a CRQC exists, Eve runs **Shor’s algorithm** on the recorded key exchange, recovers the session key and decrypts everything she stored.',
            'The patient records from 2026 are now readable. If they still matter, the damage is real, even though the encryption was "fine" when used.',
          ],
          scene: 'v2-hndl',
          s: { beat: 3, lane: 'both' },
          stats: [
            { label: 'Year', value: '203x' },
            { label: 'Eve can read', value: 'yes', tone: 'bad' },
          ],
        },
        {
          label: 'Mosca',
          tag: 'concept',
          title: "Mosca's inequality",
          body: [
            'Michele Mosca gave a simple test. Let **x** be how long your data must stay secret, **y** how long it takes you to migrate, and **z** how long until a CRQC exists.',
            'If **x + y > z**, you already have a problem: data you send before migrating will still be sensitive when it can be broken.',
          ],
          scene: 'mosca',
          s: { x: 10, y: 6, z: 12 },
          note: {
            title: 'x + y > z ?',
            lines: [
              { text: 'x  shelf life of the data: 10 years' },
              { text: 'y  time to migrate: 6 years' },
              { text: 'z  time to a CRQC: 12 years (guess)' },
              { text: '16 > 12: start now', tone: 'bad' },
            ],
          },
          deeper: [
            {
              title: 'A worked example',
              body: [
                'A hospital keeps records that must stay private for $x = 25$ years. Its migration will take $y = 5$ years. Suppose a CRQC arrives in $z = 15$ years.',
                '$x + y = 30 > 15$: records sent today would still be sensitive for 15 years after they become breakable. The hospital should start now, and protect new traffic first.',
              ],
            },
          ],
        },
        {
          label: 'Not all data',
          tag: 'insight',
          title: 'Who should worry most',
          body: [
            'A chat about lunch does not matter in ten years. Health records, state secrets, long-lived trade secrets, identity data and anything that must stay private for decades does.',
            'Signatures are different: a forged signature is only useful while it is trusted, so **key exchange is the urgent part**. That is why browsers switched key exchange to post-quantum first.',
          ],
          scene: 'mosca',
          s: { x: 25, y: 6, z: 12 },
          stats: [
            { label: 'Most urgent', value: 'key exchange', tone: 'warn' },
            { label: 'Next', value: 'signatures' },
          ],
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Record now, read later',
          body: [
            'Traffic encrypted with RSA or elliptic curves can be stored today and broken later. If **x + y > z** for your data, the migration to post-quantum key exchange is already late.',
            'Before we fix it, we need to see how encryption works in the first place. Back to basics: secret codes.',
          ],
          s: { msg: 'patient records', wire: 'ML-KEM protected', eve: true, eveReads: 'still cannot read', lock: 'quantum', store: true, quantum: true, year: '203x' },
          stats: [{ label: 'With PQC', value: 'safe', tone: 'good' }],
        },
      ],
      quiz: [
        {
          q: 'Your data must stay secret for 15 years and migration takes 5. A CRQC might arrive in 12. What does Mosca say?',
          options: ['You are fine', 'Act now: 20 > 12', 'Only signatures matter'],
          answer: 1,
          why: 'x + y = 20, which is larger than z = 12.',
        },
        {
          q: 'Why was key exchange migrated before signatures in browsers?',
          options: ['Signatures are already quantum-safe', 'Recorded key exchanges can be broken later; signatures only matter while trusted', 'Key exchange is cheaper'],
          answer: 1,
          why: 'Harvested traffic can be decrypted later, but a signature forged in 2035 cannot change a 2026 handshake.',
        },
        {
          q: 'What does CRQC stand for?',
          options: ['Certified random quantum cipher', 'Cryptographically relevant quantum computer', 'Classical replacement for quantum crypto'],
          answer: 1,
          why: 'A quantum computer large and reliable enough to break RSA or ECC.',
        },
      ],
      next: 'Qubits without the hype',
      sources: [
        { label: 'NCSC: timelines for migration to PQC', url: 'https://www.ncsc.gov.uk/guidance/pqc-migration-timelines' },
        { label: 'Gidney 2025: RSA-2048 with less than a million noisy qubits', url: 'https://arxiv.org/abs/2505.15917' },
      ],
    },
    {
      id: 'qubits',
      title: 'Qubits Without the Hype',
      subtitle: 'Superposition, measurement and interference, explained with arrows instead of magic.',
      minutes: 9,
      level: 'beginner',
      scene: 'qubit',
      learn: [
        'Bits versus qubits',
        'Why measurement gives one answer',
        'Interference: the real source of speed-ups',
        'Why quantum computers are not faster at everything',
      ],
      steps: [
        {
          label: 'Bits',
          tag: 'setup',
          title: 'A bit is 0 or 1',
          body: [
            'A normal bit is either 0 or 1, like a coin lying heads or tails. Your laptop stores billions of them.',
          ],
          s: { mode: 'bit' },
        },
        {
          label: 'Qubit',
          tag: 'concept',
          title: 'A qubit has amplitudes',
          body: [
            'A **qubit** is described by two numbers called **amplitudes**, one for 0 and one for 1. Think of an arrow that can point anywhere between the two.',
            'The popular phrase "both 0 and 1 at once" is misleading. It is a state with two amplitudes, and that is all.',
          ],
          s: { mode: 'super' },
        },
        {
          label: 'Measure',
          tag: 'concept',
          title: 'Looking gives one answer',
          body: [
            'When you **measure** a qubit you get 0 or 1, at random, with probabilities set by the amplitudes. The state collapses to the result.',
            'So you cannot read out all the amplitudes. A quantum computer that just "tries everything at once" would hand you one random answer.',
          ],
          s: { mode: 'measure' },
        },
        {
          label: 'Many qubits',
          tag: 'concept',
          title: 'n qubits, 2ⁿ amplitudes',
          body: [
            'With n qubits the state has 2ⁿ amplitudes. 50 qubits already need over a quadrillion numbers to describe.',
            'That space is huge, but measurement still returns just n bits. The art is steering amplitudes so the right answer is likely.',
          ],
          s: { mode: 'many', n: 4 },
          stats: [{ label: '4 qubits', value: '16 amplitudes' }],
        },
        {
          label: 'Interference',
          tag: 'insight',
          title: 'Interference does the work',
          body: [
            'Amplitudes can be negative. Like waves, they **add up** or **cancel out**. Quantum algorithms arrange this so wrong answers cancel and the right answer is amplified.',
            'Only problems with special structure, like the hidden period in RSA, allow that trick. That is why quantum computers are not faster at most tasks.',
          ],
          s: { mode: 'interfere' },
        },
        {
          label: 'Today',
          tag: 'concept',
          title: 'Where the hardware is',
          body: [
            'Physical qubits are noisy. **Error correction** groups many physical qubits into one reliable logical qubit. Published estimates for breaking RSA-2048 need around a million noisy physical qubits running for days.',
            'Recent machines have shown error correction working below threshold, a key milestone, but no device today comes close to a CRQC.',
          ],
          s: { mode: 'noise' },
          stats: [
            { label: 'RSA-2048 (2025 estimate)', value: '< 1M noisy qubits' },
            { label: 'Exists today', value: 'far fewer', tone: 'good' },
          ],
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Not magic, just interference',
          body: [
            'Qubits hold amplitudes, measurement gives one random outcome, and interference makes the right outcome likely for structured problems.',
            'Next: Shor’s algorithm, the structured problem that matters most to us.',
          ],
          s: { mode: 'interfere' },
        },
      ],
      quiz: [
        {
          q: 'What do you get when you measure one qubit?',
          options: ['Both values', 'A single 0 or 1', 'Its two amplitudes'],
          answer: 1,
          why: 'Measurement returns one outcome with probability set by the amplitudes.',
        },
        {
          q: 'What makes quantum speed-ups possible?',
          options: ['Trying all answers and reading them all', 'Interference between amplitudes', 'Higher clock speed'],
          answer: 1,
          why: 'Interference amplifies correct answers and cancels wrong ones.',
        },
        {
          q: 'Why is error correction needed?',
          options: ['Physical qubits are noisy', 'To speed up measurement', 'To make qubits classical'],
          answer: 0,
          why: 'Many noisy physical qubits make one reliable logical qubit.',
        },
      ],
      next: 'Shor and Grover',
      sources: [
        { label: 'Google: Willow and error correction below threshold', url: 'https://blog.google/technology/research/google-willow-quantum-chip/' },
      ],
    },
    {
      id: 'shor-grover',
      title: 'Shor and Grover',
      subtitle: 'One algorithm breaks public-key crypto. The other only dents symmetric crypto.',
      minutes: 9,
      level: 'intermediate',
      scene: 'period',
      learn: [
        'How Shor’s algorithm finds a period',
        'Which algorithms Shor breaks',
        'What Grover does and why AES survives',
        'The full "safe or broken" table',
      ],
      steps: [
        {
          label: 'Period again',
          tag: 'setup',
          title: 'Back to the rhythm',
          body: [
            'Remember: factoring N reduces to finding the period r of aˣ mod N. Classically this takes about as long as factoring itself.',
          ],
          scene: 'v2-quantum',
          s: { beat: 0, N: '15' },
        },
        {
          label: 'Superpose',
          tag: 'concept',
          title: 'Compute every x at once',
          body: [
            'Shor puts a register into a superposition of all x, then computes aˣ mod N into a second register. The state now holds every (x, aˣ mod N) pair.',
            'Measuring the second register leaves the first holding only the x values that share one output: they are spaced exactly r apart.',
          ],
          s: { a: 7, N: 33, stage: 2 },
        },
        {
          label: 'QFT',
          tag: 'insight',
          title: 'The Fourier transform finds the spacing',
          body: [
            'A **quantum Fourier transform** turns "evenly spaced by r" into peaks at multiples of 1/r. Interference makes those peaks likely and everything else unlikely.',
            'Measure, do a little classical maths, and r drops out. Factoring follows. The work grows only polynomially with the size of N.',
          ],
          scene: 'v2-quantum',
          s: { beat: 1, N: '15' },
          stats: [{ label: 'Speed-up', value: 'exponential', tone: 'bad' }],
        },
        {
          label: 'Broken',
          tag: 'warning',
          title: 'What Shor breaks',
          body: [
            'Any scheme built on factoring or discrete logarithms: **RSA**, **Diffie-Hellman**, **DSA**, **ECDH** (X25519, P-256), **ECDSA** and **EdDSA**.',
            'That covers nearly all public-key crypto deployed today: TLS, SSH, VPNs, code signing, certificates and cryptocurrencies.',
          ],
          scene: 'v2-quantum',
          s: { beat: 2, N: '21' },
          deeper: [
            {
              title: 'Factor 15 by hand',
              body: [
                'Pick $a = 7$. Its powers mod 15 are $7, 4, 13, 1, 7, \\dots$, so the period is $r = 4$.',
                'Since r is even, compute $7^{r/2} = 49 \\equiv 4 \\pmod{15}$. Then $\\gcd(4 - 1, 15) = 3$ and $\\gcd(4 + 1, 15) = 5$. The quantum computer only finds r. The rest is classical.',
              ],
            },
          ],
        },
        {
          label: 'Grover',
          tag: 'concept',
          title: 'Grover: a square-root search',
          body: [
            'Grover’s algorithm searches an unstructured space of size N in about √N steps by repeatedly amplifying the right answer.',
            'It only halves the bit-security of keys and hashes, and it is hard to parallelise. Using **AES-256** and **SHA-384/512** or SHA3 keeps a big margin.',
          ],
          scene: 'v2-quantum',
          s: { beat: 3 },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'The quantum scorecard',
          body: [
            'Shor breaks RSA and elliptic curves completely. Grover dents AES and hashes slightly. So we need **new public-key algorithms** built on problems with no hidden period.',
            'The leading family uses **lattices**. Let us go and walk on one.',
          ],
          scene: 'v2-quantum',
          s: { beat: 4, bits: 128 },
        },
      ],
      quiz: [
        {
          q: 'Which of these does Shor’s algorithm break?',
          options: ['AES-256', 'ECDSA', 'SHA-256'],
          answer: 1,
          why: 'ECDSA relies on elliptic-curve discrete logs.',
        },
        {
          q: 'What does the quantum Fourier transform reveal in Shor’s algorithm?',
          options: ['The key directly', 'The period', 'The plaintext'],
          answer: 1,
          why: 'It turns periodic spacing into measurable peaks.',
        },
        {
          q: 'A simple defence against Grover is...',
          options: ['Use larger symmetric keys like AES-256', 'Switch to RSA-4096', 'Use shorter hashes'],
          answer: 0,
          why: 'Doubling the key size restores the margin.',
        },
      ],
      next: 'Lattices',
      sources: [
        { label: 'Gidney 2025: RSA-2048 with less than a million noisy qubits', url: 'https://arxiv.org/abs/2505.15917' },
        { label: 'Gidney and Ekerå 2019', url: 'https://arxiv.org/abs/1905.09749' },
      ],
    },
  ],
};

export default m4;
