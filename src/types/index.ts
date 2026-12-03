export type UserRole = 'SUPER_ADMIN' | 'MERCHANT' | 'JOB_SEEKER';
export type MerchantStatus = 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED' | null;
export type VacancyStatus = 'PENDING_APPROVAL' | 'PUBLISHED' | 'REJECTED' | 'CLOSED';
export type EmploymentType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP' | 'REMOTE';
export type ApplicationStatus = 'PENDING' | 'REVIEWED' | 'INTERVIEW' | 'ACCEPTED' | 'REJECTED';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  email_verified_at: string | null;
  merchant_status: MerchantStatus;
  is_active: boolean;
  created_at?: string;
  company_id?: number | null;
  company_name?: string | null;
  industry?: string | null;
  website_url?: string | null;
  verification_note?: string | null;
}

export interface CompanyProfile {
  id: number;
  user_id: number;
  company_name: string;
  industry: string | null;
  description: string | null;
  address: string | null;
  website_url: string | null;
  logo_path: string | null;
  verification_note: string | null;
  merchant_status?: MerchantStatus;
}

export interface Vacancy {
  id: number;
  company_id: number;
  title: string;
  description: string;
  requirements: string;
  location: string;
  employment_type: EmploymentType;
  salary_min: number | null;
  salary_max: number | null;
  status: VacancyStatus;
  review_note: string | null;
  deadline_at: string | null;
  created_at: string;
  updated_at?: string;
  company_name?: string;
  industry?: string | null;
  logo_path?: string | null;
  website_url?: string | null;
  company_description?: string | null;
  company_address?: string | null;
  merchant_status?: MerchantStatus;
  isSaved?: boolean;
  hasApplied?: boolean;
  myApplicationStatus?: ApplicationStatus | null;
  applicantCount?: number;
  pendingApplicantCount?: number;
}

export interface ApplicationItem {
  id: number;
  vacancy_id: number;
  job_seeker_id?: number;
  status: ApplicationStatus;
  cover_letter: string | null;
  merchant_note: string | null;
  applied_at: string;
  updated_at: string;
  vacancy_title?: string;
  location?: string;
  employment_type?: EmploymentType;
  salary_min?: number | null;
  salary_max?: number | null;
  company_id?: number;
  company_name?: string;
  logo_path?: string | null;
  seeker_name?: string;
  seeker_email?: string;
  headline?: string | null;
  phone?: string | null;
  seeker_location?: string | null;
  summary?: string | null;
  cv_file_path?: string | null;
  cv_original_name?: string | null;
}

export interface SeekerProfile {
  id: number;
  userId: number;
  headline: string | null;
  phone: string | null;
  location: string | null;
  summary: string | null;
  cvFilePath: string | null;
  cvOriginalName: string | null;
  skills: string[];
  experiences: Array<{
    id?: number;
    company: string;
    role: string;
    startDate: string;
    endDate: string | null;
    description: string | null;
  }>;
  educations: Array<{
    id?: number;
    institution: string;
    degree: string;
    fieldOfStudy: string | null;
    startYear: number;
    endYear: number | null;
  }>;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors: Array<{ field: string; message: string }> | null;
}
