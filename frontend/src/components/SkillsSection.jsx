import { FramedTitle, ZigzagDivider } from './ui/SectionTitle';
import { useProfile } from '../context/profile';
import { abbreviate } from '../utils/format';

// Grupların sırasına göre renk (veritabanında görsel bilgi tutulmaz)
const DOTS = ['bg-brand-accent', 'bg-amber-400', 'bg-slate-500'];

const SkillsSection = () => {
  const { skillGroups } = useProfile();
  if (skillGroups.length === 0) return null;

  return (
    <section id="skills" aria-labelledby="skills-title" className="py-20 md:py-28 border-b border-brand-border">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex flex-col items-center mb-12 md:mb-16 gap-6">
          <FramedTitle id="skills-title">Technical Skills</FramedTitle>
          <ZigzagDivider />
        </div>

        <div className="space-y-12 md:space-y-14">
          {skillGroups.map((group, i) => (
            <div key={group.key}>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-6">
                <span aria-hidden="true" className={`w-2 h-2 rounded-full ${DOTS[i % DOTS.length]}`}></span>
                <h3 className="font-mono text-xs uppercase tracking-widest text-slate-300 font-semibold">{group.title}</h3>
                {group.description ? <span className="text-slate-500 text-sm">— {group.description}</span> : null}
              </div>
              <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                {group.skills.map((skill) => (
                  <li
                    key={skill}
                    className="p-4 sm:p-5 rounded-xl bg-brand-surface border border-brand-border hover:border-brand-accent/50 hover:bg-brand-surface-alt transition-all group flex flex-col items-center text-center"
                  >
                    <span
                      aria-hidden="true"
                      className="w-10 h-10 mb-3 text-slate-400 group-hover:text-brand-accent transition-colors flex items-center justify-center font-mono font-bold text-sm bg-brand-black/60 rounded border border-brand-border"
                    >
                      {abbreviate(skill)}
                    </span>
                    <span className="text-sm font-medium text-slate-200">{skill}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SkillsSection;
