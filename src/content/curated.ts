/**
 * Hand-picked PQC reading and viewing. Always shown, and the fallback when the
 * build-time feed is empty. Every URL, title, date and image was opened and
 * checked; `npm run check:links` re-checks them. Summaries are our own words.
 */
export type FeedKind = 'industry' | 'research' | 'news' | 'video';

export interface FeedItem {
  title: string;
  source: string;
  kind: FeedKind;
  url: string;
  date: string;
  image: string;
  /** our own summary for curated items, the feed's excerpt for live ones */
  summary: string;
  tags: string[];
  /** YouTube video id, played through youtube-nocookie.com */
  video?: string;
}

const yt = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

export const CURATED: FeedItem[] = [
  {
    title: 'Using ML-KEM keys in AWS KMS to replace RSA encryption',
    source: 'AWS Security Blog',
    kind: 'industry',
    url: 'https://aws.amazon.com/blogs/security/using-ml-kem-keys-in-aws-kms-to-replace-rsa-encryption/',
    date: '2026-12-07',
    image: 'https://d2908q01vomqb2.cloudfront.net/22d200f8670dbdb3e253a90eee5098477c95c23d/2026/11/27/QuantumComputerShieldAndLatticev2-1260x630.png',
    summary: 'AWS KMS now supports ML-KEM keys. The post shows how to move secrets that are wrapped with an RSA key in KMS over to ML-KEM, so recorded key transport cannot be opened later by a quantum attacker.',
    tags: ['ML-KEM', 'migration'],
  },
  {
    title: 'Cloudflare will be fully post-quantum in 2027',
    source: 'Cloudflare',
    kind: 'industry',
    url: 'https://blog.cloudflare.com/project-quantum-leap/',
    date: '2026-12-03',
    image: 'https://blog.cloudflare.com/_emdash/api/media/file/01M8XW4A9XHK978VWC1J7FZFR2.01M8XW4AMK5YM74353F3PXW3B8.png',
    summary: 'Cloudflare moves its target for replacing RSA and elliptic curves everywhere from 2029 to 2027. Most human traffic to its network already uses post-quantum key agreement; the remaining work is authentication and certificates.',
    tags: ['TLS', 'migration', 'certificates'],
  },
  {
    title: 'Post-quantum updates to our TLS guidance',
    source: 'NCSC',
    kind: 'news',
    url: 'https://www.ncsc.gov.uk/blogs/post-quantum-updates-to-our-tls-guidance',
    date: '2026-10-15',
    image: 'https://www.ncsc.gov.uk/sites/default/files/styles/uncropped_lg/public/2026-10/tls-pqc-updates.jpg?itok=yiHu1FdV',
    summary: 'The UK NCSC adds post-quantum configurations to its TLS guidance, following RFC 10024 on hybrid key agreement for TLS 1.3. It recommends both hybrid and pure post-quantum choices.',
    tags: ['TLS', 'policy', 'ML-KEM'],
  },
  {
    title: 'NIST Report Provides Guidelines for Transition to Post-Quantum Cryptography Standards',
    source: 'NIST',
    kind: 'news',
    url: 'https://www.nist.gov/news-events/news/2026/10/nist-report-provides-guidelines-transition-post-quantum-cryptography',
    date: '2026-10-27',
    image: 'https://www.nist.gov/sites/default/files/styles/social/public/images/2023/08/22/PQC_Algo_Pre-standardization-vid.jpg?itok=TyRnkJu3',
    summary: 'NIST finalises IR 8547, its plan for moving off quantum-vulnerable algorithms. It lists which standards are affected, what replaces them, and the timelines that apply to US federal systems.',
    tags: ['policy', 'migration'],
  },
  {
    title: 'What’s New: IBM Quantum Safe enables confident post-quantum cryptography migration',
    source: 'IBM',
    kind: 'industry',
    url: 'https://www.ibm.com/new/announcements/what-s-new-ibm-quantum-safe-enables-confident-post-quantum-cryptography-migration',
    date: '2026-10-27',
    image: 'https://www.ibm.com/content/dam/worldwide-content/gbs/cf/ul/image/ibm-produced/2026-aug/adobestock_1575585380.jpeg/_jcr_content/renditions/cq5dam.web.1280.1280.jpeg',
    summary: 'IBM groups its migration tooling into one suite, IBM Quantum Safe. The announcement frames PQC as an estate-wide change, from finding cryptography in code and traffic to replacing it.',
    tags: ['migration', 'inventory'],
  },
  {
    title: 'Are You Post-Quantum Ready? Build Quantum Readiness Into Today’s Infrastructure Strategy',
    source: 'Cisco',
    kind: 'industry',
    url: 'https://blogs.cisco.com/news/are-you-post-quantum-ready-build-quantum-readiness-into-todays-infrastructure',
    date: '2026-10-22',
    image: 'https://blogs.cisco.com/gcs/ciscoblogs/1/2026/10/AdobeStock_328958904-scaled.jpeg',
    summary: 'Cisco argues that quantum readiness is now a buying decision, not only a research topic. It points to government deadlines and to signed software updates as much as encrypted links.',
    tags: ['migration', 'policy'],
  },
  {
    title: 'The Four Clocks of PQC Migration and Why They Don’t Agree',
    source: 'IonQ',
    kind: 'research',
    url: 'https://ionq.com/blog/the-four-clocks-of-pqc-migration-and-why-they-dont-agree',
    date: '2026-09-16',
    image: '',
    summary: 'Regulators, attackers, vendors and your own team each run on a different timeline. The post suggests measuring whether cryptographic debt is retired faster than it is created, and fixing the busiest network corridors first.',
    tags: ['migration'],
  },
  {
    title: 'The quantum clock is moving faster than you think',
    source: 'IBM',
    kind: 'research',
    url: 'https://www.ibm.com/think/insights/quantum-clock-moving-faster-than-you-think',
    date: '2026-06-29',
    image: 'https://www.ibm.com/content/dam/worldwide-content/creative-assets/ibs/ul/g/0f/56/230423_BalazsGardi_WorkingWorld_0207.jpg/_jcr_content/renditions/cq5dam.web.1280.1280.jpeg',
    summary: 'IBM security researchers explain why new resource estimates for Shor’s algorithm shorten the time left for an orderly migration, and what security leaders should start now.',
    tags: ['quantum computing', 'migration'],
  },
  {
    title: 'Why full-stack post-quantum cryptography cannot wait',
    source: 'Cisco',
    kind: 'industry',
    url: 'https://blogs.cisco.com/networking/why-full-stack-post-quantum-cryptography-cannot-wait',
    date: '2026-04-01',
    image: 'https://blogs.cisco.com/gcs/ciscoblogs/1/2026/03/full-stack-pqc-blog-feature.png',
    summary: 'Cisco describes applying NIST post-quantum algorithms at every layer of network gear, from secure boot to traffic in transit, rather than only on the links between devices.',
    tags: ['migration', 'ML-DSA'],
  },
  {
    title: 'Security for the Quantum Era: Implementing Post-Quantum Cryptography in Android',
    source: 'Google Security Blog',
    kind: 'industry',
    url: 'https://security.googleblog.com/2026/03/post-quantum-cryptography-in-android.html',
    date: '2026-03-25',
    image: 'https://blog.google/static/blogv2/images/google-1000x1000.png?version=pr20261202-2024',
    summary: 'Android 17 brings ML-DSA into Android Verified Boot and starts moving remote attestation to post-quantum certificate chains. Keystore adds ML-DSA-65 and ML-DSA-87 keys held in secure hardware for app developers.',
    tags: ['ML-DSA', 'migration'],
  },
  {
    title: 'Quantum pioneers win Turing Award for encryption breakthrough',
    source: 'BBC News',
    kind: 'news',
    url: 'https://www.bbc.co.uk/news/articles/c7474004g01o',
    date: '2026-03-18',
    image: 'https://ichef.bbci.co.uk/ace/branded_news/1200/cpsprodpb/fba1/live/07015b10-22f4-11f1-b297-95b0a0a8331e.jpg',
    summary: 'Charles Bennett and Gilles Brassard receive the Turing Award for quantum cryptography, the 1984 idea behind quantum key distribution. A good companion to the QKD versus PQC lesson.',
    tags: ['QKD', 'quantum computing'],
  },
  {
    title: 'Cultivating a robust and efficient quantum-safe HTTPS',
    source: 'Google Security Blog',
    kind: 'industry',
    url: 'https://security.googleblog.com/2026/02/cultivating-robust-and-efficient.html',
    date: '2026-02-27',
    image: 'https://blog.google/static/blogv2/images/google-1000x1000.png?version=pr20261202-2024',
    summary: 'Chrome says it has no immediate plan to add post-quantum X.509 certificates to its root store. It is working on Merkle Tree Certificates in the IETF PLANTS group to keep handshakes small.',
    tags: ['TLS', 'certificates', 'ML-DSA'],
  },
  {
    title: 'The quantum era is coming. Are we ready to secure it?',
    source: 'Google',
    kind: 'industry',
    url: 'https://blog.google/innovation-and-ai/technology/safety-security/the-quantum-era-is-coming-are-we-ready-to-secure-it/',
    date: '2026-02-06',
    image: 'https://storage.googleapis.com/gweb-uniblog-publish-prod/images/SocialShare_7.width-1300.jpg',
    summary: 'Google sets out its own PQC commitments and asks policymakers to help. It notes that resource estimates for breaking RSA-2048 have fallen by orders of magnitude over the last decade.',
    tags: ['policy', 'quantum computing'],
  },
  {
    title: 'Google Willow: The secrets of the world’s most powerful quantum computer',
    source: 'BBC News',
    kind: 'news',
    url: 'https://www.bbc.co.uk/news/articles/c62r6dvpl5ro',
    date: '2026-01-08',
    image: 'https://ichef.bbci.co.uk/ace/branded_news/1200/cpsprodpb/a036/live/320f3220-ec79-11f0-b385-5f48925de19a.jpg',
    summary: 'A visit to the Santa Barbara lab that houses Google’s Willow chip, and why its progress matters for banks, governments and anyone relying on today’s public-key cryptography.',
    tags: ['quantum computing'],
  },
  {
    title: 'State of the post-quantum Internet in 2025',
    source: 'Cloudflare',
    kind: 'industry',
    url: 'https://blog.cloudflare.com/pq-2025/',
    date: '2025-10-28',
    image: 'https://blog.cloudflare.com/_emdash/api/media/file/01KW470AYYGTT97Q01VC19K5K2.png',
    summary: 'By late October 2025 most human-initiated traffic to Cloudflare used post-quantum key agreement. The post reviews the standards, the quantum progress since early 2024, and the long road left for signatures.',
    tags: ['TLS', 'ML-KEM', 'migration'],
  },
  {
    title: 'Strengthening the Foundations of Post-Quantum Cryptography',
    source: 'Quantinuum',
    kind: 'research',
    url: 'https://www.quantinuum.com/blog/strengthening-the-foundations-of-post-quantum-cryptography',
    date: '2025-08-14',
    image: 'https://cdn.prod.website-files.com/669960f53cd73aedb80c8f0e/689d0f18c492b781a1f71f1b_Qsafe-media-preview_r01%20(1).png',
    summary: 'New algorithms are only as strong as the randomness fed into them. Quantinuum looks at past failures caused by weak randomness and where quantum random number generators fit.',
    tags: ['QRNG', 'migration'],
  },

  // videos
  {
    title: 'COSIC Course 2026 - Bas Westerbaan (Cloudflare) - Postquantum migration: Internet',
    source: 'COSIC, KU Leuven',
    kind: 'video',
    url: 'https://www.youtube.com/watch?v=V8FTaTJV7ag',
    date: '2026-07-23',
    image: yt('V8FTaTJV7ag'),
    summary: 'A lecture from the COSIC course by a Cloudflare engineer on moving the Internet to post-quantum cryptography.',
    tags: ['TLS', 'migration'],
    video: 'V8FTaTJV7ag',
  },
  {
    title: 'Q-Day Explained: How Quantum Computing Threatens Today’s Cryptography',
    source: 'IBM Technology',
    kind: 'video',
    url: 'https://www.youtube.com/watch?v=rTM95-gZtOs',
    date: '2026-04-30',
    image: yt('rTM95-gZtOs'),
    summary: 'An IBM Technology explainer on what Q-Day means and which kinds of cryptography it puts at risk.',
    tags: ['quantum computing'],
    video: 'rTM95-gZtOs',
  },
  {
    title: 'Post-Quantum Security: How Lattice Cryptography Keeps Data Safe',
    source: 'IBM Technology',
    kind: 'video',
    url: 'https://www.youtube.com/watch?v=ZRpcYSghGr8',
    date: '2026-04-16',
    image: yt('ZRpcYSghGr8'),
    summary: 'An IBM Technology whiteboard explainer on lattice-based cryptography, the family behind ML-KEM and ML-DSA.',
    tags: ['ML-KEM', 'ML-DSA'],
    video: 'ZRpcYSghGr8',
  },
  {
    title: "Securing The Future: Cloudflare's Implementation of Post-Quantum Cryptography - Michiel Appelman",
    source: 'Cloudflare',
    kind: 'video',
    url: 'https://www.youtube.com/watch?v=8QY4u_Hw1Ko',
    date: '2025-10-02',
    image: yt('8QY4u_Hw1Ko'),
    summary: 'A Cloudflare talk on how the company rolled out post-quantum cryptography across its network.',
    tags: ['TLS', 'ML-KEM'],
    video: '8QY4u_Hw1Ko',
  },
  {
    title: 'AWS re:Inforce 2025 - Post-quantum cryptography demystified (DAP222)',
    source: 'AWS Events',
    kind: 'video',
    url: 'https://www.youtube.com/watch?v=SG9ndQWH8S4',
    date: '2025-06-18',
    image: yt('SG9ndQWH8S4'),
    summary: 'An AWS re:Inforce 2025 session introducing post-quantum cryptography and how AWS is adopting it.',
    tags: ['migration'],
    video: 'SG9ndQWH8S4',
  },
];
