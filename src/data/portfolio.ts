export type DocCategory = 'work' | 'leadership';

export interface DocumentationArtifact {
  label: string;
  caption: string;
  kind: 'screenshot' | 'diagram' | 'log';
  status: string;
}

export interface PortfolioEntry {
  id: string;
  category: DocCategory;
  code: string;
  title: string;
  organizationOrStack: string;
  period: string;
  location: string;
  metricBadge: string;
  shortSummary: string;
  stackTags: string[];
  highlights: string[];
  documentationSections: {
    heading: string;
    body: string;
  }[];
  artifacts: DocumentationArtifact[];
  placeholderNote: string;
}

export const PROFILE = {
  name: 'Mohammad Avirza Radyatanza',
  wordmark: '> AVIRZA_',
  location: 'Yogyakarta, Indonesia',
  phone: '+62 812-1573-3320',
  email: 'avirzaradyatanza@gmail.com',
  ugmEmail: 'mohammadavirzaradyatanza@mail.ugm.ac.id',
  education: [
    {
      degree: 'Diploma IV Teknologi Rekayasa Perangkat Lunak',
      institution: 'Universitas Gadjah Mada',
      period: '2024–Present',
      location: 'Yogyakarta, Indonesia',
    },
    {
      degree: 'SMA — Peminatan MIPA',
      institution: 'SMA Negeri 1 Semarang',
      period: '2021–2024',
      location: 'Semarang, Indonesia',
    },
  ],
  technicalSkills: [
    'JavaScript',
    'PHP',
    'Laravel',
    'Vue.js',
    'Docker',
    'Git',
    'GitHub Actions',
    'Unity',
    'Unreal Engine 5',
    'Web Dev',
    'Game Dev',
    'Machine Learning',
  ],
  professionalSkills: [
    'Organizational Leadership',
    'Project Coordination',
    'Stakeholder Communication',
    'HR Development',
    'Recruitment & Training',
    'Event Operations',
    'Fundraising',
    'Public Speaking',
    'Problem Solving',
  ],
  languages: 'Bahasa Indonesia (Native) · English (Intermediate)',
} as const;

export const WORK_ENTRIES: PortfolioEntry[] = [
  {
    id: 'elibrary-brida',
    category: 'work',
    code: 'WRK_01',
    title: 'eLibrary BRIDA Prototype',
    organizationOrStack: 'Vue.js · Laravel · 6 Role Access',
    period: '2025–2026',
    location: 'Yogyakarta, Indonesia',
    metricBadge: '6 USER ROLES',
    shortSummary:
      'Multi-role digital library prototype built with Vue.js and Laravel supporting document discovery, upload, review, and role-based access.',
    stackTags: ['Vue.js', 'Laravel', 'PHP', 'RBAC', 'Document Workflow'],
    highlights: [
      'Designed and implemented 6 distinct user categories with tailored permissions.',
      'Built document search, download request submission, and document upload pipelines.',
      'Implemented editorial review states and user access administration workflows.',
    ],
    documentationSections: [
      {
        heading: 'System Architecture',
        body: 'Built as a decoupled Vue.js frontend paired with a Laravel REST backend. Access control separates six user roles across submission, moderation review, download approval, and administrative governance.',
      },
      {
        heading: 'Core User Flows',
        body: 'Readers search indexed documents and submit tracked download requests; contributors upload manuscripts into a review queue; reviewers approve or return submissions before publication.',
      },
      {
        heading: 'Engineering Decisions',
        body: 'Role permissions are enforced at both API middleware and Vue route/component boundaries so restricted actions stay inaccessible even on direct requests.',
      },
    ],
    artifacts: [
      {
        label: 'SCREENSHOT_01 // ROLE MATRIX & DASHBOARD',
        caption: 'Placeholder frame for Vue.js multi-role dashboard capture and permission table.',
        kind: 'screenshot',
        status: 'PLACEHOLDER // READY FOR CAPTURE',
      },
      {
        label: 'SCREENSHOT_02 // DOCUMENT REVIEW QUEUE',
        caption: 'Placeholder frame for upload -> review -> publish workflow states.',
        kind: 'diagram',
        status: 'PLACEHOLDER // READY FOR CAPTURE',
      },
    ],
    placeholderNote:
      'Documentation structure is seeded from CV facts; drop real UI screenshots, ERDs, or demo links here later.',
  },
  {
    id: 'project-tracker',
    category: 'work',
    code: 'WRK_02',
    title: 'Project Tracker Web App',
    organizationOrStack: 'Web App · Academic Engineering',
    period: '2025–2026',
    location: 'Yogyakarta, Indonesia',
    metricBadge: 'TASK + PROGRESS',
    shortSummary:
      'Academic web application for task management, milestone progress tracking, and team project coordination.',
    stackTags: ['JavaScript', 'Web App', 'Task Tracking', 'Coordination'],
    highlights: [
      'Centralized task assignment, deadline visibility, and milestone status monitoring.',
      'Built to streamline project coordination across academic engineering teammates.',
    ],
    documentationSections: [
      {
        heading: 'Problem & Scope',
        body: 'Academic software teams needed a unified surface to break milestones into assignable tasks and verify delivery progress without scattered chat threads.',
      },
      {
        heading: 'Workflow Implementation',
        body: 'Implemented task state transitions, progress rollups per deliverable, and shared coordination views designed for quick daily check-ins.',
      },
    ],
    artifacts: [
      {
        label: 'SCREENSHOT_01 // TASK BOARD & PROGRESS TRACKER',
        caption: 'Placeholder frame for board layout, status filters, and progress metrics.',
        kind: 'screenshot',
        status: 'PLACEHOLDER // READY FOR CAPTURE',
      },
      {
        label: 'LOG_02 // MILESTONE COORDINATION FLOW',
        caption: 'Placeholder frame for team coordination view and status transitions.',
        kind: 'log',
        status: 'PLACEHOLDER // READY FOR CAPTURE',
      },
    ],
    placeholderNote:
      'Documentation placeholder ready for live UI screenshots, repo link, and architecture notes.',
  },
  {
    id: 'balap-liar-ue5',
    category: 'work',
    code: 'WRK_03',
    title: 'Balap Liar Game Prototype',
    organizationOrStack: 'Unreal Engine 5 · Blueprint',
    period: '2025–2026',
    location: 'Yogyakarta, Indonesia',
    metricBadge: 'UE5 + BLUEPRINT',
    shortSummary:
      '3D racing game prototype built in Unreal Engine 5 and Blueprint with vehicle physics, AI rivals, HUD, camera rig, and power-ups.',
    stackTags: ['Unreal Engine 5', 'Blueprint', 'Vehicle Physics', 'Game AI', 'HUD'],
    highlights: [
      'Engineered responsive vehicle handling, suspension/physics tuning, and dynamic chase camera.',
      'Built race HUD telemetry, rival AI pathing/racing behavior, and interactive power-up pickups.',
    ],
    documentationSections: [
      {
        heading: 'Gameplay Systems',
        body: 'Implemented modular Blueprint actors covering player vehicle controls, camera spring-arm responsiveness at speed, and real-time speedometer/lap HUD overlays.',
      },
      {
        heading: 'AI & Power-Up Mechanics',
        body: 'Added AI opponents following track splines with obstacle avoidance plus triggered power-up modifiers affecting boost and race pacing.',
      },
    ],
    artifacts: [
      {
        label: 'CAPTURE_01 // VEHICLE HUD & CAMERA VIEW',
        caption: 'Placeholder frame for UE5 in-engine viewport screenshot or gameplay clip.',
        kind: 'screenshot',
        status: 'PLACEHOLDER // READY FOR CAPTURE',
      },
      {
        label: 'GRAPH_02 // BLUEPRINT VEHICLE & AI LOGIC',
        caption: 'Placeholder frame for Blueprint node graph of physics and power-up triggers.',
        kind: 'diagram',
        status: 'PLACEHOLDER // READY FOR CAPTURE',
      },
    ],
    placeholderNote:
      'Documentation placeholder ready for Unreal Engine 5 viewport captures and gameplay video frames.',
  },
  {
    id: 'text-classification-ml',
    category: 'work',
    code: 'WRK_04',
    title: 'Text Classification ML Model',
    organizationOrStack: 'Machine Learning · 5,572 Kaggle Messages',
    period: '2025–2026',
    location: 'Yogyakarta, Indonesia',
    metricBadge: '98.31% ACCURACY',
    shortSummary:
      'Trained and evaluated Multinomial Naive Bayes and Linear SVM models on 5,572 Kaggle messages, reaching 98.31% accuracy with Linear SVM.',
    stackTags: ['Machine Learning', 'Linear SVM', 'Naive Bayes', 'NLP Evaluation'],
    highlights: [
      'Processed and vectorized a 5,572-message Kaggle text classification dataset.',
      'Benchmarked Multinomial Naive Bayes against Linear Support Vector Machine (SVM).',
      'Achieved highest evaluation accuracy of 98.31% using Linear SVM.',
    ],
    documentationSections: [
      {
        heading: 'Experiment Design',
        body: 'Evaluated two classic supervised text classifiers—Multinomial Naive Bayes and Linear SVM—under consistent preprocessing and train/test splits on 5,572 labeled messages.',
      },
      {
        heading: 'Benchmark Result',
        body: 'Linear SVM outperformed Multinomial Naive Bayes on high-dimensional sparse text features, reaching 98.31% test accuracy.',
      },
    ],
    artifacts: [
      {
        label: 'METRIC_01 // CONFUSION MATRIX & BENCHMARK',
        caption: 'Placeholder frame for precision/recall comparison between NB and Linear SVM.',
        kind: 'diagram',
        status: 'PLACEHOLDER // READY FOR CAPTURE',
      },
      {
        label: 'LOG_02 // EVALUATION RUN OUTPUT',
        caption: 'Placeholder frame for notebook output and feature tokenization notes.',
        kind: 'log',
        status: 'PLACEHOLDER // READY FOR CAPTURE',
      },
    ],
    placeholderNote:
      'Documentation placeholder ready for confusion matrix plots and notebook link.',
  },
  {
    id: 'laravel-ghcr-cicd',
    category: 'work',
    code: 'WRK_05',
    title: 'Laravel Docker & GHCR CI/CD',
    organizationOrStack: 'Docker · GitHub Actions · GHCR',
    period: '2025–2026',
    location: 'Yogyakarta, Indonesia',
    metricBadge: 'NON-ROOT + HEALTHCHECK',
    shortSummary:
      'Automated multi-stage Docker build and GitHub Actions deployment pipeline publishing hardened Laravel images to GHCR.',
    stackTags: ['Docker', 'GitHub Actions', 'GHCR', 'Laravel', 'DevSecOps'],
    highlights: [
      'Authored multi-stage Dockerfile separating build dependencies from lean runtime layers.',
      'Hardened runtime with non-root user execution and container health checks.',
      'Configured GitHub Actions CI/CD to build, tag, and push images to GitHub Container Registry.',
    ],
    documentationSections: [
      {
        heading: 'Multi-Stage Container Hardening',
        body: 'Separated composer/asset build stages from the production PHP/Laravel runtime image to reduce attack surface and image size, enforcing non-root execution.',
      },
      {
        heading: 'Automated GHCR Publishing',
        body: 'GitHub Actions triggers on repository updates, validates container health check readiness, and publishes immutable images directly to GHCR.',
      },
    ],
    artifacts: [
      {
        label: 'PIPELINE_01 // GITHUB ACTIONS -> GHCR',
        caption: 'Placeholder frame for workflow YAML run log and GHCR package tag view.',
        kind: 'log',
        status: 'PLACEHOLDER // READY FOR CAPTURE',
      },
      {
        label: 'ARCH_02 // MULTI-STAGE DOCKERFILE LAYERS',
        caption: 'Placeholder frame for builder vs non-root runtime stage diagram.',
        kind: 'diagram',
        status: 'PLACEHOLDER // READY FOR CAPTURE',
      },
    ],
    placeholderNote:
      'Documentation placeholder ready for sanitized Dockerfile snippets and GitHub Actions run captures.',
  },
];

export const LEADERSHIP_ENTRIES: PortfolioEntry[] = [
  {
    id: 'mbugm-ketua-umum',
    category: 'leadership',
    code: 'LDR_01',
    title: 'Chairman · UKM Marching Band UGM',
    organizationOrStack: 'MBUGM · Executive Leadership & HB CUP 2026',
    period: '2026',
    location: 'Yogyakarta, Indonesia',
    metricBadge: '140 HB CUP CREW',
    shortSummary:
      'Leading the 8-person daily executive board across 5 divisions (~30 active committee members) and directing HB CUP 2026 for 140 members.',
    stackTags: ['Executive Board (8)', '5 Divisions', 'HB CUP 2026 (140)', 'Sponsorship', 'Stakeholders'],
    highlights: [
      'Directs daily executive leadership of 8 officers coordinating work programs across 5 divisions (~30 members).',
      'Leads HB CUP 2026 preparation across 140 members (80 performers + 60 officials), covering delegation, planning, stakeholder comms, and logistics.',
      'Coordinates fundraising and sponsorship outreach supporting production and operations for HB CUP 2026.',
    ],
    documentationSections: [
      {
        heading: 'Organizational Governance',
        body: 'Aligns eight daily board members and five operational divisions (~30 core members) around clear milestone calendars, cross-division reviews, and university stakeholder alignment.',
      },
      {
        heading: 'HB CUP 2026 Scale Operations',
        body: 'Structured role distribution, rehearsal/production logistics, and external sponsorship pipelines for 80 players and 60 officials.',
      },
    ],
    artifacts: [
      {
        label: 'DOC_01 // MBUGM 2026 ORG & DIVISION MAP',
        caption: 'Placeholder frame for 5-division structure, board workflow, and timeline.',
        kind: 'diagram',
        status: 'PLACEHOLDER // READY FOR DOCS',
      },
      {
        label: 'PHOTO_02 // HB CUP 2026 PREPARATION',
        caption: 'Placeholder frame for team rehearsal, coordination brief, or event documentation.',
        kind: 'screenshot',
        status: 'PLACEHOLDER // READY FOR PHOTO',
      },
    ],
    placeholderNote:
      'Documentation placeholder ready for HB CUP 2026 operational briefs, photos, and sponsorship impact summary.',
  },
  {
    id: 'mbugm-wakil-komandan',
    category: 'leadership',
    code: 'LDR_02',
    title: 'Deputy Training Commander · MBUGM',
    organizationOrStack: 'UKM Marching Band UGM · Training Operations',
    period: '2025',
    location: 'Yogyakarta, Indonesia',
    metricBadge: '80 MEMBERS · 4 SESSIONS',
    shortSummary:
      'Coordinated 4 structured training sessions for 80 members, monitoring attendance and technical readiness alongside the Training Commander.',
    stackTags: ['80 Members', 'Training Schedule', 'Technical Readiness', 'Evaluation'],
    highlights: [
      'Coordinated 4 full training sessions across 80 unit members.',
      'Monitored attendance consistency and technical readiness through joint schedule management and progress evaluation.',
    ],
    documentationSections: [
      {
        heading: 'Training Execution',
        body: 'Managed session logistics, section readiness check-ins, and post-session technical evaluations for 80 performers together with the Training Commander.',
      },
    ],
    artifacts: [
      {
        label: 'DOC_01 // TRAINING SCHEDULE & READINESS TRACKER',
        caption: 'Placeholder frame for attendance metrics and session breakdown.',
        kind: 'log',
        status: 'PLACEHOLDER // READY FOR DOCS',
      },
    ],
    placeholderNote:
      'Documentation placeholder ready for training logs or rehearsal documentation.',
  },
  {
    id: 'trpl-ketua-angkatan',
    category: 'leadership',
    code: 'LDR_03',
    title: 'Class Representative · TRPL UGM',
    organizationOrStack: 'Teknologi Rekayasa Perangkat Lunak UGM',
    period: '2024–Present',
    location: 'Yogyakarta, Indonesia',
    metricBadge: '110 STUDENTS',
    shortSummary:
      'Representing 110 Software Engineering Technology students per semester as the primary liaison between cohort, faculty, and student association.',
    stackTags: ['110 Cohort', 'Academic Liaison', 'Student Governance', 'UGM TRPL'],
    highlights: [
      'Resolved academic and organizational needs each semester for 110 TRPL students.',
      'Served as primary communication bridge across cohort peers, lecturers, and Himaprodi.',
    ],
    documentationSections: [
      {
        heading: 'Cohort Coordination',
        body: 'Acts as central point of contact for 110 students—consolidating academic feedback, scheduling concerns, and cohort-wide announcements between students, lecturers, and ASSETS.',
      },
    ],
    artifacts: [
      {
        label: 'DOC_01 // COHORT ACADEMIC BRIDGE LOG',
        caption: 'Placeholder frame for cohort initiatives and faculty coordination summary.',
        kind: 'log',
        status: 'PLACEHOLDER // READY FOR DOCS',
      },
    ],
    placeholderNote:
      'Documentation placeholder ready for cohort initiative highlights and milestones.',
  },
  {
    id: 'assets-psdm',
    category: 'leadership',
    code: 'LDR_04',
    title: 'Staff PSDM · ASSETS Himaprodi TRPL',
    organizationOrStack: 'ASSETS · Human Resource Development',
    period: '2024–2025',
    location: 'Yogyakarta, Indonesia',
    metricBadge: '2 PROGRAMS · 110 STUDENTS',
    shortSummary:
      'Supported 2 skill-development, upgrading, and internal community programs serving 110 TRPL students.',
    stackTags: ['HR Development', 'Upgrading', '2 Programs', '110 Students'],
    highlights: [
      'Delivered 2 structured capability-building and upgrading initiatives for 110 students.',
      'Strengthened internal association engagement and peer skill development.',
    ],
    documentationSections: [
      {
        heading: 'Member Growth Initiatives',
        body: 'Planned and executed upgrading workshops and internal cohesion programs tailored to software engineering students across the cohort.',
      },
    ],
    artifacts: [
      {
        label: 'PHOTO_01 // UPGRADING PROGRAM DOCUMENTATION',
        caption: 'Placeholder frame for ASSETS PSDM workshop and internal session photos.',
        kind: 'screenshot',
        status: 'PLACEHOLDER // READY FOR PHOTO',
      },
    ],
    placeholderNote:
      'Documentation placeholder ready for ASSETS PSDM event photos and participant recap.',
  },
  {
    id: 'one-point-hrd',
    category: 'leadership',
    code: 'LDR_05',
    title: 'VP Human Resource Development',
    organizationOrStack: 'One Point Student Company',
    period: '2021–2022',
    location: 'Semarang, Indonesia',
    metricBadge: 'RECRUITMENT + TRAINING',
    shortSummary:
      'Led recruitment, onboarding training, and people management to raise team quality and performance at One Point Student Company.',
    stackTags: ['HR Leadership', 'Recruitment', 'Training', 'Team Performance'],
    highlights: [
      'Owned end-to-end member recruitment and capability onboarding.',
      'Elevated team execution quality through structured training and member support.',
    ],
    documentationSections: [
      {
        heading: 'People Operations',
        body: 'Built recruitment screening criteria, training workshops, and regular team check-ins inside a student-run company structure.',
      },
    ],
    artifacts: [
      {
        label: 'DOC_01 // HR TRAINING & EVALUATION DECK',
        caption: 'Placeholder frame for student company HR framework and team documentation.',
        kind: 'diagram',
        status: 'PLACEHOLDER // READY FOR DOCS',
      },
    ],
    placeholderNote:
      'Documentation placeholder ready for One Point Student Company case summary.',
  },
  {
    id: 'osis-sman1',
    category: 'leadership',
    code: 'LDR_06',
    title: 'OSIS · SMA Negeri 1 Semarang',
    organizationOrStack: 'Character Education Section & Head of the Religious Affairs Section',
    period: '2021–2023',
    location: 'Semarang, Indonesia',
    metricBadge: '415 STUDENTS',
    shortSummary:
      'Delivered character, religious, and social development programming for 415 students across two progressive leadership terms.',
    stackTags: ['415 Students', 'Program Design', 'Social & Character', 'Section Chair'],
    highlights: [
      'Organized school-wide character, religious, and social initiatives reaching 415 students.',
      'Progressed from member of Budi Pekerti Luhur & Akhlak Mulia to Chair of Religious Affairs.',
    ],
    documentationSections: [
      {
        heading: 'Program Leadership',
        body: 'Coordinated committee execution, student participation, and school stakeholder alignment across two academic years.',
      },
    ],
    artifacts: [
      {
        label: 'PHOTO_01 // SCHOOL PROGRAM DOCUMENTATION',
        caption: 'Placeholder frame for OSIS activity documentation across 415 participants.',
        kind: 'screenshot',
        status: 'PLACEHOLDER // READY FOR PHOTO',
      },
    ],
    placeholderNote:
      'Documentation placeholder ready for OSIS program recaps and photos.',
  },
  {
    id: 'ketua-kelas-sman1',
    category: 'leadership',
    code: 'LDR_07',
    title: 'Class President (Grades X–XII)',
    organizationOrStack: 'SMA Negeri 1 Semarang',
    period: '2021–2024',
    location: 'Semarang, Indonesia',
    metricBadge: '41 STUDENTS · 3 YEARS',
    shortSummary:
      'Coordinated 3 class initiatives for 41 students across three full academic years, leading class administration and teacher liaison.',
    stackTags: ['3-Year Term', '41 Students', 'Administration', 'Liaison'],
    highlights: [
      'Re-elected across Grades X, XI, and XII to lead a 41-student class.',
      'Managed 3 class programs and consistent student-faculty communication.',
    ],
    documentationSections: [
      {
        heading: 'Multi-Year Continuity',
        body: 'Sustained trust over three consecutive academic years by keeping class logistics organized and facilitating clear teacher-student communication.',
      },
    ],
    artifacts: [
      {
        label: 'LOG_01 // THREE-YEAR CLASS COORDINATION',
        caption: 'Placeholder frame for class milestone records.',
        kind: 'log',
        status: 'PLACEHOLDER // READY FOR DOCS',
      },
    ],
    placeholderNote:
      'Documentation placeholder ready for class milestone notes.',
  },
  {
    id: 'dekorasi-wisuda',
    category: 'leadership',
    code: 'LDR_08',
    title: 'Head of Decoration · Graduation XII',
    organizationOrStack: 'Panitia Perpisahan & Wisuda XII · SMAN 1 Semarang',
    period: '2024',
    location: 'Semarang, Indonesia',
    metricBadge: '4-MEMBER DESIGN TEAM',
    shortSummary:
      'Directed visual concept and on-site installation within budget and timeline while leading a 4-person design team.',
    stackTags: ['Visual Direction', '4-Person Team', 'Budget Control', 'Installation'],
    highlights: [
      'Led a 4-member design crew from concept sketching through physical stage installation.',
      'Delivered complete event visual environment on budget and ahead of ceremony schedule.',
    ],
    documentationSections: [
      {
        heading: 'Creative Execution',
        body: 'Translated event theme constraints into physical visual staging, material procurement within budget, and coordinated build shifts.',
      },
    ],
    artifacts: [
      {
        label: 'PHOTO_01 // STAGE CONCEPT & INSTALLATION',
        caption: 'Placeholder frame for moodboards and finished graduation stage photos.',
        kind: 'screenshot',
        status: 'PLACEHOLDER // READY FOR PHOTO',
      },
    ],
    placeholderNote:
      'Documentation placeholder ready for stage design sketches and installation photos.',
  },
];

export const ALL_ENTRIES: PortfolioEntry[] = [...WORK_ENTRIES, ...LEADERSHIP_ENTRIES];
