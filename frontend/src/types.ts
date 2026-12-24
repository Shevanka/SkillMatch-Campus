export type Proficiency = 'Beginner' | 'Intermediate' | 'Advanced'
export type Mode = 'Online' | 'Offline' | 'Hybrid'
export type Goal = 'Study' | 'Competition' | 'Project' | 'Research' | 'Organization'

export interface Skill {
  skill_id: number
  skill_name: string
  category: string | null
  proficiency_level?: Proficiency
}

export interface Portfolio {
  portfolio_id: number
  title: string
  description: string | null
  project_url: string | null
  project_date: string | null
}

export interface AvailabilitySlot {
  availability_id?: number
  day_of_week: number
  start_time: string
  end_time: string
}

export interface CompletenessItem {
  key: string
  label: string
  done: boolean
  weight: number
}

export interface Completeness {
  percentage: number
  items: CompletenessItem[]
  is_minimum_complete: boolean
  missing_minimum: string[]
}

interface ProfileBase {
  user_id: number
  full_name: string
  study_program: string | null
  cohort_year: number | null
  domicile: string | null
  bio: string | null
  interest_category: string | null
  preferred_mode: Mode | null
  goal: Goal | null
  open_to_collaborate: boolean
  skills: Skill[]
  portfolios: Portfolio[]
}

export interface Me extends ProfileBase {
  email: string
  availability: AvailabilitySlot[]
  completeness: Completeness
}

export interface PublicUser extends ProfileBase {
  availability_summary: { day: number; day_name: string; periods: string[] }[]
  completeness_percentage: number
}

export type CampaignType = 'Study Group' | 'Competition' | 'Project' | 'Research' | 'Organization'
export type CampaignStatus = 'Draft' | 'Open' | 'Closed' | 'In Progress' | 'Completed'

export interface RoleSkill {
  skill_id: number
  skill_name: string
  minimum_proficiency: Proficiency
  is_required: boolean
}

export interface CampaignRole {
  role_id: number
  role_name: string
  slots_needed: number
  accepted_count: number
  remaining_slots: number
  is_filled: boolean
  requirements: string | null
  screening_question: string | null
  strict_required_skills: boolean
  skills: RoleSkill[]
  active_applications_count?: number
}

export interface MeetingSlot {
  day_of_week: number
  day_name: string
  start_time: string
  end_time: string
}

interface CampaignBase {
  campaign_id: number
  title: string
  type: CampaignType
  status: CampaignStatus
  effective_status: CampaignStatus
  is_accepting_applications: boolean
  registration_deadline: string
  mode: Mode
  location: string | null
  commitment_hours_per_week: number | null
  is_owner: boolean
}

export interface CampaignSummary extends CampaignBase {
  description: string
  creator: { user_id: number; full_name: string }
  roles: { role_id: number; role_name: string; slots_needed: number; remaining_slots: number }[]
  /** Role paling cocok untuk pengguna login; null untuk tamu dan campaign milik sendiri. */
  my_match: { role_id: number; role_name: string; score: number; reasons: MatchReason[]; application_status: ApplicationStatus | null } | null
  total_remaining_slots: number
  skills: string[]
  active_applications_count?: number
  created_at: string
}

export interface CampaignDetail extends CampaignBase {
  has_team: boolean
  is_team_member: boolean
  description: string
  expected_output: string | null
  collaboration_start: string | null
  collaboration_end: string | null
  creator: { user_id: number; full_name: string; study_program: string | null }
  meeting_slots: MeetingSlot[]
  roles: CampaignRole[]
  created_at: string
  updated_at: string
}

export interface Paginated<T> {
  data: T[]
  meta: { current_page: number; last_page: number; total: number; per_page: number }
}

export type ApplicationStatus = 'Pending' | 'Reviewed' | 'Accepted' | 'Rejected' | 'Withdrawn'

export interface MatchReason {
  status: 'ok' | 'partial' | 'missing'
  text: string
  /** Tidak ada pada penjelasan skor lama yang tersimpan sebelum redesign v2. */
  component?: MatchComponentKey
}

export type MatchComponentKey = 'skill' | 'proficiency' | 'schedule' | 'goal' | 'mode' | 'completeness'

export interface MatchResult {
  version: number
  score: number
  components: Record<MatchComponentKey, { label: string; weight: number; value: number; points: number }>
  reasons: MatchReason[]
  strict_unmet: boolean
}

export interface Blocker {
  code: 'is_creator' | 'campaign_closed' | 'role_full' | 'already_applied' | 'profile_incomplete' | 'strict_unmet'
  message: string
}

export interface RoleMatchPreview {
  role_id: number
  match: MatchResult
  can_apply: boolean
  blockers: Blocker[]
  my_application: { application_id: number; status: ApplicationStatus } | null
}

export interface MatchPreview {
  campaign_id: number
  roles: RoleMatchPreview[]
}

export interface MyApplication {
  application_id: number
  status: ApplicationStatus
  match_score: number | null
  match_explanation: MatchResult | null
  cover_letter: string | null
  screening_answer: string | null
  applied_at: string
  updated_at: string
  role: { role_id: number; role_name: string; screening_question: string | null }
  campaign: {
    campaign_id: number
    title: string
    type: CampaignType
    effective_status: CampaignStatus
    registration_deadline: string
    creator: { user_id: number; full_name: string }
  }
}

export interface ReviewApplicant {
  user_id: number
  full_name: string
  study_program: string | null
  cohort_year: number | null
  preferred_mode: Mode | null
  goal: Goal | null
  completeness_percentage: number
  skills: { skill_id: number; skill_name: string; proficiency_level: Proficiency }[]
  portfolios: { portfolio_id: number; title: string; project_url: string | null }[]
  availability_summary: { day: number; day_name: string; periods: string[] }[]
}

export interface ReviewApplication {
  application_id: number
  role_id: number
  status: ApplicationStatus
  match_score: number | null
  match_explanation: MatchResult | null
  cover_letter: string | null
  screening_answer: string | null
  applied_at: string
  updated_at: string
  applicant: ReviewApplicant
}

export interface ReviewRole {
  role_id: number
  role_name: string
  slots_needed: number
  accepted_count: number
  remaining_slots: number
  screening_question: string | null
  skills: RoleSkill[]
  applications: ReviewApplication[]
}

export interface ReviewBoard {
  campaign_id: number
  title: string
  effective_status: CampaignStatus
  roles: ReviewRole[]
}

export interface TeamWorkspace {
  team_id: number
  team_name: string
  campaign: { campaign_id: number; title: string; effective_status: CampaignStatus }
  communication_url: string | null
  repository_url: string | null
  task_board_url: string | null
  first_meeting_at: string | null
  can_edit: boolean
  members: { user_id: number; full_name: string; study_program: string | null; role_name: string | null; is_creator: boolean; joined_at: string }[]
  created_at: string
}

export interface AppNotification {
  notification_id: number
  type: string
  message: string
  link: string | null
  is_read: boolean
  created_at: string
}

export interface NotificationList {
  unread_count: number
  data: AppNotification[]
}
