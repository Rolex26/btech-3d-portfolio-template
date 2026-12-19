import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Cpu } from 'lucide-react';
import { portfolioConfig } from '../../data/portfolio';
import { useMotionPreference } from '../../hooks/useMotionPreference';
import type { SkillCategoryId, SkillItem } from '../../types/portfolio';
import { SectionHeading } from '../ui/SectionHeading';
import { TiltCard } from '../ui/TiltCard';

interface SkillsSectionProps {
  onSelectSkillProjects: (skillName: string, projectIds: string[]) => void;
  onCategoryPulse: () => void;
}

function RadialSkillRing({
  proficiency,
  delay,
  reduced,
}: {
  proficiency: number;
  delay: number;
  reduced: boolean;
}) {
  const radius = 16;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference * (1 - proficiency / 100);

  return (
    <div className="relative flex h-11 w-11 shrink-0 items-center justify-center">
      <svg viewBox="0 0 40 40" className="h-11 w-11 -rotate-90" aria-hidden="true">
        <circle
          cx="20"
          cy="20"
          r={radius}
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth="3"
        />
        <motion.circle
          cx="20"
          cy="20"
          r={radius}
          fill="none"
          stroke="var(--accent-primary)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={reduced ? false : { strokeDashoffset: circumference }}
          whileInView={{ strokeDashoffset: targetOffset }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.85, delay, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <span className="absolute font-mono text-[10px] font-bold text-[var(--text-primary)]">
        {proficiency}
      </span>
    </div>
  );
}

/**
 * Interactive Skills Matrix section with animated radial SVG mastery gauges,
 * 3D shockwave category switching, and project cross-links.
 */
export function SkillsSection({
  onSelectSkillProjects,
  onCategoryPulse,
}: SkillsSectionProps) {
  const { skillsSection } = portfolioConfig;
  const { isReduced } = useMotionPreference();

  const [activeCategory, setActiveCategory] = useState<SkillCategoryId>(
    skillsSection.categories[0].id,
  );

  const activeCategoryMeta =
    skillsSection.categories.find((c) => c.id === activeCategory) ??
    skillsSection.categories[0];

  const categorySkills = skillsSection.items.filter(
    (skill) => skill.category === activeCategory,
  );

  const handleSelectCategory = (categoryId: SkillCategoryId) => {
    setActiveCategory(categoryId);
    onCategoryPulse();
  };

  const handleJumpToProjects = (skill: SkillItem) => {
    if (skill.projectIds.length === 0) return;
    onSelectSkillProjects(skill.name, skill.projectIds);
  };

  return (
    <section
      id="skills"
      aria-label="Technical Skills Matrix"
      className="relative z-10 py-24 sm:py-32"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          {/* Left 7/12: Skills Matrix */}
          <div className="space-y-8 lg:col-span-7">
            <SectionHeading
              eyebrow={skillsSection.eyebrow}
              title={skillsSection.title}
              subtitle={skillsSection.subtitle}
            />

            {/* Category Selector Tabs */}
            <div
              role="tablist"
              aria-label="Skill categories"
              className="inline-flex flex-wrap gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-1.5 backdrop-blur-md"
            >
              {skillsSection.categories.map((category) => {
                const selected = category.id === activeCategory;
                return (
                  <button
                    key={category.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => handleSelectCategory(category.id)}
                    className={`relative cursor-pointer rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                      selected
                        ? 'text-slate-950'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="skillsCategoryTab"
                        transition={
                          isReduced
                            ? { duration: 0 }
                            : { type: 'spring', stiffness: 420, damping: 32 }
                        }
                        className="absolute inset-0 rounded-lg bg-[var(--accent-primary)]"
                      />
                    )}
                    <span className="relative z-10">{category.label}</span>
                  </button>
                );
              })}
            </div>

            <p className="flex items-center gap-2 font-mono text-xs text-[var(--text-muted)]">
              <Cpu className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
              {activeCategoryMeta.description}
            </p>

            {/* Skill Cards Grid */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCategory}
                initial={isReduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={isReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: 0.24 }}
                className="grid grid-cols-1 gap-4 sm:grid-cols-2"
              >
                {categorySkills.map((skill, idx) => (
                  <TiltCard key={skill.id} className="p-5" maxTiltDeg={5}>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <RadialSkillRing
                          proficiency={skill.proficiency}
                          delay={isReduced ? 0 : idx * 0.06}
                          reduced={isReduced}
                        />
                        <div>
                          <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                            {skill.name}
                          </h3>
                          <span className="font-mono text-[11px] text-[var(--accent-primary)]">
                            {skill.levelLabel}
                          </span>
                        </div>
                      </div>

                      {skill.projectIds.length > 0 && (
                        <button
                          type="button"
                          onClick={() => handleJumpToProjects(skill)}
                          className="inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-2.5 py-1 font-mono text-[10px] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--accent-primary)]"
                        >
                          {skill.projectIds.length} proj
                          <ArrowUpRight className="h-3 w-3" />
                        </button>
                      )}
                    </div>

                    <p className="mt-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {skill.experienceNote}
                    </p>
                  </TiltCard>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right 5/12 stage space for the Double-Helix 3D Tech Matrix */}
          <div className="hidden lg:col-span-5 lg:block lg:min-h-[420px]" />
        </div>
      </div>
    </section>
  );
}
