// All site content lives in this file. Edit text here; the layout picks it up.
import type { ModelId } from './models';

export interface CareerRole {
  id: string;
  /** 3D model shown on the stage while this role is on screen (see models.ts). */
  model: ModelId;
  title: string;
  company: string;
  logo?: string;
  location?: string;
  period: string;
  summary: string;
  highlights: string[];
  skills: string[];
  /** Optional certificate image opened from the role. */
  certificate?: string;
}

export interface Certification {
  name: string;
  link?: string;
  issuer?: string;
  issueDate?: string;
  credentialId?: string;
}

export interface Project {
  id: string;
  title: string;
  category: string;
  description: string;
  technologies: string[];
  metrics: string[];
  /** The role this project came from. It is shown inside that role. */
  roleId: string;
}

/**
 * A measured result for the results board. Give `before` and `after` when the
 * source states both values; otherwise give `change` only.
 */
export interface Result {
  id: string;
  label: string;
  roleId: string;
  before?: number;
  after?: number;
  unit?: '%' | 'min';
  /** Whether a lower value is the improvement (downtime, cycle time). */
  lowerIsBetter?: boolean;
  change: string;
}

export interface PortfolioData {
  personal: {
    name: string;
    email: string;
    phone: string;
    linkedin: string;
    title: string;
    tagline: string;
    summary: string;
    resume: string;
    photo: string;
    /** 256 px copy of the photo for small screens. */
    photoSmall: string;
    website: string;
  };
  about: {
    headline: string;
    story: string[];
    highlights: string[];
    values: string[];
  };
  results: Result[];
  expertise: { category: string; skills: string[] }[];
  projects: Project[];
  certifications: Certification[];
  education: { degree: string; school: string; period: string; logo?: string }[];
  roles: CareerRole[];
  siteCredit: { name: string; url: string };
}

export const portfolioData: PortfolioData = {
  personal: {
    name: 'Vishal Shasi',
    email: 'shasi.vishal1996@gmail.com',
    phone: '+1 (929) 436-6130',
    linkedin: 'linkedin.com/in/vishal-shasi',
    title: 'Process Engineer | Manufacturing & Continuous Improvement',
    tagline:
      'Driving safety, quality, and productivity through loss elimination, CQV ownership, and shop-floor coaching.',
    summary:
      'Process Engineer with 5+ years of experience supporting high-volume manufacturing operations through process ownership, CQV (IQ/OQ/PQ), loss elimination, and operator capability building. Proven ability to partner with Operations, Maintenance, Quality, and Supply Chain to commission new equipment, stabilize production, and transition projects into reliable daily execution.',
    resume: '/resume.pdf',
    photo: '/images/profile.webp',
    photoSmall: '/images/profile-256.webp',
    website: 'https://www.vishalshasi.work',
  },
  about: {
    headline: 'Engineering Excellence Through Continuous Improvement',
    story: [
      'With over 5 years of experience across manufacturing, and industrial environments, I specialize in improving production performance through data-driven process improvement and hands-on engineering support. My background spans analytical engineering work and on-site shop-floor leadership, allowing me to bridge the gap between theory and execution.',
      'I have led Lean and continuous improvement initiatives across multiple facilities, supporting equipment commissioning, process stabilization, and operator readiness. My approach is practical and results-focused—grounded in engineering fundamentals, structured problem-solving, and sustainable improvements that deliver measurable gains in safety, quality, and productivity.',
    ],
    highlights: [
      '5+ years engineering experience',
      'Expertise in Lean Manufacturing & CI',
      'Proficient in Power BI, Tableau, MATLAB, Python',
      'Strong background in process validation (IQ/OQ/PQ)',
      'Lean Six Sigma Green Belt',
      'Certified in Tableau & Azure',
    ],
    values: ['Continuous Improvement', 'Data-Driven Decisions', 'Operational Excellence', 'Team Empowerment'],
  },
  results: [
    {
      id: 'downtime',
      label: 'Machine downtime per shift',
      roleId: 'quality-aluminum',
      before: 120,
      after: 48,
      unit: 'min',
      lowerIsBetter: true,
      change: '−60%',
    },
    {
      id: 'oee',
      label: 'Equipment OEE',
      roleId: 'ci-lead-clio',
      before: 65,
      after: 78,
      unit: '%',
      change: '+13 pts',
    },
    {
      id: 'otd',
      label: 'On-time delivery',
      roleId: 'ci-lead-clio',
      before: 78,
      after: 90,
      unit: '%',
      change: '+12 pts',
    },
    { id: 'yield', label: 'Yield across 8 production cells', roleId: 'ci-engineer-bristol', change: '+55%' },
    { id: 'compute', label: 'Gear mesh model computation time', roleId: 'drdo-research', change: '−80%' },
  ],
  expertise: [
    {
      category: 'Process & Manufacturing',
      skills: [
        'Production workflow analysis',
        'SOP and work instructions',
        'PFMEA and risk documentation',
        'CAPA and RCA',
        'Material flow & logistics',
        'Process validation (IQ/OQ/PQ)',
        'Time studies',
        'Equipment & tooling support',
      ],
    },
    {
      category: 'Lean Manufacturing & CI',
      skills: [
        '5S and visual controls',
        'Value stream mapping (VSM)',
        'Changeover documentation',
        'KPI and performance tracking',
        'Kaizen leadership',
        'ISO/IATF documentation',
        'Audit and compliance',
        'Waste elimination',
      ],
    },
    {
      category: 'Design & Analytics',
      skills: [
        'SolidWorks',
        'GD&T',
        'Fixtures and Gauges',
        'Statistical process (Cp/Cpk)',
        'Power BI and Tableau',
        'AutoCAD',
        'Python & MATLAB',
      ],
    },
  ],
  projects: [
    {
      id: 'cnc-commissioning',
      title: 'CNC & Panel Saw Commissioning',
      category: 'Process Validation',
      description:
        'Led end-to-end commissioning and validation of major CNC and Panel saw installations through complete IQ/OQ/PQ protocols, ensuring industry-compliant process control and seamless production integration.',
      technologies: ['IQ/OQ/PQ', 'Process Validation', 'Equipment Commissioning', 'PFMEA'],
      metrics: ['Industry-compliant protocols', 'Zero post-launch defects'],
      roleId: 'production-engineer',
    },
    {
      id: 'yield-improvement',
      title: 'Production Cell Yield Optimization',
      category: 'Lean Manufacturing',
      description:
        'Achieved 55% yield improvement across 8 production cells through targeted Kaizen events, systematic root cause analysis, and implementation of visual management systems.',
      technologies: ['Kaizen', '5S', 'Visual Management', 'Value Stream Mapping'],
      metrics: ['55% yield improvement', '8 cells optimized'],
      roleId: 'ci-engineer-bristol',
    },
    {
      id: 'downtime-reduction',
      title: 'Coil Feed Mechanism Redesign',
      category: 'Process Improvement',
      description:
        'Reduced machine downtime by 60% through complete redesign of coil feeding mechanism, implementing continuous supply standards to eliminate material starvation.',
      technologies: ['Process Redesign', 'Root Cause Analysis', 'Standard Work'],
      metrics: ['60% downtime reduction', '120 to 48 min/shift', 'Sustained performance'],
      roleId: 'quality-aluminum',
    },
    {
      id: 'oee-improvement',
      title: 'OEE & Production Tracking System',
      category: 'Data Analytics',
      description:
        'Developed comprehensive production reporting dashboard enabling data-driven prioritization of top downtime drivers, improving equipment OEE from 65% to 78%.',
      technologies: ['KPI Development', 'TPM', 'Data Analytics', 'Power BI'],
      metrics: ['OEE: 65% → 78%', 'On-time delivery: 78% → 90%', '18% fewer complaints'],
      roleId: 'ci-lead-clio',
    },
    {
      id: 'gear-mesh-research',
      title: 'Gear Mesh Stiffness Modeling',
      category: 'Research & Development',
      description:
        'Developed and validated MATLAB-based analytical models for time-varying gear mesh stiffness in gas turbine applications, achieving 80% reduction in computation time.',
      technologies: ['MATLAB', 'ANSYS FEA', 'Computational Modeling', 'Research'],
      metrics: ['80% faster computation', '10% error margin'],
      roleId: 'drdo-research',
    },
  ],
  certifications: [
    { name: 'Project Management Professional (PMP)', link: '/certificates/pmp-certificate.pdf' },
    { name: 'SolidWorks CSWA', link: '/certificates/solidworks-cswa.pdf' },
    {
      name: 'Tableau Desktop Specialist',
      link: 'https://www.credly.com/badges/b7bce271-d95a-4f51-9353-f4b1b2a4a938/linked_in_profile',
    },
    {
      name: 'Azure Fundamentals',
      link: 'https://www.credly.com/badges/b41f7581-62fd-4b31-a688-0c9013df995a?source=linked_in_profile',
    },
    {
      name: 'AutoCAD Certified User',
      link: 'https://www.credly.com/badges/5889ca21-7f4a-4df4-ae69-039febc71bfb?source=linked_in_profile',
    },
    {
      name: 'CSSGB (Six Sigma Green Belt)',
      issuer: 'TÜV SÜD',
      issueDate: 'Jul 2021',
      credentialId: 'IN/9993/94902',
    },
  ],
  education: [
    {
      degree: 'MS, Mechanical Engineering',
      school: 'Western Michigan University',
      period: '2019 - 2021',
      logo: '/logos/wmu.webp',
    },
    {
      degree: 'BTech, Mechanical Engineering',
      school: 'SASTRA University',
      period: '2014 - 2018',
      logo: '/logos/sastra.webp',
    },
  ],
  roles: [
    {
      id: 'production-engineer',
      model: 'folder',
      title: 'Production Engineer',
      company: 'MJB Wood Group',
      logo: '/logos/mjb-wood.webp',
      location: 'Charlotte, NC',
      period: 'Aug 2024 - Jan 2026',
      summary:
        'Spearheaded continuous improvement initiatives across fabrication and assembly operations, delivering measurable gains in equipment reliability, process stability, and on-time delivery through structured problem-solving and cross-functional collaboration.',
      highlights: [
        'Commissioned and validated major CNC and Panel saw installations through complete IQ/OQ/PQ protocols, ensuring industry-compliant process control',
        'Drove 15% improvement in effective production output by implementing disciplined RCA and CAPA methodologies across multiple production lines',
        'Accelerated operator competency building by 30% through development of standardized SOPs, visual work instructions, and process flow maps',
        'Established comprehensive risk management framework including DFMEA, PFMEA, and PPAP documentation for both legacy and new product launches',
        'Partnered with Quality, Maintenance, and Supply Chain teams to reduce process variability and improve first-pass yield',
      ],
      skills: [
        'Process Validation (IQ/OQ/PQ)',
        'CAPA & RCA',
        'PFMEA & DFMEA',
        'SOP Development',
        'Equipment Commissioning',
        'Cross-functional Leadership',
      ],
    },
    {
      id: 'ci-engineer-bristol',
      model: 'printer',
      title: 'Continuous Improvement Engineer',
      company: 'MJB Wood Group',
      logo: '/logos/mjb-wood.webp',
      location: 'Bristol, IN',
      period: 'Apr 2023 - Aug 2024',
      summary:
        'Led Lean Manufacturing transformation across CNC machining, assembly, and material handling operations, delivering breakthrough improvements in productivity, quality, and workplace safety through structured Kaizen events and CI governance.',
      highlights: [
        'Achieved 55% yield improvement across 8 production cells through targeted Kaizen events, eliminating root causes of rework and scrap',
        'Reduced material waste by 25% via process standardization and visual management implementation',
        'Established CI governance framework including weekly KPI reviews, post-implementation audits, and sustainability checks across 3 facilities',
        'Redesigned plant layouts with dedicated forklift traffic lanes and visual safety controls, resulting in zero safety incidents over 12 months',
        'Conducted comprehensive warehouse-wide RFID feasibility study, projecting 40% reduction in cycle count audit time',
        'Trained and coached 25+ operators and supervisors on Lean tools including 5S, VSM, and A3 problem-solving',
      ],
      skills: [
        'Lean Manufacturing',
        '5S & Visual Management',
        'Kaizen Leadership',
        'Value Stream Mapping',
        'Process Automation',
        'KPI Development',
      ],
    },
    {
      id: 'ci-lead-clio',
      model: 'cnc',
      title: 'Continuous Improvement Lead',
      company: 'MJB Wood Group',
      logo: '/logos/mjb-wood.webp',
      location: 'Clio, SC',
      period: 'Feb 2022 - Apr 2023',
      summary:
        'Served as on-site CI lead for CNC and assembly operations, establishing operating standards, performance reporting systems, and preventive maintenance protocols to drive safety, process stability, and cost transparency across the manufacturing value stream.',
      highlights: [
        'Improved on-time delivery from 78% to 90% through implementation of in-process inspection controls and real-time production tracking',
        'Developed and deployed comprehensive production reporting dashboard, enabling data-driven prioritization of top 5 downtime drivers',
        'Authored 40+ detailed SOPs covering machine setup, operation, changeover, and preventive maintenance procedures',
        'Created cost models for leadership decision-making on equipment investments, staffing optimization, and outsourcing analysis',
        'Led root cause analysis on recurring quality escapes, implementing corrective actions that reduced customer complaints by 18%',
        'Coordinated with Maintenance to establish TPM practices, improving equipment OEE from 65% to 78%',
      ],
      skills: [
        'CI Leadership',
        'KPI Development & Tracking',
        'TPM & Maintenance Planning',
        'Cost Modeling',
        'SOP Authoring',
        'Data Analytics',
      ],
    },
    {
      id: 'quality-aluminum',
      model: 'furnace',
      title: 'Continuous Improvement Intern',
      company: 'Quality Aluminum Products',
      logo: '/logos/quality-aluminum.webp',
      location: 'Hastings, MI',
      period: 'Oct 2021 - Feb 2022',
      summary:
        'Delivered high-impact process improvement project focused on eliminating equipment downtime and establishing operational standards for aluminum roofing sheet manufacturing operations.',
      highlights: [
        'Reduced machine downtime by 60% (from 120 to 48 minutes per shift) through complete redesign of coil feeding mechanism',
        'Documented and implemented continuous supply standard, eliminating material starvation as a production constraint',
        'Collaborated with Maintenance and Operations to validate design changes and ensure sustained performance',
        'Created visual management boards to track downtime root causes and improvement progress',
      ],
      skills: ['Downtime Reduction', 'Process Redesign', 'Standard Work Documentation', 'Cross-functional Collaboration'],
    },
    {
      id: 'drdo-research',
      model: 'turbine',
      title: 'Research Assistant',
      company: 'Gas Turbine Research Establishment (DRDO)',
      logo: '/logos/drdo.webp',
      location: 'Bangalore, India',
      period: 'Jan 2018 - Apr 2018',
      certificate: '/certificates/drdo-certificate.webp',
      summary:
        'Conducted advanced computational research on gear mesh stiffness modeling for gas turbine applications, developing optimized simulation methods to support design validation and performance prediction.',
      highlights: [
        'Developed and validated MATLAB-based analytical models for time-varying gear mesh stiffness in spur and helical gear systems',
        'Created ANSYS FEA simulation framework for gear tooth contact analysis under dynamic loading conditions',
        'Achieved 80% reduction in computation time while maintaining accuracy within 10% error margin compared to experimental data',
        'Presented research findings to senior scientists and contributed to technical documentation for future turbine design programs',
      ],
      skills: ['MATLAB Programming', 'ANSYS FEA', 'Computational Modeling', 'Research & Analysis', 'Technical Documentation'],
    },
    {
      id: 'ford',
      model: 'truck',
      title: 'Manufacturing Intern',
      company: 'Ford Motor Company',
      logo: '/logos/ford.webp',
      location: 'Chennai, India',
      period: '2017',
      certificate: '/certificates/ford-certificate.webp',
      summary:
        'Gained foundational exposure to world-class automotive manufacturing operations, observing safety protocols, quality systems, and continuous improvement practices in a high-volume production environment.',
      highlights: [
        'Supported manufacturing documentation and work instruction updates for assembly line operations',
        'Participated in quality inspection processes and learned GD&T principles for component verification',
        'Observed Kaizen events and lean manufacturing practices in action on the production floor',
        'Collaborated with production engineers to understand process flow and capacity planning concepts',
      ],
      skills: ['Manufacturing Operations', 'Quality Inspection', 'Technical Documentation', 'Kaizen Observation', 'GD&T Basics'],
    },
  ],
  siteCredit: { name: 'Vinay Shasi', url: 'https://www.linkedin.com/in/vshasiofficial' },
};

/** "Aug 2024 - Jan 2026" -> "Aug 2024 – Jan 2026" */
export const formatPeriod = (period: string) => period.replace(/\s*-\s*/g, ' – ');

/** "Aug 2024 - Jan 2026" -> "2024–26", "2017" -> "2017" */
export const shortYears = (period: string) => {
  const years = [...new Set(period.match(/\d{4}/g) ?? [])];
  if (years.length < 2) return years[0] ?? '';
  return `${years[0]}–${years[years.length - 1].slice(2)}`;
};

export const roleAnchor = (roleId: string) => `role-${roleId}`;
