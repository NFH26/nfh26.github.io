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
  updated: { iso: '2026-11-28', label: 'November 2026' },
} as const;

export const profile = {
  name: 'Nayef Alharbi',
  nameArabic: 'نايف الحربي',
  /** Keep this line the same as the LinkedIn headline, so people recognise the same person everywhere. */
  role: 'Cryptographer. Lattice cryptanalysis and post-quantum security.',
  lede: 'I study how hard lattice-based cryptography is to break in practice.',
  intro: [
    'I spent more than a decade building and running cryptographic systems for critical infrastructure in Saudi Arabia. Now I work on the other side: I attack the lattice schemes the world is moving to, to find out how much security margin they really have.',
    'I am finishing an MPhil in cryptography at Queensland University of Technology, supervised by Xavier Boyen and Richi Nayak. I am looking for a PhD position in lattice cryptanalysis, starting in 2027.',
  ],
  email: 'nayef.alharbi@hdr.qut.edu.au',
  links: {
    linkedin: { label: 'linkedin.com/in/nayefalharbi', href: 'https://www.linkedin.com/in/nayefalharbi' },
    github: { label: 'github.com/NFH26', href: 'https://github.com/NFH26' },
  },
} as const;

export const research = {
  paragraphs: [
    'My work is on attacks. I want to know what it really costs to break schemes built on Learning With Errors (LWE) at the parameters people deploy, and to back the cost estimates with experiments.',
    'For my MPhil I implemented and extended SALSA, a transformer-based attack on LWE. I then benchmarked machine learning attacks (SALSA and VERDE) against classical primal and dual attacks on LWE with sparse secrets. The classical attacks dominated on cost in every regime I tested. That result moved my focus to classical and hybrid cryptanalysis.',
  ],
  /** The PhD direction mentions the two NIST standards, with links so a reader can check them. */
  direction: {
    before:
      'For a PhD I want to run careful empirical comparisons of the main attack families (primal, dual, hybrid and learned) against the standardised parameter sets of ',
    kem: { label: 'ML-KEM (Kyber, FIPS 203)', href: 'https://csrc.nist.gov/pubs/fips/203/final' },
    between: ' and ',
    dsa: { label: 'ML-DSA (Dilithium, FIPS 204)', href: 'https://csrc.nist.gov/pubs/fips/204/final' },
    after: '. The aim is benchmarks and tools that people can use when they decide what to deploy.',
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
  {
    title: 'How Reliably Do Transformer Attacks Recover Sparse-Secret LWE?',
    detail: 'With Xavier Boyen.',
    status: 'Manuscript in revision.',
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
    when: '2019 to now',
    role: 'Researcher',
    place: 'Center of Excellence in Information Assurance (CoEIA), King Saud University, Riyadh',
    detail:
      'On study leave since 2024. Research and advisory work on national planning for the move to post-quantum cryptography. Wrote technical deployment guidance for Kyber and Dilithium in government infrastructure.',
  },
  {
    when: '2015 to 2019',
    role: 'Security Leader',
    place: 'Saudi Aramco, Dhahran',
    detail:
      'Led cryptographic architecture and security review for critical industrial communication systems. Managed a team of 6 security engineers across PKI and end-to-end encryption projects.',
  },
  {
    when: '2012 to 2015',
    role: 'Cryptography Engineer',
    place: 'Technology Control Company, Saudi Arabia',
    detail:
      'Designed and deployed end-to-end encryption for national TETRA radio networks, working with Airbus (Cassidian). Implemented elliptic curve cryptography with fault-attack countermeasures and field-tested it across public safety networks.',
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
      'Elliptic Curve Cryptography, 3-month intensive with Scott Vanstone and team, University of Waterloo, 2013',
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
  { label: 'Papers', href: '#papers' },
  { label: 'Software', href: '#software' },
  { label: 'Background', href: '#background' },
  { label: 'Contact', href: '#contact' },
];
