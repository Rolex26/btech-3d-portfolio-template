export type ThemeMode = 'dark' | 'light';

export type MotionMode = 'full' | 'eco' | 'reduced';

export type SectionId = 'hero' | 'about' | 'projects' | 'skills' | 'education' | 'contact';

export type ProjectCategory = 'All' | 'Systems & AI' | 'Full-Stack' | 'Hardware & Edge';

export type ProjectDiagramKind = 'telemetry' | 'sandbox' | 'circuit' | 'transit';

export type SkillCategoryId = 'languages' | 'frontend' | 'systems' | 'tooling';

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface ProjectCodeSnippet {
  filename: string;
  language: string;
  code: string;
}

export interface PortfolioProject {
  id: string;
  title: string;
  tagline: string;
  summary: string;
  category: Exclude<ProjectCategory, 'All'>;
  diagramKind: ProjectDiagramKind;
  accentHex: string;
  year: string;
  semester: string;
  status: 'Deployed' | 'Open Source' | 'Coursework Capstone';
  metrics: ProjectMetric[];
  techStack: string[];
  challenge: string;
  architecture: string;
  highlights: string[];
  codeSnippet: ProjectCodeSnippet;
  githubUrl: string;
  liveUrl?: string;
  featured?: boolean;
}

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategoryId;
  proficiency: number;
  levelLabel: 'Core' | 'Proficient' | 'Exploring';
  experienceNote: string;
  projectIds: string[];
}

export interface SkillCategoryMeta {
  id: SkillCategoryId;
  label: string;
  description: string;
}

export interface EducationMilestone {
  id: string;
  period: string;
  title: string;
  institution: string;
  location: string;
  badge: string;
  scoreLabel: string;
  description: string;
  highlights: string[];
  coursework: string[];
  isCurrent?: boolean;
}

export interface StatMetric {
  id: string;
  label: string;
  value: number;
  decimals?: number;
  suffix: string;
  detail: string;
}

export interface SocialLink {
  id: 'github' | 'linkedin' | 'leetcode' | 'twitter';
  label: string;
  handle: string;
  url: string;
}

export interface PortfolioConfig {
  student: {
    name: string;
    firstName: string;
    initials: string;
    role: string;
    yearAndBranch: string;
    institution: string;
    location: string;
    availabilityBadge: string;
    email: string;
    resumeUpdated: string;
  };
  hero: {
    eyebrow: string;
    headlineLines: string[];
    subheadline: string;
    primaryCta: string;
    secondaryCta: string;
    quickSpecs: { label: string; value: string }[];
  };
  about: {
    eyebrow: string;
    title: string;
    lead: string;
    paragraphs: string[];
    stats: StatMetric[];
    focusAreas: {
      id: string;
      label: string;
      summary: string;
      points: string[];
    }[];
    coreCoursework: { code: string; name: string; status: string }[];
  };
  projectsSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: PortfolioProject[];
  };
  skillsSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    categories: SkillCategoryMeta[];
    items: SkillItem[];
  };
  educationSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    milestones: EducationMilestone[];
  };
  contactSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    responseTime: string;
    preferredRoles: string[];
    socials: SocialLink[];
  };
}
