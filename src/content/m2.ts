import type { Module } from './types';

const m2: Module = {
  id: 'secret-codes',
  title: 'How Secret Codes Work',
  color: 'lilac',
  blurb: 'Ciphers, keys, brute force and hash functions. The building blocks everything else stands on.',
  lessons: [
    {
      id: 'caesar-to-aes',
      title: 'From Caesar to AES',
      subtitle: 'Two thousand years of ciphers, and the patterns that broke each one.',
      minutes: 10,
      level: 'beginner',
      scene: 'caesar',
      learn: [
        'How a shift cipher works and why 25 keys is nothing',
        'How letter frequencies leak through substitution',
        'Why the one-time pad is perfect but impractical',
        'What modern block ciphers like AES fix',
      ],
      steps: [
        {
          label: 'Shift',
          tag: 'setup',
          title: 'Caesar’s shift',
          body: [
            'Julius Caesar reportedly shifted each letter three places down the alphabet. A becomes D, B becomes E, and so on.',
            'The **key** is the size of the shift. Turn the inner wheel to see how each letter maps.',
          ],
          s: { shift: 3, text: 'ATTACK AT DAWN' },
          stats: [
            { label: 'Key', value: 'shift 3' },
            { label: 'Possible keys', value: '25' },
          ],
        },
        {
          label: '25 keys',
          tag: 'warning',
          title: 'Try every key',
          body: [
            'There are only 25 useful shifts. Eve can try all of them in seconds by hand and pick the one that reads like language.',
            'Trying every key is called **brute force**. A cipher is only as strong as the number of keys it would take to try.',
          ],
          s: { shift: 3, text: 'DWWDFN DW GDZQ', mode: 'brute' },
          stats: [
            { label: 'Possible keys', value: '25', tone: 'bad' },
            { label: 'Time to break', value: 'seconds', tone: 'bad' },
          ],
        },
        {
          label: 'Scramble',
          tag: 'concept',
          title: 'Scramble the whole alphabet',
          body: [
            'A **substitution cipher** maps each letter to any other letter. Now there are 26! keys, about 4 × 10²⁶. Brute force is hopeless.',
            'And yet these ciphers were routinely broken for centuries.',
          ],
          scene: 'frequency',
          s: { cipher: 'GSV NVVGRMT RH ZG GSV LOW YIRWTV ZG MRMV GSV MVCG NLIMRMT', english: false },
          stats: [{ label: 'Possible keys', value: '4 × 10²⁶', tone: 'good' }],
        },
        {
          label: 'Patterns',
          tag: 'warning',
          title: 'Letters leave fingerprints',
          body: [
            'In English, E, T, A and O are common while Q and Z are rare. A substitution cipher keeps those counts, just under new names.',
            'Compare the ciphertext bars with English. The tallest ciphertext letters are probably E and T. Arab scholar **al-Kindi** described this attack in the 9th century.',
          ],
          scene: 'frequency',
          s: { cipher: 'GSV NVVGRMT RH ZG GSV LOW YIRWTV ZG MRMV GSV MVCG NLIMRMT', english: true },
          note: {
            title: 'The lesson',
            lines: [
              { text: 'A huge key space is not enough', tone: 'bad' },
              { text: 'The output must not leak patterns', tone: 'good' },
            ],
          },
        },
        {
          label: 'One-time pad',
          tag: 'concept',
          title: 'The perfect cipher',
          body: [
            'Combine each letter with a truly random key letter, and use a key as long as the message. This **one-time pad** is mathematically unbreakable: every plaintext is equally likely.',
            'The catch: the key must be as long as all the data, shared in advance, and **never reused**. Soviet pads were reused in the 1940s and the US VENONA project read thousands of messages.',
          ],
          s: { shift: 0, text: 'ATTACK AT DAWN', mode: 'pad' },
          stats: [
            { label: 'Security', value: 'perfect', tone: 'good' },
            { label: 'Practical', value: 'no', tone: 'bad' },
          ],
        },
        {
          label: 'AES',
          tag: 'concept',
          title: 'Modern block ciphers',
          body: [
            'AES (2001) takes a 128-bit block and a 128, 192 or 256-bit key, then mixes them through 10 to 14 rounds of substitution and permutation. A one-bit change in the input changes about half the output bits.',
            'The output has no usable pattern, so the only known general attack is trying keys. With 2¹²⁸ keys, that is out of reach.',
          ],
          scene: 'hash',
          s: { a: 'ATTACK AT DAWN', b: 'ATTACK AT DAWM', algo: 'SHA-256', label: 'mixing (shown with SHA-256)' },
          stats: [
            { label: 'Keys', value: '2¹²⁸ or more', tone: 'good' },
            { label: 'Patterns', value: 'none known', tone: 'good' },
          ],
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'What every break had in common',
          body: [
            'Caesar fell to brute force. Substitution fell to patterns. The pad fell when keys were reused. Modern ciphers like AES are designed so the only attack left is trying keys.',
            '**Symmetric** ciphers like AES are in good shape against quantum computers too. The weak point is how Alice and Bob agree on the key, which is where public-key crypto and post-quantum come in.',
          ],
          s: { shift: 13, text: 'QUANTUM SAFE' },
        },
      ],
      quiz: [
        {
          q: 'Why do substitution ciphers fall even with 4 × 10²⁶ keys?',
          options: ['Computers are fast', 'Letter frequencies survive encryption', 'The key is always 3'],
          answer: 1,
          why: 'The mapping hides letter names but not how often each appears.',
        },
        {
          q: 'What breaks a one-time pad?',
          options: ['A quantum computer', 'Reusing the pad', 'Short messages'],
          answer: 1,
          why: 'Used once with truly random keys it is perfect. Reuse leaks the plaintexts.',
        },
        {
          q: 'For a well-designed cipher like AES, the best generic attack is...',
          options: ['Frequency analysis', 'Trying keys', 'Reading the source code'],
          answer: 1,
          why: 'Good ciphers leave no patterns, so attackers are left with brute force.',
        },
      ],
      next: 'Keys and brute force',
      sources: [
        { label: 'FIPS 197: AES', url: 'https://csrc.nist.gov/pubs/fips/197/final' },
      ],
    },
    {
      id: 'key-size',
      title: 'Keys and Brute Force',
      subtitle: 'How big is big enough? Exponential growth, and what Grover’s algorithm does to it.',
      minutes: 7,
      level: 'beginner',
      scene: 'keyspace',
      learn: [
        'Why each extra key bit doubles the work',
        'Why 56-bit DES fell and 128-bit AES stands',
        'What Grover’s algorithm means for symmetric keys',
      ],
      steps: [
        {
          label: 'Doubling',
          tag: 'setup',
          title: 'Every bit doubles',
          body: [
            'A key with **n** bits has 2ⁿ possible values. Adding one bit doubles the number of keys. Adding ten bits multiplies it by about a thousand.',
            'Assume Eve can test a trillion (10¹²) keys per second, much more than any single machine today.',
          ],
          s: { rows: [{ label: '8-bit', bits: 8 }, { label: '16-bit', bits: 16 }, { label: '32-bit', bits: 32 }] },
        },
        {
          label: 'DES',
          tag: 'warning',
          title: 'DES and 56 bits',
          body: [
            'DES, the 1977 US standard, used 56-bit keys. In 1998 the EFF built "Deep Crack" for about $250,000 and found a DES key in 56 hours. In 1999 it took under a day.',
            'At a trillion guesses per second, 2⁵⁶ keys take less than a day.',
          ],
          s: { rows: [{ label: 'DES 56-bit', bits: 56, tone: 'bad' }, { label: '64-bit', bits: 64 }] },
          stats: [{ label: 'DES', value: 'broken 1998', tone: 'bad' }],
        },
        {
          label: '128 bits',
          tag: 'concept',
          title: 'AES-128',
          body: [
            '2¹²⁸ is about 3.4 × 10³⁸. At a trillion guesses per second it would take around 10¹⁹ years. The universe is about 1.4 × 10¹⁰ years old.',
            'Even a billion such machines would not help. This is why 128 bits is the standard minimum.',
          ],
          s: { rows: [{ label: 'DES 56-bit', bits: 56, tone: 'bad' }, { label: 'AES-128', bits: 128, tone: 'good' }, { label: 'AES-256', bits: 256, tone: 'good' }] },
          stats: [{ label: 'AES-128', value: '~10¹⁹ years', tone: 'good' }],
          deeper: [
            {
              title: 'How long is 2¹²⁸?',
              body: [
                '$2^{128} \\approx 3.4 \\times 10^{38}$. A machine testing $10^{18}$ keys per second, far beyond any real hardware, would need about $3.4 \\times 10^{20}$ seconds.',
                'That is roughly $10^{13}$ years, about 800 times the age of the universe. On average you find the key halfway through, which saves only one bit.',
              ],
            },
          ],
        },
        {
          label: 'Grover',
          tag: 'concept',
          title: 'Grover’s algorithm',
          body: [
            'A quantum computer running **Grover’s algorithm** can search 2ⁿ keys in about 2ⁿ⁄² steps. On paper, a 128-bit key behaves like a 64-bit one.',
            'In practice Grover’s steps must run one after another, they do not split well across many machines, and each step is slow on quantum hardware. NIST still considers AES-128 acceptable.',
          ],
          s: { rows: [{ label: 'AES-128', bits: 128 }, { label: 'AES-256', bits: 256 }], grover: true },
          stats: [
            { label: 'Grover speed-up', value: 'square root' },
            { label: 'Fix', value: 'double the key', tone: 'good' },
          ],
          deeper: [
            {
              title: 'Why Grover does not parallelise well',
              body: [
                'Grover needs about $\\tfrac{\\pi}{4}\\sqrt{N}$ sequential steps. For AES-128 that is around $2^{64}$ steps, one after another.',
                'Split the search over k machines and each still needs $\\sqrt{N/k}$ steps: k machines give only a $\\sqrt{k}$ speed-up. Classical brute force gets a full k times speed-up from k machines.',
              ],
            },
          ],
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Symmetric crypto survives',
          body: [
            'Grover only gives a square-root speed-up, so using **AES-256** and SHA-256 or larger keeps a wide margin.',
            'The real quantum danger is not to AES. It is to the public-key maths used to share AES keys, which **Shor’s algorithm** breaks completely.',
          ],
          s: { rows: [{ label: 'AES-256 vs Grover', bits: 128, tone: 'good' }, { label: 'RSA-2048 vs Shor', bits: 0, tone: 'bad', text: 'hours to days on a CRQC' }] },
        },
      ],
      quiz: [
        {
          q: 'Going from a 64-bit to a 74-bit key multiplies the brute-force work by about...',
          options: ['10', '1,000', '1,000,000'],
          answer: 1,
          why: '2¹⁰ = 1024.',
        },
        {
          q: 'On paper, Grover’s algorithm turns AES-256 into roughly...',
          options: ['a 128-bit search', 'a 16-bit search', 'nothing, it breaks it'],
          answer: 0,
          why: 'Square root of 2²⁵⁶ is 2¹²⁸.',
        },
        {
          q: 'Which is the bigger quantum threat?',
          options: ['Grover against AES', 'Shor against RSA and elliptic curves', 'Both equally'],
          answer: 1,
          why: 'Shor gives an exponential speed-up and fully breaks RSA and ECC.',
        },
      ],
      next: 'Hash functions',
    },
    {
      id: 'hashes',
      title: 'Hash Functions',
      subtitle: 'Digital fingerprints that let you spot any change, and the root of trust for one whole family of post-quantum signatures.',
      minutes: 8,
      level: 'beginner',
      scene: 'hash',
      learn: [
        'What a hash function does',
        'The avalanche effect',
        'Preimage and collision resistance',
        'Why hashes are considered quantum-safe',
      ],
      steps: [
        {
          label: 'Fingerprint',
          tag: 'setup',
          title: 'Any input, fixed output',
          body: [
            'A **hash function** takes any amount of data and returns a short fixed-size digest. SHA-256 always returns 256 bits, whether you hash one word or a whole film.',
            'The same input always gives the same digest. That makes it a fingerprint for data.',
          ],
          s: { a: 'hello', algo: 'SHA-256' },
          stats: [{ label: 'Output', value: '256 bits' }],
        },
        {
          label: 'Avalanche',
          tag: 'concept',
          title: 'Change one letter',
          body: [
            'Change "hello" to "hellp" and about **half** of the 256 output bits flip. The two digests look completely unrelated.',
            'This **avalanche effect** means you cannot nudge an input to get a nearby output.',
          ],
          s: { a: 'hello', b: 'hellp', algo: 'SHA-256' },
        },
        {
          label: 'One way',
          tag: 'concept',
          title: 'You cannot go backwards',
          body: [
            'Given a digest, finding any input that produces it should take about 2²⁵⁶ tries for SHA-256. This is **preimage resistance**.',
            'Websites store password hashes (with salt and a slow hash like Argon2) for this reason.',
          ],
          s: { a: 'my secret password', algo: 'SHA-256', hideInput: true },
          stats: [{ label: 'Preimage', value: '~2²⁵⁶ tries', tone: 'good' }],
        },
        {
          label: 'Collisions',
          tag: 'concept',
          title: 'Two inputs, one digest',
          body: [
            'Because outputs are fixed-size, collisions must exist. A good hash makes them practically impossible to find: about 2¹²⁸ work for SHA-256 due to the birthday paradox.',
            'MD5 and SHA-1 lost this property. A real SHA-1 collision was published in 2017 (SHAttered), and they must not be used for signatures.',
          ],
          s: { a: 'contract v1', b: 'contract v2', algo: 'SHA-256' },
          note: {
            title: 'Retired',
            lines: [
              { text: 'MD5: collisions in seconds', tone: 'bad' },
              { text: 'SHA-1: collision found 2017', tone: 'bad' },
              { text: 'SHA-256, SHA-3: fine', tone: 'good' },
            ],
          },
          deeper: [
            {
              title: 'The birthday bound',
              body: [
                'With $n$-bit outputs, a collision is expected after about $2^{n/2}$ random tries, not $2^n$. In a room of 23 people, two share a birthday with probability over 50%.',
                'So SHA-256 gives about 128-bit collision resistance. SHA-1, with 160 bits, promised 80, and SHAttered beat that with a smarter attack.',
              ],
            },
          ],
        },
        {
          label: 'Quantum',
          tag: 'insight',
          title: 'Hashes and quantum computers',
          body: [
            'Shor’s algorithm does not apply to hash functions. Grover speeds up preimage search to about 2¹²⁸ for SHA-256, still far out of reach.',
            'That makes hashes the most trusted post-quantum building block. **SLH-DSA**, one of the three NIST post-quantum standards, builds signatures from nothing but a hash function.',
          ],
          s: { a: 'quantum safe', algo: 'SHA3-256' },
          stats: [{ label: 'Quantum impact', value: 'small', tone: 'good' }],
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Fingerprints for data',
          body: [
            'Hashes are fast, one-way and collision-resistant. They detect tampering, store passwords, build signatures and appear inside ML-KEM and ML-DSA too (both use SHA-3 and SHAKE internally).',
            'Next module: how two strangers agree on a secret key over an open network.',
          ],
          s: { a: 'ML-KEM uses SHA3-256, SHA3-512, SHAKE128, SHAKE256', algo: 'SHA3-256' },
        },
      ],
      quiz: [
        {
          q: 'You change one character in a file. Roughly how many bits of its SHA-256 digest change?',
          options: ['1', 'About half (128)', 'All 256'],
          answer: 1,
          why: 'The avalanche effect flips about half the bits.',
        },
        {
          q: 'Which hash should no longer be used for signatures?',
          options: ['SHA-1', 'SHA-256', 'SHA3-256'],
          answer: 0,
          why: 'Practical SHA-1 collisions exist since 2017.',
        },
        {
          q: 'Which NIST post-quantum signature is built only from hash functions?',
          options: ['ML-DSA', 'SLH-DSA', 'ML-KEM'],
          answer: 1,
          why: 'SLH-DSA (formerly SPHINCS+) relies only on hash function security.',
        },
      ],
      next: 'Sharing a secret in public',
      sources: [
        { label: 'SHAttered: the first SHA-1 collision', url: 'https://shattered.io/' },
        { label: 'FIPS 180-4: secure hash standard', url: 'https://csrc.nist.gov/pubs/fips/180-4/upd1/final' },
      ],
    },
  ],
};

export default m2;
