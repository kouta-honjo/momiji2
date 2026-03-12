export interface Course {
  id: string;
  name: string;
  nameEn: string;
  instructor: string;
  faculty: string;
  term: string;
  schedule: string;
  credits: string;
  category: string;
  overview: string;
  keywords: string;
  language: string;
  syllabusUrl: string;
}

export interface UserProfile {
  faculty: string;
  department: string;
  year: number;
}

export interface CreditRequirement {
  label: string;
  requiredCredits: number;
  matchCategories: string[];
}

export interface RequirementGroup {
  groupLabel: string;
  totalRequired: number;
  requirements: CreditRequirement[];
}

export interface GraduationRequirements {
  faculty: string;
  department: string;
  totalCredits: number;
  groups: RequirementGroup[];
}

export interface Review {
  id: string;
  courseId: string;
  easiness: number;
  satisfaction: number;
  attendance: number;
  comment: string;
  createdAt: string;
}
