// Sitenin sahibine ait sabit bilgiler. Backend'de profil ucu yok (bkz. profileApi), bu yüzden
// daha önce Hero, Navbar, About ve ContactSection içinde tekrar eden değerler burada toplandı.
export const PROFILE = {
  name: 'Mehmet Akif Ayzit',
  firstName: 'Mehmet Akif',
  lastName: 'Ayzit',
  role: 'Full Stack Software Engineer',
  tagline: 'Full Stack Software Engineer & Computer Engineering Student',
  availability: 'Open to opportunities',
  bio:
    "I'm a final-year Computer Engineering student who builds and ships full-stack products end to end. I build backends with FastAPI, Django and PostgreSQL, deploy with Docker Compose and Nginx, and have delivered live client websites in PHP. I have also assisted a university DevOps lab on Docker, Kubernetes and Linux.",
  email: 'mehmettayzit@gmail.com',
  location: 'Istanbul, Turkey',
  photo: '/profile.webp', // frontend/public/profile.webp
  github: 'https://github.com/gero1nimo',
  linkedin: 'https://www.linkedin.com/in/mehmet-akif-ayzit',
};

export const SKILL_GROUPS = [
  {
    key: 'now',
    title: 'Core Stack',
    description: 'Technologies I build and ship with',
    dot: 'bg-brand-accent',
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
    dot: 'bg-amber-400',
    skills: ['SystemVerilog', 'FPGA', 'Small Language Models', 'LLM Agents (ReAct)'],
  },
  {
    key: 'other',
    title: 'Other Skills',
    description: 'Complementary expertise',
    dot: 'bg-slate-500',
    skills: ['Kubernetes', 'Prometheus', 'Alembic', 'JWT & RBAC', 'Tailwind CSS', 'Bootstrap', 'C', 'PIC Microcontrollers'],
  },
];

export const VALUES = [
  { title: 'Clean Code', description: 'Writing maintainable, readable code that teams can work with', icon: 'code' },
  { title: 'Continuous Learning', description: 'Always exploring new technologies and best practices', icon: 'menu_book' },
  { title: 'Problem Solving', description: 'Finding elegant solutions to complex technical challenges', icon: 'extension' },
  { title: 'Collaboration', description: 'Building great products through effective teamwork', icon: 'handshake' },
];

export const EXPERIENCE = [
  {
    role: 'Freelance / Part-Time Full Stack Developer',
    company: 'Masco Agency',
    period: '2026 - Present',
    description:
      'Building client websites: Varel Alarm, a trilingual corporate site with a MySQL-backed catalog, blog and admin CMS; SigortaFlex, an insurance quote and comparison site; and Byzantin Travel, a German-language travel agency site with a searchable tour catalog.',
    current: true,
  },
  {
    role: 'DevOps Lab Assistant',
    company: 'Istanbul Medipol University',
    period: 'Oct 2026 - Dec 2026',
    description:
      'Led hands-on lab sessions in English on Docker, Kubernetes and Linux, and prepared quizzes to assess understanding.',
    current: false,
  },
  {
    role: 'Business Analyst Intern',
    company: 'Albayrak Holding / Piri Medya Yazılım',
    period: 'Aug 2022 - Sep 2022',
    description:
      'Contributed to the development and maintenance of the Yeni Şafak newspaper website with cross-functional teams, and analyzed performance data to identify improvements.',
    current: false,
  },
];

export const EDUCATION = [
  {
    degree: 'Bachelor of Science in Computer Engineering',
    school: 'Istanbul Medipol University',
    year: 'Sep 2021 - Present',
    description:
      'Final-year student. Graduation project (in progress): FPGA inference of a small language model that selects safe actions during satellite power faults.',
  },
  {
    degree: 'Introduction to Cybersecurity',
    school: 'Cisco',
    year: 'Nov 2024',
    description: 'Certification.',
  },
  {
    degree: 'Responsive Web Design',
    school: 'freeCodeCamp',
    year: 'Dec 2023',
    description: 'Certification.',
  },
];

// Ana sayfadaki "About Me" bölümünde, About sayfasındaki ilk istatistiklerle aynı değerler
export const QUICK_STATS = [
  { value: '4', label: 'Client Websites' },
  { value: '130+', label: 'Tests in This API' },
  { value: '3', label: 'Languages Spoken' },
];
