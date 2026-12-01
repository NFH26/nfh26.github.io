/**
 * All the words on the site live in this one file.
 * Edit the text here and push. The pages rebuild on their own.
 */

export interface ExternalLink {
  readonly label: string;
  readonly href: string;
}

export interface Publication {
  readonly title: string;
  readonly detail: string;
  readonly status: string;
  readonly href?: string;
}

export interface Project {
  readonly name: string;
  readonly summary: string;
  readonly meta: string;
  readonly link: ExternalLink;
}

export interface TimelineEntry {
  readonly when: string;
  readonly role: string;
  readonly place: string;
  readonly placeHref?: string;
  readonly detail?: string;
}

export interface ListGroup {
  readonly heading: string;
  readonly items: readonly (string | ExternalLink)[];
}

export const site = {
  url: 'https://nfh.sa',
  domain: 'nfh.sa',
  title: 'Nayef Alharbi, lattice cryptanalysis',
  description:
    'Nayef Alharbi studies how hard lattice-based cryptography is to break in practice. MPhil in cryptography at QUT, looking for a PhD position starting in 2027.',
  /** Shown in the footer and used as dateModified in the page metadata. */
  updated: { iso: '2026-12-01', label: 'December 2026' },
} as const;

export const profile = {
  name: 'Nayef Alharbi',
  /** Keep this line the same as the LinkedIn headline, so people recognise the same person everywhere. */
  role: 'Cryptographer. Lattice cryptanalysis and post-quantum security.',
  lede: 'I study how hard lattice-based cryptography is to break in practice.',
  intro: [
    'I spent more than a decade building and running cryptographic systems for critical infrastructure in Saudi Arabia. Now I work on the other side: I attack the lattice schemes the world is moving to, to find out how much security margin they really have.',
    'I am finishing an MPhil in cryptography at Queensland University of Technology, supervised by Xavier Boyen and Richi Nayak. I am looking for a PhD position in lattice cryptanalysis, starting in 2027.',
  ],
  /** Main address. */
  email: 'alharbinayef1@gmail.com',
  /** University address. It stops working after graduation. */
  emailSecondary: 'nayef.alharbi@hdr.qut.edu.au',
  links: {
    linkedin: { label: 'linkedin.com/in/nayefalharbi', href: 'https://www.linkedin.com/in/nayefalharbi' },
    github: { label: 'github.com/NFH26', href: 'https://github.com/NFH26' },
  },
} as const;

export const research = {
  paragraphs: [
    'My work is on attacks. I want to know what it really costs to break schemes built on Learning With Errors (LWE) at the parameters people deploy, and to back the cost estimates with experiments.',
    'For my MPhil I implemented the SALSA and VERDE transformer attacks and benchmarked them against classical primal and dual attacks on LWE with sparse secrets. I ran about 172 experiments, using about 3,000 H100 GPU hours on the QUT cluster. The classical attacks dominated on cost in every regime I tested. That result moved my focus to classical and hybrid cryptanalysis.',
  ],
  /** The PhD direction mentions the two NIST standards, with links so a reader can check them. */
  direction: {
    before:
      'For a PhD I want to keep working on the concrete security of lattice-based schemes such as ',
    kem: { label: 'ML-KEM (Kyber, FIPS 203)', href: 'https://csrc.nist.gov/pubs/fips/203/final' },
    between: ' and ',
    dsa: { label: 'ML-DSA (Dilithium, FIPS 204)', href: 'https://csrc.nist.gov/pubs/fips/204/final' },
    after: '. The exact direction is still open, and I would shape it with my supervisor.',
  },
  topics: [
    'Primal and dual attacks',
    'BKZ and sieving',
    'Hybrid attacks on sparse secrets',
    'Concrete security estimates',
    'Limits of ML-based attacks',
  ],
  tools: "Day to day I work in SageMath, fpylll, the lattice estimator and PyTorch, on QUT's HPC cluster with H100 GPUs.",
} as const;

export const publications: readonly Publication[] = [
  {
    title: 'Cryptanalysis of Lattice-Based Schemes: Benchmarking ML and Classical Attacks on Sparse LWE',
    detail:
      'MPhil thesis, Queensland University of Technology. Supervisors: Xavier Boyen (principal) and Richi Nayak (associate).',
    status: 'Submission planned for December 2026.',
  },
];

export const projects: readonly Project[] = [
  {
    name: 'PQScan',
    summary:
      'An open-source scanner that checks how ready TLS, SSH, IPsec and email endpoints are for post-quantum cryptography. It scores each endpoint against the Australian ASD Information Security Manual and says what to change.',
    meta: 'Python, Apache 2.0 licence, in beta.',
    link: { label: 'github.com/NFH26/pqscan', href: 'https://github.com/NFH26/pqscan' },
  },
];

export const timeline: readonly TimelineEntry[] = [
  {
    when: '2024 to 2026',
    role: 'MPhil in Cryptography',
    place: 'Queensland University of Technology, Brisbane',
    placeHref: 'https://www.qut.edu.au/',
    detail:
      'Research degree in lattice cryptanalysis, funded by a KSP scholarship from the Saudi Ministry of Education.',
  },
  {
    when: 'Nov 2023 to now',
    role: 'Founder and Principal Consultant',
    place: 'NRS, independent consulting practice',
    detail: 'PKI advisory, cryptographic reviews and post-quantum migration planning.',
  },
  {
    when: 'Aug 2018 to now',
    role: 'Cryptography Expert',
    place: 'Center of Excellence in Information Assurance (COEIA), King Saud University, Riyadh',
    detail:
      'Cryptography and PKI advisory on 20+ projects across government, oil and gas, and IT. Assessed post-quantum risk and advised on migration paths. Ran cryptographic audits. Joined as Cryptography Specialist in August 2018 and was promoted to Cryptography Expert in 2023. On approved study leave since 2024.',
  },
  {
    when: 'Apr 2014 to Aug 2018',
    role: 'Information Security Specialist and Group Leader',
    place: 'Saudi Aramco, Dhahran',
    detail:
      'Designed systems using cryptographic primitives to protect Aramco assets, and worked on PKI with Active Directory.',
  },
  {
    when: 'Aug 2012 to Apr 2014',
    role: 'Software Engineer, Security',
    place: 'Technology Control Company, Riyadh',
    detail:
      'Designed and deployed end-to-end encryption for Saudi Arabia's national TETRA communications with Airbus (formerly Cassidian). Implemented NIST Suite B algorithms (AES, ECDSA, ECDH, SHA-2).',
  },
  {
    when: '2006 to 2012',
    role: 'BSc in Computer Science',
    place: 'King Fahd University of Petroleum and Minerals, Dhahran',
  },
];

export const training: readonly ListGroup[] = [
  {
    heading: 'Courses',
    items: [
      'Elliptic Curve Cryptography, 3-month intensive with Professor Scott Vanstone and his team, University of Waterloo, 2013',
      'Cryptographic Engineering, 5-day intensive, EPFL, Lausanne, 2015',
      'TETRA end-to-end encryption, Cassidian CyberSecurity, 2013',
    ],
  },
  {
    heading: 'Conferences attended',
    items: [
      'Real World Crypto 2017',
      'CRYPTO 2019 and CHES 2019',
      'NIST 2nd PQC Standardization Conference',
      'FSE 2022',
    ],
  },
  {
    heading: 'Memberships and certification',
    items: [
      {
        label: 'International Association for Cryptologic Research (IACR), member since 2019',
        href: 'https://www.iacr.org/',
      },
      'NIST Post-Quantum Cryptography Forum',
      { label: 'PKI Consortium, PQC and Cryptography Modules working groups', href: 'https://pkic.org/' },
      'Certified Information Systems Security Professional (CISSP)',
    ],
  },
];

export const contact = {
  pitch:
    'I am looking for a PhD position in lattice cryptanalysis, starting in 2027. I hold a Saudi government scholarship (KSP) that covers PhD tuition and living costs. If my work fits your group, I would be glad to hear from you.',
} as const;

export const nav: readonly ExternalLink[] = [
  { label: 'Research', href: '#research' },
  { label: 'Thesis', href: '#papers' },
  { label: 'Software', href: '#software' },
  { label: 'Background', href: '#background' },
  { label: 'Contact', href: '#contact' },
];
