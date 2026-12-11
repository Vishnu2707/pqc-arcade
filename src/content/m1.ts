import type { Module } from './types';

const m1: Module = {
  id: 'stakes',
  title: 'The Stakes',
  color: 'peach',
  blurb: 'Why secrets matter, who is listening, and why quantum computers change the plan.',
  lessons: [
    {
      id: 'why-crypto',
      title: 'Cryptography is everywhere',
      subtitle: 'Before Alice and Bob: where cryptography already runs your day, and what breaks when it is missing.',
      minutes: 9,
      level: 'beginner',
      scene: 'v2-everyday',
      learn: [
        'What cryptography is, in one sentence',
        'How banks, hospitals, power grids, phone networks, cars and governments rely on it',
        'The three jobs it does: confidentiality, integrity and authenticity',
        'Why one weakness in a shared tool reaches every industry at once',
      ],
      steps: [
        {
          label: 'Your morning',
          tag: 'setup',
          title: 'You have used cryptography a dozen times today',
          body: [
            'Unlocking your phone, tapping a card for coffee, opening your banking app, reading messages, a car checking for an update overnight. Each of these sent data across networks owned by someone else.',
            'The scene shows six sectors sharing one internet. Packets flow between them all the time. Click any sector to zoom in, or flip **Crypto off** to see what the same traffic looks like without protection.',
          ],
          s: { sector: 'all', crypto: true, attacker: false },
          stats: [
            { label: 'Sectors shown', value: '6' },
            { label: 'Shared network', value: 'yes', tone: 'warn' },
          ],
        },
        {
          label: 'Definition',
          tag: 'concept',
          title: 'What cryptography actually is',
          body: [
            'Cryptography is the maths and engineering of keeping information safe while it travels or sits on systems you do not control. NIST describes it as the discipline of turning information into an unreadable form and back again, and of protecting it from undetected change and unauthorised use.',
            'It is not one product. It is a small set of tools (encryption, hashing, signatures, key exchange) built into almost every piece of software and hardware you use.',
          ],
          s: { sector: 'all', crypto: true, attacker: true, beat: 1 },
          note: {
            title: 'Three jobs',
            lines: [
              { text: 'Confidentiality: only the right people can read it' },
              { text: 'Integrity: any change is detected' },
              { text: 'Authenticity: you know who sent it' },
            ],
          },
        },
        {
          label: 'Without it',
          tag: 'try',
          title: 'Turn it off and watch',
          body: [
            'Eve sits on the shared path. With cryptography off, every packet from every sector is readable and editable. Nothing on the wire tells the receiver that anything happened.',
            'Toggle **Crypto** and **Attacker** in the toolbar. The wires and devices stay the same. Only the maths changes.',
          ],
          s: { sector: 'all', crypto: false, attacker: true, beat: 1 },
          stats: [
            { label: 'Eve can read', value: 'everything', tone: 'bad' },
            { label: 'Eve can change', value: 'everything', tone: 'bad' },
          ],
        },
        {
          label: 'Banking',
          tag: 'try',
          title: 'Banking: a £20 coffee must stay £20',
          body: [
            'When you tap a card, the chip uses cryptography to create a one-time code (a cryptogram) for that transaction. The bank checks it, so a copied card or a replayed payment fails.',
            'In the scene, Eve rewrites the payment on its way to the bank. With crypto off the bank pays her. With crypto on the code no longer matches and the payment is rejected. This is **integrity** and **authenticity** at work.',
          ],
          s: { sector: 'bank', crypto: true, attacker: true },
          stats: [
            { label: 'Main job', value: 'integrity' },
            { label: 'Tool', value: 'chip cryptogram + TLS' },
          ],
        },
        {
          label: 'Healthcare',
          tag: 'try',
          title: 'Healthcare: secrets that last a lifetime',
          body: [
            'Scans, test results and prescriptions move between clinics, labs and cloud systems. Encryption keeps them unreadable to anyone on the path, and encrypted storage protects them at rest.',
            'Medical records stay sensitive for decades. Remember that: data that must stay secret for a long time is exactly what a future quantum computer threatens.',
          ],
          s: { sector: 'health', crypto: true, attacker: true },
          stats: [
            { label: 'Main job', value: 'confidentiality' },
            { label: 'Secret for', value: 'decades', tone: 'warn' },
          ],
        },
        {
          label: 'Energy',
          tag: 'try',
          title: 'Energy: is this command really from the control room?',
          body: [
            'Grid operators send commands to substations and read smart meters over radio and wired links. Here the biggest risk is not someone reading a reading. It is someone sending a fake command.',
            'Flip **Crypto off** and Eve forges "open breaker 7". With authenticated commands the substation checks who sent it and ignores the forgery.',
          ],
          s: { sector: 'grid', crypto: false, attacker: true },
          stats: [
            { label: 'Main job', value: 'authenticity' },
            { label: 'Failure looks like', value: 'a blackout', tone: 'bad' },
          ],
        },
        {
          label: 'Telecom',
          tag: 'try',
          title: 'Telecom: your call crosses the air',
          body: [
            'A phone call travels by radio to a tower anyone nearby can listen to. Mobile networks use keys stored on your SIM to prove your phone is genuine and to encrypt the radio link. 3GPP, the body that writes mobile standards, specifies this in its 5G security architecture.',
          ],
          s: { sector: 'phone', crypto: true, attacker: true },
          stats: [
            { label: 'Main jobs', value: 'confidentiality, authenticity' },
            { label: 'Key lives in', value: 'your SIM' },
          ],
        },
        {
          label: 'Transport',
          tag: 'try',
          title: 'Transport: your car only installs signed software',
          body: [
            'Modern cars download software over the air. The carmaker signs each update, and the car checks the signature before installing. Frameworks such as Uptane exist so that a single stolen server does not let attackers push malware to a whole fleet.',
            'In the scene, Eve swaps the update for malware. With signatures the car refuses it.',
          ],
          s: { sector: 'car', crypto: true, attacker: true },
          stats: [
            { label: 'Main job', value: 'authenticity' },
            { label: 'Tool', value: 'digital signature' },
          ],
        },
        {
          label: 'Government',
          tag: 'try',
          title: 'Government: proving the site, and the passport, are real',
          body: [
            'When you log in to a tax portal from café Wi-Fi, the site’s certificate proves you reached the real portal, and encryption hides your login from everyone on the network.',
            'Your passport works the same way. The chip in an e-passport holds data signed by the issuing country, so border systems can detect a forged or altered chip. ICAO Doc 9303 defines this public key infrastructure.',
          ],
          s: { sector: 'gov', crypto: true, attacker: true },
          stats: [
            { label: 'Main jobs', value: 'confidentiality, authenticity' },
            { label: 'Tool', value: 'certificates + signatures' },
          ],
        },
        {
          label: 'Same tools',
          tag: 'insight',
          title: 'Six industries, the same few tools',
          body: [
            'Look back at each sector. The devices differ, but the tools repeat: encryption for secrecy, hashes and tags for integrity, signatures and certificates for authenticity, and key exchange to set it all up.',
            'Most key exchange and signatures today use **public-key cryptography**: RSA and elliptic curves. That shared foundation is efficient. It also means one weakness in it reaches every sector at the same time.',
          ],
          s: { sector: 'all', crypto: true, attacker: true, beat: 2 },
          stats: [
            { label: 'Shared foundation', value: 'RSA, elliptic curves', tone: 'warn' },
          ],
        },
        {
          label: 'The quantum catch',
          tag: 'warning',
          title: 'Why this course exists',
          body: [
            'A large enough quantum computer could break RSA and elliptic-curve cryptography. The UK NCSC notes that most traditional public-key algorithms would then be vulnerable. That would hit payments, records, grid control, phone networks, car updates and passports together.',
            'Worse, data recorded today can be decrypted later. Health and government records that must stay secret for decades are at risk now. In 2024 NIST published the first post-quantum standards to replace the vulnerable algorithms. The rest of this course shows how they work and how systems move to them.',
          ],
          s: { sector: 'health', crypto: true, attacker: true, beat: 1 },
          stats: [
            { label: 'Threatened', value: 'public-key crypto', tone: 'bad' },
            { label: 'Fix', value: 'post-quantum standards', tone: 'good' },
          ],
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'What you now know',
          body: [
            'Cryptography protects information across systems you do not own. It does three jobs: confidentiality, integrity and authenticity. Banking, healthcare, energy, telecom, transport and government all depend on the same few tools, mostly built on public-key cryptography that quantum computers threaten.',
            'Next, meet the cast every cryptographer uses: Alice, Bob and Eve.',
          ],
          s: { sector: 'all', crypto: true, attacker: true, beat: 2 },
        },
      ],
      quiz: [
        {
          q: 'A grid operator worries that someone could send a fake "open breaker" command. Which job of cryptography addresses this first?',
          options: ['Confidentiality', 'Authenticity', 'Compression'],
          answer: 1,
          why: 'The danger is a forged sender. Authentication (signatures or MACs) lets the substation reject commands that did not come from the control room.',
        },
        {
          q: 'Why are medical records a special worry for the quantum threat?',
          options: ['They are very large files', 'They must stay secret for decades, so data recorded today could be decrypted later', 'Hospitals do not use encryption'],
          answer: 1,
          why: 'Long-lived secrets can be recorded now and attacked once a capable quantum computer exists.',
        },
        {
          q: 'What does a car do with a signed over-the-air update?',
          options: ['Decrypts it with the owner’s password', 'Checks the signature and refuses the update if it fails', 'Sends it back to the carmaker'],
          answer: 1,
          why: 'The signature proves the update came from the carmaker and was not changed on the way.',
        },
        {
          q: 'Why would breaking RSA and elliptic curves affect so many industries at once?',
          options: ['They all use the same few public-key algorithms', 'They all share one server', 'They all use the same passwords'],
          answer: 0,
          why: 'Key exchange and signatures across sectors are built on the same public-key foundations.',
        },
      ],
      next: 'Meet Alice, Bob and Eve, the cast every cryptographer uses.',
      sources: [
        { label: 'NIST CSRC glossary: cryptography', url: 'https://csrc.nist.gov/glossary/term/cryptography' },
        { label: 'EMVCo: EMV contact chip', url: 'https://www.emvco.com/emv-technologies/emv-contact-chip/' },
        { label: '3GPP TS 33.501: 5G security architecture', url: 'https://portal.3gpp.org/desktopmodules/Specifications/SpecificationDetails.aspx?specificationId=3169' },
        { label: 'NIST IR 7628 Rev. 1: smart grid cybersecurity', url: 'https://csrc.nist.gov/pubs/ir/7628/r1/final' },
        { label: 'Uptane: secure software updates for vehicles', url: 'https://uptane.org/' },
        { label: 'ICAO Doc 9303: machine readable travel documents', url: 'https://www.icao.int/publications/doc-series/doc-9303' },
        { label: 'NCSC: next steps in preparing for post-quantum cryptography', url: 'https://www.ncsc.gov.uk/whitepaper/next-steps-preparing-for-post-quantum-cryptography' },
        { label: 'NIST: first three finalized post-quantum standards (2024)', url: 'https://www.nist.gov/news-events/news/2024/08/nist-releases-first-3-finalized-post-quantum-encryption-standards' },
      ],
    },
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
