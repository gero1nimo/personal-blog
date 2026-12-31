// Yedek profil: API'de profil yoksa ya da sunucuya ulaşılamazsa site bunu gösterir (bkz. ProfileProvider).
// Güncel bilgiler admin panelinden (/admin/profile) girilir. Biçimi GET /profile/ cevabıyla aynıdır.
export const FALLBACK_PROFILE = {
  name: 'Mehmet Akif Ayzit',
  role: 'Full Stack Software Engineer',
  tagline: 'Full Stack Software Engineer & Computer Engineering Student',
  bio:
    "I'm a final-year Computer Engineering student who builds and ships full-stack products end to end. I build backends with FastAPI, Django and PostgreSQL, deploy with Docker Compose and Nginx, and have delivered live client websites in PHP. I have also assisted a university DevOps lab on Docker, Kubernetes and Linux.",
  email: 'mehmettayzit@gmail.com',
  location: 'Istanbul, Turkey',
  availability: 'Open to opportunities',
  availableForHire: true,
  githubUrl: 'https://github.com/gero1nimo',
  linkedinUrl: 'https://www.linkedin.com/in/mehmet-akif-ayzit',
  profileImage: '/profile.webp', // frontend/public/profile.webp
  resumeUrl: null,
  skillGroups: [
    {
      key: 'now',
      title: 'Core Stack',
      description: 'Technologies I build and ship with',
      skills: [
        'Python',
        'FastAPI',
        'Django',
        'PostgreSQL',
        'SQLAlchemy',
        'Docker',
        'Nginx',
        'Linux',
        'PHP',
        'MySQL',
        'JavaScript',
        'Git',
      ],
    },
    {
      key: 'learning',
      title: 'Exploring',
      description: 'Graduation project and AI work',
      skills: ['SystemVerilog', 'FPGA', 'Small Language Models', 'LLM Agents (ReAct)'],
    },
    {
      key: 'other',
      title: 'Other Skills',
      description: 'Complementary expertise',
      skills: ['Kubernetes', 'Prometheus', 'Alembic', 'JWT & RBAC', 'Tailwind CSS', 'Bootstrap', 'C', 'PIC Microcontrollers'],
    },
  ],
  certificates: [
    { name: 'Introduction to Cybersecurity', issuer: 'Cisco', date: 'Nov 2024', url: null },
    { name: 'Responsive Web Design', issuer: 'freeCodeCamp', date: 'Dec 2023', url: null },
  ],
  experiences: [
    {
      company: 'Masco Agency',
      role: 'Freelance / Part-Time Full Stack Developer',
      startDate: null, // başlangıç ayı bilinmiyor; panelden eklerken seçilir
      endDate: null,
      period: '2026 - Present',
      description:
        'Building client websites: Varel Alarm, a trilingual corporate site with a MySQL-backed catalog, blog and admin CMS; SigortaFlex, an insurance quote and comparison site; and Byzantin Travel, a German-language travel agency site with a searchable tour catalog.',
    },
    {
      company: 'Istanbul Medipol University',
      role: 'DevOps Lab Assistant',
      startDate: '2026-10-01',
      endDate: '2026-12-01',
      description:
        'Led hands-on lab sessions in English on Docker, Kubernetes and Linux, and prepared quizzes to assess understanding.',
    },
    {
      company: 'Albayrak Holding / Piri Medya Yazılım',
      role: 'Business Analyst Intern',
      startDate: '2022-08-01',
      endDate: '2022-09-01',
      description:
        'Contributed to the development and maintenance of the Yeni Şafak newspaper website with cross-functional teams, and analyzed performance data to identify improvements.',
    },
  ],
  educations: [
    {
      school: 'Istanbul Medipol University',
      degree: 'Bachelor of Science in Computer Engineering',
      startDate: '2021-09-01',
      endDate: null,
      description:
        'Final-year student. Graduation project (in progress): FPGA inference of a small language model that selects safe actions during satellite power faults.',
    },
  ],
};

export const VALUES = [
  { title: 'Clean Code', description: 'Writing maintainable, readable code that teams can work with', icon: 'code' },
  { title: 'Continuous Learning', description: 'Always exploring new technologies and best practices', icon: 'menu_book' },
  { title: 'Problem Solving', description: 'Finding elegant solutions to complex technical challenges', icon: 'extension' },
  { title: 'Collaboration', description: 'Building great products through effective teamwork', icon: 'handshake' },
];

// About sayfasının girişindeki istatistikler. Test sayısı backend testleridir (Ocak 2027: 278).
export const QUICK_STATS = [
  { value: '4', label: 'Client Websites' },
  { value: '270+', label: 'Automated Tests on This Site' },
  { value: '3', label: 'Languages Spoken' },
];
