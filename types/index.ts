export interface StudentProfile {
  name: string;
  email: string;
  title: string;
  skills: string[];
  targetRole: string;
  location: string;
  rawText: string;
}

export interface InternshipOffer {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  url: string;
  matchScore: number;
  missingSkills: string[];
}

export interface ApplicationItem {
  id: string;
  offer: InternshipOffer;
  tailoredCvHtml: string;
  coverMessage: string;
  status: 'validated' | 'applied' | 'interview';
  updatedAt: string;
}
