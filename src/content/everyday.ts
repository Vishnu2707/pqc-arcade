import type { Module } from './types';

const everyday: Module = {
  id: 'everyday',
  title: 'Where Cryptography Works',
  color: 'sky',
  blurb: 'The padlock in your browser, card payments, phones and messaging, and the systems that keep power, health and transport running.',
  lessons: [
    {
      id: 'web-https',
      title: 'The Padlock in Your Browser',
      subtitle: 'What HTTPS does every time you open a website, and what the padlock does and does not promise.',
      minutes: 8,
      level: 'beginner',
      scene: 'v2-tls',
      learn: ['What HTTPS and TLS are', 'How certificates prove a site is real', 'What the padlock does not tell you', 'Why the web is already moving to post-quantum keys'],
      steps: [
        {
          label: 'The path',
          tag: 'setup',
          title: 'Your request crosses many machines',
          body: [
            'Opening your bank’s website sends data from your phone through Wi-Fi, your internet provider and a content delivery network before it reaches the bank. None of those machines belong to you or the bank.',
            '**HTTPS** is ordinary web traffic (HTTP) carried inside **TLS**, a protocol that encrypts and authenticates the connection. The current version, TLS 1.3, is defined in RFC 8446.',
          ],
          s: { mode: 'classical', beat: 0 },
        },
        {
          label: 'Hello',
          tag: 'concept',
          title: 'Step 1: say hello and share keys',
          body: [
            'Your browser starts with a **ClientHello**. It lists what it supports and includes a public key share. The server answers with its own share. From the two shares, both sides compute the same secret, while everyone in the middle sees only public values.',
            'This is the public-key trick from the last module, used to agree on a shared key. Click a packet in the scene to look inside.',
          ],
          s: { mode: 'classical', beat: 0 },
        },
        {
          label: 'Certificate',
          tag: 'concept',
          title: 'Step 2: the server proves who it is',
          body: [
            'The server sends a **certificate**: its public key plus a signature from a certificate authority (CA) that your browser already trusts. It then signs the handshake with its private key. If anything does not check out, the browser shows a warning instead of the page.',
            'Let’s Encrypt, a free CA, lets servers obtain browser-trusted certificates automatically, which helped make HTTPS normal across the web.',
          ],
          s: { mode: 'classical', beat: 1 },
        },
        {
          label: 'Encrypted',
          tag: 'concept',
          title: 'Step 3: everything after is encrypted',
          body: [
            'With a shared key agreed and the server verified, the page, your password and your account details travel encrypted with a fast shared-key cipher. Turn on the **tap** to see what an eavesdropper on the route collects: only ciphertext.',
          ],
          s: { mode: 'classical', tap: true, beat: 2 },
        },
        {
          label: 'Not a promise',
          tag: 'warning',
          title: 'What the padlock does not mean',
          body: [
            'The padlock means the connection is encrypted and the site controls the name in the address bar. It does **not** mean the site is honest. A scam site can have a valid certificate for its own scam domain.',
            'Always check the address, not just the padlock.',
          ],
          s: { mode: 'classical', beat: 2 },
        },
        {
          label: 'Post-quantum',
          tag: 'insight',
          title: 'The web is already switching its key exchange',
          body: [
            'An attacker could record today’s traffic and break the key exchange later with a quantum computer. So browsers and large sites have started using **hybrid** key exchange: a classical key share plus a post-quantum ML-KEM share. Chrome moved to X25519MLKEM768 in Chrome 131.',
            'Switch the scene between **Classical** and **Hybrid** and compare the size of the first message.',
          ],
          s: { mode: 'hybrid', beat: 0 },
          stats: [
            { label: 'Hybrid group', value: 'X25519MLKEM768' },
            { label: 'Protects against', value: 'record now, decrypt later', tone: 'good' },
          ],
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'HTTPS in one breath',
          body: [
            'Agree on a key with public-key cryptography, prove the server with a certificate, then encrypt everything with a fast shared key. The key agreement is already going post-quantum. Certificates are next.',
          ],
          s: { mode: 'hybrid', beat: 2 },
        },
      ],
      quiz: [
        {
          q: 'A site shows a padlock. What does that tell you?',
          options: ['The site is safe and honest', 'The connection is encrypted and the site controls that domain name', 'The site has been checked by your bank'],
          answer: 1,
          why: 'Certificates bind a key to a domain name. They say nothing about whether the owner is trustworthy.',
        },
        {
          q: 'Why do browsers add an ML-KEM share to the key exchange today?',
          options: ['To make pages load faster', 'So traffic recorded now cannot be decrypted later by a quantum computer', 'To replace certificates'],
          answer: 1,
          why: 'Hybrid key exchange protects today’s traffic against future quantum attacks on the classical part.',
        },
      ],
      next: 'Money: how a card tap stays safe.',
      sources: [
        { label: 'RFC 8446: TLS 1.3', url: 'https://www.rfc-editor.org/rfc/rfc8446' },
        { label: 'Let’s Encrypt: how it works', url: 'https://letsencrypt.org/how-it-works/' },
        { label: 'Google Transparency Report: HTTPS encryption on the web', url: 'https://transparencyreport.google.com/https/overview' },
      ],
    },
    {
      id: 'money-payments',
      title: 'Money: Cards and Banking',
      subtitle: 'One-time codes in every card tap, encrypted banking apps, and the locked boxes banks keep their keys in.',
      minutes: 7,
      level: 'beginner',
      scene: 'v2-everyday',
      learn: ['How a card chip makes each payment unique', 'Why copying a payment does not work', 'How banking apps and websites are protected', 'What a hardware security module is'],
      steps: [
        {
          label: 'Tap',
          tag: 'setup',
          title: 'A tap that cannot be copied',
          body: [
            'When you tap or insert a chip card, the chip uses cryptography to produce a one-time security code, a **cryptogram**, for that transaction. EMVCo, the body behind the chip standard, says the code is unique to each transaction and cannot be reused.',
          ],
          s: { sector: 'bank', crypto: true, attacker: false },
        },
        {
          label: 'Replay',
          tag: 'try',
          title: 'Why a recorded payment is useless',
          body: [
            'Eve can record the payment on its way. But replaying it fails, because the cryptogram was tied to that one transaction. Changing the amount fails too: the code no longer matches.',
            'Turn **Crypto off** to see the world without this protection.',
          ],
          s: { sector: 'bank', crypto: true, attacker: true },
          stats: [
            { label: 'Replay', value: 'rejected', tone: 'good' },
            { label: 'Tampering', value: 'rejected', tone: 'good' },
          ],
        },
        {
          label: 'Apps',
          tag: 'concept',
          title: 'Banking apps and websites',
          body: [
            'Your banking app talks to the bank over TLS, the same protocol as the padlock in your browser. The bank proves its identity with a certificate, and your login and balance travel encrypted.',
          ],
          scene: 'v2-tls',
          s: { mode: 'hybrid', beat: 1 },
        },
        {
          label: 'HSM',
          tag: 'concept',
          title: 'Where banks keep their keys',
          body: [
            'The keys that check card codes and protect PINs are valuable, so banks and payment networks typically keep them inside **hardware security modules** (HSMs). NIST describes an HSM as a physical device that safeguards and manages cryptographic keys and does the cryptography itself, so keys never need to leave it.',
            'Press **Try to export key** in the scene: the module refuses to hand the key out.',
          ],
          scene: 'v2-hsm',
          s: { probe: true, beat: 1 },
        },
        {
          label: 'Quantum',
          tag: 'warning',
          title: 'What changes with quantum computers',
          body: [
            'Payment systems use a mix of shared-key and public-key cryptography. The public-key parts (certificates, key exchange, signatures) are the ones that will need post-quantum replacements, and payment hardware lasts for years, so planning starts early.',
          ],
          s: { sector: 'bank', crypto: true, attacker: true, beat: 4 },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Money, protected',
          body: ['One-time cryptograms stop copying and tampering, TLS protects apps and websites, and HSMs guard the keys. Next: the phone in your pocket.'],
          s: { sector: 'bank', crypto: true, attacker: true, beat: 4 },
        },
      ],
      quiz: [
        {
          q: 'Why can Eve not reuse a recorded card payment?',
          options: ['The chip’s cryptogram is unique to that transaction', 'Cards have no data', 'Payments are sent by post'],
          answer: 0,
          why: 'Each transaction gets a fresh code, so a replay does not verify.',
        },
        {
          q: 'What is the main job of an HSM?',
          options: ['Speed up websites', 'Keep keys inside tamper-resistant hardware and do cryptography there', 'Back up customer data'],
          answer: 1,
          why: 'The key never leaves the module, so stealing it is much harder.',
        },
      ],
      next: 'Phones and messaging.',
      sources: [
        { label: 'EMVCo: EMV contact chip', url: 'https://www.emvco.com/emv-technologies/emv-contact-chip/' },
        { label: 'EMVCo: EMV contactless chip', url: 'https://www.emvco.com/emv-technologies/emv-contactless-chip/' },
        { label: 'NIST CSRC glossary: hardware security module', url: 'https://csrc.nist.gov/glossary/term/hardware_security_module_hsm' },
      ],
    },
    {
      id: 'phones-messaging',
      title: 'Phones and Messaging',
      subtitle: 'How your SIM proves your phone is yours, and how messaging apps keep even their own servers in the dark.',
      minutes: 8,
      level: 'beginner',
      scene: 'v2-everyday',
      learn: ['What your SIM card does', 'What end-to-end encryption means', 'How Signal and iMessage added post-quantum protection'],
      steps: [
        {
          label: 'Radio',
          tag: 'setup',
          title: 'Your phone talks over open air',
          body: [
            'Anyone near a cell tower can pick up its radio signals. Mobile networks use a secret key stored in your SIM to prove your phone is genuine and to encrypt the radio link. 3GPP, the group that writes mobile standards, sets this out in its 5G security architecture (TS 33.501).',
          ],
          s: { sector: 'phone', crypto: true, attacker: true },
        },
        {
          label: 'Only the air',
          tag: 'warning',
          title: 'Network encryption stops at the network',
          body: [
            'Radio encryption protects the hop between your phone and the tower. The mobile operator, and the servers of the app you use, can still handle your data in readable form unless the app adds its own protection.',
          ],
          s: { sector: 'phone', crypto: true, attacker: true, beat: 2 },
        },
        {
          label: 'End to end',
          tag: 'concept',
          title: 'End-to-end encryption',
          body: [
            'With **end-to-end encryption**, messages are encrypted on the sender’s phone and decrypted only on the receiver’s phone. The app’s servers pass along ciphertext they cannot read. Signal and iMessage both work this way.',
          ],
          scene: 'v2-messaging',
          s: { app: 'signal', beat: 2 },
        },
        {
          label: 'Ratchet',
          tag: 'concept',
          title: 'New keys for every message',
          body: [
            'Messaging apps keep changing their keys as a conversation goes on. If one key leaks, older and later messages stay protected. Step through the scene to watch the keys move forward.',
          ],
          scene: 'v2-messaging',
          s: { app: 'signal', beat: 3 },
        },
        {
          label: 'Post-quantum',
          tag: 'insight',
          title: 'Messengers are already post-quantum',
          body: [
            'Signal added a post-quantum key agreement called **PQXDH**, which mixes a post-quantum KEM into the start of every conversation. Apple’s **iMessage PQ3** began rolling out with iOS 17.4. Both aim to stop messages recorded today from being read by a future quantum computer.',
            'Switch the scene between **Signal** and **PQ3**.',
          ],
          scene: 'v2-messaging',
          s: { app: 'pq3', beat: 0 },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Phones, protected',
          body: ['The SIM key protects the radio link. End-to-end encryption protects the message itself, and the leading messengers have added post-quantum keys. Next: the systems that keep the lights on.'],
          s: { sector: 'phone', crypto: true, attacker: true, beat: 4 },
        },
      ],
      quiz: [
        {
          q: 'With end-to-end encryption, who can read your message?',
          options: ['The app’s servers', 'Only the sender and receiver devices', 'Anyone on the same Wi-Fi'],
          answer: 1,
          why: 'Servers relay ciphertext. Only the two ends hold the keys.',
        },
        {
          q: 'What does the secret key in your SIM do?',
          options: ['Stores your photos', 'Proves your phone is genuine to the network and helps encrypt the radio link', 'Speeds up downloads'],
          answer: 1,
          why: 'The network uses it for authentication and to set up radio encryption keys.',
        },
      ],
      next: 'Power, health and transport.',
      sources: [
        { label: '3GPP TS 33.501: 5G security architecture', url: 'https://portal.3gpp.org/desktopmodules/Specifications/SpecificationDetails.aspx?specificationId=3169' },
        { label: 'Signal: the PQXDH key agreement protocol', url: 'https://signal.org/docs/specifications/pqxdh/' },
        { label: 'Apple Security: iMessage with PQ3', url: 'https://security.apple.com/blog/imessage-pq3/' },
      ],
    },
    {
      id: 'critical-systems',
      title: 'Power, Health and Transport',
      subtitle: 'The systems a country runs on, why their devices live for decades, and what that means for cryptography.',
      minutes: 8,
      level: 'beginner',
      scene: 'v2-everyday',
      learn: ['What critical infrastructure is', 'How grids, hospitals and cars use cryptography', 'Why long device lifetimes make upgrades slow'],
      steps: [
        {
          label: 'Critical',
          tag: 'setup',
          title: 'The systems everything else depends on',
          body: [
            'Some systems are so important that losing them would harm a whole country. The US agency CISA lists 16 critical infrastructure sectors, including energy, healthcare, transportation, communications, water and financial services.',
          ],
          s: { sector: 'all', crypto: true, attacker: true },
        },
        {
          label: 'Grid',
          tag: 'try',
          title: 'Power grids: trust every command',
          body: [
            'Control rooms send commands to substations, and smart meters report usage. The worst attack is a forged command. Authenticated messages let devices reject commands that did not come from the operator. NIST publishes guidelines for smart grid cybersecurity (NIST IR 7628).',
          ],
          s: { sector: 'grid', crypto: false, attacker: true },
        },
        {
          label: 'Health',
          tag: 'try',
          title: 'Healthcare: secrets that outlive the systems',
          body: ['Patient records move between clinics, labs and cloud services, and they must stay private for a lifetime. That makes them a prime target for record now, decrypt later.'],
          s: { sector: 'health', crypto: true, attacker: true },
        },
        {
          label: 'Cars',
          tag: 'try',
          title: 'Transport: signed updates for vehicles',
          body: [
            'Cars and trains receive software updates over the air. Each update is signed, and the vehicle checks the signature first. Uptane is an open framework built so that a single compromised server cannot push malicious updates to a fleet.',
          ],
          s: { sector: 'car', crypto: true, attacker: true },
        },
        {
          label: 'Fleets',
          tag: 'try',
          title: 'Thousands of small devices',
          body: [
            'Meters, sensors and cars often have little memory and slow links. Post-quantum signatures are larger than today’s, so engineers must check that updates still fit. Change the algorithm and memory in the scene to see which devices cope.',
          ],
          scene: 'v2-iot',
          s: { alg: 'mldsa44', ram: 16, kbps: 5 },
        },
        {
          label: 'Lifetimes',
          tag: 'warning',
          title: 'Devices that stay in service for decades',
          body: [
            'A phone is replaced every few years. Substations, trains, medical devices and cars can stay in service for much longer. Cryptography built into them today may still be in use when quantum computers arrive, which is why migration planning for these sectors starts now.',
          ],
          s: { sector: 'grid', crypto: true, attacker: true, beat: 4 },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'You now have the context',
          body: [
            'Cryptography protects the web, money, phones and the critical systems behind daily life. The next modules open the toolbox: how codes work, how strangers share secrets, and why quantum computers change the plan.',
          ],
          s: { sector: 'all', crypto: true, attacker: true, beat: 2 },
        },
      ],
      quiz: [
        {
          q: 'Why are long device lifetimes a problem for the quantum transition?',
          options: ['Old devices are always faster', 'Cryptography built in today may still be used when quantum attacks arrive', 'They cannot be encrypted at all'],
          answer: 1,
          why: 'Hardware that lasts decades needs crypto that stays safe for decades, or a way to upgrade it.',
        },
        {
          q: 'What protects a car from a malicious over-the-air update?',
          options: ['A strong Wi-Fi password', 'Checking the update’s digital signature before installing', 'Installing updates only at night'],
          answer: 1,
          why: 'The signature proves the update came from the carmaker and was not changed.',
        },
      ],
      next: 'How secret codes work.',
      sources: [
        { label: 'CISA: critical infrastructure sectors', url: 'https://www.cisa.gov/topics/critical-infrastructure-security-and-resilience/critical-infrastructure-sectors' },
        { label: 'NIST IR 7628 Rev. 1: smart grid cybersecurity', url: 'https://csrc.nist.gov/pubs/ir/7628/r1/final' },
        { label: 'Uptane: secure software updates for vehicles', url: 'https://uptane.org/' },
      ],
    },
  ],
};

export default everyday;
