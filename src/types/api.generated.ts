/**
 * Generated from backend/openapi.yaml - regenerate with `npm run gen:api`.
 * Minimal hand-seeded placeholder until openapi-typescript is installed; will be overwritten.
 */
export type ExamStatus = 'draft' | 'key_review' | 'key_confirmed' | 'archived'
export type SubmissionStatus = 'processing' | 'review_needed' | 'graded' | 'failed'
export type SectionType = 'multiple_choice' | 'short_answer' | 'essay'
export type ItemStatus = 'clear' | 'ambiguous' | 'blank' | 'unreadable'
export type Strictness = 'strict' | 'medium' | 'lenient'

export interface ErrorEnvelope {
  error: {
    code:
      | 'invalid_input'
      | 'unauthorized'
      | 'not_found'
      | 'conflict'
      | 'payload_too_large'
      | 'not_ready'
      | 'method_not_allowed'
      | 'internal_error'
      | 'scoring_total_mismatch'
      | 'key_not_confirmed'
      | 'ai_unavailable'
      | 'ai_invalid_response'
      | 'unreadable_image'
      | 'rate_limited'
    message: string
    details?: Record<string, unknown>
  }
}

export interface Exam {
  id: string
  title: string
  subject?: string
  class_name?: string
  status: ExamStatus
  created_at: string
  updated_at: string
}

export interface ExamList {
  exams: Exam[]
  limit: number
  offset: number
}

export interface CreateExamRequest {
  title: string
  subject?: string
  class_name?: string
}

export interface UpdateExamRequest {
  title?: string
  subject?: string
  class_name?: string
}

export interface ScoringSection {
  type: SectionType
  question_count: number
  points_each: number
  penalty_each?: number
  strictness?: Strictness
  per_question_points?: Record<string, number>
}

export interface ScoringConfig {
  target_total: number
  sections: ScoringSection[]
}

export interface ScoringConfigWrite {
  config: ScoringConfig
  notes?: string | null
}

export interface ScoringConfigResponse {
  config: ScoringConfig
  notes: string | null
  updated_at: string
}

export interface AnswerKeyItem {
  number: number
  value: string
  raw_text?: string
  status: ItemStatus
  alternates?: string[]
}

export interface AnswerKeySection {
  type: SectionType
  items: AnswerKeyItem[]
}

export interface AnswerKey {
  sections: AnswerKeySection[]
}

export interface AnswerKeyResponse {
  exam_id: string
  exam_status: ExamStatus
  extraction_status: 'idle' | 'processing' | 'done' | 'failed'
  image_paths: string[]
  extracted?: AnswerKey | null
  confirmed?: AnswerKey | null
  confirmed_at?: string | null
  error_code?: string | null
  attempts: number
  model?: string | null
  prompt_version?: string | null
  created_at: string
  updated_at: string
}

export interface AnswerKeyUploadURL {
  upload_url: string
  path: string
  token: string
}
