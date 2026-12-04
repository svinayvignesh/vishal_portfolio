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
  /** What the role was about, in one line someone can take in at a glance. */
  headline: string;
  /** Results shown big (up to three); the first also shows on the 3D stage. */
  impact?: Impact[];
  /** Each achievement leads with its result; the detail says how. */
  highlights: Highlight[];
  skills: string[];
  /** Optional certificate image opened from the role. */
  certificate?: string;
}

export interface Impact {
  /** Shown as `${sign}${value}${unit}`, counting up from zero when it comes into view. */
  value: number;
  sign?: '+' | '−' | '≤';
  unit: string;
  label: string;
}

export interface Highlight {
  lead: string;
  detail?: string;
}

export interface Certification {
  name: string;
  /** Acronym set in the certification's seal (up to 6 characters). */
  mark: string;
  /** Shorter label for the strip under the name at the top of the page. */
  short?: string;
  /** Shown in that strip; the full list stays in Education and certifications. */
  featured?: boolean;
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
    /** The big figure on the "At a glance" plate. */
    experience: { value: string; label: string };
    /** Rows on the "At a glance" plate. */
    facts: { label: string; value: string }[];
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
    experience: { value: '5+', label: 'years of engineering experience' },
    facts: [
      { label: 'Expertise', value: 'Lean manufacturing and continuous improvement' },
      { label: 'Validation', value: 'Process validation (IQ / OQ / PQ)' },
      { label: 'Data tools', value: 'Power BI, Tableau, MATLAB, Python' },
      { label: 'Certified', value: 'PMP, Six Sigma Green Belt, Tableau, Azure' },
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
    {
      name: 'Project Management Professional (PMP)',
      mark: 'PMP',
      short: 'PMP',
      featured: true,
      issuer: 'PMI',
      link: '/certificates/pmp-certificate.pdf',
    },
    {
      name: 'CSSGB (Six Sigma Green Belt)',
      mark: 'CSSGB',
      short: 'Six Sigma Green Belt',
      featured: true,
      issuer: 'TÜV SÜD',
      issueDate: 'Jul 2021',
      credentialId: 'IN/9993/94902',
    },
    {
      name: 'SolidWorks CSWA',
      mark: 'CSWA',
      featured: true,
      issuer: 'Dassault Systèmes',
      link: '/certificates/solidworks-cswa.pdf',
    },
    {
      name: 'Tableau Desktop Specialist',
      mark: 'TDS',
      issuer: 'Tableau',
      link: 'https://www.credly.com/badges/b7bce271-d95a-4f51-9353-f4b1b2a4a938/linked_in_profile',
    },
    {
      name: 'Azure Fundamentals',
      mark: 'AZ-900',
      issuer: 'Microsoft',
      link: 'https://www.credly.com/badges/b41f7581-62fd-4b31-a688-0c9013df995a?source=linked_in_profile',
    },
    {
      name: 'AutoCAD Certified User',
      mark: 'ACU',
      issuer: 'Autodesk',
      link: 'https://www.credly.com/badges/5889ca21-7f4a-4df4-ae69-039febc71bfb?source=linked_in_profile',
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
  // Facts follow Vishal's résumé (public/resume.pdf).
  roles: [
    {
      id: 'production-engineer',
      model: 'router',
      title: 'Production Engineer',
      company: 'MJB Wood Group',
      logo: '/logos/mjb-wood.webp',
      location: 'Charlotte, NC',
      period: 'Aug 2024 - Jan 2026',
      headline: 'Took new CNC and panel saw lines from installation to validated production.',
      impact: [
        { sign: '+', value: 15, unit: '%', label: 'effective production output' },
        { sign: '−', value: 30, unit: '%', label: 'operator training time' },
      ],
      highlights: [
        {
          lead: 'Commissioned and validated CNC and panel saw installations',
          detail: 'Full IQ/OQ/PQ, so new equipment went into production ready and integrated.',
        },
        {
          lead: 'Raised effective production output 15%',
          detail: 'Led cross-functional problem solving with DMAIC, RCA and CAPA to clear critical project risks.',
        },
        {
          lead: 'Cut operator training time 30%',
          detail: 'SOPs and standard work for scalable launches, with less variation between operators.',
        },
        {
          lead: 'Stabilized processes with SPC',
          detail: 'Capability analysis (Cpk/Ppk) and control charts to find variation and rank improvements.',
        },
        {
          lead: 'Owned NPI ramp-up from process definition to release',
          detail: 'Line balancing, work measurement and standard work, with DFMEA, PFMEA and PPAP for risk control.',
        },
        {
          lead: 'Kept launches audit-ready',
          detail: 'ISO 9001 / IATF 16949 compliance, inspection checkpoints and data-driven material disposition.',
        },
      ],
      skills: [
        'Process Validation (IQ/OQ/PQ)',
        'Equipment Commissioning',
        'SPC (Cpk/Ppk)',
        'DMAIC, RCA & CAPA',
        'PFMEA, DFMEA & PPAP',
        'NPI Ramp-up',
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
      headline: 'Ran improvement projects across fabrication and assembly, and 3D-printed the fixtures that made them stick.',
      impact: [
        { sign: '+', value: 55, unit: '%', label: 'yield' },
        { sign: '−', value: 25, unit: '%', label: 'waste' },
        { sign: '−', value: 80, unit: '%', label: 'inspection time' },
      ],
      highlights: [
        {
          lead: 'Raised yield 55% and cut waste 25%',
          detail: 'Cross-functional projects with Production, Quality and Maintenance, from scope to sustained results.',
        },
        {
          lead: 'Lifted line output 15%',
          detail: 'Line balancing, SMED changeover reduction and standard work.',
        },
        {
          lead: 'Cut inspection time 80% and rework 12%',
          detail: 'Fixtures and go/no-go gauges designed in SolidWorks and 3D-printed.',
        },
        {
          lead: 'Cut lead time and cost on spare parts by up to 90%',
          detail: '3D-printed fixtures and spare CNC and panel saw components.',
        },
        {
          lead: 'Made the case for new technology',
          detail: 'Feasibility and cost–benefit studies for automation, ERP, RFID and process upgrades.',
        },
      ],
      skills: ['Lean Manufacturing', 'SMED', 'Line Balancing', 'Fixture & Gauge Design', 'SolidWorks', '3D Printing'],
    },
    {
      id: 'ci-lead-clio',
      model: 'cnc',
      title: 'Continuous Improvement Lead',
      company: 'MJB Wood Group',
      logo: '/logos/mjb-wood.webp',
      location: 'Clio, SC',
      period: 'Feb 2022 - Apr 2023',
      headline: 'Set the operating standards, inspection checks and KPIs for CNC and assembly at the site.',
      impact: [
        { sign: '+', value: 12, unit: ' pts', label: 'on-time delivery' },
        { sign: '+', value: 13, unit: ' pts', label: 'equipment OEE' },
        { sign: '−', value: 10, unit: '%', label: 'unplanned downtime' },
      ],
      highlights: [
        {
          lead: 'Raised on-time delivery from 78% to 90%',
          detail: 'In-process inspection controls and CAPA; first-pass yield went up too.',
        },
        {
          lead: 'Raised equipment OEE from 65% to 78%',
          detail: 'TPM practices set up with Maintenance, guided by a production tracking dashboard.',
        },
        {
          lead: 'Cut unplanned downtime 10%',
          detail: 'Preventive maintenance planning for 7 assets across 2 lines.',
        },
        {
          lead: 'Wrote 30+ SOPs and work instructions',
          detail: 'Machine operation, maintenance, material handling and safety.',
        },
        {
          lead: 'Built a CI culture on the floor',
          detail: 'Coached operators, technicians and engineers in Lean; ran Kaizen events and value stream mapping.',
        },
        {
          lead: 'Gave leadership the numbers',
          detail: 'Cost models and downtime analyses to set improvement priorities.',
        },
      ],
      skills: ['CI Leadership', 'KPI Development', 'TPM & Preventive Maintenance', 'Kaizen & VSM', 'SOP Authoring', 'Cost Modeling'],
    },
    {
      id: 'quality-aluminum',
      model: 'press',
      title: 'Continuous Improvement Intern',
      company: 'Quality Aluminum Products',
      logo: '/logos/quality-aluminum.webp',
      location: 'Hastings, MI',
      period: 'Oct 2021 - Feb 2022',
      headline: 'Found why the sheet-metal forming line kept stopping, and redesigned the fix.',
      impact: [
        { sign: '−', value: 60, unit: '%', label: 'machine downtime' },
        { value: 72, unit: ' min', label: 'less downtime every shift' },
      ],
      highlights: [
        {
          lead: 'Cut machine downtime 60%, from 120 to 48 minutes a shift',
          detail: 'Root cause analysis on sheet-metal forming led to a redesigned coil feeding mechanism.',
        },
        {
          lead: 'Ended material starvation on the line',
          detail: 'A documented continuous-supply standard, validated with Maintenance and Operations.',
        },
        {
          lead: 'Built plant layouts and performance dashboards',
          detail: 'AutoCAD layouts and Tableau dashboards for production and quality decisions.',
        },
      ],
      skills: ['Root Cause Analysis', 'Process Redesign', 'Downtime Reduction', 'AutoCAD', 'Tableau'],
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
      headline: 'Built faster gear stiffness models for gas turbine research.',
      impact: [
        { sign: '−', value: 80, unit: '%', label: 'computation time' },
        { sign: '≤', value: 10, unit: '%', label: 'error against experiments' },
      ],
      highlights: [
        {
          lead: 'Cut computation time 80%',
          detail: 'Gear mesh stiffness models built in MATLAB and ANSYS.',
        },
        {
          lead: 'Kept results within 10% of experimental data',
          detail: 'Time-varying mesh stiffness for spur and helical gears, validated against tests.',
        },
        {
          lead: 'Simulated gear tooth contact in ANSYS',
          detail: 'Contact analysis under dynamic loading.',
        },
        {
          lead: 'Presented findings to senior scientists',
          detail: 'Contributed to technical documentation for future turbine design programs.',
        },
      ],
      skills: ['MATLAB', 'ANSYS FEA', 'Gear Mesh Stiffness', 'Computational Modeling', 'Technical Documentation'],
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
      headline: 'First look at high-volume car production: documentation, inspection and Kaizen.',
      highlights: [
        {
          lead: 'Updated work instructions for assembly operations',
          detail: 'Manufacturing documentation for the line.',
        },
        {
          lead: 'Took part in quality inspection',
          detail: 'Learned GD&T for component verification.',
        },
        {
          lead: 'Saw Kaizen and lean practice on the floor',
          detail: 'Improvement events in a safety-critical production environment.',
        },
        {
          lead: 'Learned process flow and capacity planning',
          detail: 'Worked alongside production engineers.',
        },
      ],
      skills: ['Manufacturing Operations', 'Quality Inspection', 'Technical Documentation', 'Kaizen', 'GD&T'],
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

/** "+55%", "−30%", "72 min" */
export const formatImpact = ({ sign, value, unit }: Impact, shown = value) => `${sign ?? ''}${shown}${unit}`;
