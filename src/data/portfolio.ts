import type { PortfolioConfig } from '../types/portfolio';

/**
 * ============================================================================
 * CENTRAL PORTFOLIO CONFIGURATION
 * ============================================================================
 * Edit this single file to customize the student's name, college details,
 * projects, skills, academic timeline, and contact links across the entire site.
 * All components and the 3D scene read dynamically from this configuration.
 */
export const portfolioConfig: PortfolioConfig = {
  student: {
    name: 'Aarav Mehta',
    firstName: 'Aarav',
    initials: 'AM',
    role: 'B.Tech 2nd-Year CSE Engineer',
    yearAndBranch: 'B.Tech Computer Science & Engineering · Sem IV',
    institution: 'National Institute of Technology (Demo Campus)',
    location: 'Bengaluru, India',
    availabilityBadge: 'Open to Summer 2027 SWE & Systems Internships',
    email: 'aarav.mehta.dev@example.com',
    resumeUpdated: 'Updated Nov 2026',
  },

  hero: {
    eyebrow: 'B.TECH YEAR II · SYSTEMS · FULL-STACK · EDGE TELEMETRY',
    headlineLines: [
      'Engineering software',
      'from silicon logic',
      'to fluid interfaces.',
    ],
    subheadline:
      'Second-year Computer Science undergraduate building low-latency web systems, real-time 3D telemetry tools, and hardware-aware applications.',
    primaryCta: 'Explore Projects',
    secondaryCta: 'Academic Profile',
    quickSpecs: [
      { label: 'DEGREE TRACK', value: 'B.Tech CSE (2025–2029)' },
      { label: 'CURRENT CGPA', value: '9.14 / 10.0' },
      { label: 'FOCUS STACK', value: 'TS · C++ · React · WebGL' },
    ],
  },

  about: {
    eyebrow: '01 / ENGINEERING PROFILE',
    title: 'Bridging low-level systems fundamentals with modern interactive web architecture.',
    lead: 'Currently in my 4th semester of B.Tech Computer Science, I treat every lab assignment and side project as an exercise in measurable performance, clean abstractions, and resilient error handling.',
    paragraphs: [
      'Over the past three semesters, my coursework in Data Structures, Computer Organization, and Operating Systems shaped how I approach full-stack engineering—caring as much about memory layout, frame budgets, and network protocols as visual polish.',
      'Outside lecture halls, I prototype hardware-coupled telemetry dashboards with ESP32 microcontrollers, contribute utilities to campus developer clubs, and refine problem-solving speed in algorithmic programming.',
    ],
    stats: [
      {
        id: 'cgpa',
        label: 'Cumulative GPA',
        value: 9.14,
        decimals: 2,
        suffix: '/10',
        detail: 'Top 8% in CSE cohort (Sem I–III)',
      },
      {
        id: 'projects',
        label: 'Shipped Systems',
        value: 12,
        suffix: '+',
        detail: 'Production web apps, simulators & lab tools',
      },
      {
        id: 'dsa',
        label: 'DSA Problems Solved',
        value: 340,
        suffix: '+',
        detail: 'Graphs, DP, Trees & Systems Design practice',
      },
      {
        id: 'hackathons',
        label: 'Hackathon Finals',
        value: 3,
        suffix: 'x',
        detail: 'Campus & inter-college engineering tracks',
      },
    ],
    focusAreas: [
      {
        id: 'systems',
        label: 'Systems & Performance',
        summary:
          'Writing deterministic C++ / Rust / TypeScript pipelines that stay well within strict CPU and frame-time budgets.',
        points: [
          'Lock-free ring buffers & WebSocket frame batching for 200Hz sensor telemetry',
          'GPU-composited WebGL & CSS transforms maintaining consistent 60fps rendering',
          'Memory-conscious data structures learned directly through OS & COA labs',
        ],
      },
      {
        id: 'fullstack',
        label: 'Full-Stack Architecture',
        summary:
          'Designing modular React + TypeScript frontends backed by strongly typed APIs, validation schemas, and offline persistence.',
        points: [
          'CRDT-backed real-time collaboration with conflict-free state convergence',
          'Accessible WCAG AA interfaces with keyboard navigation and zero layout shift',
          'Automated unit and end-to-end verification across desktop and mobile viewports',
        ],
      },
      {
        id: 'hardware',
        label: 'Embedded & Edge Tooling',
        summary:
          'Connecting physical sensors, digital logic principles, and RISC-V architecture models directly to browser visualization.',
        points: [
          'ESP32 IMU/thermal firmware streaming structured binary packets over Wi-Fi',
          'Interactive 5-stage RISC-V pipeline and digital logic gate visualization',
          'Hardware-inspired CAD aesthetics translated into crisp developer dashboards',
        ],
      },
    ],
    coreCoursework: [
      { code: 'CS201', name: 'Data Structures & Algorithms', status: 'Grade: O (10/10)' },
      { code: 'CS204', name: 'Computer Organization & Architecture', status: 'Grade: A+ (9/10)' },
      { code: 'CS208', name: 'Operating Systems (In Progress)', status: 'Sem IV' },
      { code: 'CS210', name: 'Database Management Systems', status: 'Sem IV' },
      { code: 'MA202', name: 'Discrete Mathematics & Graph Theory', status: 'Grade: O (10/10)' },
      { code: 'EC105', name: 'Digital Logic & Microprocessors', status: 'Grade: A+ (9/10)' },
    ],
  },

  projectsSection: {
    eyebrow: '02 / SELECTED ENGINEERING WORK',
    title: 'Built to solve real bottlenecks—measured, documented, and stress-tested.',
    subtitle:
      'Filter by domain or inspect any architecture brief to examine the system design, trade-offs, and implementation excerpts.',
    items: [
      {
        id: 'pulse-edge',
        title: 'PulseEdge Telemetry',
        tagline: '200Hz microcontroller sensor streaming & anomaly monitor',
        summary:
          'Streams real-time IMU orientation and thermal telemetry from an ESP32 node over binary WebSockets into a 60fps browser diagnostic viewport with sliding-window Z-score anomaly alerts.',
        category: 'Systems & AI',
        diagramKind: 'telemetry',
        accentHex: '#22D3EE',
        year: '2026',
        semester: 'Sem IV',
        status: 'Open Source',
        featured: true,
        metrics: [
          { label: 'Stream Rate', value: '200 Hz' },
          { label: 'Render Budget', value: '< 6 ms' },
          { label: 'Packet Drop', value: '0.02%' },
        ],
        techStack: ['TypeScript', 'Three.js', 'C++ (ESP32)', 'FastAPI', 'WebSockets'],
        challenge:
          'High-frequency microcontroller packets choked naive React state updates, causing 180ms UI freezes and dropped WebGL frames during rapid hardware motion.',
        architecture:
          'Decoupled network ingestion from UI rendering using a fixed-size typed Float32Array ring buffer polled directly by the Three.js animation loop, throttling React metadata badges to 10Hz.',
        highlights: [
          'Implemented sliding-window Welford online variance calculation for O(1) anomaly detection',
          'Reduced payload overhead by 64% using compact 20-byte binary frames over JSON strings',
          'Added automatic reconnect with exponential backoff and offline replay sample mode',
        ],
        codeSnippet: {
          filename: 'RingTelemetryBuffer.ts',
          language: 'typescript',
          code: `export class RingTelemetryBuffer {
  private readonly data: Float32Array;
  private head = 0;

  constructor(private readonly capacity: number, private readonly stride = 4) {
    this.data = new Float32Array(capacity * stride);
  }

  push(ax: number, ay: number, az: number, tempC: number): void {
    const offset = this.head * this.stride;
    this.data[offset] = ax;
    this.data[offset + 1] = ay;
    this.data[offset + 2] = az;
    this.data[offset + 3] = tempC;
    this.head = (this.head + 1) % this.capacity;
  }
}`,
        },
        githubUrl: 'https://github.com/example/pulse-edge-telemetry',
        liveUrl: 'https://pulse-edge-demo.example.com',
      },
      {
        id: 'collab-repl',
        title: 'CollabREPL Sync',
        tagline: 'CRDT-backed algorithm scratchpad for peer study groups',
        summary:
          'A multiplayer browser workspace for practicing DSA problems together—featuring deterministic CRDT state sync, live cursor presence, and step-by-step execution state snapshots.',
        category: 'Full-Stack',
        diagramKind: 'sandbox',
        accentHex: '#38BDF8',
        year: '2026',
        semester: 'Sem III',
        status: 'Deployed',
        featured: true,
        metrics: [
          { label: 'Sync Latency', value: '28 ms' },
          { label: 'Concurrent Peers', value: '24 / room' },
          { label: 'Lighthouse', value: '99 / 100' },
        ],
        techStack: ['React', 'TypeScript', 'Yjs CRDT', 'Node.js', 'Tailwind CSS'],
        challenge:
          'Operational transformation servers introduced locking bugs and out-of-order edits when multiple students edited recursion trees on spotty hostel Wi-Fi.',
        architecture:
          'Replaced central edit locks with Yjs state vectors over WebSockets + IndexedDB local persistence so offline edits merge deterministically upon reconnection.',
        highlights: [
          'Built sandboxed execution worker isolating infinite loops with a 1500ms watchdog timeout',
          'Added visual recursion call-stack timeline scrubber for teaching peer groups',
          'Zero-layout-shift split pane with accessible keyboard shortcuts for room switching',
        ],
        codeSnippet: {
          filename: 'watchdogWorker.ts',
          language: 'typescript',
          code: `export async function executeWithBudget(source: string, budgetMs = 1500) {
  const worker = new Worker(new URL('./sandbox.worker.ts', import.meta.url));
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      worker.terminate();
      reject(new Error('Execution exceeded 1500ms safety budget'));
    }, budgetMs);

    worker.onmessage = (event) => {
      clearTimeout(timer);
      worker.terminate();
      resolve(event.data);
    };
  });
}`,
        },
        githubUrl: 'https://github.com/example/collab-repl-sync',
        liveUrl: 'https://collab-repl-demo.example.com',
      },
      {
        id: 'logic-forge',
        title: 'LogicForge RISC-V',
        tagline: 'Interactive 5-stage CPU pipeline & hazard visualizer',
        summary:
          'An educational hardware simulation lab built for Computer Organization coursework—stepping through IF, ID, EX, MEM, and WB stages while highlighting data hazards and forwarding paths.',
        category: 'Hardware & Edge',
        diagramKind: 'circuit',
        accentHex: '#F59E0B',
        year: '2025',
        semester: 'Sem III',
        status: 'Coursework Capstone',
        metrics: [
          { label: 'Instructions', value: 'RV32I Subset' },
          { label: 'Clock Speed', value: '1–60 Hz' },
          { label: 'Lab Adoption', value: '90+ Peers' },
        ],
        techStack: ['TypeScript', 'SVG/Canvas', 'GSAP', 'Vite', 'Vitest'],
        challenge:
          'Static textbook diagrams make pipeline stalls, load-use hazards, and branch flushes difficult to trace across overlapping clock cycles.',
        architecture:
          'Designed an immutable per-cycle pipeline snapshot engine paired with a declarative SVG datapath renderer, enabling instant backward stepping and hazard path illumination.',
        highlights: [
          'Supports forwarding unit toggle (EX-to-EX, MEM-to-EX) to compare CPI impact live',
          'Includes 40+ unit tests verifying branch prediction flush and stall insertion invariants',
          'Exportable cycle trace tables for lab report verification',
        ],
        codeSnippet: {
          filename: 'hazardDetector.ts',
          language: 'typescript',
          code: `export function needsLoadUseStall(idEx: PipelineLatch, ifId: DecodedInst): boolean {
  if (!idEx.memRead || idEx.rd === 0) return false;
  return idEx.rd === ifId.rs1 || idEx.rd === ifId.rs2;
}`,
        },
        githubUrl: 'https://github.com/example/logic-forge-riscv',
      },
      {
        id: 'nav-campus',
        title: 'NavCampus PWA',
        tagline: 'Offline-first campus shuttle schedule & academic locator',
        summary:
          'Progressive Web App helping students find live shuttle windows, lecture hall coordinates, and exam schedules even inside zero-signal concrete academic blocks.',
        category: 'Full-Stack',
        diagramKind: 'transit',
        accentHex: '#10B981',
        year: '2025',
        semester: 'Sem II',
        status: 'Deployed',
        metrics: [
          { label: 'Cold Boot', value: '38 ms' },
          { label: 'Offline Hit', value: '100%' },
          { label: 'Bundle Size', value: '42 KB gz' },
        ],
        techStack: ['React', 'Service Workers', 'IndexedDB', 'Tailwind CSS', 'Playwright'],
        challenge:
          'Existing campus portals required 4MB downloads and timed out inside basement laboratories where cellular reception dropped completely.',
        architecture:
          'Implemented stale-while-revalidate Service Worker caching with pre-indexed timetable lookup tables stored in IndexedDB and instant fuzzy search.',
        highlights: [
          'Achieved sub-40ms repeat load times on budget Android handsets',
          'Built accessible high-contrast timetable cards tested with keyboard and screen readers',
          'Automated E2E offline-mode simulation suite using Playwright network interception',
        ],
        codeSnippet: {
          filename: 'scheduleCache.ts',
          language: 'typescript',
          code: `export async function queryNextShuttle(routeId: string, nowMinutes: number) {
  const departures = await getCachedRouteTimes(routeId);
  return departures.find((dep) => dep.minutesFromMidnight >= nowMinutes) ?? departures[0];
}`,
        },
        githubUrl: 'https://github.com/example/nav-campus-pwa',
        liveUrl: 'https://nav-campus-demo.example.com',
      },
    ],
  },

  skillsSection: {
    eyebrow: '03 / TECHNICAL MATRIX',
    title: 'Core languages, frameworks, and systems fundamentals.',
    subtitle:
      'Select any category or click a skill to highlight which engineering projects apply it in practice.',
    categories: [
      {
        id: 'languages',
        label: 'Languages',
        description: 'Strongly typed application languages and memory-level systems programming.',
      },
      {
        id: 'frontend',
        label: 'Frontend & 3D',
        description: 'GPU-composited motion systems, WebGL graphics, and accessible UI engineering.',
      },
      {
        id: 'systems',
        label: 'Backend & Systems',
        description: 'Real-time transport protocols, REST/WebSocket APIs, and database design.',
      },
      {
        id: 'tooling',
        label: 'CS Core & Tooling',
        description: 'Academic computer science foundations, embedded hardware, and automated QA.',
      },
    ],
    items: [
      {
        id: 'ts',
        name: 'TypeScript',
        category: 'languages',
        proficiency: 90,
        levelLabel: 'Core',
        experienceNote: 'Strict type modeling across React apps, WebGL engines & Node services',
        projectIds: ['pulse-edge', 'collab-repl', 'logic-forge'],
      },
      {
        id: 'cpp',
        name: 'C / C++',
        category: 'languages',
        proficiency: 86,
        levelLabel: 'Core',
        experienceNote: 'DSA, competitive programming & ESP32 firmware pipelines',
        projectIds: ['pulse-edge'],
      },
      {
        id: 'python',
        name: 'Python',
        category: 'languages',
        proficiency: 84,
        levelLabel: 'Core',
        experienceNote: 'FastAPI services, telemetry analytics & automation scripts',
        projectIds: ['pulse-edge'],
      },
      {
        id: 'sql',
        name: 'SQL / PostgreSQL',
        category: 'languages',
        proficiency: 76,
        levelLabel: 'Proficient',
        experienceNote: 'Relational schema normalization, indexing & DBMS coursework',
        projectIds: ['collab-repl'],
      },
      {
        id: 'react',
        name: 'React 19',
        category: 'frontend',
        proficiency: 92,
        levelLabel: 'Core',
        experienceNote: 'Modular hooks, suspense boundaries & zero-CLS architectures',
        projectIds: ['collab-repl', 'nav-campus', 'pulse-edge'],
      },
      {
        id: 'threejs',
        name: 'Three.js / WebGL',
        category: 'frontend',
        proficiency: 82,
        levelLabel: 'Proficient',
        experienceNote: 'Custom scene engines, instanced particles & scroll choreography',
        projectIds: ['pulse-edge'],
      },
      {
        id: 'motion',
        name: 'GSAP & Framer Motion',
        category: 'frontend',
        proficiency: 88,
        levelLabel: 'Core',
        experienceNote: '60fps ScrollTrigger timelines, spring physics & layout transitions',
        projectIds: ['logic-forge', 'collab-repl'],
      },
      {
        id: 'tailwind',
        name: 'Tailwind CSS',
        category: 'frontend',
        proficiency: 91,
        levelLabel: 'Core',
        experienceNote: 'Design tokens, responsive grids & accessible dark/light theming',
        projectIds: ['collab-repl', 'nav-campus'],
      },
      {
        id: 'node',
        name: 'Node.js & WebSockets',
        category: 'systems',
        proficiency: 83,
        levelLabel: 'Proficient',
        experienceNote: 'Binary packet relays, CRDT sync servers & worker pools',
        projectIds: ['pulse-edge', 'collab-repl'],
      },
      {
        id: 'fastapi',
        name: 'FastAPI',
        category: 'systems',
        proficiency: 78,
        levelLabel: 'Proficient',
        experienceNote: 'Async Python endpoints & Pydantic schema validation',
        projectIds: ['pulse-edge'],
      },
      {
        id: 'pwa',
        name: 'Service Workers / IndexedDB',
        category: 'systems',
        proficiency: 80,
        levelLabel: 'Proficient',
        experienceNote: 'Offline-first caching strategies & client storage indexes',
        projectIds: ['nav-campus'],
      },
      {
        id: 'linux-git',
        name: 'Linux, Git & Docker',
        category: 'systems',
        proficiency: 85,
        levelLabel: 'Core',
        experienceNote: 'Shell workflows, clean branching, containerized dev environments',
        projectIds: ['pulse-edge', 'collab-repl'],
      },
      {
        id: 'dsa-core',
        name: 'Data Structures & Algorithms',
        category: 'tooling',
        proficiency: 89,
        levelLabel: 'Core',
        experienceNote: 'Graphs, trees, DP & amortized complexity analysis (340+ solved)',
        projectIds: ['collab-repl', 'nav-campus'],
      },
      {
        id: 'coa-riscv',
        name: 'Computer Architecture & Digital Logic',
        category: 'tooling',
        proficiency: 84,
        levelLabel: 'Proficient',
        experienceNote: 'RISC-V pipelining, FSMs, cache locality & hazard mitigation',
        projectIds: ['logic-forge'],
      },
      {
        id: 'embedded',
        name: 'ESP32 / Hardware Telemetry',
        category: 'tooling',
        proficiency: 75,
        levelLabel: 'Exploring',
        experienceNote: 'I2C/SPI sensor interfacing, PWM & binary serial/Wi-Fi telemetry',
        projectIds: ['pulse-edge'],
      },
      {
        id: 'testing',
        name: 'Vitest & Playwright QA',
        category: 'tooling',
        proficiency: 81,
        levelLabel: 'Proficient',
        experienceNote: 'Unit assertions, accessibility checks & cross-browser E2E suites',
        projectIds: ['logic-forge', 'nav-campus'],
      },
    ],
  },

  educationSection: {
    eyebrow: '04 / ACADEMIC TIMELINE',
    title: 'Structured engineering progression from foundations to systems depth.',
    subtitle:
      'Tracking semester milestones, core CS laboratories, and self-directed technical initiatives.',
    milestones: [
      {
        id: 'btech-y2',
        period: '2025 – Present (Sem III–IV)',
        title: 'B.Tech in Computer Science & Engineering — Year 2',
        institution: 'National Institute of Technology (Demo Campus)',
        location: 'Bengaluru, India',
        badge: 'CURRENT · YEAR II',
        scoreLabel: 'CGPA: 9.14 / 10.0',
        description:
          'Diving deep into systems architecture, algorithms, operating systems, and database internals while leading web tooling initiatives in the campus ACM/IEEE technical chapter.',
        highlights: [
          'Built LogicForge RISC-V visualizer adopted by 90+ peers during COA laboratory sessions',
          'Finalist at Inter-NIT Hardware-Software Integration Hackathon with PulseEdge',
          'Mentoring 1st-year cohort in C++ fundamentals and Git workflows',
        ],
        coursework: [
          'Operating Systems',
          'Database Management Systems',
          'Computer Organization & Architecture',
          'Design & Analysis of Algorithms',
        ],
        isCurrent: true,
      },
      {
        id: 'btech-y1',
        period: '2024 – 2025 (Sem I–II)',
        title: 'B.Tech Engineering Foundations — Year 1',
        institution: 'National Institute of Technology (Demo Campus)',
        location: 'Bengaluru, India',
        badge: 'COMPLETED · YEAR I',
        scoreLabel: 'SGPA: 9.21 / 10.0',
        description:
          'Completed foundational engineering mathematics, C programming, digital logic design, and object-oriented software engineering while shipping my first campus utility PWA.',
        highlights: [
          'Top 5% score in Programming & Data Structures and Discrete Mathematics',
          'Shipped NavCampus offline timetable PWA serving 1,200+ daily lookups',
          'Joined Robotics & Embedded Systems student SIG',
        ],
        coursework: [
          'Programming in C & C++',
          'Discrete Mathematics',
          'Digital Logic Design',
          'Linear Algebra & Calculus',
        ],
      },
      {
        id: 'class-12',
        period: '2022 – 2024',
        title: 'Senior Secondary (Class XII — Physics, Chemistry, Mathematics & CS)',
        institution: 'Delhi Public School (Placeholder Senior Secondary)',
        location: 'Bengaluru, India',
        badge: 'HONORS · 96.4%',
        scoreLabel: 'Aggregate: 96.4% · CS: 99/100',
        description:
          'Focused on analytical mathematics, electromagnetism, and Python/SQL fundamentals, earning top percentile national engineering entrance rank.',
        highlights: [
          '99/100 in Computer Science (Python file systems & relational SQL)',
          'Developed an automated physics pendulum tracker using OpenCV for science exhibition',
        ],
        coursework: ['Calculus & Vectors', 'Python & SQL', 'Electromagnetism', 'Mechanics'],
      },
    ],
  },

  contactSection: {
    eyebrow: '05 / INITIATE CONTACT',
    title: 'Available for Summer 2027 internships, open-source sprints, and technical collaboration.',
    subtitle:
      'Send a structured message below or copy my direct engineering address. Every inquiry gets a thoughtful response within 24 hours.',
    responseTime: 'Typical reply < 24 hours',
    preferredRoles: [
      'Software Engineering Intern',
      'Frontend / 3D Web Intern',
      'Systems & Embedded Tooling',
    ],
    socials: [
      {
        id: 'github',
        label: 'GitHub',
        handle: '@aaravmehta-dev',
        url: 'https://github.com/example',
      },
      {
        id: 'linkedin',
        label: 'LinkedIn',
        handle: 'in/aarav-mehta-cse',
        url: 'https://linkedin.com/in/example',
      },
      {
        id: 'leetcode',
        label: 'LeetCode',
        handle: 'lc/aarav_systems',
        url: 'https://leetcode.com/example',
      },
      {
        id: 'twitter',
        label: 'X / Twitter',
        handle: '@aarav_builds',
        url: 'https://x.com/example',
      },
    ],
  },
};
