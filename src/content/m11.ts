import type { Module } from './types';

const m11: Module = {
  id: 'implementation-security',
  title: 'Implementation Security',
  color: 'rose',
  blurb: 'Good maths, broken code. Timing leaks, faults, bad randomness, stateful keys and how to test for all of them.',
  lessons: [
    {
      id: 'constant-time',
      title: 'Constant-Time Code',
      subtitle: 'If running time depends on a secret, the clock becomes a side channel. See it leak, then fix it.',
      minutes: 13,
      level: 'intermediate',
      scene: 'v2-timing',
      learn: ['What a timing side channel is', 'Why averaging defeats noise', 'Which code patterns leak', 'How to write and check constant-time code'],
      steps: [
        {
          label: 'The idea',
          tag: 'setup',
          title: 'Time is an output too',
          body: [
            'A function returns a value, but it also takes some time to do it. If that time depends on a secret, anyone who can measure it learns something about the secret.',
            'Servers decrypt attacker-chosen messages all day. An attacker on the network can time each response.',
          ],
          s: { beat: 0, code: 'branch' },
        },
        {
          label: 'Branch',
          tag: 'concept',
          title: 'A branch on a secret bit',
          body: [
            'The code in the scene takes a slow path when a secret bit is 1 and a fast path when it is 0. Play the scene: each timed run lands in the histogram.',
            'At the third beat the histogram splits by secret bit. Two humps means the time reveals the bit.',
          ],
          s: { beat: 2, code: 'branch', noise: 12 },
        },
        {
          label: 'Guess',
          tag: 'try',
          title: 'Recover the key',
          body: [
            'Step to the last beat. The attacker averages a few runs per bit and guesses 1 if the average is slow. With a big leak, nearly every bit comes out right.',
            'Click any bit to see its real value and the guess.',
          ],
          s: { beat: 4, code: 'branch', noise: 12, runs: 10 },
        },
        {
          label: 'Noise',
          tag: 'concept',
          title: 'Noise only slows the attacker',
          body: [
            'Real networks add jitter. Push the **noise** slider up and the humps blur together. Now drag **runs per bit** up: the averages separate again.',
            'Averaging n runs shrinks noise by $\\sqrt{n}$. Noise raises the attacker’s cost. It never removes the leak.',
          ],
          s: { beat: 4, code: 'branch', noise: 40, runs: 4 },
          deeper: [
            {
              title: 'How many runs are enough',
              body: [
                'With leak $\\Delta$ cycles and noise $\\sigma$, the average of n runs has spread $\\sigma/\\sqrt{n}$. Guessing by the midpoint fails with probability about $\\Phi(-\\Delta\\sqrt{n}/(2\\sigma))$.',
                'To push that below 1% you need roughly $n \\approx (4.7\\,\\sigma/\\Delta)^2$ runs. Halve the leak and the attacker needs four times as many.',
              ],
            },
          ],
        },
        {
          label: 'Small leaks',
          tag: 'warning',
          title: 'Small leaks still leak',
          body: [
            'Switch the code to **Division**. The leak is a handful of cycles, smaller than the noise. Turn runs per bit up to 200 and watch the guesses become accurate.',
            'Attackers have patience and scripts. "Too small to matter" is rarely true.',
          ],
          s: { beat: 4, code: 'div', noise: 12, runs: 200 },
        },
        {
          label: 'Fixed',
          tag: 'concept',
          title: 'Constant-time code',
          body: [
            'Switch to **Constant time**. The two histograms sit on top of each other, and the guesses are coin flips no matter how many runs you average.',
            'Constant time means: no branches, memory addresses or variable-time instructions that depend on secrets.',
          ],
          s: { beat: 4, code: 'ct', noise: 12, runs: 200 },
        },
        {
          label: 'Patterns',
          tag: 'concept',
          title: 'What to avoid',
          body: [
            '**Branches** on secrets: `if (secret)`. **Table lookups** with secret indexes: caches remember which line was read. **Early-exit compares** like `memcmp`, which stop at the first difference.',
            '**Variable-time instructions**: division on many CPUs, and on some, even multiplication.',
          ],
          note: {
            title: 'Leaky compare',
            lines: [{ text: 'for i: if a[i] != b[i] return 0', tone: 'bad' }, { text: 'd = 0; for i: d |= a[i] ^ b[i]', tone: 'good' }, { text: 'return (d - 1) >> 31 & 1', tone: 'good' }],
          },
          s: { beat: 2, code: 'branch' },
        },
        {
          label: 'Select',
          tag: 'concept',
          title: 'Masks instead of branches',
          body: [
            'To choose between two values without branching, build a mask that is all ones or all zeros from the condition and blend: `r = (a & mask) | (b & ~mask)`.',
            'ML-KEM uses this pattern to pick the real key or the implicit-rejection key after its re-encryption check.',
          ],
          s: { beat: 4, code: 'ct' },
        },
        {
          label: 'Compilers',
          tag: 'warning',
          title: 'The compiler is not on your side',
          body: [
            'Compilers optimise for speed, not secrecy. They may turn a careful mask back into a branch, or a constant division into a multiply on one CPU and a `DIV` on another.',
            'Check the generated machine code for each target you ship, and re-check after compiler upgrades.',
          ],
          s: { beat: 4, code: 'div' },
        },
        {
          label: 'Testing',
          tag: 'try',
          title: 'Checking for leaks',
          body: [
            'Two practical checks. Statistical: time millions of runs with two classes of secret input and test whether the distributions differ. Memory-checker trick: mark secret bytes as uninitialised and run under a tool like Valgrind; any branch or lookup on them gets flagged.',
            'Neither is proof, but both catch the common mistakes.',
          ],
          s: { beat: 3, code: 'ct', runs: 50 },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Same time, whatever the secret',
          body: [
            'Timing leaks turn a remote server into an oracle. Averaging beats noise. Write code with no secret-dependent branches, indexes or variable-time instructions, then verify the compiled output.',
          ],
          s: { beat: 4, code: 'ct' },
        },
      ],
      quiz: [
        { q: 'An attacker sees timing noise 4× bigger than the leak. What does that mean?', options: ['The code is safe', 'They need more measurements', 'Timing attacks are impossible'], answer: 1, why: 'Averaging n runs shrinks noise by √n.' },
        { q: 'Why is memcmp a problem for comparing MACs or ciphertexts?', options: ['It is slow', 'It stops at the first difference, so time reveals how many bytes matched', 'It needs a null terminator'], answer: 1, why: 'Use a compare that always touches every byte.' },
        { q: 'Which can leak even without any if-statement?', options: ['A table lookup with a secret index', 'XOR of two registers', 'Adding two constants'], answer: 0, why: 'Caches reveal which address was read.' },
      ],
      next: 'KyberSlash: a real case',
      sources: [
        { label: 'KyberSlash', url: 'https://kyberslash.cr.yp.to/' },
        { label: 'FIPS 203: ML-KEM', url: 'https://csrc.nist.gov/pubs/fips/203/final' },
      ],
    },
    {
      id: 'kyberslash',
      title: 'KyberSlash: a Case Study',
      subtitle: 'One line of C that divided a secret by 3329, found in many Kyber libraries in 2023 and 2024.',
      minutes: 11,
      level: 'advanced',
      scene: 'v2-timing',
      learn: ['Where the vulnerable division was', 'Why it depended on compiler and CPU', 'How fast keys came out', 'How it was fixed and what it teaches'],
      steps: [
        {
          label: 'The line',
          tag: 'setup',
          title: 'Decoding a message bit',
          body: [
            'When Kyber decrypts, it turns each coefficient back into a message bit by rounding: is it closer to 0 or to q/2? The reference code computed this with a division by q = 3329.',
            'The numerator came from secret data. The denominator was public. That looked harmless.',
          ],
          s: { beat: 0, code: 'div' },
          note: {
            title: 'Reference code, before the fix',
            lines: [{ text: 't = (((x << 1) + 3329/2) / 3329) & 1;', tone: 'bad' }],
          },
        },
        {
          label: 'Why',
          tag: 'concept',
          title: 'Division time varies',
          body: [
            'On many CPUs a `DIV` instruction takes a number of cycles that depends on its inputs. A secret numerator means secret-dependent time.',
            'The KyberSlash team found this pattern in a long list of Kyber libraries, across languages.',
          ],
          s: { beat: 2, code: 'div', noise: 6 },
        },
        {
          label: 'Compiler',
          tag: 'warning',
          title: 'It depends on the build',
          body: [
            'Whether a `/ 3329` becomes a `DIV` depends on CPU, compiler and flags. The KyberSlash FAQ notes that on Intel and AMD, `gcc -Os` emits division instructions while `-O3` emits multiplications. On RISC-V both emit divisions.',
            'Some platforms have no divide instruction and call a software routine, which is variable time too.',
          ],
          s: { beat: 2, code: 'div', noise: 6 },
        },
        {
          label: 'Two bugs',
          tag: 'concept',
          title: 'KyberSlash1 and KyberSlash2',
          body: [
            'The researchers named two sites. Both are secret-dependent divisions in decapsulation. Their demos recovered complete secret keys from the November 2023 reference code: KyberSlash1 on a Raspberry Pi 2 and KyberSlash2 on an Arm Cortex-M4. The paper reports minutes for KyberSlash2 and hours for KyberSlash1.',
            'The attack chooses ciphertexts so that the timing of each division reveals information about the secret key.',
          ],
          s: { beat: 4, code: 'div', noise: 6, runs: 60 },
          stats: [{ label: 'Key recovery', value: 'minutes to hours', tone: 'bad' }],
        },
        {
          label: 'Tiny',
          tag: 'insight',
          title: 'Single cycles are enough',
          body: [
            'Some of the measured variations were only one cycle. The attack still worked because the attacker can repeat measurements and average.',
            'Set noise high and runs low in the scene. Then raise runs. This is the whole story of small leaks.',
          ],
          s: { beat: 4, code: 'div', noise: 30, runs: 8 },
        },
        {
          label: 'Fix',
          tag: 'concept',
          title: 'Multiply and shift',
          body: [
            'The fix replaces division with a multiplication by a precomputed constant and a shift. For every possible input, `((2x + 1665) · 80635) >> 28` gives the same bit as the old division.',
            'Switch the scene to **Constant time** to see the two humps merge.',
          ],
          s: { beat: 4, code: 'ct', runs: 60 },
          deeper: [
            {
              title: 'Why the constant works',
              body: [
                '$2^{28}/3329 \\approx 80635.6$, so multiplying by 80635 and shifting right by 28 approximates dividing by 3329. Adding 1665 instead of 1664 absorbs the rounding error.',
                'You can check it exhaustively: there are only 3329 possible coefficient values.',
              ],
            },
          ],
        },
        {
          label: 'Multiply',
          tag: 'warning',
          title: 'Even multiply can be risky',
          body: [
            'The KyberSlash FAQ warns that some CPUs have variable-time multiplication too, often undocumented. That is a general issue for lattice code, which multiplies a lot.',
            'Constant time is a property of code on a specific processor, not of source code alone.',
          ],
          s: { beat: 4, code: 'ct' },
        },
        {
          label: 'Lessons',
          tag: 'insight',
          title: 'What it teaches',
          body: [
            'The algorithm was fine. The reference code was copied widely and the pattern spread. Fixes had to land in each library separately.',
            'Keep an inventory of which crypto libraries and versions you ship, so you can patch quickly when the next one lands.',
          ],
          s: { beat: 4, code: 'div' },
        },
        {
          label: 'Check',
          tag: 'try',
          title: 'Check your own code',
          body: [
            'Search your codebase for `/` and `%` on values derived from secret keys, including in dependencies you vendor. Look at the generated assembly for `div` or `idiv` instructions.',
            'Prefer libraries that publish constant-time testing in their CI.',
          ],
          s: { beat: 4, code: 'ct' },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'One division, many libraries',
          body: [
            'KyberSlash was a secret-dependent division in Kyber decapsulation, exploitable for key recovery in minutes to hours. It was fixed with multiply-and-shift. The deeper lesson: check compiled code on each target and keep libraries up to date.',
          ],
          s: { beat: 4, code: 'ct' },
        },
      ],
      quiz: [
        { q: 'What made the KyberSlash code variable time?', options: ['A secret-dependent branch', 'Division with a secret numerator', 'A cache lookup'], answer: 1, why: 'DIV time depends on its inputs on many CPUs.' },
        { q: 'Why did KyberSlash depend on compiler flags?', options: ['Some flags turn division by a constant into multiplication', 'Flags change the key size', 'It did not'], answer: 0, why: 'gcc -O3 used multiplications, -Os used DIV on x86.' },
        { q: 'What replaced the division?', options: ['A lookup table', 'Multiply by a constant and shift', 'A loop'], answer: 1, why: '(2x + 1665) · 80635 >> 28.' },
      ],
      next: 'Faults and bad randomness',
      sources: [
        { label: 'KyberSlash', url: 'https://kyberslash.cr.yp.to/' },
        { label: 'KyberSlash FAQ', url: 'https://kyberslash.cr.yp.to/faq.html' },
        { label: 'KyberSlash demos', url: 'https://kyberslash.cr.yp.to/demos.html' },
        { label: 'KyberSlash paper (IACR ePrint 2024/1049)', url: 'https://eprint.iacr.org/2024/1049' },
      ],
    },
    {
      id: 'faults-randomness',
      title: 'Faults and Bad Randomness',
      subtitle: 'Glitch a signer or starve it of entropy and the key falls out. Where randomness comes from and how to protect it.',
      minutes: 13,
      level: 'advanced',
      scene: 'v2-hsm',
      learn: ['What a fault attack is', 'Why deterministic signing plus faults is dangerous', 'What breaks when randomness fails', 'How DRBGs and entropy sources fit together'],
      steps: [
        {
          label: 'Faults',
          tag: 'setup',
          title: 'Making hardware misbehave',
          body: [
            'A **fault attack** disturbs a device while it computes: a voltage glitch, a clock glitch, a laser pulse. An instruction gets skipped or a value flips.',
            'The output is now wrong, and a wrong output computed from a secret can reveal that secret.',
          ],
          s: { beat: 1, alg: 'mldsa65' },
        },
        {
          label: 'Deterministic',
          tag: 'warning',
          title: 'Same message, same mask',
          body: [
            'In deterministic ML-DSA, the mask y depends only on the key and message. Sign a message twice and you get the same y both times.',
            'Now fault one of the two runs so the challenge c changes. The two responses are $z = y + c s_1$ and $z′ = y + c′ s_1$. Subtract them and y cancels: $z - z′ = (c - c′) s_1$. The secret is a short linear solve away.',
          ],
          scene: 'rejection',
          s: { stage: 2 },
        },
        {
          label: 'Hedged',
          tag: 'concept',
          title: 'Hedged signing',
          body: [
            'FIPS 204’s default **hedged** mode mixes fresh randomness into y. Two signatures of the same message use different masks, so the subtraction trick fails.',
            'This is why the standard makes hedged the default and keeps deterministic signing only for cases that need it.',
          ],
          scene: 'rejection',
          s: { stage: 4 },
        },
        {
          label: 'Defences',
          tag: 'concept',
          title: 'Defending against faults',
          body: [
            'Common defences: **verify after signing** before releasing a signature, run critical steps twice and compare, add sensors that detect glitches, and keep signing inside tamper-resistant hardware.',
            'In the scene, turn on **Tamper**: the HSM refuses an image whose signature does not verify.',
          ],
          s: { beat: 4, alg: 'mldsa65', tamper: true },
        },
        {
          label: 'Randomness',
          tag: 'setup',
          title: 'Where PQC needs random bytes',
          body: [
            'ML-KEM KeyGen needs 64 random bytes, and Encaps needs 32 for the message m. ML-DSA KeyGen needs a 32-byte seed, and hedged signing needs 32 more. SLH-DSA needs seeds and a per-signature random value.',
            'If any of these are predictable, the security proofs do not apply.',
          ],
          s: { beat: 0, alg: 'mldsa65' },
        },
        {
          label: 'Encaps RNG',
          tag: 'warning',
          title: 'A broken RNG in Encaps',
          body: [
            'In ML-KEM Encaps, the shared key comes from $(K, r) = G(m \\| H(ek))$. Everything except m is public. If an attacker can guess m, they compute K themselves, without touching the lattice.',
            'Weak randomness turns a 192-bit security level into however few bits the RNG really had.',
          ],
          scene: 'kem',
          s: { stage: 3 },
        },
        {
          label: 'History',
          tag: 'insight',
          title: 'It has happened before',
          body: [
            'In 2008 Debian found that a change to its OpenSSL package had left the process ID as almost the only seed for keys (CVE-2008-0166). Keys made on affected systems for about two years came from a tiny set.',
            'In 2010 researchers showed that the Sony PlayStation 3 signed code with ECDSA using the same nonce every time, which revealed the signing key.',
          ],
          s: { beat: 0, alg: 'mldsa65', probe: false },
        },
        {
          label: 'DRBG',
          tag: 'concept',
          title: 'Entropy source plus DRBG',
          body: [
            'Systems combine an **entropy source** (physical noise, tested as in NIST SP 800-90B) with a **deterministic random bit generator** (DRBG) that stretches a seed into many bytes (SP 800-90A: Hash_DRBG, HMAC_DRBG, CTR_DRBG).',
            'NIST SP 800-90C, finalised in September 2025, specifies how to build complete random bit generators from the two.',
          ],
          s: { beat: 0, alg: 'mldsa65' },
        },
        {
          label: 'QRNG',
          tag: 'concept',
          title: 'What a QRNG adds',
          body: [
            'A quantum random number generator is an entropy source based on quantum effects. It still feeds a DRBG and still needs health tests. It does not make the cryptography post-quantum.',
            'The quantum toolbox module covers QRNGs in more detail.',
          ],
          s: { beat: 0, alg: 'mldsa65' },
        },
        {
          label: 'Practice',
          tag: 'try',
          title: 'Practical rules',
          body: [
            'Use the operating system’s RNG (`getrandom`, `BCryptGenRandom`, `crypto.getRandomValues`) or an HSM. Never seed from time or process IDs. Re-seed after forks and VM snapshots, since cloned state means cloned random numbers.',
            'Log and alarm on RNG health-test failures instead of carrying on.',
          ],
          s: { beat: 1, alg: 'mldsa65' },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Hardware lies, RNGs fail',
          body: [
            'Faults can turn deterministic signatures into key leaks, so use hedged signing and verify before release. Predictable randomness breaks ML-KEM and signatures regardless of the maths. Use tested entropy sources and standard DRBGs, and re-seed after cloning.',
          ],
          s: { beat: 4, alg: 'mldsa65' },
        },
      ],
      quiz: [
        { q: 'Why does hedged ML-DSA resist the two-signature fault attack?', options: ['Its signatures are smaller', 'Fresh randomness gives a different mask y each time', 'It does not use a hash'], answer: 1, why: 'Without the same y, the subtraction no longer cancels it.' },
        { q: 'If ML-KEM Encaps uses a predictable m, what can an attacker do?', options: ['Nothing', 'Recompute the shared key from public data', 'Only learn the ciphertext length'], answer: 1, why: 'K is derived from m and the public key hash.' },
        { q: 'What should happen after a VM snapshot is restored?', options: ['Nothing', 'Re-seed the RNG', 'Rotate the TLS certificate'], answer: 1, why: 'Clones share DRBG state and would repeat outputs.' },
      ],
      next: 'Stateful hash signatures',
      sources: [
        { label: 'FIPS 204: ML-DSA', url: 'https://csrc.nist.gov/pubs/fips/204/final' },
        { label: 'NIST SP 800-90B: entropy sources', url: 'https://csrc.nist.gov/pubs/sp/800/90/b/final' },
        { label: 'NIST SP 800-90C: RBG constructions', url: 'https://csrc.nist.gov/pubs/sp/800/90/c/final' },
        { label: 'CVE-2008-0166', url: 'https://nvd.nist.gov/vuln/detail/CVE-2008-0166' },
      ],
    },
    {
      id: 'stateful-sigs',
      title: 'LMS and XMSS: Keeping State',
      subtitle: 'Hash-based signatures that are small and fast, as long as you never use a leaf twice.',
      minutes: 12,
      level: 'advanced',
      scene: 'tree',
      learn: ['How LMS and XMSS differ from SLH-DSA', 'Why state must never roll back', 'What SP 800-208 requires', 'Where stateful signatures fit'],
      steps: [
        {
          label: 'Why',
          tag: 'setup',
          title: 'Signatures you can trust for decades',
          body: [
            'Firmware and boot loaders are signed once and verified for years. Their security should rest on the most conservative assumption available: that hash functions are hard to invert.',
            '**LMS** (RFC 8554) and **XMSS** (RFC 8391) are hash-based signatures standardised before the NIST PQC process finished.',
          ],
          s: { mode: 'merkle' },
        },
        {
          label: 'Tree',
          tag: 'concept',
          title: 'One tree, many one-time keys',
          body: [
            'Both build a Merkle tree over 2ʰ one-time keys. Each signature uses the next unused leaf and includes the authentication path to the root.',
            'Heights of 10 to 25 give about a thousand to tens of millions of signatures per key.',
          ],
          s: { mode: 'path', leaf: 5 },
        },
        {
          label: 'Smaller',
          tag: 'concept',
          title: 'Smaller than SLH-DSA',
          body: [
            'Because the signer tracks which leaves were used, LMS and XMSS do not need SLH-DSA’s huge tree or FORS. An LMS signature with height 10 and Winternitz parameter 4 is about 2.5 KB, versus 7.9 KB for SLH-DSA-128s.',
          ],
          scene: 'v2-iot',
          s: { beat: 2, alg: 'slh128s', ram: 16, kbps: 5 },
          deeper: [
            {
              title: 'Working out the LMS size',
              body: [
                'With SHA-256 (n = 32) and W = 4, LM-OTS uses p = 67 chains: $4 + 32 + 67 \\cdot 32 = 2180$ bytes. The LMS signature adds a 4-byte index, a 4-byte type and $h \\cdot 32$ bytes of path: $2180 + 8 + 320 = 2508$ bytes for h = 10.',
              ],
            },
          ],
        },
        {
          label: 'Reuse',
          tag: 'warning',
          title: 'Reusing a leaf is fatal',
          body: [
            'Each leaf is a one-time key. Sign two different messages with the same leaf and an attacker can combine the revealed chain values to forge signatures on new messages.',
            'In the scene, the reused leaf is shown in red.',
          ],
          s: { mode: 'reuse', leaf: 2 },
        },
        {
          label: 'Rollback',
          tag: 'warning',
          title: 'State must never go backwards',
          body: [
            'The danger is not forgetting to increment. It is the counter rolling back: restoring a backup, cloning a VM, a crash between signing and saving the new index.',
            'Write the incremented index to durable storage **before** releasing the signature.',
          ],
          s: { mode: 'reuse', leaf: 2 },
        },
        {
          label: 'SP 800-208',
          tag: 'concept',
          title: 'NIST SP 800-208',
          body: [
            'NIST approved LMS, XMSS and their multi-tree versions (HSS and XMSS^MT) in **SP 800-208** (October 2020). It requires key and signature generation in **hardware cryptographic modules** that never export private keys, even encrypted.',
            'Those modules must be validated to FIPS 140 Level 3 or higher.',
          ],
          scene: 'v2-hsm',
          s: { beat: 1, alg: 'mldsa65' },
          stats: [{ label: 'Published', value: 'Oct 2020' }],
        },
        {
          label: 'Counters',
          tag: 'concept',
          title: 'Monotonic counters',
          body: [
            'SP 800-208 points out that some modules have **monotonic counters** that are guaranteed to increase every time they are read. Using one to pick the next leaf avoids reuse after a restart.',
          ],
          scene: 'v2-hsm',
          s: { beat: 1, alg: 'mldsa65' },
        },
        {
          label: 'Backups',
          tag: 'insight',
          title: 'Backups without copies',
          body: [
            'You cannot simply copy the private key to a second HSM: both might sign with the same leaf. Multi-tree schemes let you give different subtrees to different modules, so each has its own range of leaves.',
            'Plan this at key generation time. It cannot be added afterwards.',
          ],
          s: { mode: 'hyper' },
        },
        {
          label: 'Fit',
          tag: 'try',
          title: 'Where it fits',
          body: [
            'Good fit: firmware and boot signing, where one well-guarded signer produces a modest number of signatures. Poor fit: TLS servers or anything with many signers and replicas.',
            'For general use, SLH-DSA gives the same hash-only security without state, at a size cost.',
          ],
          scene: 'v2-iot',
          s: { beat: 2, alg: 'slh128s' },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Small, fast and stateful',
          body: [
            'LMS and XMSS are hash-based and compact, but each leaf can be used only once. SP 800-208 keeps signing inside non-exporting hardware modules. Use them for firmware signing with careful state handling, and SLH-DSA where state is impractical.',
          ],
          s: { mode: 'hyper' },
        },
      ],
      quiz: [
        { q: 'What is the main operational risk with LMS and XMSS?', options: ['Slow verification', 'Reusing a one-time key after state rolls back', 'Large public keys'], answer: 1, why: 'Leaf reuse enables forgery.' },
        { q: 'Where does SP 800-208 require key and signature generation?', options: ['Any server', 'Hardware cryptographic modules that do not export private keys', 'In the browser'], answer: 1, why: 'Validated at FIPS 140 Level 3 or higher.' },
        { q: 'When should the next index be saved?', options: ['After sending the signature', 'Before releasing the signature', 'Once a day'], answer: 1, why: 'Otherwise a crash can roll the counter back.' },
      ],
      next: 'Testing crypto code',
      sources: [
        { label: 'NIST SP 800-208', url: 'https://csrc.nist.gov/pubs/sp/800/208/final' },
        { label: 'RFC 8554: LMS', url: 'https://www.rfc-editor.org/info/rfc8554' },
        { label: 'RFC 8391: XMSS', url: 'https://www.rfc-editor.org/info/rfc8391' },
      ],
    },
    {
      id: 'testing-crypto',
      title: 'Testing: KATs, Vectors and Fuzzing',
      subtitle: 'How implementers check that ML-KEM and ML-DSA code matches the standard and fails safely.',
      minutes: 12,
      level: 'intermediate',
      scene: 'kem',
      learn: ['What known-answer tests check', 'Where official and edge-case vectors come from', 'Which input checks FIPS 203 requires', 'How fuzzing and differential testing help'],
      steps: [
        {
          label: 'Why',
          tag: 'setup',
          title: 'Crypto bugs are quiet',
          body: [
            'A buggy sort gives an obviously wrong list. A buggy KEM can still produce matching keys between two copies of the same buggy code, and only fail against a correct implementation, or fail safely only in theory.',
            'Testing has to compare against something external.',
          ],
          s: { stage: 0 },
        },
        {
          label: 'KAT',
          tag: 'concept',
          title: 'Known-answer tests',
          body: [
            'A **known-answer test** (KAT) fixes all randomness with a seed and checks that keys, ciphertexts and shared secrets match published outputs byte for byte.',
            'ML-KEM and ML-DSA accept their random inputs as explicit parameters in internal functions, which makes this possible.',
          ],
          s: { stage: 1 },
        },
        {
          label: 'ACVP',
          tag: 'concept',
          title: 'NIST’s validation vectors',
          body: [
            'NIST’s **ACVP** (Automated Cryptographic Validation Protocol) is how labs test implementations for FIPS validation. Its public server repository includes test vectors for ML-KEM keyGen and encapDecap, ML-DSA keyGen, sigGen and sigVer, and SLH-DSA.',
            'Passing these is the baseline for claiming FIPS 203, 204 or 205 conformance.',
          ],
          s: { stage: 2 },
        },
        {
          label: 'Edges',
          tag: 'concept',
          title: 'Edge cases: Wycheproof',
          body: [
            'Official vectors check the normal path. **Project Wycheproof** collects tricky inputs: malformed keys, out-of-range values, invalid signatures that a careless verifier accepts.',
            'It now ships ML-KEM vectors for all three levels and ML-DSA sign and verify vectors.',
          ],
          s: { stage: 3 },
        },
        {
          label: 'Input checks',
          tag: 'warning',
          title: 'FIPS 203 input checks',
          body: [
            'FIPS 203 requires checking inputs. Encaps must check that the encapsulation key decodes to coefficients below q (a **modulus check**). Decaps must check the ciphertext length and that the decapsulation key’s stored hash of ek matches.',
            'Skipping these can make implementations disagree, or worse.',
          ],
          s: { stage: 2 },
        },
        {
          label: 'Rejection',
          tag: 'try',
          title: 'Test the failure path',
          body: [
            'Flip a bit in a ciphertext and decapsulate. A correct ML-KEM returns a different, pseudo-random key, never an error. Check it matches the implicit-rejection value from the vectors.',
            'You can try this live in the Sandbox KEM Lab.',
          ],
          s: { stage: 4 },
        },
        {
          label: 'Fuzzing',
          tag: 'concept',
          title: 'Fuzzing',
          body: [
            'A fuzzer feeds millions of mutated inputs to a parser or decoder and watches for crashes, hangs and sanitizer reports. Key and signature decoders, ASN.1 and certificate parsing are prime targets.',
            'Coverage-guided fuzzers learn which inputs reach new code and explore from there.',
          ],
          s: { stage: 1 },
        },
        {
          label: 'Differential',
          tag: 'concept',
          title: 'Differential testing',
          body: [
            'Run two independent implementations on the same inputs and compare outputs. Any difference means at least one is wrong. This catches bugs that no fixed vector covers, like a verifier accepting a slightly malformed signature.',
          ],
          s: { stage: 3 },
        },
        {
          label: 'Memory',
          tag: 'warning',
          title: 'Memory safety still matters',
          body: [
            'Post-quantum code handles big buffers: kilobyte keys, multi-kilobyte signatures, variable-length hash-based structures. Off-by-one reads and double frees in that handling are ordinary bugs with security impact.',
            'Run tests under AddressSanitizer and keep fuzzers running in CI.',
          ],
          s: { stage: 2 },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Test against the world',
          body: [
            'Use known-answer tests and ACVP vectors for conformance, Wycheproof for edge cases, FIPS 203 input checks for safety, and fuzzing plus differential testing for everything else. Test failure paths as hard as the happy path.',
          ],
          s: { stage: 4 },
        },
      ],
      quiz: [
        { q: 'What does a known-answer test fix in advance?', options: ['The CPU', 'All randomness, via a seed', 'The message length only'], answer: 1, why: 'Then outputs can be compared byte for byte.' },
        { q: 'What must ML-KEM Encaps check about the encapsulation key?', options: ['That it is signed', 'That its coefficients are below q', 'That it is fresh'], answer: 1, why: 'The FIPS 203 modulus check.' },
        { q: 'What does differential testing compare?', options: ['Two implementations on the same inputs', 'Two key sizes', 'Old and new standards'], answer: 0, why: 'Any mismatch points to a bug.' },
      ],
      next: 'Migration engineering',
      sources: [
        { label: 'NIST ACVP', url: 'https://pages.nist.gov/ACVP/' },
        { label: 'ACVP server test vectors', url: 'https://github.com/usnistgov/ACVP-Server' },
        { label: 'Project Wycheproof', url: 'https://github.com/C2SP/wycheproof' },
        { label: 'FIPS 203: ML-KEM', url: 'https://csrc.nist.gov/pubs/fips/203/final' },
      ],
    },
  ],
};

export default m11;
