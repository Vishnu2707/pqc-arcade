import type { Module } from './types';

const m6: Module = {
  id: 'ml-kem',
  title: 'ML-KEM',
  color: 'mint',
  blurb: 'The new standard for key exchange (FIPS 203), from the KEM idea to bytes on the wire.',
  lessons: [
    {
      id: 'what-is-a-kem',
      title: 'What Is a KEM?',
      subtitle: 'Key encapsulation: a simpler, safer shape than "encrypt a key with a public key".',
      minutes: 7,
      level: 'intermediate',
      scene: 'kem',
      learn: [
        'The three KEM operations: KeyGen, Encaps, Decaps',
        'How a KEM differs from Diffie-Hellman',
        'Why KEMs produce random keys instead of encrypting yours',
      ],
      steps: [
        {
          label: 'KeyGen',
          tag: 'setup',
          title: 'Alice makes a key pair',
          body: [
            'A **key encapsulation mechanism** has three operations. First, Alice runs **KeyGen** and gets an encapsulation key (public) and a decapsulation key (private).',
            'She sends the encapsulation key to Bob.',
          ],
          s: { stage: 1 },
        },
        {
          label: 'Encaps',
          tag: 'concept',
          title: 'Bob encapsulates',
          body: [
            'Bob runs **Encaps** on Alice’s public key. Out come two things: a random 32-byte **shared secret** and a **ciphertext** that wraps it.',
            'Bob keeps the shared secret and sends only the ciphertext.',
          ],
          s: { stage: 3 },
        },
        {
          label: 'Decaps',
          tag: 'concept',
          title: 'Alice decapsulates',
          body: [
            'Alice runs **Decaps** on the ciphertext with her private key and gets the same 32-byte shared secret.',
            'Both sides now feed it into a key derivation function and start using AES-GCM or ChaCha20-Poly1305.',
          ],
          s: { stage: 5 },
          stats: [{ label: 'Shared secret', value: '32 bytes', tone: 'good' }],
        },
        {
          label: 'vs DH',
          tag: 'insight',
          title: 'Not quite Diffie-Hellman',
          body: [
            'In Diffie-Hellman both sides contribute equally and can send at the same time. In a KEM, Bob must see Alice’s public key first, and the secret is chosen by the Encaps randomness.',
            'TLS 1.3 fits this neatly: the client’s key share holds the public key, the server’s key share holds the ciphertext.',
          ],
          s: { stage: 6 },
          deeper: [
            {
              title: 'Any DH can be a KEM',
              body: [
                'Given a Diffie-Hellman public key $pk = g^x$, Encaps picks a fresh $e$, sends $ct = g^e$ and outputs $K = H(pk^e)$. Decaps computes $K = H(ct^x)$. Both equal $H(g^{xe})$.',
                'HPKE uses exactly this construction, called DHKEM. ML-KEM fits the same interface, so protocols can swap one for the other.',
              ],
            },
          ],
        },
        {
          label: 'No auth',
          tag: 'warning',
          title: 'A KEM does not prove identity',
          body: [
            'If Mallory swaps Alice’s public key for her own, Bob happily encapsulates to Mallory. ML-KEM does not throw an error for a wrong ciphertext either: it returns a different, pseudo-random secret (called **implicit rejection**).',
            'Authentication comes from signatures and certificates on top. A KEM alone is like anonymous Diffie-Hellman.',
          ],
          s: { stage: 3, mitm: true },
          stats: [{ label: 'Identity proven', value: 'no', tone: 'bad' }],
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Three calls, one secret',
          body: [
            'KeyGen, Encaps, Decaps. The KEM hands both sides the same fresh random secret. Pair it with signatures for authentication.',
            'Now let us open the box and see how ML-KEM computes all this.',
          ],
          s: { stage: 6 },
        },
      ],
      quiz: [
        {
          q: 'Which operation produces the ciphertext?',
          options: ['KeyGen', 'Encaps', 'Decaps'],
          answer: 1,
          why: 'Encaps outputs a shared secret and a ciphertext.',
        },
        {
          q: 'What does ML-KEM Decaps do with a tampered ciphertext?',
          options: ['Throws an error', 'Returns a pseudo-random secret that will not match', 'Returns the real secret'],
          answer: 1,
          why: 'Implicit rejection avoids leaking information through errors.',
        },
        {
          q: 'Does a KEM authenticate the other side?',
          options: ['Yes', 'No, you need signatures or certificates'],
          answer: 1,
          why: 'KEMs give confidentiality of the shared key only.',
        },
      ],
      next: 'ML-KEM step by step',
    },
    {
      id: 'ml-kem-steps',
      title: 'ML-KEM Step by Step',
      subtitle: 'From seeds to shared secret, following FIPS 203 at a level you can sketch on a napkin.',
      minutes: 12,
      level: 'advanced',
      scene: 'kem',
      learn: [
        'How KeyGen builds t = A·s + e',
        'How Encaps hides a message in noise',
        'How Decaps recovers it and re-checks',
        'The Fujisaki-Okamoto transform',
      ],
      steps: [
        {
          label: 'Seeds',
          tag: 'setup',
          title: 'Everything starts with randomness',
          body: [
            'KeyGen draws 32-byte seeds. One seed, **ρ**, is expanded with SHAKE128 into the public k × k polynomial matrix **A**. Another produces the small secret **s** and error **e**, with coefficients in a tiny range like −2..2.',
          ],
          s: { stage: 0, detail: 'keygen' },
          stats: [{ label: 'Parameter set', value: 'ML-KEM-768' }],
        },
        {
          label: 't = As + e',
          tag: 'concept',
          title: 'The public key is a noisy product',
          body: [
            'Alice computes **t = A·s + e**. The encapsulation key is (t, ρ): 1184 bytes for ML-KEM-768.',
            'This is exactly the Module-LWE problem. Recovering s from t and A is hard.',
          ],
          s: { stage: 1, detail: 'keygen' },
          stats: [{ label: 'Public key', value: '1184 bytes' }],
        },
        {
          label: 'Message',
          tag: 'concept',
          title: 'Bob picks a random message',
          body: [
            'Encaps chooses a random 32-byte **m**. It hashes m with a hash of Alice’s key to derive both the shared secret **K** and the randomness for encryption. That makes encryption deterministic given m.',
          ],
          s: { stage: 2, detail: 'encaps' },
        },
        {
          label: 'Encrypt',
          tag: 'concept',
          title: 'Hide m in fresh noise',
          body: [
            'Bob samples his own small r, e₁, e₂ and computes **u = Aᵀ·r + e₁** and **v = tᵀ·r + e₂ + encode(m)**, where each bit of m becomes 0 or ⌈q/2⌉.',
            'u and v are compressed (rounded to fewer bits) to form the ciphertext: 1088 bytes for ML-KEM-768.',
          ],
          s: { stage: 3, detail: 'encaps' },
          stats: [{ label: 'Ciphertext', value: '1088 bytes' }],
        },
        {
          label: 'Decrypt',
          tag: 'concept',
          title: 'Alice cancels the big part',
          body: [
            'Alice computes **v − sᵀ·u**. The big A terms cancel, leaving encode(m) plus a small mix of noise. Rounding each coefficient to 0 or q/2 gives back m.',
            'Parameters are chosen so decryption fails with probability below 2⁻¹³⁸ for ML-KEM-512 and smaller for the others: never in practice.',
          ],
          s: { stage: 4, detail: 'decaps' },
        },
        {
          label: 'Re-check',
          tag: 'insight',
          title: 'Re-encrypt and compare',
          body: [
            'Alice now **re-encrypts** m herself and checks that she gets the exact same ciphertext. If yes, she outputs K. If not, she outputs a pseudo-random value derived from a secret z.',
            'This is the **Fujisaki-Okamoto transform**. It turns a scheme that is only safe against eavesdroppers into one that is safe when attackers send crafted ciphertexts (IND-CCA2).',
          ],
          s: { stage: 5, detail: 'decaps' },
          stats: [{ label: 'Security', value: 'IND-CCA2', tone: 'good' }],
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Noise in, noise out',
          body: [
            'KeyGen publishes A·s + e. Encaps hides a random m in fresh noise. Decaps cancels the structure, rounds away the noise, re-encrypts to check, and returns the shared secret.',
            'Try it for real in the Sandbox: it runs FIPS 203 ML-KEM in your browser.',
          ],
          s: { stage: 6 },
        },
      ],
      quiz: [
        {
          q: 'The ML-KEM public key is mostly...',
          options: ['A·s + e', 'A large prime', 'A hash of the secret'],
          answer: 0,
          why: 't = A·s + e, plus the seed ρ that generates A.',
        },
        {
          q: 'Why does Decaps re-encrypt the recovered message?',
          options: ['To compress it', 'To detect crafted ciphertexts (FO transform)', 'To speed things up'],
          answer: 1,
          why: 'The check provides chosen-ciphertext security.',
        },
        {
          q: 'How big is an ML-KEM-768 ciphertext?',
          options: ['32 bytes', '1088 bytes', '8 KB'],
          answer: 1,
          why: '1088 bytes. The public key is 1184 bytes.',
        },
      ],
      next: 'Choosing a parameter set',
      sources: [
        { label: 'FIPS 203: ML-KEM', url: 'https://csrc.nist.gov/pubs/fips/203/final' },
      ],
    },
    {
      id: 'kem-sizes',
      title: 'Sizes, Speed and Choices',
      subtitle: 'ML-KEM-512, 768 or 1024? And what about HQC, the backup?',
      minutes: 7,
      level: 'intermediate',
      scene: 'sizes',
      learn: [
        'Key and ciphertext sizes compared with X25519 and RSA',
        'NIST security categories',
        'Which parameter set to use',
        'Why NIST picked HQC as a backup',
      ],
      steps: [
        {
          label: 'Bytes',
          tag: 'setup',
          title: 'Bigger than curves, smaller than you fear',
          body: [
            'X25519 sends 32 bytes each way. ML-KEM-768 sends 1184 bytes one way and 1088 back. RSA-2048 key transport is around 256 bytes plus a larger certificate.',
            'About 2 KB extra per handshake is very manageable for most networks.',
          ],
          s: { set: 'kem' },
          deeper: [
            {
              title: 'Adding up a hybrid handshake',
              body: [
                'X25519MLKEM768: client share $1184 + 32 = 1216$ bytes, server share $1088 + 32 = 1120$ bytes, total 2336 bytes.',
                'Classical X25519 alone: $32 + 32 = 64$ bytes. The hybrid adds about 2.3 KB per handshake, less than a small image on most web pages.',
              ],
            },
          ],
        },
        {
          label: 'Categories',
          tag: 'concept',
          title: 'NIST security categories',
          body: [
            'NIST rates schemes against breaking AES. **Category 1** is at least as hard as recovering an AES-128 key, **Category 3** as AES-192, **Category 5** as AES-256.',
            'ML-KEM-512 is Category 1, ML-KEM-768 Category 3, ML-KEM-1024 Category 5.',
          ],
          s: { set: 'kem', highlight: ['ML-KEM-512', 'ML-KEM-768', 'ML-KEM-1024'] },
        },
        {
          label: 'Choose',
          tag: 'insight',
          title: 'Default to 768',
          body: [
            '**ML-KEM-768** is the common default: it is what browsers, Cloudflare, OpenSSL and OpenSSH use in hybrid key exchange. Use **ML-KEM-1024** where a policy asks for Category 5, or for very long-lived data.',
            'ML-KEM-512 is standardised and secure for Category 1, but most deployments pick 768 for extra margin.',
          ],
          s: { set: 'kem', highlight: ['ML-KEM-768'] },
          stats: [
            { label: 'Default', value: 'ML-KEM-768', tone: 'good' },
            { label: 'Category 5', value: 'ML-KEM-1024' },
          ],
        },
        {
          label: 'HQC',
          tag: 'concept',
          title: 'A backup from a different family',
          body: [
            'If someone finds a breakthrough against module lattices, everything built on them falls together. So in March 2025 NIST selected **HQC**, a code-based KEM, as a backup. NIST said a draft standard would come first. As of December 2026 it has not been published.',
            'HQC keys and ciphertexts are larger (several KB), so ML-KEM stays the primary choice.',
          ],
          s: { set: 'kem', highlight: ['HQC-128'] },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Pick 768, keep agility',
          body: [
            'ML-KEM adds about a kilobyte each way, is very fast, and comes in three strengths. Default to ML-KEM-768 in a hybrid with X25519, and design systems so the algorithm can be swapped later.',
            'Next module: post-quantum signatures, where the size story is harder.',
          ],
          s: { set: 'kem', highlight: ['ML-KEM-768', 'X25519'] },
        },
      ],
      quiz: [
        {
          q: 'ML-KEM-768 targets which NIST category?',
          options: ['1', '3', '5'],
          answer: 1,
          why: 'Category 3, comparable to AES-192.',
        },
        {
          q: 'Which KEM did NIST pick in 2025 as a backup to ML-KEM?',
          options: ['HQC', 'Classic McEliece', 'SIKE'],
          answer: 0,
          why: 'HQC, a code-based scheme. (SIKE was broken in 2022.)',
        },
        {
          q: 'Which ML-KEM parameter set is NIST Category 5?',
          options: ['ML-KEM-512', 'ML-KEM-768', 'ML-KEM-1024'],
          answer: 2,
          why: 'As hard as recovering an AES-256 key.',
        },
      ],
      next: 'ML-DSA signatures',
      sources: [
        { label: 'FIPS 203: ML-KEM', url: 'https://csrc.nist.gov/pubs/fips/203/final' },
        { label: 'NIST: HQC selected', url: 'https://csrc.nist.gov/News/2025/hqc-announced-as-a-4th-round-selection' },
      ],
    },
  ],
};

export default m6;
