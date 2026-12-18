export interface Assessment {
  name: string;
  age_range: string;
  education_level: string;
  country: string;
  current_qualification: string;
  current_field: string;
  favorite_subjects: string[];
  strong_subjects: string[];
  disliked_subjects: string[];
  academic_strengths: string[];
  learning_style: string;
  interests: string[];
  custom_interest: string;
  top_skills: string[];
  skill_ratings: Record<string, number>;
  pref_independence: number;
  pref_practical: number;
  pref_creative: number;
  pref_people: number;
  pref_structure: number;
  risk_tolerance: number;
  work_environments: string[];
  industries: string[];
  financial_priority: string;
  stability_pref: string;
  location_pref: string;
  lifestyle: string[];
  edu_pathway: string;
  degree_type: string;
  academic_ambitions: string;
  study_abroad: string;
  destinations: string[];
  budget: string;
  scholarship: string;
  study_duration: string;
  success_meaning: string;
  motivations: string[];
  problems_to_solve: string;
  long_term_ambitions: string;
}

export type AnswerKey = keyof Assessment;
export type Answers = Partial<Assessment>;

export interface CompatibilityScores {
  overall: number;
  interest: number;
  skill: number;
  academic: number;
  work_preference: number;
}

export interface EducationPath {
  bachelors: string[];
  masters: string[];
  phd_research: string[];
  required_subjects: string[];
  admission_prerequisites: string[];
  alternative_pathways: string[];
}

export interface CareerOpportunities {
  entry_level: string[];
  mid_level: string[];
  senior_level: string[];
  specializations: string[];
  industries: string[];
}

export interface SkillRequirements {
  technical: string[];
  soft: string[];
  domain_knowledge: string[];
  practical_experience: string[];
}

export interface Challenges {
  learning_difficulties: string;
  commitment: string;
  barriers: string[];
  considerations: string[];
}

export interface LearningCommitment {
  level: "Low" | "Moderate" | "High" | "Very High";
  time_to_entry: string;
  summary: string;
}

export interface CareerRecommendation {
  id: string;
  rank: number;
  field_name: string;
  short_description: string;
  industry_category: string;
  relevant_professions: string[];
  why_it_matches: string;
  compatibility: CompatibilityScores;
  education: EducationPath;
  opportunities: CareerOpportunities;
  skills: SkillRequirements;
  challenges: Challenges;
  learning_commitment: LearningCommitment;
}

export interface AnalysisMeta {
  model: string;
  fallback_used: boolean;
  generated_at: string;
}

export interface CareerAnalysis {
  profile_summary: string;
  key_strengths: string[];
  key_interests: string[];
  education_direction: string;
  recommendations: CareerRecommendation[];
  disclaimer: string;
  meta: AnalysisMeta | null;
}

export interface LearningResource {
  name: string;
  kind: string;
  provider: string;
  cost: "Free" | "Freemium" | "Paid" | "Varies";
  url: string | null;
}

export interface RoadmapPhase {
  phase_number: number;
  title: string;
  description: string;
  duration: string;
  tasks: string[];
  outcomes: string[];
  resources: LearningResource[];
}

export interface Roadmap {
  summary: string;
  tailored_to: string;
  total_duration: string;
  phases: RoadmapPhase[];
  notes: string[];
  meta: AnalysisMeta | null;
}

export interface ApiErrorInfo {
  code: string;
  message: string;
  retryable: boolean;
  retryAfter?: number | null;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ReportContext {
  profile_summary: string;
  education_direction: string;
  careers: { field_name: string; short_description: string; overall: number; degrees: string[]; barriers: string[] }[];
}

export interface JobMarket {
  query: string;
  count: number;
  capped: boolean;
  jobs: { title: string; company: string; location: string; url: string; published: string; job_type: string }[];
  source: string;
  source_url: string;
  note: string;
}

export interface ScholarshipItem {
  id: string; name: string; destination: string; levels: string[]; funding: string; url: string; blurb: string;
  match_level: boolean; match_destination: boolean; home: boolean;
}
export interface ScholarshipPortal { name: string; url: string; blurb: string }
export interface LiveScholarship { name: string; university: string; amount: number | null; currency: string; status: string; close_date: string }
export interface ScholarshipResult {
  level: "bachelors" | "masters" | "phd";
  items: ScholarshipItem[];
  portals: ScholarshipPortal[];
  live: { provider: string; status: "ok" | "unavailable" | "not_configured" | "not_applicable"; items: LiveScholarship[]; source_url: string; note: string };
}
