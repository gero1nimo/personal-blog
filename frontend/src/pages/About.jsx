import { SectionHeader } from '../components/ui/SectionTitle';
import { TagChip } from '../components/ui/Chips';
import { CornerBrackets } from '../components/ui/Decor';
import Button from '../components/ui/Button';
import Icon from '../components/ui/Icon';
import { useProfile } from '../context/profile';
import { QUICK_STATS, VALUES } from '../data/profile';
import { formatPeriod, initials } from '../utils/format';
import { availabilityLabel, ongoingFirst, splitName } from '../utils/profile';

// Grupların sırasına göre ikon
const SKILL_ICONS = ['code', 'school', 'lightbulb'];

// Zaman çizelgesi öğesi (deneyim + eğitim aynı görünümü kullanır)
const Milestone = ({ eyebrow, title, period, description, link, current = false }) => (
  <li className="relative group">
    <span
      aria-hidden="true"
      className="absolute -left-[30px] md:-left-[46px] top-6 w-5 h-5 bg-surface-container-lowest border-2 border-brand-accent flex items-center justify-center shadow-[0_0_8px_#00f0ff]"
    >
      <span className={`w-1.5 h-1.5 bg-brand-accent ${current ? 'animate-pulse' : ''}`}></span>
    </span>
    <div className="border border-outline-variant bg-surface-container-low p-5 md:p-6 group-hover:border-brand-accent transition-colors duration-150">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-outline-variant pb-3 mb-4">
        <div>
          <span className="font-mono text-label-mono text-brand-accent uppercase tracking-wider block">{eyebrow}</span>
          <h3 className="font-display text-headline-sm text-primary">{title}</h3>
        </div>
        <div className="inline-flex items-center gap-1.5 self-start md:self-auto px-3 py-1 bg-surface-container-lowest border border-outline-variant font-mono text-label-mono text-brand-accent whitespace-nowrap">
          <Icon name="calendar_today" className="text-[14px]" />
          <span>{period.toUpperCase()}</span>
        </div>
      </div>
      <p className="text-body-md text-on-surface-variant whitespace-pre-line">{description}</p>
      {link ? (
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1 font-mono text-label-mono text-brand-accent hover:underline"
        >
          View certificate <Icon name="open_in_new" className="text-[14px]" />
        </a>
      ) : null}
      {current ? (
        <div className="mt-4">
          <TagChip variant="accent" className="border-brand-accent">
            Current
          </TagChip>
        </div>
      ) : null}
    </div>
  </li>
);

const About = () => {
  const profile = useProfile();
  const { firstName, lastName } = splitName(profile.name);
  const experiences = ongoingFirst(profile.experiences);
  const educations = ongoingFirst(profile.educations);
  const { skillGroups, certificates } = profile;

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 w-full py-8 md:py-12 space-y-14 md:space-y-16">
      {/* Giriş / kimlik */}
      <section aria-labelledby="about-title" className="border border-outline-variant bg-surface-container-low relative p-5 md:p-10 cyber-notch">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant pb-4 mb-8">
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="w-2 h-2 bg-brand-accent"></span>
            <span className="font-mono text-label-mono text-on-surface-variant uppercase tracking-widest">About me // Profile</span>
          </div>
          <div className="font-mono text-label-mono-xs text-brand-accent tracking-widest border border-outline-variant px-2 py-0.5 bg-surface-container-lowest uppercase">
            LOC // {profile.location}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-brand-accent font-mono text-label-mono uppercase">
                <Icon name="terminal" className="text-[16px]" />
                <span>&gt;&gt; Hi, I&apos;m</span>
              </div>
              <h1 id="about-title" className="font-display text-display-lg-mobile md:text-display-lg text-primary">
                {firstName} <span className="text-brand-accent">{lastName}</span>
              </h1>
              <p className="font-mono text-title-tech text-on-surface-variant uppercase">{profile.tagline}</p>
            </div>
            <p className="text-body-lg text-on-surface leading-relaxed max-w-2xl">{profile.bio}</p>

            <dl className="grid grid-cols-3 gap-2 sm:gap-4 pt-4 border-t border-outline-variant">
              {QUICK_STATS.map((stat) => (
                <div key={stat.label} className="bg-surface-container-lowest p-3 border border-outline-variant flex flex-col-reverse">
                  <dt className="font-mono text-label-mono-xs text-on-surface-variant uppercase mt-1">{stat.label}</dt>
                  <dd className="font-display text-headline-sm text-brand-accent font-bold">{stat.value}</dd>
                </div>
              ))}
            </dl>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2">
              {experiences.length > 0 ? (
                <Button href="#timeline" iconRight="south">
                  Explore experience
                </Button>
              ) : null}
              <Button to="/#contact" variant="outline" icon="mail">
                Get in touch
              </Button>
            </div>
          </div>

          {/* Portre kartı: fotoğraf yoksa baş harfler gösterilir */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="relative w-full max-w-md border border-outline-variant bg-surface-container-lowest p-3">
              <CornerBrackets size="w-2.5 h-2.5" inset="-top-1 -left-1 -right-1 -bottom-1" />
              <div className="relative overflow-hidden border border-outline-variant aspect-square bg-linear-to-br from-brand-surface-alt via-brand-surface to-brand-black flex items-center justify-center">
                <div aria-hidden="true" className="absolute inset-0 engineering-grid opacity-70"></div>
                {profile.profileImage ? (
                  <img src={profile.profileImage} alt={profile.name} width="960" height="960" className="absolute inset-0 w-full h-full object-cover" />
                ) : (
                  <span aria-hidden="true" className="relative font-display text-[96px] md:text-[120px] font-bold text-brand-accent/80 leading-none">
                    {initials(profile.name)}
                  </span>
                )}
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 bg-surface-container-lowest/90 border border-outline-variant px-3 py-2 backdrop-blur-sm">
                  <div className="flex items-center gap-2 min-w-0">
                    <span aria-hidden="true" className="w-2 h-2 shrink-0 rounded-full bg-brand-accent animate-pulse shadow-[0_0_8px_#00f0ff]"></span>
                    <span className="font-mono text-label-mono text-primary font-bold uppercase truncate">
                      Status // {availabilityLabel(profile)}
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between font-mono text-label-mono-xs text-on-surface-variant px-1 uppercase">
                <span>{profile.role}</span>
                <span>{profile.location}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Deneyim */}
      {experiences.length > 0 ? (
      <section id="timeline" aria-labelledby="experience-title" className="space-y-8 scroll-mt-24">
        <SectionHeader
          id="experience-title"
          eyebrow=">> CAREER"
          title="Work Experience"
          meta={
            <>
              <span>INDEX: CHRONOLOGICAL</span>
              <span className="text-brand-accent">|</span>
              <span>{experiences.length} ENTRIES</span>
            </>
          }
          ornament="chevron"
        />
        <ol className="relative pl-6 md:pl-10 space-y-8 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-outline-variant">
          {experiences.map((exp) => (
            <Milestone
              key={exp.id ?? exp.company}
              eyebrow={exp.company}
              title={exp.role}
              period={exp.period ?? formatPeriod(exp)}
              description={exp.description}
              current={!exp.endDate}
            />
          ))}
        </ol>
      </section>
      ) : null}

      {/* Eğitim ve sertifikalar */}
      {educations.length + certificates.length > 0 ? (
      <section aria-labelledby="education-title" className="space-y-8">
        <SectionHeader id="education-title" eyebrow=">> BACKGROUND" title="Education" ornament="chevron" />
        <ol className="relative pl-6 md:pl-10 space-y-8 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-outline-variant">
          {educations.map((edu) => (
            <Milestone key={edu.id ?? edu.degree} eyebrow={edu.school} title={edu.degree} period={formatPeriod(edu)} description={edu.description} />
          ))}
          {certificates.map((cert) => (
            <Milestone
              key={`${cert.issuer}-${cert.name}`}
              eyebrow={cert.issuer}
              title={cert.name}
              period={cert.date}
              description="Certification."
              link={cert.url}
            />
          ))}
        </ol>
      </section>
      ) : null}

      {/* Beceri özeti */}
      {skillGroups.length > 0 ? (
      <section aria-labelledby="skills-summary-title" className="space-y-8">
        <SectionHeader
          id="skills-summary-title"
          eyebrow=">> CAPABILITY_MATRIX"
          title="Skills Summary"
          meta={<span>{skillGroups.reduce((n, g) => n + g.skills.length, 0)} SKILLS</span>}
          ornament="wave"
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {skillGroups.map((group, i) => (
            <div key={group.key} className="border border-outline-variant bg-surface-container-low p-5 md:p-6 space-y-4 hover:border-brand-accent transition-all">
              <div className="flex items-center justify-between border-b border-outline-variant pb-3">
                <div className="flex items-center gap-2">
                  <Icon name={SKILL_ICONS[i % SKILL_ICONS.length]} className="text-brand-accent text-[20px]" />
                  <h3 className="font-display text-headline-sm text-primary">{group.title}</h3>
                </div>
                <span className="font-mono text-label-mono-xs text-brand-accent">[CAT_0{i + 1}]</span>
              </div>
              <p className="text-body-sm text-on-surface-variant">{group.description}</p>
              <ul className="flex flex-wrap gap-2 pt-2">
                {group.skills.map((skill, j) => (
                  <li key={skill}>
                    <TagChip variant={j === 0 ? 'accent' : 'default'} className={j === 0 ? 'font-semibold' : ''}>
                      {skill}
                    </TagChip>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
      ) : null}

      {/* Değerler */}
      <section aria-labelledby="values-title" className="space-y-8">
        <SectionHeader id="values-title" eyebrow=">> WHAT DRIVES ME" title="Core Values" />
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {VALUES.map((value) => (
            <li key={value.title} className="border border-outline-variant bg-surface-container-low p-5 md:p-6 hover:border-brand-accent transition-colors">
              <Icon name={value.icon} className="text-brand-accent text-[24px] mb-4" />
              <h3 className="font-display text-headline-sm text-primary mb-2">{value.title}</h3>
              <p className="text-body-sm text-on-surface-variant">{value.description}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Kapanış CTA */}
      <section className="border-2 border-brand-accent bg-surface-container-lowest p-6 md:p-12 relative shadow-[0_0_24px_rgba(0,240,255,0.2)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-2 font-mono text-label-mono text-brand-accent uppercase tracking-widest">
              <span aria-hidden="true" className="w-2 h-2 bg-brand-accent animate-ping"></span>
              <span>Open inquiry channel</span>
            </div>
            <h2 className="font-display text-headline-lg-mobile md:text-headline-lg text-primary uppercase">Want to know more?</h2>
            <p className="text-body-md text-on-surface-variant">
              {profile.resumeUrl
                ? 'Download my resume for a detailed overview of my experience, skills, and achievements — or just drop me a message.'
                : 'Just drop me a message and I will get back to you.'}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {profile.resumeUrl ? (
              <Button href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" variant="outline" size="lg" icon="download">
                Download resume
              </Button>
            ) : null}
            <Button to="/#contact" size="lg">
              Contact me →
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
