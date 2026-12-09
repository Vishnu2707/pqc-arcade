import type { Module } from './types';

const m5: Module = {
  id: 'lattices',
  title: 'Lattices',
  color: 'lilac',
  blurb: 'Grids of points, short vectors and noisy equations: the maths behind ML-KEM and ML-DSA.',
  lessons: [
    {
      id: 'lattices',
      title: 'Lattices and Short Vectors',
      subtitle: 'A grid of points hides a problem that neither classical nor quantum computers know how to solve fast.',
      minutes: 11,
      level: 'intermediate',
      scene: 'lattice',
      learn: [
        'What a lattice and its basis are',
        'Good and bad bases',
        'The shortest and closest vector problems',
        'Why dimension makes these problems hard',
      ],
      steps: [
        {
          label: 'After Shor',
          tag: 'setup',
          title: 'Maths with no hidden period',
          body: [
            'Shor needs a repeating pattern. Its replacement needs a hard problem with no such pattern. NIST’s main post-quantum standards, **ML-KEM** (FIPS 203) and **ML-DSA** (FIPS 204), published in August 2024, both use **lattices**.',
            'A lattice is just a regular grid of points that goes on forever.',
          ],
          s: { basis: 'none' },
          note: {
            title: 'Replacing RSA and ECC',
            lines: [
              { text: 'RSA, curves: Shor finds the pattern', tone: 'bad' },
              { text: 'ML-KEM: key exchange (FIPS 203)', tone: 'good' },
              { text: 'ML-DSA: signatures (FIPS 204)', tone: 'good' },
            ],
          },
        },
        {
          label: 'Two arrows',
          tag: 'concept',
          title: 'Two arrows make a grid',
          body: [
            'Pick two arrows, called **basis vectors**. Every lattice point is a whole-number combination of them: 2 of the first plus −1 of the second, and so on.',
            'Walk along the arrows in any whole-number amounts and you land on lattice points, never between them.',
          ],
          scene: 'v2-lattice',
          s: { beat: 0, basis: 'good' },
          stats: [{ label: 'Dimensions', value: '2' }],
        },
        {
          label: 'Shortest',
          tag: 'concept',
          title: 'The shortest vector',
          body: [
            'The **shortest vector problem** (SVP) asks: which non-zero lattice point is closest to the origin?',
            'In two dimensions you can just look. With a nice short basis, the answer is usually one of the arrows.',
          ],
          s: { basis: 'good', vectors: true, short: true },
        },
        {
          label: 'Bad basis',
          tag: 'concept',
          title: 'Same grid, terrible map',
          body: [
            'The same lattice can be described by long, almost parallel arrows. They generate exactly the same points, but they tell you almost nothing about where the short vectors are.',
            'A **good basis** is a secret key. A **bad basis** is a public key. Turning a bad basis into a good one is the hard problem.',
          ],
          scene: 'v2-lattice',
          s: { beat: 1, basis: 'bad' },
          stats: [{ label: 'Same points', value: 'yes' }],
        },
        {
          label: 'Closest',
          tag: 'try',
          title: 'Find the closest point',
          body: [
            'The **closest vector problem** (CVP): given a target point off the grid, find the nearest lattice point.',
            'With the good basis you can round coefficients and land on the right point. Watch the highlighted answer.',
          ],
          scene: 'v2-lattice',
          s: { beat: 3, basis: 'good' },
        },
        {
          label: 'Bad rounding',
          tag: 'warning',
          title: 'Rounding with a bad basis fails',
          body: [
            'Try the same rounding with the bad basis and you land far away from the true closest point.',
            'That gap is the whole game: the key holder can decode, everyone else gets lost.',
          ],
          scene: 'v2-lattice',
          s: { beat: 3, basis: 'bad' },
          stats: [{ label: 'Bad-basis guess', value: 'wrong', tone: 'bad' }],
        },
        {
          label: 'Dimensions',
          tag: 'insight',
          title: 'Now imagine 768 dimensions',
          body: [
            'In 2D any problem is easy. ML-KEM-768 works in **768 dimensions**. The number of nearby points to consider grows exponentially and the best algorithms (like BKZ lattice reduction) still need roughly 2¹⁸⁰ operations or more.',
            'No known quantum algorithm does much better. Lattice problems have been studied since the 1980s and are also behind fully homomorphic encryption.',
          ],
          scene: 'v2-lattice',
          s: { beat: 4, basis: 'good', noise: 30 },
          stats: [
            { label: 'Dimensions', value: '768' },
            { label: 'Best known attack', value: '≈2¹⁸⁰+', tone: 'good' },
          ],
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Hard in high dimensions',
          body: [
            'A lattice is a grid built from basis vectors. Finding short or close vectors is easy with a good basis and hard with a bad one, and becomes hopeless in hundreds of dimensions.',
            'But real schemes do not hand out bases directly. They use a cleaner formulation: **equations with noise**.',
          ],
          s: { basis: 'both', vectors: true },
        },
      ],
      quiz: [
        {
          q: 'Two different bases can generate...',
          options: ['the same lattice', 'only different lattices', 'no points'],
          answer: 0,
          why: 'A good and a bad basis can describe exactly the same set of points.',
        },
        {
          q: 'In lattice crypto, which basis acts like the secret?',
          options: ['The long, skewed one', 'The short, nearly orthogonal one', 'Neither'],
          answer: 1,
          why: 'A short basis lets you decode; a skewed one does not.',
        },
        {
          q: 'Roughly how many dimensions does ML-KEM-768 work in?',
          options: ['2', '768', '2048'],
          answer: 1,
          why: 'k = 3 polynomials of 256 coefficients: 768.',
        },
      ],
      next: 'Learning with errors',
      sources: [
        { label: 'FIPS 203: ML-KEM', url: 'https://csrc.nist.gov/pubs/fips/203/final' },
        { label: 'FIPS 204: ML-DSA', url: 'https://csrc.nist.gov/pubs/fips/204/final' },
      ],
    },
    {
      id: 'lwe',
      title: 'Learning With Errors',
      subtitle: 'Easy equations become impossible the moment you add a little noise.',
      minutes: 11,
      level: 'intermediate',
      scene: 'lwe',
      learn: [
        'Solving linear equations modulo q',
        'What adding small errors does',
        'How LWE encrypts a single bit',
        'Why LWE is a lattice problem',
      ],
      steps: [
        {
          label: 'Equations',
          tag: 'setup',
          title: 'A secret behind equations',
          body: [
            'Pick a secret vector **s**. Publish random rows **a** and the results **b = a · s mod q**. Here q = 97 and s has 3 numbers.',
            'With three equations and three unknowns, Gaussian elimination recovers s instantly. School maths.',
          ],
          s: { noise: false, rows: 4 },
          stats: [
            { label: 'Modulus q', value: '97' },
            { label: 'Secret s', value: '3 numbers' },
          ],
        },
        {
          label: 'Solved',
          tag: 'warning',
          title: 'Without noise, it leaks',
          body: [
            'Eve runs elimination and recovers s. A system of clean linear equations hides nothing.',
          ],
          s: { noise: false, rows: 4, solved: true },
          stats: [{ label: 'Eve recovers s', value: 'yes', tone: 'bad' }],
        },
        {
          label: 'Add noise',
          tag: 'concept',
          title: 'Add a small error',
          body: [
            'Now add a small random error **e** (like −1, 0 or +1) to each result: **b = a · s + e mod q**.',
            'Elimination amplifies those errors until the answer is garbage. Recovering s from many noisy equations is the **Learning With Errors** (LWE) problem, introduced by Oded Regev in 2005.',
          ],
          s: { noise: true, rows: 4, highlight: 'e' },
          stats: [{ label: 'Noise e', value: '−1, 0, +1' }],
        },
        {
          label: 'Fails',
          tag: 'insight',
          title: 'Elimination falls apart',
          body: [
            'Eve’s elimination now returns a wrong s. Guessing the errors instead means 3ⁿ combinations, and real n is in the hundreds.',
            'Regev showed that solving LWE on average is at least as hard as worst-case lattice problems. The noisy equations secretly describe a lattice, and the secret is a short vector in it.',
          ],
          s: { noise: true, rows: 4, solved: true },
          stats: [{ label: 'Eve recovers s', value: 'no', tone: 'good' }],
          deeper: [
            {
              title: 'Why elimination blows up the noise',
              body: [
                'Gaussian elimination subtracts multiples of one equation from another. Each step adds the errors together, scaled by coefficients that can be as large as q.',
                'After a few rounds the accumulated error is spread over the whole range mod q, so the final answer is effectively random. Small noise in, uniform noise out.',
              ],
            },
          ],
        },
        {
          label: 'Encrypt a bit',
          tag: 'concept',
          title: 'Hiding one bit',
          body: [
            'To encrypt bit m, Bob adds up a random subset of the public equations and adds m × ⌊q/2⌋ to the total. The result looks random to Eve.',
            'Alice knows s, so she can subtract a · s and is left with m × ⌊q/2⌋ plus a small total error. Close to 0 means 0. Close to q/2 means 1.',
          ],
          scene: 'v2-lwe',
          s: { beat: 3, sigma: 150 },
          note: {
            title: 'Decrypting',
            lines: [
              { text: 'v − a·s = small noise + m·⌊q/2⌋' },
              { text: 'near 0 → bit 0', tone: 'good' },
              { text: 'near 48 → bit 1', tone: 'good' },
            ],
          },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Noise is the secret weapon',
          body: [
            'LWE hides a secret behind linear equations plus small errors. The noise makes the equations useless to Eve but harmless to Alice, who can round it away.',
            'Plain LWE needs big matrices. Next: how ML-KEM uses polynomials to shrink keys and speed everything up.',
          ],
          s: { noise: true, rows: 4, solved: true },
        },
      ],
      quiz: [
        {
          q: 'In LWE, what makes recovering s hard?',
          options: ['The modulus is prime', 'Small random errors added to each equation', 'The secret is long'],
          answer: 1,
          why: 'Without errors, simple elimination finds s.',
        },
        {
          q: 'How does Alice remove the noise when decrypting?',
          options: ['She asks Bob', 'Rounding: the noise is small compared with q/2', 'She cannot'],
          answer: 1,
          why: 'Small noise does not move the value past the decision boundary.',
        },
        {
          q: 'Who introduced LWE?',
          options: ['Peter Shor', 'Oded Regev', 'Whitfield Diffie'],
          answer: 1,
          why: 'Regev, 2005.',
        },
      ],
      next: 'Rings and modules',
    },
    {
      id: 'module-lattices',
      title: 'Rings and Modules',
      subtitle: 'How polynomials turn huge LWE matrices into compact, fast keys.',
      minutes: 9,
      level: 'intermediate',
      scene: 'structure',
      learn: [
        'Why plain LWE keys are large',
        'Polynomial rings and the "M" in ML-KEM',
        'Parameters n, k and q',
        'The number theoretic transform (NTT)',
      ],
      steps: [
        {
          label: 'Big matrix',
          tag: 'setup',
          title: 'Plain LWE is bulky',
          body: [
            'Plain LWE in 768 dimensions needs a public matrix with 768 × 768 numbers. That is hundreds of kilobytes per key.',
          ],
          s: { mode: 'plain' },
          stats: [{ label: 'Matrix entries', value: '589,824', tone: 'bad' }],
        },
        {
          label: 'Polynomials',
          tag: 'concept',
          title: 'Rows become polynomials',
          body: [
            'Instead of independent numbers, use **polynomials** with 256 coefficients, where x²⁵⁶ wraps around to −1. One polynomial stands in for a whole 256 × 256 structured block.',
            'Multiplying polynomials mixes every coefficient with every other, just like a matrix would.',
          ],
          s: { mode: 'ring' },
          stats: [{ label: 'Ring', value: 'ℤ₃₃₂₉[x]/(x²⁵⁶+1)' }],
        },
        {
          label: 'Module',
          tag: 'concept',
          title: 'A small matrix of polynomials',
          body: [
            '**Module-LWE** uses a small k × k matrix of these polynomials. ML-KEM-768 uses k = 3, so 3 × 256 = 768 dimensions with only 9 polynomials in the matrix.',
            'And the matrix is not even sent: it is expanded from a 32-byte seed with SHAKE128.',
          ],
          s: { mode: 'module', k: 3 },
          stats: [
            { label: 'k', value: '3 (ML-KEM-768)' },
            { label: 'Matrix sent as', value: '32-byte seed', tone: 'good' },
          ],
          deeper: [
            {
              title: 'Counting the dimension',
              body: [
                'ML-KEM-768 uses $k = 3$ polynomials of degree below $n = 256$. As a plain lattice problem, that is dimension $k \\cdot n = 768$, which gives the parameter set its name.',
                'The module structure lets implementations work with 256-coefficient polynomials and the NTT, instead of a dense 768 × 768 matrix.',
              ],
            },
          ],
        },
        {
          label: 'Parameters',
          tag: 'concept',
          title: 'Turning the dial',
          body: [
            'ML-KEM always uses n = 256 and q = 3329. Only k changes: **2** for ML-KEM-512, **3** for ML-KEM-768 and **4** for ML-KEM-1024.',
            'ML-DSA uses the same idea with q = 8380417 and matrices of size 4×4, 6×5 or 8×7.',
          ],
          s: { mode: 'module', k: 4 },
          note: {
            title: 'ML-KEM parameter sets',
            lines: [
              { text: 'ML-KEM-512: k = 2 (Category 1)' },
              { text: 'ML-KEM-768: k = 3 (Category 3)', tone: 'good' },
              { text: 'ML-KEM-1024: k = 4 (Category 5)' },
            ],
          },
        },
        {
          label: 'NTT',
          tag: 'insight',
          title: 'Fast multiplication with the NTT',
          body: [
            'q = 3329 was chosen so polynomials can be multiplied with the **number theoretic transform**, a cousin of the FFT. That makes ML-KEM faster than X25519 in many benchmarks.',
            'Structure buys speed. The open research question is whether structure also helps attackers. So far, no attack exploits the module structure in a meaningful way.',
          ],
          s: { mode: 'ntt', k: 3 },
          stats: [{ label: 'Speed', value: 'very fast', tone: 'good' }],
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'The M in ML-KEM',
          body: [
            '"ML" means **Module-Lattice**: LWE over a small matrix of polynomials. You get lattice hardness with keys around a kilobyte and very fast operations.',
            'You now have every ingredient. Time to build ML-KEM itself.',
          ],
          s: { mode: 'module', k: 3 },
        },
      ],
      quiz: [
        {
          q: 'What does "ML" stand for in ML-KEM?',
          options: ['Machine Learning', 'Module-Lattice', 'Multi-Layer'],
          answer: 1,
          why: 'Module-Lattice-based Key-Encapsulation Mechanism.',
        },
        {
          q: 'What differs between ML-KEM-512, 768 and 1024?',
          options: ['The modulus q', 'The module rank k', 'The hash function'],
          answer: 1,
          why: 'k = 2, 3, 4. n and q are fixed.',
        },
        {
          q: 'How is the public matrix A transmitted?',
          options: ['In full', 'As a 32-byte seed expanded with SHAKE128', 'It is fixed in the standard'],
          answer: 1,
          why: 'This keeps public keys compact.',
        },
      ],
      next: 'KEMs vs encryption',
      sources: [
        { label: 'FIPS 203: ML-KEM', url: 'https://csrc.nist.gov/pubs/fips/203/final' },
      ],
    },
  ],
};

export default m5;
