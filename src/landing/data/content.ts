import type { LucideIcon } from 'lucide-react'
import {
  ChartNoAxesCombined,
  ClipboardList,
  FolderOpen,
  HardHat,
  ShieldCheck,
  UserRound,
  UsersRound,
} from 'lucide-react'

export const COMPANY = '10 Builders Development and Construction Corporation'
// Use the original application's client authentication route.
export const CLIENT_ACCESS_HREF = '/client/login'

export const navLinks = [
  { label: 'Home', href: '#home' },
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'About', href: '#about' },
  { label: 'FAQ', href: '#faq' },
]

export type Feature = { title: string; description: string; icon: LucideIcon; points: string[] }

export const coreFeatures: Feature[] = [
  {
    title: 'Workforce Allocation',
    icon: UsersRound,
    description: 'Coordinate engineering personnel based on project requirements, qualifications, and availability.',
    points: ['Office and Site Project Managers', 'Subcontractor deployment', 'Approval before assignment'],
  },
  {
    title: 'Project Monitoring',
    icon: ChartNoAxesCombined,
    description: 'Monitor construction phases, activity completion, and approved project updates.',
    points: ['Phase and activity tracking', 'Field evidence review', 'Approved client visibility'],
  },
  {
    title: 'Document Management',
    icon: FolderOpen,
    description: 'Keep project records, contracts, reports, and supporting documentation organized.',
    points: ['Contracts and permits', 'Progress reports', 'Shared site photographs'],
  },
]

/* ---------- Fictional demonstration data ---------- */

export const demoProject = {
  name: 'Harbor View Mixed-Use Building',
  code: 'DEMO-PRJ-014',
  location: 'Sample City',
  type: 'Commercial · 5-storey',
  progress: 62,
}

export type PhaseStatus = 'complete' | 'active' | 'upcoming'

export const demoPhases: { name: string; status: PhaseStatus; progress: number; window: string }[] = [
  { name: 'Site Mobilization', status: 'complete', progress: 100, window: 'Jan – Feb' },
  { name: 'Foundation Works', status: 'complete', progress: 100, window: 'Feb – Apr' },
  { name: 'Structural Frame', status: 'active', progress: 68, window: 'Apr – Aug' },
  { name: 'MEP Rough-in', status: 'upcoming', progress: 12, window: 'Jul – Oct' },
  { name: 'Architectural Finishing', status: 'upcoming', progress: 0, window: 'Sep – Dec' },
]

export type Candidate = { name: string; role: string; detail: string; tags: string[]; fit: 'Strong match' | 'Good match' }

export type AllocationTab = {
  id: string
  label: string
  step: number
  reviewer: string
  panelTitle: string
  panelSubtitle: string
  requirements: { label: string; value: string }[]
  candidates: Candidate[]
  confirmLabel: string
}

export const allocationTabs: AllocationTab[] = [
  {
    id: 'opm',
    label: 'Office Project Managers',
    step: 1,
    reviewer: 'Recommended by the system · confirmed by authorized personnel',
    panelTitle: 'Recommended Office Project Manager',
    panelSubtitle: 'Based on project complexity, specialization, and current availability',
    requirements: [
      { label: 'Project type', value: 'Commercial' },
      { label: 'Complexity', value: 'High' },
      { label: 'Specialization', value: 'Structural' },
    ],
    candidates: [
      { name: 'Engr. A. Reyes', role: 'Office Project Manager', detail: 'Civil Engineer · Structural', tags: ['Available', 'Licensed CE'], fit: 'Strong match' },
      { name: 'Engr. M. Cruz', role: 'Office Project Manager', detail: 'Civil Engineer · Commercial', tags: ['Available from Jun'], fit: 'Good match' },
    ],
    confirmLabel: 'Confirm OPM recommendation',
  },
  {
    id: 'spm',
    label: 'Site Project Managers',
    step: 2,
    reviewer: 'Reviewed by the assigned Office Project Manager',
    panelTitle: 'Recommended Site Project Manager lineup',
    panelSubtitle: 'The OPM reviews requirements before confirming the lineup',
    requirements: [
      { label: 'Active phase', value: 'Structural Frame' },
      { label: 'Site shifts', value: '2' },
      { label: 'Required', value: '2 SPMs' },
    ],
    candidates: [
      { name: 'Engr. J. Dela Rosa', role: 'Site Project Manager', detail: 'Civil Engineer · Concrete works', tags: ['Available', 'Site safety trained'], fit: 'Strong match' },
      { name: 'Engr. L. Santos', role: 'Site Project Manager', detail: 'Civil Engineer · Steel structures', tags: ['Available'], fit: 'Strong match' },
      { name: 'Engr. P. Navarro', role: 'Site Project Manager', detail: 'Civil Engineer · General works', tags: ['Assigned elsewhere'], fit: 'Good match' },
    ],
    confirmLabel: 'Confirm SPM lineup',
  },
  {
    id: 'sub',
    label: 'Subcontractors',
    step: 3,
    reviewer: 'Reviewed by the responsible Site Project Manager',
    panelTitle: 'Recommended subcontractor deployment',
    panelSubtitle: 'Matched to upcoming activities in the construction schedule',
    requirements: [
      { label: 'Next phase', value: 'MEP Rough-in' },
      { label: 'Scope', value: 'Electrical, Plumbing' },
      { label: 'Start', value: 'Week 28' },
    ],
    candidates: [
      { name: 'Sample Electrical Works', role: 'Subcontractor', detail: 'Electrical rough-in · 8 crew', tags: ['Available'], fit: 'Strong match' },
      { name: 'Demo Plumbing Services', role: 'Subcontractor', detail: 'Plumbing & sanitary · 6 crew', tags: ['Available'], fit: 'Strong match' },
      { name: 'Example Fire Protection', role: 'Subcontractor', detail: 'Fire protection · 4 crew', tags: ['Available from Week 30'], fit: 'Good match' },
    ],
    confirmLabel: 'Confirm deployment',
  },
]

export const allocationSteps = [
  'The system recommends an Office Project Manager for the project.',
  'The OPM reviews project requirements and the recommended Site Project Manager lineup.',
  'The responsible SPM reviews recommended subcontractor deployments.',
  'Authorized personnel confirm recommendations before assignments proceed.',
]

export const workflowSteps = [
  { number: '01', title: 'Project Inquiry', description: 'The administrator records client and project requirements.' },
  {
    number: '02',
    title: 'Workforce Allocation',
    description:
      'Qualified engineering personnel and subcontractors are recommended and confirmed through the appropriate approval process.',
  },
  {
    number: '03',
    title: 'Project Execution and Monitoring',
    description: 'Site Project Managers submit construction updates and supporting evidence for review.',
  },
  {
    number: '04',
    title: 'Client Visibility',
    description: 'Clients access approved project progress, authorized documents, and shared site photographs.',
  },
]

export type Role = { title: string; short: string; icon: LucideIcon; description: string; access: 'company' | 'client' }

export const roles: Role[] = [
  {
    title: 'Administrator',
    short: 'Admin',
    icon: ShieldCheck,
    description: 'Manage project inquiries, user accounts, personnel records, and company-wide operations.',
    access: 'company',
  },
  {
    title: 'Office Project Manager',
    short: 'OPM',
    icon: ClipboardList,
    description: 'Assess projects, coordinate workforce assignments, manage schedules, and review field updates.',
    access: 'company',
  },
  {
    title: 'Site Project Manager',
    short: 'SPM',
    icon: HardHat,
    description: 'Monitor assigned construction activities, submit progress evidence, and coordinate site operations.',
    access: 'company',
  },
  {
    title: 'Client',
    short: 'Client',
    icon: UserRound,
    description: 'View authorized project information, approved progress updates, reports, and shared documentation.',
    access: 'client',
  },
]

export const faqs = [
  {
    q: 'What is 10BuildLine?',
    a: `10BuildLine is a web-based project monitoring and workforce allocation system developed for ${COMPANY}. It brings construction project management, engineering personnel allocation, subcontractor coordination, progress tracking, and document management into one role-based platform.`,
  },
  {
    q: 'Who can use the platform?',
    a: 'The platform supports four roles: Administrators, Office Project Managers, Site Project Managers, and Clients. Each role sees a workspace built around its own responsibilities. Accounts are created and managed by the company — there is no public registration.',
  },
  {
    q: 'How does workforce allocation work?',
    a: 'The system provides structured recommendations based on engineering qualifications, project complexity, specialization, and personnel availability. An Office Project Manager is recommended first; the OPM then reviews the recommended Site Project Manager lineup, and the responsible SPM reviews recommended subcontractor deployments. Authorized personnel confirm each recommendation before an assignment proceeds.',
  },
  {
    q: 'How are construction progress updates approved?',
    a: 'Site Project Managers submit progress updates for construction activities together with supporting evidence such as site photographs. The Office Project Manager reviews each submission. Only approved updates become part of the project information that clients can view.',
  },
  {
    q: 'What information can clients access?',
    a: 'Clients can view authorized information about their own projects: approved progress updates, construction phase status, reports, shared site photographs, and documents the project team has made available to them.',
  },
  {
    q: 'How do I access my project?',
    a: 'Select Client Access at the top of this page and sign in with the email address and password provided to you by the company. After signing in, you are taken directly to your client workspace.',
  },
  {
    q: 'What should I do if I forget my password?',
    a: `Contact the ${COMPANY} administrator or your assigned project team to request help regaining access to your client account.`,
  },
]
