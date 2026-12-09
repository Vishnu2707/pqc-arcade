import type { Module } from './types';

const m9: Module = {
  id: 'pq-networks',
  title: 'Networks and Protocols',
  color: 'sky',
  blurb: 'Follow post-quantum key exchange through TLS, QUIC, SSH, IPsec, messaging apps and the MTU.',
  lessons: [
    {
      id: 'tls13-path',
      title: 'TLS 1.3 on a Real Path',
      subtitle: 'Phone, Wi-Fi, ISP, CDN, bank. Watch every flight of a hybrid handshake and what it weighs.',
      minutes: 14,
      level: 'intermediate',
      scene: 'v2-tls',
      learn: ['Who sees which bytes on a real network path', 'What the ClientHello and ServerHello carry', 'Why a CDN means two TLS sessions', 'Where the bytes go in a hybrid handshake'],
      steps: [
        {
          label: 'The path',
          tag: 'setup',
          title: 'Five boxes between you and your bank',
          body: [
            'Your phone talks to a Wi-Fi router, which hands packets to an ISP, which routes them to a **CDN edge**. The CDN then talks to the bank’s origin server.',
            'Every box can read packet headers. Only the two TLS endpoints can read the contents. Drag the devices around: the wires follow, the cryptography does not care.',
          ],
          s: { beat: 0, mode: 'classical' },
        },
        {
          label: 'ClientHello',
          tag: 'concept',
          title: 'The ClientHello guesses a group',
          body: [
            'TLS 1.3 saves a round trip by sending a **key share** in the very first message. The client lists the groups it supports in `supported_groups` and includes a share for the one it thinks the server will pick.',
            'Click the moving packet to inspect it. With classical X25519 the key share is only 32 bytes, so the whole ClientHello fits in one packet.',
          ],
          s: { beat: 0, mode: 'classical' },
          stats: [{ label: 'X25519 share', value: '32 B' }],
        },
        {
          label: 'Hybrid share',
          tag: 'concept',
          title: 'The hybrid share is 38 times bigger',
          body: [
            'Switch the toggle to **Hybrid**. The X25519MLKEM768 share is the ML-KEM-768 encapsulation key (1184 bytes) followed by an X25519 key (32 bytes).',
            'The ClientHello grows past a typical 1500-byte MTU, so on TCP it spans two segments. That is legal, but some old middleboxes assumed the ClientHello always fits in one packet.',
          ],
          s: { beat: 0, mode: 'hybrid' },
          stats: [
            { label: 'Hybrid share', value: '1216 B' },
            { label: 'Packets', value: '2', tone: 'warn' },
          ],
        },
        {
          label: 'Wrong guess',
          tag: 'warning',
          title: 'When the guess is wrong',
          body: [
            'If the server does not support the group the client guessed, it answers with a **HelloRetryRequest** naming a group it does support. The client sends a second ClientHello. That costs a full round trip.',
            'This is why clients usually send the hybrid share *and* a small X25519 share in the same ClientHello. The few extra bytes avoid a retry with older servers.',
          ],
          s: { beat: 0, mode: 'hybrid' },
          note: {
            title: 'Typical client offer',
            lines: [{ text: 'key_share: X25519MLKEM768 (1216 B)' }, { text: 'key_share: X25519 (32 B)' }, { text: 'Server picks the best one it knows', tone: 'good' }],
          },
        },
        {
          label: 'ServerHello',
          tag: 'concept',
          title: 'The server encapsulates',
          body: [
            'The server takes the client’s ML-KEM key, runs **Encaps** and gets a ciphertext plus a 32-byte secret. It also does its half of X25519. The ServerHello carries the ciphertext (1088 bytes) and its X25519 key (32 bytes).',
            'From this message on, both sides can derive **handshake keys**. Everything after ServerHello is encrypted.',
          ],
          s: { beat: 1, mode: 'hybrid' },
          stats: [{ label: 'Server share', value: '1120 B' }],
          deeper: [
            {
              title: 'The key schedule in one line',
              body: [
                'TLS 1.3 runs HKDF in stages. The (EC)DHE input is replaced by the hybrid secret $ss = ss_{ML\\text{-}KEM} \\| ss_{X25519}$, then $hs = \\mathrm{HKDF\\text{-}Extract}(salt, ss)$.',
                'Traffic keys come from $\\mathrm{HKDF\\text{-}Expand\\text{-}Label}(hs, \\text{"s hs traffic"}, H(\\text{ClientHello..ServerHello}))$. The transcript hash binds the keys to exactly what both sides saw.',
              ],
            },
          ],
        },
        {
          label: 'Auth flight',
          tag: 'concept',
          title: 'Certificates are the heaviest part',
          body: [
            'The server now sends its certificate chain, a **CertificateVerify** signature over the transcript, and Finished. With ECDSA this is about 1.5 KB in our model.',
            'Toggle **PQ certs** to see the same flight with ML-DSA-44 everywhere: over 10 KB. Key exchange added about 2 KB. Signatures would add far more.',
          ],
          s: { beat: 2, mode: 'hybrid' },
          stats: [
            { label: 'ECDSA flight', value: '≈1.5 KB' },
            { label: 'ML-DSA-44 flight', value: '≈11 KB', tone: 'warn' },
          ],
        },
        {
          label: 'Finished',
          tag: 'try',
          title: 'Finished, and the data flows',
          body: [
            'The client checks the chain, verifies CertificateVerify and sends its own Finished. Both sides switch to **application traffic keys**. The handshake took one round trip.',
            'Use the step buttons under the scene to walk the flights one at a time, or scrub the slider back and forth.',
          ],
          s: { beat: 3, mode: 'hybrid' },
        },
        {
          label: 'Second hop',
          tag: 'insight',
          title: 'A CDN means two TLS sessions',
          body: [
            'Your TLS session ends at the **CDN edge**. The CDN opens its own TLS connection to the bank’s origin. That second hop has its own key exchange, and it needs to be post-quantum too.',
            'A browser padlock tells you about the first hop only. Operators must turn on hybrid key exchange for origin connections as well.',
          ],
          s: { beat: 4, mode: 'hybrid' },
        },
        {
          label: 'Tap',
          tag: 'warning',
          title: 'What a tap at the ISP gets',
          body: [
            'Turn on **Attacker**. A recorder at the ISP copies every flight. It cannot read anything today. With classical X25519, a future quantum computer could recover the session secret from the two public key shares and decrypt the recording.',
            'With the hybrid, the attacker would also need to break ML-KEM-768. That is the whole point of rolling out key exchange first.',
          ],
          s: { beat: 2, mode: 'classical', tap: true },
          stats: [{ label: 'Recorded', value: 'all flights', tone: 'bad' }],
        },
        {
          label: 'MTU',
          tag: 'try',
          title: 'Try a smaller MTU',
          body: [
            'Drag the **MTU** slider down towards 1280, the minimum IPv6 guarantees. Watch the ClientHello and the auth flight break into more fragments.',
            'On TCP this mostly costs a little latency. On UDP-based protocols, and with broken middleboxes, it can cause failures. The MTU lesson in this module goes deeper.',
          ],
          s: { beat: 0, mode: 'hybrid', mtu: 1280 },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'One round trip, a few more kilobytes',
          body: [
            'Hybrid TLS 1.3 adds about 2.3 KB to a handshake and keeps one round trip. Each TLS hop needs it separately. Certificates are still classical, and they are the next and larger size problem.',
          ],
          s: { beat: 4, mode: 'hybrid' },
        },
      ],
      quiz: [
        { q: 'Why does a CDN matter for post-quantum TLS?', options: ['It encrypts twice', 'It terminates TLS, so the CDN-to-origin hop needs its own PQ key exchange', 'It removes the need for certificates'], answer: 1, why: 'Each TLS connection negotiates its own keys.' },
        { q: 'What does a HelloRetryRequest cost?', options: ['Nothing', 'An extra round trip', 'A new certificate'], answer: 1, why: 'The client has to send a second ClientHello.' },
        { q: 'In a hybrid handshake, what is the biggest single flight with classical certificates?', options: ['ClientHello, about 1.5 KB', 'Finished', 'Alert'], answer: 0, why: 'The ML-KEM key share makes the ClientHello the large one.' },
      ],
      next: 'QUIC, HTTP/3 and SSH',
      sources: [
        { label: 'RFC 8446: TLS 1.3', url: 'https://www.rfc-editor.org/info/rfc8446' },
        { label: 'RFC 10024: PQ/T hybrid key agreement for TLS 1.3', url: 'https://www.rfc-editor.org/info/rfc10024' },
        { label: 'FIPS 203: ML-KEM', url: 'https://csrc.nist.gov/pubs/fips/203/final' },
      ],
    },
    {
      id: 'quic-ssh',
      title: 'QUIC, HTTP/3 and SSH',
      subtitle: 'The same hybrid idea inside UDP packets and inside every SSH login.',
      minutes: 12,
      level: 'intermediate',
      scene: 'v2-tls',
      learn: ['How QUIC carries the TLS handshake', 'Why QUIC cares about packet sizes', 'The anti-amplification limit', 'What SSH uses by default now'],
      steps: [
        {
          label: 'QUIC',
          tag: 'setup',
          title: 'TLS inside UDP',
          body: [
            '**QUIC** (RFC 9000) runs over UDP and carries the TLS 1.3 handshake in its own CRYPTO frames. **HTTP/3** (RFC 9114) runs on top of QUIC. Major browsers and CDNs support it.',
            'Because QUIC reuses the TLS 1.3 handshake, it gets hybrid key exchange the same way: by negotiating X25519MLKEM768.',
          ],
          s: { beat: 0, mode: 'classical', transport: 'quic' },
        },
        {
          label: 'Initial',
          tag: 'concept',
          title: 'The client pads its first packet',
          body: [
            'A QUIC client must send its first flight in UDP datagrams of at least **1200 bytes**. A classical ClientHello is padded up to that size.',
            'Padding is there so a server can safely reply with more data. You will see why in two steps.',
          ],
          s: { beat: 0, mode: 'classical', transport: 'quic' },
          stats: [{ label: 'Min datagram', value: '1200 B' }],
        },
        {
          label: 'Two Initials',
          tag: 'concept',
          title: 'A hybrid ClientHello needs two packets',
          body: [
            'Switch to **Hybrid**. The ClientHello now runs to about 1.5 KB, more than one datagram. QUIC simply splits it across two Initial packets.',
            'Servers must reassemble CRYPTO frames before they can parse the ClientHello.',
          ],
          s: { beat: 0, mode: 'hybrid', transport: 'quic' },
          stats: [{ label: 'Initial packets', value: '2', tone: 'warn' }],
        },
        {
          label: 'Amplification',
          tag: 'warning',
          title: 'The three-times rule',
          body: [
            'UDP source addresses are easy to spoof. To stop QUIC servers being used to flood victims, a server may send at most **three times** the bytes it has received until the client’s address is validated.',
            'A large certificate chain can hit that cap. The server then has to wait for another client packet, which costs a round trip.',
          ],
          s: { beat: 2, mode: 'hybrid', transport: 'quic', pqCerts: true },
          note: {
            title: 'Budget before validation',
            lines: [{ text: 'Client sent 2 × 1200 B = 2400 B' }, { text: 'Server may send ≤ 7200 B' }, { text: 'ML-DSA-44 auth flight ≈ 11 KB', tone: 'bad' }],
          },
        },
        {
          label: 'Bigger hello helps',
          tag: 'insight',
          title: 'A side effect worth knowing',
          body: [
            'Because the hybrid ClientHello is bigger, the client sends more bytes up front, and the server’s three-times budget grows too. Bigger key shares partly pay for themselves here.',
            'That does not solve post-quantum certificates, which are much larger, but it is a nice example of how protocol details interact.',
          ],
          s: { beat: 2, mode: 'hybrid', transport: 'quic' },
        },
        {
          label: 'SSH',
          tag: 'setup',
          title: 'SSH has its own handshake',
          body: [
            'SSH does not use TLS. It runs its own key exchange, named by strings like `curve25519-sha256`. Post-quantum support arrived through hybrid methods.',
            'OpenSSH 9.0 made `sntrup761x25519-sha512@openssh.com` its default in 2022, using the NTRU Prime KEM. OpenSSH 10.0 switched the default to `mlkem768x25519-sha256`.',
          ],
          s: { beat: 1, mode: 'hybrid' },
        },
        {
          label: 'Standard',
          tag: 'concept',
          title: 'Now an RFC',
          body: [
            'The IETF published the SSH hybrid methods as **RFC 10042** in August 2026: `mlkem768x25519-sha256`, `mlkem768nistp256-sha256` and `mlkem1024nistp384-sha384`.',
            'The shape matches TLS: the client sends an ML-KEM key plus an ECDH key, the server replies with a ciphertext plus its ECDH key, and both secrets are hashed together.',
          ],
          s: { beat: 1, mode: 'hybrid' },
          stats: [{ label: 'Default in', value: 'OpenSSH 10.0', tone: 'good' }],
        },
        {
          label: 'Host keys',
          tag: 'warning',
          title: 'Host keys are still classical',
          body: [
            'SSH servers still prove who they are with Ed25519, ECDSA or RSA host keys. That is fine against recording today. It becomes a problem only once someone can forge signatures live.',
            'Long-lived SSH certificates and host keys should be on your inventory, with a plan to rotate them to post-quantum signatures when tooling supports it.',
          ],
          s: { beat: 2, mode: 'hybrid' },
        },
        {
          label: 'Check yours',
          tag: 'try',
          title: 'Check your own SSH client',
          body: [
            'Run `ssh -Q kex` to list the key exchange methods your client knows. Connect with `ssh -v host` and look for the `kex: algorithm:` line to see what was negotiated.',
            'If you see `curve25519-sha256`, one side is older than you think.',
          ],
          s: { beat: 3, mode: 'hybrid' },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Same idea, different envelopes',
          body: [
            'QUIC carries hybrid TLS in two Initial packets and has to respect a three-times send limit. SSH uses its own hybrid methods, now standardised and on by default in OpenSSH. Authentication keys are the next job in both.',
          ],
          s: { beat: 4, mode: 'hybrid', transport: 'quic' },
        },
      ],
      quiz: [
        { q: 'What is the minimum size of a QUIC client’s first datagrams?', options: ['576 bytes', '1200 bytes', '1500 bytes'], answer: 1, why: 'RFC 9000 requires at least 1200 bytes.' },
        { q: 'Why can large certificates slow QUIC down?', options: ['UDP has no checksums', 'The server may send only 3× what it received before address validation', 'QUIC forbids certificates'], answer: 1, why: 'The anti-amplification limit caps the first response.' },
        { q: 'Which key exchange did OpenSSH 10.0 make the default?', options: ['curve25519-sha256', 'mlkem768x25519-sha256', 'diffie-hellman-group14'], answer: 1, why: 'It replaced the sntrup761 hybrid as default.' },
      ],
      next: 'IPsec, IKEv2 and VPNs',
      sources: [
        { label: 'RFC 9000: QUIC', url: 'https://www.rfc-editor.org/info/rfc9000' },
        { label: 'RFC 9114: HTTP/3', url: 'https://www.rfc-editor.org/info/rfc9114' },
        { label: 'RFC 10042: hybrid ML-KEM key exchange for SSH', url: 'https://datatracker.ietf.org/doc/rfc10042/' },
        { label: 'OpenSSH release notes', url: 'https://www.openssh.org/releasenotes.html' },
      ],
    },
    {
      id: 'ipsec-vpn',
      title: 'IPsec, IKEv2 and SD-WAN',
      subtitle: 'Branch offices, a hub gateway and an orchestrator pushing keys. Add ML-KEM without breaking the tunnel.',
      minutes: 14,
      level: 'advanced',
      scene: 'v2-sdwan',
      learn: ['How IKEv2 sets up an IPsec tunnel', 'How RFC 9370 adds extra key exchanges', 'Why ML-KEM goes in IKE_INTERMEDIATE', 'Other routes: PPKs and WireGuard with Rosenpass'],
      steps: [
        {
          label: 'The network',
          tag: 'setup',
          title: 'Branches, a hub and an orchestrator',
          body: [
            'An SD-WAN links branch offices to a **hub gateway** over the internet. Each link is an IPsec tunnel. An **orchestrator** in the cloud pushes policy: which tunnels exist, which algorithms, how often to rekey.',
            'Tunnel keys come from **IKEv2**. If IKEv2 uses only classical Diffie-Hellman, recorded tunnel traffic is a harvest-now target.',
          ],
          s: { beat: 0 },
        },
        {
          label: 'IKE_SA_INIT',
          tag: 'concept',
          title: 'Step one: IKE_SA_INIT',
          body: [
            'The first exchange, **IKE_SA_INIT**, negotiates algorithms and runs one Diffie-Hellman (for example X25519, group 31). It travels in the clear over UDP.',
            'Click the packet: about 340 bytes. It fits easily in one datagram.',
          ],
          s: { beat: 0 },
          stats: [{ label: 'IKE_SA_INIT', value: '≈340 B', tone: 'good' }],
        },
        {
          label: 'Stuffing',
          tag: 'warning',
          title: 'Why not put ML-KEM straight in?',
          body: [
            'Toggle **KEM in INIT** and pick ML-KEM-1024. The message grows past the MTU. IKE has its own fragmentation (RFC 7383), but it can only be used after keys exist, so **not** in IKE_SA_INIT.',
            'The packet would rely on IP fragmentation, which many firewalls and NATs drop. Tunnels would fail at random sites.',
          ],
          s: { beat: 0, inInit: true, level: '1024' },
          stats: [{ label: 'Result', value: 'IP fragments', tone: 'bad' }],
        },
        {
          label: 'RFC 9370',
          tag: 'concept',
          title: 'Additional key exchanges',
          body: [
            '**RFC 9370** (May 2023) lets IKEv2 run up to seven **additional key exchanges** (ADDKE1 to ADDKE7) after IKE_SA_INIT. Each runs in an **IKE_INTERMEDIATE** message (RFC 9242).',
            'IKE_INTERMEDIATE is already encrypted with the first keys and can use IKE fragmentation. Big ML-KEM keys travel safely.',
          ],
          s: { beat: 1, level: '768' },
          stats: [{ label: 'ADDKE1', value: 'ML-KEM-768' }],
          deeper: [
            {
              title: 'How the keys chain together',
              body: [
                'After each additional exchange, IKEv2 updates its key material: $SKEYSEED_n = \\mathrm{prf}(SK\\_d_{n-1}, SK(n) \\| N_i \\| N_r)$, where $SK(n)$ is the new shared secret.',
                'So the final keys depend on every exchange. Breaking the X25519 part alone is not enough.',
              ],
            },
          ],
        },
        {
          label: 'ML-KEM IDs',
          tag: 'concept',
          title: 'ML-KEM gets its numbers',
          body: [
            'The IPsecME working group document **draft-ietf-ipsecme-ikev2-mlkem** defines ML-KEM-512, -768 and -1024 for IKEv2 as transform IDs 35, 36 and 37. It has been approved and is in the RFC Editor queue.',
            'It also notes that ML-KEM-1024 inside IKE_SA_INIT can exceed common MTUs, which is exactly what you just saw.',
          ],
          s: { beat: 1, level: '1024' },
        },
        {
          label: 'IKE_AUTH',
          tag: 'concept',
          title: 'Then IKE_AUTH',
          body: [
            'Once all key exchanges are done, **IKE_AUTH** proves identities with certificates or pre-shared keys and creates the first Child SA, the actual IPsec tunnel.',
            'Authentication is still classical in most deployments. As with TLS, that matters only once live forgery is possible.',
          ],
          s: { beat: 2 },
        },
        {
          label: 'Policy',
          tag: 'concept',
          title: 'The orchestrator pushes policy',
          body: [
            'In an SD-WAN, nobody configures each box by hand. The orchestrator pushes a policy such as: proposals must include ADDKE1 = ML-KEM-768, rekey every hour.',
            'Rolling out post-quantum here is mostly a policy change plus firmware that supports RFC 9370. Inventory first: you need to know which edges can do it.',
          ],
          s: { beat: 3 },
        },
        {
          label: 'Rekey',
          tag: 'concept',
          title: 'Rekeying keeps it fresh',
          body: [
            'Child SAs are rekeyed with **CREATE_CHILD_SA**. With RFC 9370, rekeys can also include the additional exchanges, so every new key gets fresh ML-KEM input.',
            'Short key lifetimes limit how much traffic any single key protects.',
          ],
          s: { beat: 4 },
        },
        {
          label: 'PPK',
          tag: 'insight',
          title: 'The pre-shared key route',
          body: [
            '**RFC 8784** offers a different fix: mix a strong **post-quantum pre-shared key** (PPK) into the IKEv2 key derivation. No new algorithms on the wire.',
            'It works today on many devices, but someone has to distribute and rotate those keys. In an SD-WAN, the orchestrator can do that.',
          ],
          s: { beat: 3 },
        },
        {
          label: 'WireGuard',
          tag: 'insight',
          title: 'WireGuard and Rosenpass',
          body: [
            'WireGuard has no algorithm negotiation, but it does accept a 32-byte pre-shared key. **Rosenpass** runs a separate post-quantum key exchange (built from Classic McEliece and Kyber) and feeds the result into WireGuard as a fresh PSK.',
            'The WireGuard tunnel stays classical on the wire, and the PSK adds post-quantum protection against recording.',
          ],
          s: { beat: 4 },
        },
        {
          label: 'Try it',
          tag: 'try',
          title: 'Find the safe setting',
          body: [
            'In the scene, set the MTU to 1280 and switch between ML-KEM levels with **KEM in INIT** on and off. Note which combinations fragment.',
            'Then drag a branch far away. Distance does not change the bytes, but it reminds you that each branch link is its own tunnel and its own inventory item.',
          ],
          s: { beat: 1, level: '1024', mtu: 1280 },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Add, do not replace',
          body: [
            'IKEv2 adds ML-KEM as an extra key exchange in IKE_INTERMEDIATE (RFC 9370), keeping IKE_SA_INIT small. PPKs and Rosenpass are alternatives where firmware lags. Orchestrators make rollout and rekeying a policy job.',
          ],
          s: { beat: 4 },
        },
      ],
      quiz: [
        { q: 'Where should an ML-KEM key exchange go in IKEv2?', options: ['IKE_SA_INIT', 'IKE_INTERMEDIATE as an additional key exchange', 'Inside ESP packets'], answer: 1, why: 'IKE_INTERMEDIATE is encrypted and can use IKE fragmentation.' },
        { q: 'What does RFC 8784 add to IKEv2?', options: ['A post-quantum pre-shared key mixed into key derivation', 'A new cipher', 'Certificate compression'], answer: 0, why: 'PPKs give PQ protection without new KEMs on the wire.' },
        { q: 'How does Rosenpass protect WireGuard?', options: ['It replaces Curve25519 in WireGuard', 'It runs a PQ key exchange and feeds a fresh PSK to WireGuard', 'It adds signatures to packets'], answer: 1, why: 'WireGuard mixes the PSK into its handshake.' },
      ],
      next: 'Messaging apps',
      sources: [
        { label: 'RFC 9370: multiple key exchanges in IKEv2', url: 'https://www.rfc-editor.org/info/rfc9370' },
        { label: 'draft-ietf-ipsecme-ikev2-mlkem', url: 'https://datatracker.ietf.org/doc/draft-ietf-ipsecme-ikev2-mlkem/' },
        { label: 'RFC 8784: mixing pre-shared keys in IKEv2', url: 'https://www.rfc-editor.org/info/rfc8784' },
        { label: 'Rosenpass', url: 'https://rosenpass.eu/' },
      ],
    },
    {
      id: 'pq-messaging',
      title: 'Messaging: Post-Quantum Ratchets',
      subtitle: 'What Signal and iMessage actually deploy, and why messengers ratchet keys at all.',
      minutes: 13,
      level: 'advanced',
      scene: 'v2-messaging',
      learn: ['Forward secrecy and post-compromise security', 'How Signal’s PQXDH and SPQR work', 'How iMessage PQ3 rekeys', 'Why KEM keys are sent in pieces'],
      steps: [
        {
          label: 'Offline',
          tag: 'setup',
          title: 'Messaging is not a live handshake',
          body: [
            'Bob might be offline when Alice writes. So Bob uploads **prekeys** to the server in advance. Alice fetches a bundle and can encrypt her first message straight away.',
            'The server stores and relays. It should never be able to read messages.',
          ],
          s: { beat: 0, app: 'signal' },
        },
        {
          label: 'PQXDH',
          tag: 'concept',
          title: 'Signal’s PQXDH',
          body: [
            'In 2023 Signal added **PQXDH**: Bob’s bundle includes a signed post-quantum KEM public key next to the X25519 prekeys. Alice combines several X25519 results with a KEM shared secret to make the first key.',
            'Signal’s announcement used CRYSTALS-Kyber, the scheme that became ML-KEM.',
          ],
          s: { beat: 1, app: 'signal' },
          stats: [{ label: 'Since', value: 'Sep 2023' }],
        },
        {
          label: 'Ratchet',
          tag: 'concept',
          title: 'Why ratchet at all?',
          body: [
            'The **Double Ratchet** changes keys with every message. If a key leaks, old messages stay safe (**forward secrecy**), and after a few new exchanges future messages are safe again (**post-compromise security**).',
            'Those fresh exchanges use X25519. So after the first message, protection against a quantum attacker rested on the initial PQXDH secret alone.',
          ],
          s: { beat: 3, app: 'signal' },
        },
        {
          label: 'Leak',
          tag: 'try',
          title: 'Leak the state',
          body: [
            'Turn on **Leak state**. An attacker who copies Alice’s ratchet state can read the next messages until a fresh, unpredictable exchange heals the session.',
            'Step forward and watch the warning clear only after a new key exchange.',
          ],
          s: { beat: 2, app: 'signal', compromise: true },
        },
        {
          label: 'SPQR',
          tag: 'concept',
          title: 'A third ratchet',
          body: [
            'In October 2025 Signal announced **SPQR**, the Sparse Post-Quantum Ratchet. It runs ML-KEM-768 exchanges alongside the Double Ratchet. Each message key comes from a KDF over **both** ratchets: the Triple Ratchet.',
            'Now healing after a compromise holds against a quantum attacker too.',
          ],
          s: { beat: 4, app: 'signal' },
          stats: [{ label: 'KEM', value: 'ML-KEM-768' }],
        },
        {
          label: 'Chunks',
          tag: 'insight',
          title: 'Why send keys in pieces',
          body: [
            'An ML-KEM-768 key is 1184 bytes and a ciphertext 1088 bytes. Attaching both to every short message would bloat every chat. SPQR splits them across messages using a scheme Signal calls the **ML-KEM Braid**.',
            'Click a chunk to inspect it. Small messages stay small, and PQ freshness still arrives within a few messages.',
          ],
          s: { beat: 4, app: 'signal' },
        },
        {
          label: 'PQ3',
          tag: 'concept',
          title: 'iMessage PQ3',
          body: [
            'Switch the scene to **iMessage PQ3**. Apple announced PQ3 in February 2024 for iOS 17.4. Devices register a Kyber-1024 public key next to a P-256 key, and the first session key mixes both.',
            'PQ3 also **rekeys with Kyber-768**, roughly every 50 messages and at least once every 7 days.',
          ],
          s: { beat: 4, app: 'pq3' },
          stats: [
            { label: 'Initial', value: 'Kyber-1024' },
            { label: 'Rekey', value: 'Kyber-768' },
          ],
        },
        {
          label: 'Compare',
          tag: 'insight',
          title: 'Two designs, one goal',
          body: [
            'Both apps keep a classical ratchet and add post-quantum key exchanges on top, then mix the results. Neither replaces the classical part. Both are hybrids, like TLS.',
            'They differ in how often PQ material flows: Signal spreads small pieces across messages, PQ3 sends a full rekey periodically.',
          ],
          s: { beat: 5, app: 'pq3' },
        },
        {
          label: 'Identity',
          tag: 'warning',
          title: 'Identity keys are still classical',
          body: [
            'In both systems, long-term identity keys and signatures are elliptic-curve. Recording today’s traffic does not help an attacker forge them later.',
            'An attacker with a quantum computer *at the time of the conversation* could impersonate a user. That is a later problem, and a reason to keep verifying safety numbers.',
          ],
          s: { beat: 5, app: 'signal' },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Ratchets go post-quantum',
          body: [
            'Signal uses PQXDH for the first key and SPQR to keep adding ML-KEM-768 secrets. iMessage PQ3 starts with Kyber-1024 and rekeys with Kyber-768. Both mix PQ and classical secrets, and both keep classical identity keys for now.',
          ],
          s: { beat: 5, app: 'signal' },
        },
      ],
      quiz: [
        { q: 'What does post-compromise security mean?', options: ['Old messages stay safe after a leak', 'The session heals after a leak once fresh key exchanges happen', 'Messages cannot be deleted'], answer: 1, why: 'Fresh secrets lock the attacker out again.' },
        { q: 'Why does SPQR send ML-KEM data in chunks?', options: ['To avoid making every message over a kilobyte bigger', 'Because ML-KEM needs it', 'To hide the sender'], answer: 0, why: 'Keys and ciphertexts are over 1 KB each.' },
        { q: 'How often does iMessage PQ3 rekey with a PQ KEM?', options: ['Every message', 'About every 50 messages, at least weekly', 'Once per year'], answer: 1, why: 'Apple’s design note gives both bounds.' },
      ],
      next: 'The MTU problem',
      sources: [
        { label: 'Signal: the PQXDH protocol', url: 'https://signal.org/blog/pqxdh/' },
        { label: 'Signal: post-quantum ratchets (SPQR)', url: 'https://signal.org/blog/spqr/' },
        { label: 'Apple: iMessage with PQ3', url: 'https://security.apple.com/blog/imessage-pq3/' },
      ],
    },
    {
      id: 'mtu-certs',
      title: 'MTU, Fragments and Big Certificates',
      subtitle: 'Packets have a size limit. Post-quantum keys and signatures keep bumping into it.',
      minutes: 12,
      level: 'advanced',
      scene: 'v2-pki',
      learn: ['What the MTU is and why 1500 and 1280 matter', 'Where fragmentation hurts', 'Why certificate chains are the big problem', 'What is being designed to fix it'],
      steps: [
        {
          label: 'MTU',
          tag: 'setup',
          title: 'Every link has a maximum',
          body: [
            'The **MTU** is the largest packet a link carries. Ethernet uses 1500 bytes. IPv6 guarantees at least **1280** on every path. Tunnels and VPNs eat into it with their own headers.',
            'Anything bigger has to be split: by TCP into segments, by QUIC into packets, or by IP into fragments.',
          ],
          scene: 'v2-tls',
          s: { beat: 0, mode: 'classical', mtu: 1500 },
        },
        {
          label: 'Fragments',
          tag: 'warning',
          title: 'IP fragments get dropped',
          body: [
            'IP fragmentation works on paper, but many firewalls and NATs drop fragments, and IPv6 routers never fragment in transit. UDP protocols that rely on it fail in unpredictable places.',
            'That is why IKEv2 puts ML-KEM in IKE_INTERMEDIATE and why QUIC splits data itself.',
          ],
          scene: 'v2-tls',
          s: { beat: 0, mode: 'hybrid', mtu: 1280 },
        },
        {
          label: 'Ossified',
          tag: 'warning',
          title: 'Middleboxes with bad assumptions',
          body: [
            'When browsers first sent large hybrid ClientHellos, some servers and middleboxes failed because they assumed the ClientHello would arrive in one packet. These are bugs in those boxes, not in TLS.',
            'Apple’s support note for iOS 26 warns that devices may fail to connect to some legacy servers that cannot read large ClientHello messages.',
          ],
          scene: 'v2-tls',
          s: { beat: 0, mode: 'hybrid' },
        },
        {
          label: 'Chain',
          tag: 'concept',
          title: 'Now look at certificates',
          body: [
            'A TLS server sends a leaf certificate and an intermediate. Each contains a public key and the issuer’s signature. Add two Certificate Transparency signatures and the CertificateVerify signature.',
            'That is five signatures and two public keys in one flight. Step through the scene to see who signs what.',
          ],
          s: { beat: 0, alg: 'ecdsa' },
        },
        {
          label: 'ML-DSA',
          tag: 'warning',
          title: 'Swap in ML-DSA',
          body: [
            'Pick **ML-DSA-44** in the scene. Each signature is 2420 bytes and each key 1312. The chain plus CertificateVerify jumps to roughly 10 KB in our model (keeping the CT log signatures as ECDSA).',
            'Try ML-DSA-65 and SLH-DSA-128s too. SLH-DSA’s 7856-byte signatures make it a poor fit for TLS chains.',
          ],
          s: { beat: 4, alg: 'mldsa44' },
          stats: [{ label: 'Auth bytes', value: '≈10.9 KB', tone: 'warn' }],
        },
        {
          label: 'cwnd',
          tag: 'insight',
          title: 'Why 10 KB is a threshold',
          body: [
            'A new TCP connection starts with a small **congestion window**, commonly 10 segments, about 14 KB. If the server’s first flight is bigger than that, it must wait for acknowledgements: an extra round trip.',
            'Cloudflare measured this in 2021 and called it the **cwnd wall**: once the first flight fills the window, the handshake waits a full round trip.',
          ],
          s: { beat: 4, alg: 'mldsa65' },
        },
        {
          label: 'Falcon',
          tag: 'concept',
          title: 'Smaller signatures help',
          body: [
            'Falcon-512 signatures are about 666 bytes and keys 897. A Falcon chain is much smaller. Its standard, **FN-DSA** (FIPS 206), has not been published yet, and Falcon’s signing is hard to implement safely.',
            'Choose Falcon-512 in the scene and compare.',
          ],
          s: { beat: 4, alg: 'falcon512' },
        },
        {
          label: 'Compression',
          tag: 'concept',
          title: 'Compression does not save us',
          body: [
            'TLS certificate compression (**RFC 8879**) shrinks names and extensions well. Signatures and public keys look random, so they barely compress. The PQ bulk stays.',
          ],
          s: { beat: 4, alg: 'mldsa44' },
        },
        {
          label: 'MTC',
          tag: 'insight',
          title: 'Merkle Tree Certificates',
          body: [
            'Toggle **Merkle Tree Cert**. The IETF PLANTS working group is drafting **Merkle Tree Certificates**: a CA signs a batch of certificates once as a Merkle tree, and each certificate carries a short inclusion proof instead of signatures.',
            'Clients that already trust recent tree heads skip most signature bytes. It is still an Internet-Draft and needs a fallback for clients that are not up to date.',
          ],
          s: { beat: 4, alg: 'mldsa44', mtc: true },
          stats: [{ label: 'Status', value: 'IETF draft', tone: 'warn' }],
        },
        {
          label: 'Order',
          tag: 'insight',
          title: 'Why key exchange went first',
          body: [
            'Recording traffic today threatens confidentiality, so key exchange had to move first. Signatures only need to be post-quantum before someone can forge them in real time.',
            'That extra time is being used to make PQ authentication small enough to deploy.',
          ],
          s: { beat: 3, alg: 'ecdsa' },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Bytes are the real cost',
          body: [
            'PQ key shares nudge handshakes over one packet. PQ certificate chains add around 10 KB, enough to cost a round trip. Fragment-safe protocol design, smaller schemes and Merkle Tree Certificates are the ways out being explored.',
          ],
          s: { beat: 4, alg: 'mldsa44', mtc: true },
        },
      ],
      quiz: [
        { q: 'What MTU does IPv6 guarantee on every path?', options: ['576 bytes', '1280 bytes', '9000 bytes'], answer: 1, why: 'IPv6 sets a 1280-byte minimum link MTU.' },
        { q: 'Why does certificate compression not fix PQ chains?', options: ['It is not standardised', 'Keys and signatures look random and do not compress', 'It only works for RSA'], answer: 1, why: 'Random-looking data has no redundancy to remove.' },
        { q: 'What do Merkle Tree Certificates replace in each certificate?', options: ['The public key', 'Most signatures, with a short inclusion proof', 'The domain name'], answer: 1, why: 'One signature covers a whole batch via the tree.' },
      ],
      next: 'Inside the algorithms',
      sources: [
        { label: 'RFC 8879: TLS certificate compression', url: 'https://www.rfc-editor.org/info/rfc8879' },
        { label: 'draft-ietf-plants-merkle-tree-certs', url: 'https://datatracker.ietf.org/doc/draft-ietf-plants-merkle-tree-certs/' },
        { label: 'Cloudflare: sizing up post-quantum signatures', url: 'https://blog.cloudflare.com/sizing-up-post-quantum-signatures/' },
        { label: 'Apple: prepare your network for quantum-secure TLS', url: 'https://support.apple.com/en-gb/122756' },
        { label: 'FIPS 204: ML-DSA', url: 'https://csrc.nist.gov/pubs/fips/204/final' },
      ],
    },
  ],
};

export default m9;
