/** RSS and Atom feeds scanned at build time. Each was opened and checked before being listed. */
export const FEEDS = [
  { source: 'Cloudflare', url: 'https://blog.cloudflare.com/rss/', kind: 'industry' },
  { source: 'Google Security Blog', url: 'https://security.googleblog.com/feeds/posts/default', kind: 'industry' },
  { source: 'Chromium Blog', url: 'https://blog.chromium.org/feeds/posts/default', kind: 'industry' },
  { source: 'Google Research', url: 'https://research.google/blog/rss/', kind: 'research' },
  { source: 'Google', url: 'https://blog.google/technology/research/rss/', kind: 'research' },
  { source: 'IBM Research', url: 'https://research.ibm.com/rss', kind: 'research' },
  { source: 'Cisco', url: 'https://blogs.cisco.com/feed', kind: 'industry' },
  { source: 'Cisco Security', url: 'https://blogs.cisco.com/security/feed', kind: 'industry' },
  { source: 'AWS Security Blog', url: 'https://aws.amazon.com/blogs/security/feed/', kind: 'industry' },
  { source: 'Microsoft Security', url: 'https://www.microsoft.com/en-us/security/blog/feed/', kind: 'industry' },
  { source: 'NIST', url: 'https://www.nist.gov/news-events/news/rss.xml', kind: 'news' },
  { source: 'NCSC', url: 'https://www.ncsc.gov.uk/api/1/services/v1/blog-post-rss-feed.xml', kind: 'news' },
  { source: 'Quantinuum', url: 'https://www.quantinuum.com/blog/rss.xml', kind: 'research' },
  { source: 'IonQ', url: 'https://ionq.com/blog/rss.xml', kind: 'research' },
  { source: 'BBC News', url: 'https://feeds.bbci.co.uk/news/technology/rss.xml', kind: 'news' },
];

/** an item is kept when its title or summary matches one of these */
export const KEYWORDS = [
  /post[- ]?quantum/i,
  /quantum[- ](safe|resistant|secure)/i,
  /\bML-KEM\b/i,
  /\bKyber\b/i,
  /\bML-DSA\b/i,
  /\bDilithium\b/i,
  /\bSLH-DSA\b/i,
  /\bSPHINCS/i,
  /\bFN-DSA\b/i,
  /\bHQC\b/,
  /\bPQC\b/,
  /harvest[- ]now/i,
  /\bQ-Day\b/i,
  /\bCNSA 2\.0\b/i,
];
/** looser terms that only count next to a cryptography word */
export const PAIRED = [/quantum comput(ing|er)/i, /\bFalcon\b/];
export const CRYPTO = /encrypt|cryptograph|signature|lattice/i;

export const TAGS = [
  ['ML-KEM', /ML-KEM|Kyber/i],
  ['ML-DSA', /ML-DSA|Dilithium/i],
  ['SLH-DSA', /SLH-DSA|SPHINCS/i],
  ['TLS', /\bTLS\b|HTTPS|handshake/i],
  ['migration', /migrat|transition|roadmap|inventory/i],
  ['quantum computing', /qubit|quantum comput|error correction/i],
  ['policy', /NIST|NCSC|government|regulat|standard/i],
];
