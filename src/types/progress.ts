export type ProgressTaxonomy = {
  id: number;
  name: string;
  slug: string;
};

export type ProgressHistoryItem = {
  id: number;
  score: number | null;
  correct_count: number;
  total_questions: number;
  time_spent_seconds: number | null;
  subject?: ProgressTaxonomy | null;
  level?: ProgressTaxonomy | null;
  completed_at: string | null;
};

export type ProgressWeakPointQuestion = {
  id: number;
  text: string;
  difficulty: string | null;
  subject?: ProgressTaxonomy | null;
};

export type ProgressWeakPoint = {
  question_id: number;
  failure_count: number;
  last_failed_at: string | null;
  question: ProgressWeakPointQuestion | null;
};

export type ProgressWellBeing = {
  granted: boolean;
  version?: string | null;
  recorded_at?: string | null;
  current_version?: string | null;
};

export type ProgressSummary = {
  sessions_count: number;
  average_score: number | null;
  best_score: number | null;
  total_questions: number;
  correct_answers: number;
  success_rate: number | null;
  total_time_spent_seconds: number;
  recent_history: ProgressHistoryItem[];
  weak_points: ProgressWeakPoint[];
  well_being: ProgressWellBeing | null;
};

export type SubjectProgressStats = {
  subject_id: number | null;
  subject: ProgressTaxonomy | null;
  sessions_count: number;
  average_score: number | null;
  best_score: number | null;
  total_questions: number;
  correct_answers: number;
  success_rate: number | null;
};

export type ProgressHistoryMeta = {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
};

export type ProgressHistoryPage = {
  data: ProgressHistoryItem[];
  meta: ProgressHistoryMeta;
};
