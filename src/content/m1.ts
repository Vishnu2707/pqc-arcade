import type { Module } from './types';

const m1: Module = {
  id: 'stakes',
  title: 'What Is Cryptography?',
  color: 'peach',
  blurb: 'What cryptography is, where you already rely on it, the basics of security, and the two kinds of key behind it all.',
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
            'Next, the basics of security in plain words: what we protect, and from whom.',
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
      next: 'Security in plain words.',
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
      id: 'security-basics',
      title: 'Security in plain words',
      subtitle: 'Before any maths: what we protect, who we protect it from, and where cryptography fits in.',
      minutes: 8,
      level: 'beginner',
      scene: 'v2-everyday',
      learn: [
        'Assets, threats, weaknesses and risk',
        'The four goals: confidentiality, integrity, authenticity and availability',
        'What cryptography can and cannot fix',
        'Why good security uses several layers',
      ],
      steps: [
        {
          label: 'Assets',
          tag: 'setup',
          title: 'Start with what you are protecting',
          body: [
            'Security always starts with a question: what would hurt if it leaked, changed or stopped? Security people call these things **assets**. A payment, a medical scan, a grid command, a phone call or a login are all assets.',
            'Pick a sector in the scene. Each wire carries an asset that someone would like to read, change or fake.',
          ],
          s: { sector: 'all', crypto: true, attacker: false },
        },
        {
          label: 'Threats',
          tag: 'concept',
          title: 'Who might attack, and why',
          body: [
            'A **threat** is anyone or anything that could harm an asset. Criminals want money. Hostile states want secrets and leverage. Insiders may misuse access. Some attackers are simply curious. The UK NCSC describes cyber security as reducing the risk and impact of cyber attacks by defending the services, devices and data we rely on.',
            'In our scenes the attacker is always called **Eve**. She stands for every threat that can reach the network.',
          ],
          s: { sector: 'all', crypto: false, attacker: true },
          stats: [
            { label: 'Common motives', value: 'money, secrets, disruption' },
          ],
        },
        {
          label: 'Weak spots',
          tag: 'concept',
          title: 'Weaknesses and risk',
          body: [
            'A **weakness** (or vulnerability) is a way in: a bug, a weak password, an unencrypted link, an unpatched device. **Risk** combines how likely an attack is with how bad the damage would be.',
            'A readable payment on an open link is high risk: easy to reach and costly when it goes wrong. Turn **Crypto** off in the scene to see how many weak spots appear at once.',
          ],
          s: { sector: 'bank', crypto: false, attacker: true },
          note: {
            title: 'Risk in one line',
            lines: [{ text: 'risk = how likely x how much damage' }],
          },
        },
        {
          label: 'Secret',
          tag: 'concept',
          title: 'Goal 1: confidentiality',
          body: [
            '**Confidentiality** means only authorised people can read the information. NIST defines it as preserving authorised restrictions on access and disclosure.',
            'Encryption is the main tool. In the healthcare scene, Eve copies the record but sees only noise.',
          ],
          s: { sector: 'health', crypto: true, attacker: true },
          stats: [{ label: 'Tool', value: 'encryption' }],
        },
        {
          label: 'Unchanged',
          tag: 'concept',
          title: 'Goal 2: integrity',
          body: [
            '**Integrity** means information cannot be changed without anyone noticing. Hashes, message authentication codes and signatures detect changes.',
            'In the banking scene, Eve rewrites the payment. With integrity checks the bank spots the change and rejects it.',
          ],
          s: { sector: 'bank', crypto: true, attacker: true },
          stats: [{ label: 'Tools', value: 'hashes, MACs, signatures' }],
        },
        {
          label: 'Genuine',
          tag: 'concept',
          title: 'Goal 3: authenticity',
          body: [
            '**Authenticity** means you know who sent something. A grid command must really come from the control room. A car update must really come from the carmaker.',
            'Digital signatures and certificates provide this. Watch the car refuse the swapped update.',
          ],
          s: { sector: 'car', crypto: true, attacker: true },
          stats: [{ label: 'Tools', value: 'signatures, certificates' }],
        },
        {
          label: 'Available',
          tag: 'warning',
          title: 'Goal 4: availability, where cryptography helps least',
          body: [
            '**Availability** means the service works when you need it. NIST defines it as timely and reliable access to information. A flood of fake traffic that knocks a bank offline breaks availability, even if no secret leaks.',
            'Cryptography does little against floods or cut cables. Those need spare capacity, filtering and backups. It is a reminder that cryptography is one layer, not the whole of security.',
          ],
          s: { sector: 'grid', crypto: true, attacker: true },
        },
        {
          label: 'Limits',
          tag: 'warning',
          title: 'What cryptography cannot fix',
          body: [
            'Perfect encryption does not help if someone tricks you into typing your password on a fake site, if the software has a bug, or if a server is set up wrongly. Attackers usually aim for the weakest layer.',
            'That is why real systems use **defence in depth**: several layers such as updates, strong sign-in, monitoring and encryption, so one failure is not a disaster.',
          ],
          s: { sector: 'gov', crypto: true, attacker: true },
          note: {
            title: 'Layers that work together',
            lines: [
              { text: 'Keep software updated' },
              { text: 'Use strong sign-in (long passwords, two factors)' },
              { text: 'Encrypt data in transit and at rest', tone: 'good' },
              { text: 'Watch for unusual activity' },
            ],
          },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'The security toolkit in one picture',
          body: [
            'Protect **assets** from **threats** by closing **weaknesses**, starting with the biggest **risks**. Aim for confidentiality, integrity, authenticity and availability. Cryptography delivers the first three, and the rest of this course is about keeping it strong when quantum computers arrive.',
            'Next: meet Alice, Bob and Eve, the cast that makes these ideas concrete.',
          ],
          s: { sector: 'all', crypto: true, attacker: true, beat: 2 },
        },
      ],
      quiz: [
        {
          q: 'A website goes offline because attackers flood it with traffic. Which goal is broken?',
          options: ['Confidentiality', 'Integrity', 'Availability'],
          answer: 2,
          why: 'Nothing leaked or changed, but people cannot use the service. That is availability.',
        },
        {
          q: 'Which tool mainly provides confidentiality?',
          options: ['Encryption', 'Backups', 'Rate limiting'],
          answer: 0,
          why: 'Encryption keeps information unreadable to anyone without the key.',
        },
        {
          q: 'Someone is tricked into typing their password on a fake site. Would stronger encryption alone have stopped it?',
          options: ['Yes, always', 'No, the attack goes around the cryptography', 'Only for long passwords'],
          answer: 1,
          why: 'Phishing targets the person, not the maths. Other layers, like two-factor sign-in, help here.',
        },
      ],
      next: 'Meet Alice, Bob and Eve.',
      sources: [
        { label: 'NCSC: what is cyber security?', url: 'https://www.ncsc.gov.uk/section/about-ncsc/what-is-cyber-security' },
        { label: 'NIST CSRC glossary: confidentiality', url: 'https://csrc.nist.gov/glossary/term/confidentiality' },
        { label: 'NIST CSRC glossary: integrity', url: 'https://csrc.nist.gov/glossary/term/integrity' },
        { label: 'NIST CSRC glossary: availability', url: 'https://csrc.nist.gov/glossary/term/availability' },
        { label: 'NCSC: password guidance', url: 'https://www.ncsc.gov.uk/collection/passwords' },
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
      next: 'Keys and locks',
    },
    {
      id: 'keys-and-locks',
      title: 'Keys and locks',
      subtitle: 'The two kinds of key behind almost all cryptography, explained with boxes and padlocks.',
      minutes: 8,
      level: 'beginner',
      scene: 'v2-keys',
      learn: [
        'What a key is and why only the key must be secret',
        'Shared-key (symmetric) cryptography and its delivery problem',
        'Public-key cryptography: a padlock anyone can close',
        'Why real systems use both together',
      ],
      steps: [
        {
          label: 'A key',
          tag: 'setup',
          title: 'Everything rests on the key',
          body: [
            'A cryptographic key is a secret number, usually 128 to 256 bits long for modern ciphers. The method (the algorithm) is public. Only the key is secret, which is Kerckhoffs’s principle from the last lesson.',
            'In the scene, Alice wants to send Bob a box that only Bob can open.',
          ],
          s: { mode: 'shared', attacker: false, courier: true, beat: 0 },
        },
        {
          label: 'Shared key',
          tag: 'concept',
          title: 'Shared-key cryptography: one key, two copies',
          body: [
            'The oldest idea: Alice and Bob hold copies of the **same key**. Alice locks with it and Bob unlocks with it. This is **symmetric** cryptography, and AES is the best-known example. It is fast enough to protect video calls and whole disks.',
          ],
          s: { mode: 'shared', attacker: true, courier: true, beat: 1 },
          stats: [
            { label: 'Keys', value: 'one, shared' },
            { label: 'Example', value: 'AES' },
            { label: 'Speed', value: 'very fast', tone: 'good' },
          ],
        },
        {
          label: 'The catch',
          tag: 'warning',
          title: 'How does Bob get the key?',
          body: [
            'If Alice sends the key over the network, Eve copies it, and then she can open every box. Turn off **Courier** to watch this happen.',
            'For centuries the answer was couriers and code books. That does not work for billions of strangers connecting to websites they have never visited.',
          ],
          s: { mode: 'shared', attacker: true, courier: false },
          stats: [{ label: 'Eve with the key', value: 'opens everything', tone: 'bad' }],
        },
        {
          label: 'Public key',
          tag: 'concept',
          title: 'Public-key cryptography: a padlock anyone can close',
          body: [
            'In the 1970s cryptographers found another way. Bob makes a **key pair**. The **public key** works like an open padlock: he hands copies to anyone, Eve included. The **private key** opens it, and it never leaves Bob.',
            'Switch to **Public key** and watch. Eve copies the padlock, but a padlock cannot unlock anything.',
          ],
          s: { mode: 'public', attacker: true },
          stats: [
            { label: 'Keys', value: 'pair: public + private' },
            { label: 'Eve with the padlock', value: 'stuck', tone: 'good' },
          ],
        },
        {
          label: 'Signatures',
          tag: 'concept',
          title: 'The same trick, backwards: signatures',
          body: [
            'Key pairs also prove who you are. Bob uses his private key to **sign** a message. Anyone with his public key can check the signature, but nobody else could have made it. This is how your car knows an update is genuine and your browser knows a site is real.',
          ],
          s: { mode: 'public', attacker: true, beat: 3 },
        },
        {
          label: 'Both',
          tag: 'insight',
          title: 'Real systems use both',
          body: [
            'Public-key cryptography is slow and works on small pieces of data. Shared-key cryptography is fast but needs a shared secret. So systems combine them: public-key methods agree on a fresh shared key, then a fast cipher like AES protects the actual data.',
            'Every HTTPS connection works this way. You will see it in the next module.',
          ],
          s: { mode: 'public', attacker: true, beat: 2 },
          note: {
            title: 'Who does what',
            lines: [
              { text: 'Public key: agree on a key, prove identity' },
              { text: 'Shared key: encrypt the data, fast' },
            ],
          },
        },
        {
          label: 'Quantum',
          tag: 'warning',
          title: 'Which kind is at risk?',
          body: [
            'Today’s public-key methods (RSA and elliptic curves) are the ones a large quantum computer could break, because their hard maths problems have a fast quantum shortcut. Shared-key ciphers like AES are only mildly affected; longer keys fix that.',
            'So the post-quantum effort is mostly about replacing the padlocks, not the boxes.',
          ],
          s: { mode: 'public', attacker: true, beat: 1 },
          stats: [
            { label: 'Public-key', value: 'must be replaced', tone: 'bad' },
            { label: 'Shared-key', value: 'use 256-bit keys', tone: 'good' },
          ],
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Two kinds of key',
          body: [
            'Shared keys are fast but hard to deliver. Public keys solve delivery and give us signatures. Systems use public keys to set up shared keys. Quantum computers threaten the public-key part.',
            'Next module: see these keys at work in the web, payments, phones and critical systems.',
          ],
          s: { mode: 'public', attacker: true, beat: 3 },
        },
      ],
      quiz: [
        {
          q: 'What is the main problem with shared-key cryptography between strangers?',
          options: ['It is too slow', 'Getting the same key to both sides safely', 'It cannot encrypt files'],
          answer: 1,
          why: 'Anyone who sees the key in transit can read everything, so delivery is the hard part.',
        },
        {
          q: 'Eve copies Bob’s public key. What can she do with it?',
          options: ['Open boxes locked for Bob', 'Lock boxes that only Bob can open', 'Sign messages as Bob'],
          answer: 1,
          why: 'The public key only locks (or checks signatures). Opening and signing need the private key.',
        },
        {
          q: 'Which kind of cryptography does a quantum computer mainly threaten?',
          options: ['Public-key methods like RSA and elliptic curves', 'Shared-key ciphers like AES-256', 'Both equally'],
          answer: 0,
          why: 'Shor’s algorithm breaks RSA and elliptic curves. AES with 256-bit keys stays strong.',
        },
      ],
      next: 'See cryptography at work: the padlock in your browser.',
      sources: [
        { label: 'NIST CSRC glossary: symmetric key algorithm', url: 'https://csrc.nist.gov/glossary/term/symmetric_key_algorithm' },
        { label: 'NIST CSRC glossary: public key cryptography', url: 'https://csrc.nist.gov/glossary/term/public_key_cryptography' },
        { label: 'NCSC: next steps in preparing for post-quantum cryptography', url: 'https://www.ncsc.gov.uk/whitepaper/next-steps-preparing-for-post-quantum-cryptography' },
      ],
    },
  ],
};

export default m1;
