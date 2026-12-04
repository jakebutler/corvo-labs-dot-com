/**
 * Project data for the Projects page and the sample diagnostic route.
 * Server-safe module (no client hooks) so both server shells and the
 * client island can import it.
 *
 * KNOWN COPY DEBT (flagged, deliberate): the Corvo Airlock, Pithy Jaunt and
 * Hot Sauce entries are legacy "Coming Soon" placeholders and the stats
 * section carries unsupported aggregate claims ("200% Average ROI"). The
 * commercial-pages PR replaces these with the approved Direction A copy —
 * real work only, consistent counts, no coming-soon empties.
 */

export type Project = {
  id: number
  title: string
  category: string
  client: string
  location: string
  duration: string
  challenge: string
  solution: string
  process: string[]
  results: string[]
  technologies: string[]
  image: string
}

export const projectCategories = [
  { id: 'all', label: 'All Projects' },
  { id: 'clinical', label: 'Clinical Applications' },
  { id: 'administrative', label: 'Administrative Automation' },
  { id: 'patient', label: 'Patient Engagement' },
  { id: 'analytics', label: 'Data Analytics' },
  { id: 'ai-tools', label: 'AI Tools' },
] as const

export const projects: Project[] = [
  {
    id: 7,
    title: 'lower dB',
    category: 'ai-tools',
    client: 'thelowerdb.com',
    location: 'United States',
    duration: 'Ongoing',
    challenge: 'People researching GLP-1 medications face a landscape polluted by affiliate-driven content, sponsored rankings, and sensationalized reporting. Finding factual, evidence-backed information without sales pressure is nearly impossible, leaving patients to navigate complex medical decisions through noise rather than signal.',
    solution: "Built a patient-first GLP-1 intelligence desk that combines independent editorial journalism with a multi-agent AI research and writing platform. The name references both 'decibels' (lowering the noise) and the reduction in 'food noise' that GLP-1 patients describe. No sponsored content, no affiliate rankings, no conversion framing—just rigorous, sourced journalism.",
    process: [
      'Designed 11-agent pipeline: Research Planner, Source Collector, Claims Analyst, Gap-Fill Search, Outline Architect, Writer, Editor, Humanizer, Fact Checker, SEO Packager, and CMS Bridge',
      'Implemented multi-LLM orchestration across Claude Sonnet 4.6, DeepSeek v3.1, GPT-4.1-mini, and GLM-5-Turbo for specialized tasks',
      'Built risk-routing system for high-stakes medical content requiring stricter editorial review',
      'Integrated Firecrawl for source collection and Tavily for gap-fill research enrichment',
      'Engineered human-in-the-loop approval gates with full artifact transparency',
    ],
    results: [
      '17+ telehealth provider dossiers with neutral, sourced profiles',
      '25-article editorial slate covering drugs, providers, costs, side effects, research, and policy',
      'Full fact-check pipeline with FDA labels, peer-reviewed literature, and government guidance as source hierarchy',
      'Sub-$2 per article production cost with complete audit trail',
    ],
    technologies: [
      'Next.js 16 App Router',
      'Convex (reactive backend)',
      'Trigger.dev (durable workflows)',
      'Claude Sonnet 4.6 / DeepSeek v3.1 / GPT-4.1-mini',
      'Arize Phoenix (observability)',
      'Clerk Auth',
    ],
    image: '/images/lower-db.jpg',
  },
  {
    id: 1,
    title: 'Kinisi',
    category: 'patient',
    client: 'Kinisi Health',
    location: 'San Francisco, CA',
    duration: '12 weeks',
    challenge: 'Generic fitness apps fail to safely accommodate users with medical conditions, injuries, or specific time constraints, leading to low adherence and increased risk of re-injury.',
    solution: "Built a clinical-grade AI training companion that conducts a dynamic medical intake to generate fully personalized safe workout plans, integrating directly with users' calendars for accountability.",
    process: [
      'Designed clinical safety conversational protocol',
      'Implemented Gemini 2.0-powered generation engine',
      'Integrated WorkOS for secure enterprise authentication',
      'Built real-time Google Calendar scheduling sync',
      'Engineered reactive mobile-first interface',
    ],
    results: [
      'Reduced program generation time to under 30 seconds',
      '100% compliance with user medical constraints',
      'Seamless integration with Google Calendar API',
      'Zero-latency interactive chat experience',
    ],
    technologies: [
      'Next.js App Router',
      'Gemini 2.0 Flash',
      'WorkOS AuthKit',
      'PostHog Analytics',
      'Google Calendar API',
    ],
    image: '/images/kinisi-dashboard.jpg',
  },
  {
    id: 6,
    title: 'Primal Marc',
    category: 'ai-tools',
    client: 'Primal Marc',
    location: 'San Francisco, CA',
    duration: '2 weeks',
    challenge: 'Content creators struggle to transform rough ideas into professional blog posts. Traditional writing tools lack structured workflows for research, citation management, and maintaining consistent voice across different blog types, leading to time-consuming manual processes and inconsistent quality.',
    solution: 'Built an AI-powered blog writing application that orchestrates five specialized AI agents through a human-in-the-loop workflow. The system transforms rough ideas into professional blog posts by guiding users through structured stages: voice selection, thesis refinement, automated research with quality scoring, draft generation, and SEO optimization. The platform supports five distinct blog types with tailored workflows, automatically generating citations, SEO metadata, and social media posts.',
    process: [
      'Designed five specialized AI agent architecture using LangChain.js for orchestration',
      'Built workflow orchestrator with state persistence and human approval checkpoints',
      'Integrated Perplexity API with quality scoring and Exa.ai fallback for research validation',
      'Engineered secure API key management with client-side encryption for multiple LLM providers',
      'Developed responsive Next.js application with real-time state management and markdown export',
    ],
    results: [
      'Reduced blog creation time from hours to minutes with automated research and drafting',
      '100% research-backed content through integrated Perplexity API with quality-scored validation',
      'Seamless human-in-the-loop approvals at five critical checkpoints ensuring content quality',
      'Multi-format export with markdown downloads including citations, SEO metadata, and social posts',
    ],
    technologies: [
      'Next.js 14',
      'LangChain.js',
      'Perplexity API',
      'Clerk Authentication',
      'NeonDB',
    ],
    image: '/images/primal-marc.jpg',
  },
  {
    id: 2,
    title: 'CalPal Nutrition Calculator',
    category: 'clinical',
    client: 'Corvo Labs Product',
    location: 'United States',
    duration: '8 weeks',
    challenge: 'Nutrition professionals were losing 15-20 minutes per day switching between browser tabs, re-entering patient data, and manually transferring calculation results back to their documentation. This workflow friction compounded across 15-20 client encounters daily, reducing productivity and increasing the risk of data entry errors during critical patient consultations.',
    solution: 'Developed a Chrome extension that delivers instant, professional-grade nutrition calculations directly within the browser workflow. CalPal provides BMR, TDEE, and macro calculations using multiple IBW formulas (Hamwi, Devine, Adjusted) in a clean 800x600px popup interface. The extension eliminates tab-switching and context loss, allowing dietitians to access accurate calculations with one click while maintaining focus on their primary work.',
    process: [
      'Conducted user research with licensed Registered Dietitians to identify workflow pain points',
      'Designed dual-calculator interface (Protein Range and Macros) with real-time calculations',
      'Implemented clinically validated formulas (Harris-Benedict BMR, multiple IBW methods)',
      'Built Chrome extension with React and modern UI components for seamless integration',
      'Tested with practicing dietitians and refined interface based on clinical workflow feedback',
    ],
    results: [
      'Eliminates tab-switching and saves 15-20 minutes per day per practitioner',
      'Reduces calculation time from 2-3 minutes to 10-15 seconds per patient',
      'Eliminates manual data re-entry, reducing transcription error risk to zero',
      'Supports multiple IBW formulas with frame adjustments for clinical flexibility',
      'Zero setup time—calculations available immediately after installation',
    ],
    technologies: [
      'Chrome Extension (Manifest V3)',
      'React & TypeScript',
      'Real-time Calculation Engine',
      'Clinical Formula Library',
    ],
    image: '/images/calpal-nutrition-calculator.jpg',
  },
  {
    id: 3,
    title: 'Corvo Airlock',
    category: 'clinical',
    client: 'Coming Soon',
    location: 'Remote',
    duration: 'TBD',
    challenge: 'Project details coming soon. This innovative healthcare solution will address critical challenges in clinical workflow automation.',
    solution: "We're currently developing an exciting new platform that will transform how healthcare professionals manage their daily workflows. Full details and implementation specifics will be available very soon.",
    process: [
      'Project requirements gathering and stakeholder interviews',
      'Technical architecture design and planning',
      'User experience research and prototyping',
      'Development and implementation phases',
      'Testing and quality assurance processes',
    ],
    results: [
      'Anticipated to significantly improve workflow efficiency',
      'Expected to reduce administrative burden on clinical staff',
      'Projected to enhance patient care delivery',
      'More detailed metrics and outcomes coming soon',
      'Implementation results will be shared post-launch',
    ],
    technologies: [
      'Technology stack to be announced',
      'Modern web framework',
      'Cloud-native architecture',
      'Security-first design principles',
    ],
    image: '/images/corvo-airlock-coming-soon.jpg',
  },
  {
    id: 4,
    title: 'Pithy Jaunt',
    category: 'patient',
    client: 'Coming Soon',
    location: 'Remote',
    duration: 'TBD',
    challenge: 'Project details coming soon. This patient engagement solution will focus on improving health outcomes through innovative technology and user-centered design.',
    solution: "We're crafting a unique digital experience that will transform how patients interact with healthcare services. The complete solution overview and technical details will be revealed shortly.",
    process: [
      'User research and persona development',
      'Competitive analysis and market research',
      'Product strategy and roadmap planning',
      'Design thinking and rapid prototyping',
      'Agile development and iterative testing',
    ],
    results: [
      'Expected to improve patient engagement metrics',
      'Anticipated to enhance user satisfaction scores',
      'Projected to increase treatment adherence',
      'Detailed performance metrics pending',
      'Results will be measured against industry benchmarks',
    ],
    technologies: [
      'Technology stack to be determined',
      'Mobile-first responsive design',
      'API-first architecture',
      'Analytics and measurement tools',
    ],
    image: '/images/pithy-jaunt-coming-soon.jpg',
  },
  {
    id: 5,
    title: 'Hot Sauce',
    category: 'administrative',
    client: 'Coming Soon',
    location: 'Remote',
    duration: 'TBD',
    challenge: 'Project details coming soon. This administrative automation platform will streamline complex healthcare operations and improve organizational efficiency.',
    solution: "We're developing a comprehensive solution that will revolutionize administrative workflows in healthcare settings. Full project details and technical specifications will be available soon.",
    process: [
      'Stakeholder requirement gathering',
      'Business process mapping and optimization',
      'System architecture and integration planning',
      'Development and testing cycles',
      'Deployment and change management',
    ],
    results: [
      'Expected to reduce administrative overhead significantly',
      'Anticipated to improve operational efficiency',
      'Projected to enhance staff productivity',
      'ROI calculations and metrics pending',
      'Detailed impact assessment to follow',
    ],
    technologies: [
      'Enterprise-grade platform technologies',
      'Integration with existing healthcare systems',
      'Robust security and compliance features',
      'Scalable cloud infrastructure',
    ],
    image: '/images/hot-sauce-coming-soon.jpg',
  },
]
