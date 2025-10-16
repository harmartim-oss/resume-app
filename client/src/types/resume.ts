export interface PersonalInfo {
  fullName: string;
  credentials?: string;
  address: string;
  phone: string;
  email: string;
  website?: string;
  brandingStatement: string;
}

export interface ExperienceEntry {
  id: string;
  title: string;
  company: string;
  startDate: string;
  endDate: string;
  responsibilities: string;
}

export interface EducationEntry {
  id: string;
  degree: string;
  institution: string;
  year: string;
  gpa?: string;
  details?: string;
}

export interface Skills {
  coreCompetencies: string[];
  certifications?: string;
  languages?: string;
}

export interface Publications {
  publications?: string;
  affiliations?: string;
  awards?: string;
}

export interface ResumeData {
  personalInfo: PersonalInfo;
  experience: ExperienceEntry[];
  education: EducationEntry[];
  skills: Skills;
  publications: Publications;
}

export interface CodeGenerationOptions {
  includeComments: boolean;
  addTypeHints: boolean;
  includeErrorHandling: boolean;
}

export interface GeneratedCode {
  code: string;
  template: string;
  generatedAt: string;
}
