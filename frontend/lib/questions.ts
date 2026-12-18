import type { Answers, AnswerKey } from "@/types";

export type Option = string | { value: string; label: string; hint?: string };

type Base = { showIf?: (a: Answers) => boolean };
export type Question = Base &
  (
  | { kind: "select"; key: AnswerKey; label: string; required?: boolean; options: string[]; placeholder?: string }
  | { kind: "single"; key: AnswerKey; label: string; help?: string; required?: boolean; options: Option[] | ((a: Answers) => Option[]); layout?: "chips" | "cards" }
  | { kind: "multi"; key: AnswerKey; label: string; help?: string; required?: boolean; max?: number; options: Option[] | ((a: Answers) => Option[]) }
  | { kind: "scale"; key: AnswerKey; label: string; low: string; high: string; required?: boolean }
  | { kind: "text"; key: AnswerKey; label: string; placeholder?: string; required?: boolean; suggestions?: string[] }
  | { kind: "textarea"; key: AnswerKey; label: string; placeholder?: string; required?: boolean }
  );

export interface Screen {
  id: string;
  section: string;
  title: string;
  subtitle: string;
  questions: Question[];
  visible?: (a: Answers) => boolean;
}

export const optValue = (o: Option) => (typeof o === "string" ? o : o.value);
export const optLabel = (o: Option) => (typeof o === "string" ? o : o.label);

export const SECTIONS = [
  "Personal Information",
  "Academic Interests",
  "Personal Interests",
  "Skills & Strengths",
  "Work Preferences",
  "Career Preferences",
  "Educational Goals",
  "Personal Goals",
] as const;

const SUBJECTS = ["Mathematics", "Physics", "Biology", "Chemistry", "Computer Science", "Business", "Economics", "Psychology", "English", "Arts", "Social Sciences", "Engineering"];

const EDU_LEVELS: Option[] = [
  { value: "high_school", label: "High school / secondary", hint: "Still in school or just finished" },
  { value: "undergraduate", label: "Undergraduate student", hint: "Currently studying for a Bachelor's" },
  { value: "bachelors_graduate", label: "Bachelor's graduate", hint: "Finished a Bachelor's degree" },
  { value: "masters", label: "Master's student or graduate", hint: "Postgraduate study or completed" },
  { value: "professional", label: "Working professional", hint: "Employed and considering a change" },
];

export const PATHWAYS: Option[] = [
  { value: "bachelors", label: "Bachelor's degree", hint: "Start or continue undergraduate study" },
  { value: "masters", label: "Master's degree", hint: "Postgraduate specialization" },
  { value: "phd", label: "PhD / research", hint: "Academic or research career" },
  { value: "professional", label: "Professional specialization", hint: "Diplomas, licences, certifications" },
  { value: "reskilling", label: "Career transition / reskilling", hint: "Change fields with focused learning" },
];

const DEGREE_TYPES: Record<string, string[]> = {
  bachelors: ["BSc (science)", "BA (arts / humanities)", "BEng (engineering)", "BBA / Business", "Not sure yet"],
  masters: ["MSc", "MA", "MEng", "MBA", "Not sure yet"],
  phd: ["PhD", "MPhil / research masters", "Research assistantship first", "Not sure yet"],
  professional: ["Professional diploma", "Industry certification", "Professional degree (e.g. law, medicine)", "Not sure yet"],
  reskilling: ["Bootcamp", "Online certificate", "Short diploma", "Conversion Master's", "Not sure yet"],
};

const scale = (key: AnswerKey, label: string, low: string, high: string): Question => ({ kind: "scale", key, label, low, high, required: true });

const COUNTRIES = ["Australia", "Bangladesh", "Brazil", "Canada", "China", "Egypt", "France", "Germany", "Ghana", "India", "Indonesia", "Iran", "Ireland", "Italy", "Japan", "Jordan", "Kenya", "Malaysia", "Mexico", "Nepal", "Netherlands", "New Zealand", "Nigeria", "Pakistan", "Philippines", "Qatar", "Saudi Arabia", "Singapore", "South Africa", "Spain", "Sri Lanka", "Turkey", "UAE", "Uganda", "United Kingdom", "United States", "Other"];
const FIELDS = ["Science / Pre-Medical", "Science / Pre-Engineering", "Computer Science / IT", "Engineering", "Business / Commerce", "Arts / Humanities", "Social Sciences", "Health / Medical", "Law", "Other / Not sure"];

export const SCREENS: Screen[] = [
  // ---- 1. Personal information
  {
    id: "basics", section: SECTIONS[0], title: "Let's start with you", subtitle: "Your name personalises your report. Everything stays on your device until you generate it.",
    questions: [
      { kind: "text", key: "name", label: "What's your full name?", placeholder: "e.g. Sara Khan", required: true },
      { kind: "single", key: "age_range", label: "Your age range", required: true, layout: "chips", options: ["Under 16", "16-18", "19-22", "23-27", "28-35", "36+"] },
    ],
  },
  {
    id: "education", section: SECTIONS[0], title: "Where are you in your education?", subtitle: "This shapes whether we plan an admissions route, a graduate route or a career change.",
    questions: [
      { kind: "single", key: "education_level", label: "Current education level", required: true, layout: "cards", options: EDU_LEVELS },
      { kind: "select", key: "country", label: "Country", required: true, options: COUNTRIES, placeholder: "Select your country" },
      { kind: "select", key: "current_field", label: "Current or most recent field of study", options: FIELDS, placeholder: "Select a field (optional)" },
    ],
  },
  // ---- 2. Academic interests
  {
    id: "subjects", section: SECTIONS[1], title: "Which subjects do you enjoy?", subtitle: "Think about what you'd study even without exams.",
    questions: [
      { kind: "multi", key: "favorite_subjects", label: "Favorite subjects (up to 4)", required: true, max: 4, options: SUBJECTS },
      { kind: "multi", key: "strong_subjects", label: "Subjects you do especially well in (up to 3)", max: 3, options: SUBJECTS },
    ],
  },
  // ---- 3. Personal interests
  {
    id: "interests", section: SECTIONS[2], title: "What genuinely excites you?", subtitle: "Choose up to 4 areas you'd happily spend years exploring.",
    questions: [
      { kind: "multi", key: "interests", label: "Your interests", required: true, max: 4, options: ["Technology and innovation", "Healthcare and medicine", "Business and entrepreneurship", "Creativity and design", "Research and science", "Law and justice", "Education and teaching", "Finance and economics", "Engineering and construction", "Communication and media", "Social impact", "Environment and sustainability"] },
      { kind: "text", key: "custom_interest", label: "Something else? (optional)", placeholder: "e.g. space exploration, game design" },
    ],
  },
  // ---- 4. Skills
  {
    id: "skills", section: SECTIONS[3], title: "What are you best at?", subtitle: "Choose up to 4 strengths. Be honest, not modest.",
    questions: [{ kind: "multi", key: "top_skills", label: "Your strongest skills", required: true, max: 4, options: ["Problem-solving", "Critical thinking", "Communication", "Leadership", "Creativity", "Analytical thinking", "Mathematical ability", "Technical skills", "Writing", "Research", "Teamwork", "Decision-making"] }],
  },
  // ---- 5. Personality & work preferences
  {
    id: "style", section: SECTIONS[4], title: "How do you like to work?", subtitle: "There are no right answers. This is about fit.",
    questions: [
      scale("pref_independence", "Independent or team-based?", "Mostly independent", "Mostly with a team"),
      scale("pref_creative", "Creative or analytical?", "Creative and expressive", "Analytical and logical"),
      scale("pref_people", "People or technology?", "Working with people", "Working with technology"),
      scale("pref_structure", "Structured or flexible?", "Clear structure and routine", "Flexibility and variety"),
    ],
  },
  {
    id: "settings", section: SECTIONS[4], title: "Where do you see yourself working?", subtitle: "Select every setting you could enjoy.",
    questions: [
      { kind: "multi", key: "work_environments", label: "Work settings (up to 3)", required: true, max: 3, options: ["Office", "Remote / from home", "Laboratory", "Field work / on-site", "Hospital / clinic", "Classroom / campus", "Studio / workshop", "Travelling"] },
      { kind: "single", key: "stability_pref", label: "Stability or entrepreneurship?", required: true, layout: "chips", options: ["A stable job", "Mostly stable, some risk", "Equal mix", "Mostly entrepreneurial", "Start my own venture"] },
    ],
  },
  // ---- 6. Career preferences
  {
    id: "career", section: SECTIONS[5], title: "What matters most in a career?", subtitle: "Be candid about money and location. It helps us give realistic advice.",
    questions: [
      { kind: "multi", key: "industries", label: "Preferred industries (up to 3)", required: true, max: 3, options: ["Technology", "Healthcare", "Finance and banking", "Education", "Engineering and manufacturing", "Creative and media", "Government and public service", "Law", "Science and research", "Energy and environment", "Business and consulting", "Non-profit and development"] },
      { kind: "single", key: "financial_priority", label: "Financial priority", required: true, layout: "chips", options: ["High earning potential", "Balanced income and fulfilment", "Meaningful work over pay", "Comfortable, steady income"] },
      { kind: "single", key: "location_pref", label: "Where do you want to build your career?", required: true, layout: "chips", options: ["My home country", "Open to international", "Mainly international", "Remote for global employers"] },
    ],
  },
  // ---- 7. Educational goals
  {
    id: "pathway", section: SECTIONS[6], title: "What kind of education are you aiming for?", subtitle: "We only suggest pathways that make sense for where you are now.",
    questions: [
      { kind: "single", key: "edu_pathway", label: "Desired education pathway", required: true, layout: "cards", options: PATHWAYS },
      { kind: "single", key: "degree_type", label: "Preferred degree type", layout: "chips", showIf: (a) => !!a.edu_pathway, options: (a) => DEGREE_TYPES[a.edu_pathway ?? ""] ?? ["Not sure yet"] },
    ],
  },
  {
    id: "abroad", section: SECTIONS[6], title: "Studying abroad?", subtitle: "Location changes costs, admission routes and scholarship options.",
    questions: [
      { kind: "single", key: "study_abroad", label: "Willing to study abroad?", required: true, layout: "chips", options: ["Yes, definitely", "Maybe, if funded", "Only in my home country"] },
      { kind: "multi", key: "destinations", label: "Preferred destinations (up to 3)", max: 3, showIf: (a) => !!a.study_abroad && a.study_abroad !== "Only in my home country", options: ["United States", "United Kingdom", "Canada", "Australia", "Germany", "Netherlands", "Turkey", "UAE", "Malaysia", "No preference"] },
    ],
  },
  {
    id: "budget", section: SECTIONS[6], title: "Budget", subtitle: "Practical limits are part of good counselling.",
    questions: [
      { kind: "single", key: "budget", label: "Education budget", required: true, layout: "chips", options: ["Very limited", "Moderate", "Comfortable", "Flexible / family-funded"] },
      { kind: "single", key: "scholarship", label: "Do you need a scholarship?", required: true, layout: "chips", options: ["Essential", "Would help a lot", "Not needed"] },
    ],
  },
  // ---- 8. Personal goals
  {
    id: "goals", section: SECTIONS[7], title: "What drives you?", subtitle: "Motivation is the strongest predictor of staying power.",
    questions: [
      { kind: "multi", key: "motivations", label: "What motivates you? (up to 3)", required: true, max: 3, options: ["Helping others", "Financial security", "Mastery and expertise", "Creativity and self-expression", "Recognition and status", "Independence", "Making discoveries", "Leading and building"] },
      { kind: "textarea", key: "long_term_ambitions", label: "Anything else we should know? (optional)", placeholder: "Your goals, constraints or ideas in your own words" },
    ],
  },
];

export const resolveOptions = (q: { options: Option[] | ((a: Answers) => Option[]) }, a: Answers): Option[] =>
  typeof q.options === "function" ? q.options(a) : q.options;

export const visibleQuestions = (screen: Screen, a: Answers) => screen.questions.filter((q) => !q.showIf || q.showIf(a));

export const visibleScreens = (a: Answers) => SCREENS.filter((s) => !s.visible || s.visible(a));

export function isAnswered(q: Question, a: Answers): boolean {
  const v = a[q.key];
  if (Array.isArray(v)) return v.length > 0;
  if (typeof v === "number") return v > 0;
  return typeof v === "string" && v.trim().length > 0;
}

/** Returns an error message per unanswered required question on a screen. */
export function validateScreen(screen: Screen, a: Answers): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const q of visibleQuestions(screen, a)) {
    const required = "required" in q && q.required;
    if (required && !isAnswered(q, a)) {
      errors[q.key] = q.kind === "text" || q.kind === "textarea" ? "This field is required." : q.kind === "select" ? "Please select an option." : "Please choose an answer.";
    }
  }
  return errors;
}

export function labelFor(q: Question, value: string, a: Answers): string {
  if (q.kind === "single" || q.kind === "multi") {
    const o = resolveOptions(q, a).find((x) => optValue(x) === value);
    return o ? optLabel(o) : value;
  }
  return value;
}

export function missingRequired(a: Answers): { screenId: string; key: string }[] {
  const out: { screenId: string; key: string }[] = [];
  for (const s of visibleScreens(a)) for (const k of Object.keys(validateScreen(s, a))) out.push({ screenId: s.id, key: k });
  return out;
}

/** Cleans stale answers before sending and attaches the output language. */
export function toPayload(a: Answers, language: "en" | "ur" = "en") {
  const abroad = a.study_abroad !== "Only in my home country";
  return { ...a, skill_ratings: {}, destinations: abroad ? a.destinations ?? [] : [], language };
}
