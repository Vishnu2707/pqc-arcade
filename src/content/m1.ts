import type { Module } from './types';

const m1: Module = {
  id: 'stakes',
  title: 'The Stakes',
  color: 'peach',
  blurb: 'Why secrets matter, who is listening, and why quantum computers change the plan.',
  lessons: [
    {
      id: 'alice-bob-eve',
      title: 'Alice, Bob and Eve',
      subtitle: 'Every message you send crosses wires you do not own. Meet the cast that every cryptographer uses.',
      minutes: 8,
      level: 'beginner',
      scene: 'messaging',
      learn: [
        'What confidentiality, integrity and authenticity mean',
        'Why the network is assumed to be hostile',
        "Kerckhoffs's principle: only the key is secret",
      ],
      steps: [
        {
          label: 'The cast',
          tag: 'setup',
          title: 'Two friends and an eavesdropper',
          body: [
            'Cryptography stories always star the same people. **Alice** wants to send a message. **Bob** wants to receive it. **Eve** (for eavesdropper) sits somewhere on the path and can read whatever passes by.',
            'In real life Eve could be the Wi-Fi in a café, an internet provider, a compromised router or a government tap. You rarely know she is there.',
          ],
          s: { msg: 'meet at 6', wire: 'meet at 6', eve: true, eveReads: 'meet at 6', lock: 'none' },
          stats: [
            { label: 'Protection', value: 'none', tone: 'bad' },
            { label: 'Eve can read', value: 'yes', tone: 'bad' },
          ],
        },
        {
          label: 'Plain text',
          tag: 'concept',
          title: 'Sending in the clear',
          body: [
            'Without encryption the message travels as **plaintext**. Every machine that forwards it can copy it, and nobody would notice.',
            'This is how the early web worked. Passwords typed into a login form crossed the internet as readable text.',
          ],
          s: { msg: 'password: hunter2', wire: 'password: hunter2', eve: true, eveReads: 'password: hunter2', lock: 'none' },
          stats: [{ label: 'Eve can read', value: 'yes', tone: 'bad' }],
        },
        {
          label: 'Secrecy',
          tag: 'concept',
          title: 'Goal one: confidentiality',
          body: [
            'Encryption scrambles the message with a **key**. Bob has the key and can unscramble it. Eve sees only the scrambled **ciphertext**.',
            'This property is called **confidentiality**: only the intended reader learns what was said.',
          ],
          s: { msg: 'meet at 6', wire: 'x9#Lq@2!v', eve: true, eveReads: 'x9#Lq@2!v ???', lock: 'key', bobReads: 'meet at 6' },
          stats: [
            { label: 'Protection', value: 'encrypted', tone: 'good' },
            { label: 'Eve can read', value: 'no', tone: 'good' },
          ],
        },
        {
          label: 'Tampering',
          tag: 'warning',
          title: 'Goal two: integrity',
          body: [
            'Eve might not need to read a message to cause harm. She could **change** it: turn "pay 10" into "pay 1000", or flip bits in ciphertext she cannot read.',
            '**Integrity** means Bob can detect any change. Modern encryption (called authenticated encryption, like AES-GCM) refuses to decrypt a message that was altered.',
          ],
          s: { msg: 'pay £10', wire: 'pay £1000', eve: true, eveReads: 'edits the message', lock: 'none', tampered: true, bobReads: 'pay £1000 ?!' },
          note: {
            title: 'Three goals',
            lines: [
              { text: 'Confidentiality: nobody else can read it' },
              { text: 'Integrity: nobody changed it' },
              { text: 'Authenticity: it really came from Alice' },
            ],
          },
        },
        {
          label: 'Who sent it?',
          tag: 'concept',
          title: 'Goal three: authenticity',
          body: [
            'If Eve can send her own messages pretending to be Alice, secrecy is useless. Bob needs to know **who** he is talking to.',
            'Authenticity comes from **digital signatures** and certificates. We will build these later, and they turn out to be one of the hardest parts of the post-quantum move.',
          ],
          s: { msg: 'hi, it is Alice', wire: 'hi, it is Alice', eve: true, eveReads: 'I could fake this', lock: 'signed', bobReads: 'signature ok: Alice' },
        },
        {
          label: 'Open design',
          tag: 'insight',
          title: 'Only the key is secret',
          body: [
            'In 1883 Auguste Kerckhoffs argued that a cipher must stay safe even if the enemy knows exactly how it works. Only the **key** should be secret.',
            'That is why the algorithms you will meet here, from AES to ML-KEM, are completely public. Thousands of researchers try to break them, and the ones that survive earn trust.',
          ],
          s: { msg: 'meet at 6', wire: 'x9#Lq@2!v', eve: true, eveReads: 'knows the algorithm, not the key', lock: 'key', bobReads: 'meet at 6' },
          stats: [
            { label: 'Algorithm', value: 'public', tone: 'good' },
            { label: 'Key', value: 'secret', tone: 'good' },
          ],
          deeper: [
            {
              title: 'Kerckhoffs\'s principle',
              body: [
                'In 1883 Auguste Kerckhoffs argued that a cipher must stay secure even if the enemy knows everything about it except the key.',
                'Every algorithm in this course follows that rule. ML-KEM and ML-DSA are public standards, read and attacked by researchers worldwide. Only the keys are secret.',
              ],
            },
          ],
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'What to remember',
          body: [
            'Assume Eve sees everything on the wire. Cryptography gives you **confidentiality**, **integrity** and **authenticity**, and its security rests on keeping keys secret while the algorithms stay public.',
            'Next we look at what makes this urgent today: Eve can record now and wait.',
          ],
          s: { msg: 'meet at 6', wire: 'x9#Lq@2!v', eve: true, eveReads: '???', lock: 'signed', bobReads: 'meet at 6' },
        },
      ],
      quiz: [
        {
          q: 'Eve flips a few bits in an encrypted bank transfer without reading it. Which goal is she attacking?',
          options: ['Confidentiality', 'Integrity', 'Availability'],
          answer: 1,
          why: 'Changing data, even data you cannot read, is an attack on integrity.',
        },
        {
          q: "Kerckhoffs's principle says a cipher should stay secure even when...",
          options: ['the key leaks', 'the attacker knows the algorithm', 'messages are short'],
          answer: 1,
          why: 'Only the key needs to be secret. The design is assumed to be public.',
        },
        {
          q: 'Which tool gives Bob confidence that a message really came from Alice?',
          options: ['A digital signature', 'A longer password', 'Compression'],
          answer: 0,
          why: 'Signatures (backed by certificates) provide authenticity.',
        },
      ],
      next: 'Harvest now, decrypt later',
    },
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
      next: 'From Caesar to modern ciphers',
      sources: [
        { label: 'NCSC: timelines for migration to PQC', url: 'https://www.ncsc.gov.uk/guidance/pqc-migration-timelines' },
        { label: 'Gidney 2025: RSA-2048 with less than a million noisy qubits', url: 'https://arxiv.org/abs/2505.15917' },
      ],
    },
  ],
};

export default m1;
