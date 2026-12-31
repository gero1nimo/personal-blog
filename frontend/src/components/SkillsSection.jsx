import { FramedTitle, ZigzagDivider } from './ui/SectionTitle';
import Button from './ui/Button';
import { useProfile } from '../context/profile';
import { splitName } from '../utils/profile';

const SkillsSection = () => {
  const { name, skillGroups } = useProfile();
  if (skillGroups.length === 0) return null;

  return (
    <section id="skills" aria-labelledby="skills-title" className="py-20 md:py-28 border-b border-brand-border">
      <div className="max-w-5xl mx-auto px-4 md:px-6">
        <div className="flex flex-col items-center mb-12 md:mb-16 gap-6">
          <FramedTitle id="skills-title">Technical Skills</FramedTitle>
          <ZigzagDivider />
        </div>

        <div className="divide-y divide-brand-border border-y border-brand-border">
          {skillGroups.map((group) => (
            <div key={group.key} className="py-6 grid grid-cols-1 md:grid-cols-[16rem_1fr] gap-4 md:gap-8">
              <div>
                <h3 className="font-display text-headline-sm text-brand-ink">{group.title}</h3>
                {group.description ? (
                  <p className="mt-1 text-body-md text-brand-text-muted">{group.description}</p>
                ) : null}
              </div>
              <ul className="flex flex-wrap content-start gap-2">
                {group.skills.map((skill) => (
                  <li
                    key={skill}
                    className="px-3 py-1.5 border border-brand-border bg-brand-surface text-body-md text-brand-ink"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Button to="/about" variant="outline" iconRight="arrow_forward">
            More about {splitName(name).firstName}
          </Button>
        </div>
      </div>
    </section>
  );
};

export default SkillsSection;
