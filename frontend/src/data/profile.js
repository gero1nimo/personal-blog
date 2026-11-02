// Sitenin sahibine ait sabit bilgiler. Backend'de profil ucu yok (bkz. profileApi), bu yüzden
// daha önce Hero, Navbar, About ve ContactSection içinde tekrar eden değerler burada toplandı.
export const PROFILE = {
  name: 'Mehmet Akif',
  firstName: 'Mehmet',
  lastName: 'Akif',
  role: 'Backend Developer',
  tagline: 'Backend Developer & DevOps Enthusiast',
  availability: 'Open to opportunities',
  bio:
    "I'm a passionate developer with 3+ years of experience building scalable systems and implementing DevOps practices. I love turning complex infrastructure challenges into elegant, maintainable solutions.",
  email: 'mehmetakif@example.com',
  location: 'Istanbul, Turkey',
  github: 'https://github.com',
  linkedin: 'https://linkedin.com',
};

export const SKILL_GROUPS = [
  {
    key: 'now',
    title: 'Using Now',
    description: 'Technologies I work with daily',
    dot: 'bg-brand-accent',
    skills: ['Python', 'FastAPI', 'Docker', 'Laravel', 'PHP', 'Git', 'Tailwind CSS'],
  },
  {
    key: 'learning',
    title: 'Learning',
    description: 'Currently expanding knowledge',
    dot: 'bg-amber-400',
    skills: ['Reinforcement Learning', 'Kubernetes', 'AWS'],
  },
  {
    key: 'other',
    title: 'Other Skills',
    description: 'Complementary expertise',
    dot: 'bg-slate-500',
    skills: ['Project Management', 'Calculus', 'System Design'],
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
    role: 'Senior Backend Developer',
    company: 'Tech Solutions Inc.',
    period: '2022 - Present',
    description:
      'Leading development of enterprise backend systems using Python and FastAPI. Implementing DevOps practices and mentoring junior developers.',
    current: true,
  },
  {
    role: 'Backend Developer',
    company: 'Digital Agency',
    period: '2020 - 2022',
    description:
      'Developed scalable backend services for various clients. Worked with Python, Docker, and cloud technologies.',
    current: false,
  },
  {
    role: 'Junior Developer',
    company: 'Startup Hub',
    period: '2019 - 2020',
    description: 'Built APIs and backend services. Gained experience with Laravel and PHP.',
    current: false,
  },
];

export const EDUCATION = [
  {
    degree: 'Master of Science in Computer Science',
    school: 'Istanbul Technical University',
    year: '2020 - 2022',
    description: 'Specialized in Software Engineering and Distributed Systems.',
  },
  {
    degree: 'Bachelor of Science in Computer Engineering',
    school: 'Boğaziçi University',
    year: '2016 - 2020',
    description: 'Graduated with honors. Focus on algorithms and web development.',
  },
];

// Ana sayfadaki "About Me" bölümünde, About sayfasındaki ilk istatistiklerle aynı değerler
export const QUICK_STATS = [
  { value: '3+', label: 'Years Experience' },
  { value: '15+', label: 'Projects Completed' },
  { value: '10+', label: 'Happy Clients' },
];
