import type { Module } from './types';

const m10: Module = {
  id: 'algorithms-inside',
  title: 'Inside the Algorithms',
  color: 'lilac',
  blurb: 'Open up ML-KEM, ML-DSA, SLH-DSA, FN-DSA and HQC and see the moving parts.',
  lessons: [
    {
      id: 'mlkem-inside',
      title: 'ML-KEM Under the Hood',
      subtitle: 'Module-LWE, the NTT, compression and the Fujisaki-Okamoto transform, one step at a time.',
      minutes: 16,
      level: 'advanced',
      scene: 'v2-lwe',
      learn: ['The ring and parameters ML-KEM works in', 'How encryption hides a bit in noise', 'Why compression and the NTT matter', 'How FO with implicit rejection makes it CCA-secure'],
      steps: [
        {
          label: 'The ring',
          tag: 'setup',
          title: 'Polynomials modulo 3329',
          body: [
            'ML-KEM works with polynomials of degree below 256 whose coefficients live modulo **q = 3329**, with $x^{256} = -1$. Every key and ciphertext is a short vector of these polynomials.',
            'The rank **k** is 2, 3 or 4 for ML-KEM-512, -768 and -1024. Bigger k means a bigger lattice and more security.',
          ],
          scene: 'structure',
          s: { k: 3, mode: 'module' },
          stats: [
            { label: 'n', value: '256' },
            { label: 'q', value: '3329' },
            { label: 'k', value: '2 / 3 / 4' },
          ],
        },
        {
          label: 'KeyGen',
          tag: 'concept',
          title: 'Key generation is an LWE sample',
          body: [
            'From a 32-byte seed ρ, expand a k×k matrix **A**. Sample small secret **s** and error **e** from a centred binomial distribution. The public key is $t = A s + e$ together with ρ.',
            'Without e this is linear algebra. With e it is Module-LWE, believed hard even for quantum computers.',
          ],
          s: { beat: 0, sigma: 0 },
          deeper: [
            {
              title: 'Centred binomial noise',
              body: [
                'Each noise coefficient is $\\sum_{i=1}^{\\eta} (a_i - b_i)$ for random bits $a_i, b_i$. With $\\eta = 2$ it lies in $[-2, 2]$. ML-KEM-512 uses $\\eta_1 = 3$ for the key, the others use 2.',
                'Binomial sampling is easy to do in constant time, unlike a true Gaussian.',
              ],
            },
          ],
        },
        {
          label: 'Encrypt',
          tag: 'concept',
          title: 'Encrypting 256 bits',
          body: [
            'To encrypt a 32-byte message m, pick fresh small **r**, **e₁**, **e₂** and compute $u = A^T r + e_1$ and $v = t^T r + e_2 + \\lceil q/2 \\rfloor \\cdot m$. Each message bit becomes 0 or about q/2 in one coefficient.',
            'The scene shows each coefficient as a dot on a ring: bit 0 near the top, bit 1 near the bottom.',
          ],
          s: { beat: 2, sigma: 120 },
        },
        {
          label: 'Decrypt',
          tag: 'concept',
          title: 'Decryption is rounding',
          body: [
            'The secret-key holder computes $v - s^T u$. The big terms cancel and what is left is $\\lceil q/2 \\rfloor m$ plus a small noise sum. Round each coefficient to 0 or q/2 and read off the bits.',
            'It works as long as the noise stays below q/4 in every coefficient.',
          ],
          s: { beat: 3, sigma: 150 },
          deeper: [
            {
              title: 'Where the noise comes from',
              body: [
                '$v - s^T u = e^T r - s^T e_1 + e_2 + \\lceil q/2 \\rfloor m$. Every term in the noise is a product or sum of small polynomials, so it stays small with overwhelming probability.',
                'The parameters are set so a decryption failure has probability below $2^{-138}$ for every ML-KEM level.',
              ],
            },
          ],
        },
        {
          label: 'Too noisy',
          tag: 'try',
          title: 'Push the noise too far',
          body: [
            'Drag **σ** up. Once dots cross the q/4 boundary they decode to the wrong bit and turn red. Real parameters keep failures astronomically rare while keeping the noise large enough to hide s.',
          ],
          s: { beat: 4, sigma: 300 },
        },
        {
          label: 'Compress',
          tag: 'concept',
          title: 'Compression throws away low bits',
          body: [
            'Ciphertext coefficients are rounded to fewer bits: $\\mathrm{Compress}_d(x) = \\lceil (2^d/q) \\cdot x \\rfloor \\bmod 2^d$. ML-KEM-768 keeps 10 bits for u and 4 bits for v.',
            'Rounding adds a little more noise, but it cuts the ciphertext to 1088 bytes. Decryption still works because the margin was designed for it.',
          ],
          s: { beat: 3, sigma: 180 },
          stats: [{ label: 'd_u, d_v', value: '10, 4 (768)' }],
        },
        {
          label: 'NTT',
          tag: 'concept',
          title: 'The NTT makes it fast',
          body: [
            'Multiplying two degree-255 polynomials naively costs about 65,000 multiplications. The **number theoretic transform** is an FFT over integers modulo q that brings this down to a few thousand.',
            'Since 3328 = 2⁸ × 13, q has 256th roots of unity but not 512th, so ML-KEM uses an "incomplete" NTT that ends in 128 small degree-1 products.',
          ],
          scene: 'structure',
          s: { k: 3, mode: 'ntt' },
        },
        {
          label: 'CPA only',
          tag: 'warning',
          title: 'The inner scheme is only CPA-secure',
          body: [
            'What we built so far, K-PKE, is secure against passive attackers. An active attacker can send tweaked ciphertexts and watch whether decryption fails, learning bits of s each time.',
            'ML-KEM wraps K-PKE in the **Fujisaki-Okamoto transform** to stop this.',
          ],
          scene: 'kem',
          s: { stage: 2 },
        },
        {
          label: 'FO',
          tag: 'concept',
          title: 'Re-encrypt and compare',
          body: [
            'Encaps picks m, derives the shared key and the encryption randomness from it: $(K, r) = G(m \\| H(ek))$, and encrypts m with r. Encryption is now deterministic given m.',
            'Decaps decrypts to m′, recomputes $(K′, r′)$, re-encrypts, and checks the result equals the received ciphertext byte for byte.',
          ],
          scene: 'kem',
          s: { stage: 3 },
        },
        {
          label: 'Implicit',
          tag: 'insight',
          title: 'Implicit rejection',
          body: [
            'If the check fails, ML-KEM does not return an error. It returns $\\bar K = J(z \\| c)$, a pseudo-random key from a secret z stored in the private key. The attacker gets a key that simply does not match.',
            'No error message and no timing difference means nothing to learn. You can see this in the Sandbox KEM Lab by flipping one ciphertext bit.',
          ],
          scene: 'kem',
          s: { stage: 4 },
          deeper: [
            {
              title: 'The check must be constant time',
              body: [
                'The comparison $c = c′$ and the choice between $K′$ and $\\bar K$ must not branch on secret data. FIPS 203 implementations use a constant-time compare and a masked select.',
              ],
            },
          ],
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Four ideas in one KEM',
          body: [
            'ML-KEM is Module-LWE encryption with binomial noise, compressed ciphertexts and NTT arithmetic, wrapped in FO with implicit rejection. Each piece is simple. Together they give a 32-byte shared secret from a 1184-byte key and 1088-byte ciphertext at the 768 level.',
          ],
          s: { beat: 3, sigma: 120 },
        },
      ],
      quiz: [
        { q: 'What is q in ML-KEM?', options: ['256', '3329', '8380417'], answer: 1, why: '8380417 is the ML-DSA modulus.' },
        { q: 'What does Decaps return for an invalid ciphertext?', options: ['An error code', 'A pseudo-random key derived from a secret z', 'The all-zero key'], answer: 1, why: 'Implicit rejection hides the failure.' },
        { q: 'Why is encryption randomness derived from m inside Encaps?', options: ['To save bytes', 'So Decaps can re-encrypt and compare', 'To make keys smaller'], answer: 1, why: 'Deterministic re-encryption is the core of FO.' },
      ],
      next: 'ML-DSA under the hood',
      sources: [
        { label: 'FIPS 203: ML-KEM', url: 'https://csrc.nist.gov/pubs/fips/203/final' },
        { label: 'CRYSTALS-Kyber', url: 'https://pq-crystals.org/kyber/' },
      ],
    },
    {
      id: 'mldsa-inside',
      title: 'ML-DSA Under the Hood',
      subtitle: 'Fiat-Shamir with aborts: sign, check whether the signature leaks, and try again if it does.',
      minutes: 14,
      level: 'advanced',
      scene: 'rejection',
      learn: ['How an identification protocol becomes a signature', 'Why ML-DSA rejects and retries', 'What hints and dropped bits do', 'How big and how fast it is'],
      steps: [
        {
          label: 'Keys',
          tag: 'setup',
          title: 'Another Module-LWE key',
          body: [
            'ML-DSA uses polynomials modulo **q = 8380417**. The public key is $t = A s_1 + s_2$ for small secret vectors $s_1, s_2$. A comes from a seed, as in ML-KEM.',
            'Matrix sizes (k × ℓ) are 4×4, 6×5 and 8×7 for ML-DSA-44, -65 and -87.',
          ],
          s: { stage: 0 },
          stats: [{ label: 'q', value: '8380417' }],
        },
        {
          label: 'Commit',
          tag: 'concept',
          title: 'Commit to a random mask',
          body: [
            'To sign, pick a random vector **y** with coefficients up to γ₁ (2¹⁷ or 2¹⁹). Compute $w = A y$ and keep only its high bits, $w_1$.',
            'This is the "commitment" in an identification protocol.',
          ],
          s: { stage: 1 },
        },
        {
          label: 'Challenge',
          tag: 'concept',
          title: 'Hash for the challenge',
          body: [
            'Instead of a live verifier picking a challenge, hash the message and $w_1$ together: $\\tilde c = H(\\mu \\| w_1)$. Expand it into **c**, a polynomial with exactly τ coefficients equal to ±1 and the rest 0.',
            'Replacing the verifier with a hash is the **Fiat-Shamir** transform.',
          ],
          s: { stage: 1 },
        },
        {
          label: 'Respond',
          tag: 'concept',
          title: 'The response',
          body: [
            'Compute $z = y + c s_1$. The verifier can check that $A z - c t$ has the same high bits as $w$, without knowing $s_1$.',
            'But z is the secret times c, plus a mask. If the mask is not big enough relative to $c s_1$, z leaks information about $s_1$.',
          ],
          s: { stage: 2 },
        },
        {
          label: 'Reject',
          tag: 'warning',
          title: 'Throw away leaky signatures',
          body: [
            'If any coefficient of z is at least $\\gamma_1 - \\beta$, the signer discards it and starts again with a new y. There are similar checks on the low bits of $w - c s_2$.',
            'After rejection, the distribution of z is uniform on a box that does not depend on $s_1$. That is the "aborts" in Fiat-Shamir with aborts.',
          ],
          s: { stage: 3 },
          deeper: [
            {
              title: 'Why a box is enough',
              body: [
                'y is uniform on $[-\\gamma_1+1, \\gamma_1]$ in each coordinate, and $\\|c s_1\\|_\\infty \\le \\beta = \\tau\\eta$. For any fixed shift of size at most β, the set $[-(\\gamma_1-\\beta)+1, \\gamma_1-\\beta-1]$ lies inside the shifted box.',
                'Conditioned on landing there, z is uniform on that smaller box, whatever $c s_1$ was. Accepted signatures carry no information about the secret.',
              ],
            },
          ],
        },
        {
          label: 'Retries',
          tag: 'insight',
          title: 'A few tries per signature',
          body: [
            'The parameters are tuned so the expected number of attempts is about 4 to 5. Signing time therefore varies, but the variation depends on fresh randomness, not on the secret.',
            'Verification never loops. It is a fixed amount of work.',
          ],
          s: { stage: 4 },
          stats: [{ label: 'Expected tries', value: '≈4 to 5' }],
        },
        {
          label: 'Drop bits',
          tag: 'concept',
          title: 'Dropping bits to shrink the key',
          body: [
            'The public key does not store all of t. It keeps only the high part $t_1$ and drops the low 13 bits $t_0$. That shrinks ML-DSA-44’s key to 1312 bytes.',
            'Dropping bits means the verifier’s computation can be off by a carry in some coefficients.',
          ],
          s: { stage: 4 },
        },
        {
          label: 'Hints',
          tag: 'concept',
          title: 'Hints fix the carries',
          body: [
            'The signer, who knows $t_0$, computes a short **hint** vector h that tells the verifier which coefficients need a carry correction. The signature is $(\\tilde c, z, h)$.',
            'Hints cost a few dozen bytes and save over a kilobyte of public key.',
          ],
          s: { stage: 4 },
        },
        {
          label: 'Sizes',
          tag: 'concept',
          title: 'Sizes and speed',
          body: [
            'ML-DSA-44: public key 1312 bytes, signature 2420. ML-DSA-65: 1952 and 3309. ML-DSA-87: 2592 and 4627. Signing and verifying are fast, comparable to or faster than ECDSA in many benchmarks.',
            'Size, not speed, is the deployment problem.',
          ],
          scene: 'sizes',
          s: { set: 'sig', highlight: ['ML-DSA-44', 'ML-DSA-65', 'ML-DSA-87'] },
        },
        {
          label: 'Hedged',
          tag: 'insight',
          title: 'Hedged signing',
          body: [
            'FIPS 204 defines a **hedged** mode that mixes fresh randomness into y, and a deterministic mode. Hedged is the default. It protects against fault attacks that exploit two signatures of the same message with the same y.',
          ],
          s: { stage: 4 },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Mask, hash, respond, reject',
          body: [
            'ML-DSA commits to a random mask, hashes for a challenge, responds with $z = y + c s_1$, and rejects any response that could leak the key. Dropped bits and hints keep keys smaller. Signatures are 2.4 to 4.6 KB.',
          ],
          s: { stage: 4 },
        },
      ],
      quiz: [
        { q: 'Why does ML-DSA sometimes restart signing?', options: ['The hash failed', 'The response could leak information about the secret key', 'The message is too long'], answer: 1, why: 'Rejection sampling makes accepted signatures independent of s₁.' },
        { q: 'What do hints do?', options: ['Help the verifier fix carries caused by dropped public-key bits', 'Store the message', 'Speed up signing'], answer: 0, why: 'They let the public key omit t₀.' },
        { q: 'Turning an interactive identification protocol into a signature by hashing is called…', options: ['Fujisaki-Okamoto', 'Fiat-Shamir', 'Merkle-Damgård'], answer: 1, why: 'FO is for KEMs; Fiat-Shamir is for signatures.' },
      ],
      next: 'SLH-DSA under the hood',
      sources: [
        { label: 'FIPS 204: ML-DSA', url: 'https://csrc.nist.gov/pubs/fips/204/final' },
        { label: 'CRYSTALS-Dilithium', url: 'https://pq-crystals.org/dilithium/' },
      ],
    },
    {
      id: 'slhdsa-inside',
      title: 'SLH-DSA Under the Hood',
      subtitle: 'Hash chains, few-time trees and a tree of trees. Security from hash functions alone.',
      minutes: 14,
      level: 'advanced',
      scene: 'tree',
      learn: ['How WOTS+ signs with hash chains', 'Why FORS signs the message', 'How the hypertree links it all', 'The trade-off between the s and f variants'],
      steps: [
        {
          label: 'One-time',
          tag: 'setup',
          title: 'Start with a one-time signature',
          body: [
            'Pick random secret strings and publish their hashes. To sign, reveal some of the secrets. Anyone can hash them and compare. This is the Lamport idea.',
            'It is secure for **one** message. Revealing secrets for a second message gives a forger material to mix and match.',
          ],
          s: { mode: 'ots' },
        },
        {
          label: 'WOTS+',
          tag: 'concept',
          title: 'WOTS+: chains instead of pairs',
          body: [
            'WOTS+ splits the message digest into base-16 digits. For each digit d, it hashes a secret d times along a chain of length 15. The public key is the end of every chain.',
            'The verifier finishes each chain (15 − d more hashes) and checks it hits the public value. A checksum stops a forger from simply hashing further along a chain.',
          ],
          s: { mode: 'ots' },
          deeper: [
            {
              title: 'Why the checksum is needed',
              body: [
                'Given a signature for digits $d_i$, anyone can compute values for any $d_i′ \\ge d_i$ by hashing more. The checksum $C = \\sum (w-1-d_i)$ is signed too. Raising any $d_i$ lowers C, which would require going backwards on a checksum chain, i.e. inverting the hash.',
              ],
            },
          ],
        },
        {
          label: 'Merkle',
          tag: 'concept',
          title: 'Many one-time keys under one root',
          body: [
            'Make 2ʰ one-time keys and hash their public keys into a **Merkle tree**. The root is the long-term public key.',
            'A signature is a one-time signature plus the **authentication path**: the sibling hashes from that leaf up to the root.',
          ],
          s: { mode: 'merkle' },
        },
        {
          label: 'Path',
          tag: 'try',
          title: 'Follow an authentication path',
          body: [
            'The verifier hashes the leaf with each sibling in turn. If it ends at the known root, the one-time key really belongs to this tree.',
            'Paths are short: one hash per level.',
          ],
          s: { mode: 'path', leaf: 5 },
        },
        {
          label: 'State',
          tag: 'warning',
          title: 'The state problem',
          body: [
            'With a single tree, the signer must remember which leaves were used. Reusing a leaf breaks security. This is how **LMS and XMSS** work: fast and compact, but **stateful**.',
            'SLH-DSA removes the state by making the tree so large that picking leaves at random is safe.',
          ],
          s: { mode: 'reuse', leaf: 2 },
        },
        {
          label: 'Hypertree',
          tag: 'concept',
          title: 'A tree of trees',
          body: [
            'One tree of height 63 would take forever to build. SLH-DSA stacks **d layers** of smaller XMSS trees: each tree’s root is signed by a WOTS+ key in the tree above. SLH-DSA-128s uses 7 layers of height 9.',
            'Only the trees on the path to the chosen leaf are computed when signing.',
          ],
          s: { mode: 'hyper' },
          stats: [{ label: '128s', value: 'h = 63, d = 7' }],
        },
        {
          label: 'FORS',
          tag: 'concept',
          title: 'FORS signs the message',
          body: [
            'The bottom WOTS+ key does not sign the message directly. It signs the public key of a **FORS** instance: k small trees, each revealing one secret leaf chosen by part of the message hash.',
            'FORS is a **few-time** signature. Using it a handful of times at random positions only slowly reduces security, which is what makes random leaf choice safe.',
          ],
          s: { mode: 'hyper' },
        },
        {
          label: 'Variants',
          tag: 'concept',
          title: 'Small or fast',
          body: [
            'The **s** sets use fewer, taller layers: smaller signatures, slower signing. The **f** sets use many short layers: faster signing, bigger signatures. SLH-DSA-128s signs in 7856 bytes, 128f in 17088.',
            'Both have a 32-byte public key at the 128-bit level.',
          ],
          scene: 'sizes',
          s: { set: 'sig', highlight: ['SLH-DSA-128s', 'SLH-DSA-128f'] },
        },
        {
          label: 'Why use it',
          tag: 'insight',
          title: 'Conservative by design',
          body: [
            'SLH-DSA’s security rests only on properties of SHA-2 or SHAKE. No lattices, no new hardness assumptions. That makes it a good choice for long-lived roots of trust where signing is rare and verification time matters little.',
          ],
          scene: 'v2-iot',
          s: { beat: 2, alg: 'slh128s', ram: 16, kbps: 5 },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Hashes all the way down',
          body: [
            'WOTS+ signs with hash chains, FORS signs the message digest, and a hypertree of XMSS trees links everything to one small root. No state, tiny keys, large signatures.',
          ],
          s: { mode: 'hyper' },
        },
      ],
      quiz: [
        { q: 'What does FORS sign in SLH-DSA?', options: ['The root of the hypertree', 'The message digest', 'The WOTS+ public key'], answer: 1, why: 'A WOTS+ key then signs the FORS public key.' },
        { q: 'Why does WOTS+ need a checksum?', options: ['To stop forgers moving further along chains', 'To compress the signature', 'To add randomness'], answer: 0, why: 'Without it, larger digits could be forged by hashing more.' },
        { q: 'Which SLH-DSA variant has smaller signatures?', options: ['128s', '128f', 'They are equal'], answer: 0, why: 's for small, f for fast.' },
      ],
      next: 'FN-DSA and Falcon',
      sources: [
        { label: 'FIPS 205: SLH-DSA', url: 'https://csrc.nist.gov/pubs/fips/205/final' },
        { label: 'SPHINCS+', url: 'https://sphincs.org/' },
      ],
    },
    {
      id: 'fndsa-inside',
      title: 'FN-DSA and Falcon',
      subtitle: 'The smallest lattice signatures, built on NTRU and a trapdoor sampler that is hard to implement.',
      minutes: 12,
      level: 'advanced',
      scene: 'v2-lattice',
      learn: ['What an NTRU lattice is', 'How a trapdoor lets you sample short vectors', 'Why floating point makes Falcon tricky', 'Where FN-DSA stands as a standard'],
      steps: [
        {
          label: 'Status',
          tag: 'setup',
          title: 'Falcon, soon FN-DSA',
          body: [
            'NIST selected **Falcon** in 2022. Its standard will be **FIPS 206, FN-DSA**. As of December 2026 NIST lists FIPS 203, 204 and 205 as its published PQC standards, and FIPS 206 is still in development.',
            'Implementations today follow the Falcon round 3 specification, which FN-DSA is expected to stay close to.',
          ],
          s: { beat: 0, basis: 'good' },
          stats: [{ label: 'FIPS 206', value: 'not yet published', tone: 'warn' }],
        },
        {
          label: 'NTRU',
          tag: 'concept',
          title: 'An NTRU public key',
          body: [
            'Pick two small polynomials f and g modulo q = 12289, with n = 512 or 1024. The public key is $h = g \\cdot f^{-1} \\bmod q$. It looks random.',
            'The pair (f, g) is a short vector in a lattice defined by h. Finding it from h is the NTRU problem.',
          ],
          s: { beat: 0, basis: 'good' },
        },
        {
          label: 'Trapdoor',
          tag: 'concept',
          title: 'A full short basis',
          body: [
            'Key generation also solves $fG - gF = q$ for small F, G. Now $(f, g, F, G)$ is a **short basis** of the whole lattice: the trapdoor. The public key h gives only a long, skewed basis.',
            'Toggle between the bases in the scene: same lattice, very different usefulness.',
          ],
          s: { beat: 1, basis: 'bad' },
        },
        {
          label: 'Hash to point',
          tag: 'concept',
          title: 'Sign by finding a nearby point',
          body: [
            'Hash the message to a target point c. The signer uses the short basis to find a lattice point close to c. The signature is essentially the small difference between them.',
            'A verifier only checks that the difference is short and consistent with h. Without the trapdoor, finding such a point is a hard close-vector problem.',
          ],
          s: { beat: 3, basis: 'good' },
        },
        {
          label: 'Leak',
          tag: 'warning',
          title: 'Plain rounding leaks the key',
          body: [
            'If the signer used simple Babai rounding, the differences would cluster in the shape of the secret basis’s parallelogram. Enough signatures reveal the basis. This broke the earlier GGH and NTRUSign schemes.',
            'Falcon instead samples from a **discrete Gaussian** centred on the target, whose shape does not depend on the secret.',
          ],
          s: { beat: 3, basis: 'bad' },
        },
        {
          label: 'FFT sampler',
          tag: 'concept',
          title: 'Fast Fourier sampling',
          body: [
            'Falcon’s sampler works over a tree built from the secret basis in the FFT domain, splitting the problem in half at each level. It runs in roughly n log n time.',
            'The tree and the Gaussian samples use **floating-point** numbers.',
          ],
          s: { beat: 4, basis: 'good', noise: 12 },
        },
        {
          label: 'Floats',
          tag: 'warning',
          title: 'Why floating point is a hazard',
          body: [
            'Floating-point instructions can take different times on different values, and rounding can vary between platforms. A sampler that leaks timing, or that is slightly biased, can leak the key.',
            'Safe Falcon implementations emulate floating point with integers or check their platform carefully. This complexity is a big reason FN-DSA took longer.',
          ],
          s: { beat: 4, basis: 'good', noise: 12 },
        },
        {
          label: 'Sizes',
          tag: 'concept',
          title: 'The payoff: small signatures',
          body: [
            'Falcon-512 has an 897-byte public key and a signature of about 666 bytes. Falcon-1024 has 1793 and about 1280. Much smaller than ML-DSA, and verification is very fast.',
            'That makes it attractive for certificates and anything sent often.',
          ],
          scene: 'sizes',
          s: { set: 'sig', highlight: ['FN-DSA-512', 'ML-DSA-44'] },
        },
        {
          label: 'When',
          tag: 'insight',
          title: 'When to choose it',
          body: [
            'Good fit: verification-heavy uses where signing happens on well-built servers or HSMs, such as certificate authorities. Poor fit: cheap devices that must sign, where a safe sampler is hard to get right.',
          ],
          scene: 'v2-pki',
          s: { beat: 4, alg: 'falcon512' },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Small and sharp-edged',
          body: [
            'Falcon signs by sampling a short lattice vector near a hashed target, using an NTRU trapdoor and a floating-point Gaussian sampler. It gives the smallest PQ lattice signatures, at the cost of a delicate implementation. FIPS 206 is not out yet.',
          ],
          s: { beat: 4, basis: 'good', noise: 12 },
        },
      ],
      quiz: [
        { q: 'What is Falcon’s trapdoor?', options: ['A short basis (f, g, F, G) of the NTRU lattice', 'A hash chain', 'A Merkle root'], answer: 0, why: 'It satisfies fG − gF = q.' },
        { q: 'Why does Falcon sample from a Gaussian instead of rounding?', options: ['It is faster', 'Rounding leaks the shape of the secret basis', 'Gaussians are smaller'], answer: 1, why: 'GGH and NTRUSign were broken this way.' },
        { q: 'Is FIPS 206 (FN-DSA) published as of December 2026?', options: ['Yes', 'No, it is still in development'], answer: 1, why: 'NIST’s published PQC FIPS are 203, 204 and 205.' },
      ],
      next: 'HQC, the code-based backup',
      sources: [
        { label: 'NIST post-quantum cryptography project', url: 'https://csrc.nist.gov/projects/post-quantum-cryptography' },
        { label: 'Falcon specification', url: 'https://falcon-sign.info/' },
      ],
    },
    {
      id: 'hqc-inside',
      title: 'HQC: the Code-Based Backup',
      subtitle: 'A KEM built on error-correcting codes, chosen in case lattices ever disappoint.',
      minutes: 11,
      level: 'advanced',
      scene: 'sizes',
      learn: ['Why NIST wanted a second KEM', 'The decoding problem behind HQC', 'How HQC encrypts and decrypts', 'Its sizes and standard status'],
      steps: [
        {
          label: 'Why',
          tag: 'setup',
          title: 'Do not put all eggs in lattices',
          body: [
            'ML-KEM, ML-DSA and FN-DSA all rest on lattice problems. If a breakthrough hit lattices, all three would suffer. NIST wanted a KEM based on different maths as a backup.',
            'On 11 March 2025 NIST announced **HQC** as that backup, explained in NIST IR 8545.',
          ],
          s: { set: 'kem', highlight: ['HQC-128', 'ML-KEM-512'] },
          stats: [{ label: 'Selected', value: 'Mar 2025' }],
        },
        {
          label: 'Codes',
          tag: 'concept',
          title: 'Error-correcting codes',
          body: [
            'An error-correcting code adds structure so a receiver can fix a few flipped bits. Decoding is easy if you know the code’s structure and hard for a random-looking code.',
            'Code-based crypto hides a nice code behind a random-looking description. It is one of the oldest public-key ideas, going back to McEliece in 1978.',
          ],
          s: { set: 'kem', highlight: ['HQC-128'] },
        },
        {
          label: 'Problem',
          tag: 'concept',
          title: 'Quasi-cyclic syndrome decoding',
          body: [
            'HQC works with binary polynomials modulo $x^n - 1$ for a prime n. The secret is two **sparse** polynomials x and y (few 1 bits). The public key is h and $s = x + h \\cdot y$.',
            'Recovering sparse x, y from (h, s) is a decoding problem, believed hard for classical and quantum computers.',
          ],
          scene: 'v2-lwe',
          s: { beat: 1, sigma: 80 },
          deeper: [
            {
              title: 'The parallel with LWE',
              body: [
                'Compare $t = A s + e$ in LWE with $s = x + h y$ in HQC. Both hide a secret behind a public linear map plus something small. In LWE, small means small integers. In HQC, small means low Hamming weight.',
              ],
            },
          ],
        },
        {
          label: 'Encrypt',
          tag: 'concept',
          title: 'Encrypting',
          body: [
            'Encode the message m with a public code (a concatenated Reed-Muller and Reed-Solomon code). Pick sparse r₁, r₂, e. Send $u = r_1 + h r_2$ and $v = mG + s r_2 + e$.',
          ],
          scene: 'v2-lwe',
          s: { beat: 2, sigma: 100 },
        },
        {
          label: 'Decrypt',
          tag: 'concept',
          title: 'Decrypting by decoding',
          body: [
            'Compute $v - u \\cdot y = mG + (x r_2 - r_1 y + e)$. The bracket is a product of sparse things, so it has low weight: just noise the code can correct. Decode to get m.',
            'Like ML-KEM, decryption fails with a tiny probability when the noise is unlucky.',
          ],
          scene: 'v2-lwe',
          s: { beat: 3, sigma: 140 },
        },
        {
          label: 'FO',
          tag: 'concept',
          title: 'The same FO wrapper',
          body: [
            'The raw scheme is only CPA-secure. HQC uses a Fujisaki-Okamoto style transform with re-encryption to become a CCA-secure KEM, just like ML-KEM.',
          ],
          scene: 'kem',
          s: { stage: 3 },
        },
        {
          label: 'Sizes',
          tag: 'concept',
          title: 'Bigger than ML-KEM',
          body: [
            'HQC-128 has a 2249-byte public key and a 4433-byte ciphertext. ML-KEM-512 needs 800 and 768. HQC is also slower.',
            'That is acceptable for a backup that most systems will only need if lattices fail.',
          ],
          s: { set: 'kem', highlight: ['HQC-128', 'ML-KEM-512', 'ML-KEM-768'] },
          stats: [
            { label: 'HQC-128 pk', value: '2249 B' },
            { label: 'HQC-128 ct', value: '4433 B' },
          ],
        },
        {
          label: 'Standard',
          tag: 'warning',
          title: 'Not yet a standard',
          body: [
            'NIST said it would publish a draft HQC standard and finalise it later. As of December 2026 NIST’s PQC pages list no published draft. Parameters and encodings may still change.',
            'Plan for it, but do not deploy it as a FIPS algorithm yet.',
          ],
          s: { set: 'kem', highlight: ['HQC-128'] },
          stats: [{ label: 'Draft FIPS', value: 'not yet out', tone: 'warn' }],
        },
        {
          label: 'Agility',
          tag: 'insight',
          title: 'What a backup means for you',
          body: [
            'A backup KEM only helps if your systems can switch. That is crypto-agility: algorithm choice in configuration and protocols that negotiate. The migration module covers how to build it.',
          ],
          s: { set: 'kem', highlight: [] },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'A different kind of hard',
          body: [
            'HQC hides sparse secrets behind quasi-cyclic codes and decrypts by decoding. It is bigger and slower than ML-KEM, and its standard is still to come, but it diversifies the maths under post-quantum key exchange.',
          ],
          s: { set: 'kem', highlight: ['HQC-128'] },
        },
      ],
      quiz: [
        { q: 'Why did NIST choose HQC?', options: ['It is faster than ML-KEM', 'It is based on codes, not lattices, as a backup', 'It replaces ML-KEM'], answer: 1, why: 'Diversity of assumptions.' },
        { q: 'In HQC, what makes the decryption noise small?', options: ['Small integers', 'Low Hamming weight of sparse polynomials', 'Rounding'], answer: 1, why: 'Products of sparse binary polynomials have low weight.' },
        { q: 'HQC-128 ciphertexts are about…', options: ['768 bytes', '4.4 KB', '40 KB'], answer: 1, why: '4433 bytes.' },
      ],
      next: 'Implementation security',
      sources: [
        { label: 'NIST: HQC announced as a fourth round selection', url: 'https://csrc.nist.gov/News/2025/hqc-announced-as-a-4th-round-selection' },
        { label: 'NIST IR 8545', url: 'https://csrc.nist.gov/pubs/ir/8545/final' },
        { label: 'HQC', url: 'https://pqc-hqc.org/' },
      ],
    },
  ],
};

export default m10;
