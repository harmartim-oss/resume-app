import OpenAI from "openai";
import { ResumeData } from "@shared/schema";

let openai: OpenAI | null = null;
if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({ 
    apiKey: process.env.OPENAI_API_KEY 
  });
}

export interface AnalysisResult {
  overallScore: number;
  suggestions: Array<{
    category: string;
    priority: "high" | "medium" | "low";
    suggestion: string;
    improvement: string;
  }>;
  strengths: string[];
  weaknesses: string[];
  improvedSections: {
    personalInfo?: Partial<ResumeData['personalInfo']>;
    experience?: Array<Partial<ResumeData['experience'][0]>>;
    education?: Array<Partial<ResumeData['education'][0]>>;
    skills?: Partial<ResumeData['skills']>;
    publications?: Partial<ResumeData['publications']>;
  };
}

export interface StructuredResumeData {
  personalInfo: {
    name?: string;
    email?: string;
    phone?: string;
    location?: string;
    linkedin?: string;
    website?: string;
  };
  professionalSummary?: string;
  experience: Array<{
    company: string;
    position: string;
    startDate: string;
    endDate: string;
    location?: string;
    responsibilities: string[];
    achievements: string[];
  }>;
  education: Array<{
    institution: string;
    degree: string;
    field: string;
    graduationDate: string;
    gpa?: string;
  }>;
  skills: {
    technical: string[];
    soft: string[];
    languages?: string[];
    certifications?: string[];
  };
  projects?: Array<{
    name: string;
    description: string;
    technologies: string[];
  }>;
}

export interface JobMatchAnalysis {
  overallMatch: number;
  keywordMatches: Array<{
    keyword: string;
    present: boolean;
    importance: "high" | "medium" | "low";
  }>;
  skillsGap: string[];
  recommendations: Array<{
    category: string;
    suggestion: string;
    priority: "high" | "medium" | "low";
  }>;
  strengthsAlignment: string[];
  tailoredSuggestions: string[];
}

export interface InterviewQuestion {
  id: string;
  question: string;
  type: "behavioral" | "technical" | "situational" | "cultural";
  difficulty: "easy" | "medium" | "hard";
  context?: string;
  suggestedApproach?: string;
}

export interface InterviewFeedback {
  score: number;
  strengths: string[];
  improvements: string[];
  suggestedAnswer: string;
  detailedFeedback: string;
}

export async function analyzeResume(resumeText: string, currentData?: ResumeData): Promise<AnalysisResult> {
  if (!openai || !process.env.OPENAI_API_KEY) {
    throw new Error('OpenAI API key not configured');
  }

  try {
    const prompt = `Analyze this resume and provide detailed improvement suggestions. Focus on:
1. Content quality and relevance
2. Professional presentation
3. Skills alignment with industry standards
4. Achievement quantification
5. Format and structure improvements

Resume content:
${resumeText}

${currentData ? `Current structured data: ${JSON.stringify(currentData, null, 2)}` : ''}

Provide analysis in JSON format with:
- overallScore (1-100)
- suggestions array with category, priority, suggestion, improvement
- strengths array
- weaknesses array
- improvedSections with specific text improvements`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [
        {
          role: "system",
          content: "You are an expert resume analyst and career coach. Provide detailed, actionable feedback to improve resume effectiveness. Focus on industry best practices and ATS optimization."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
    });

    const analysis = JSON.parse(response.choices[0].message.content || '{}');
    return analysis as AnalysisResult;
  } catch (error) {
    console.error('Error analyzing resume:', error);
    throw new Error('Failed to analyze resume with AI');
  }
}

export async function parseResumeWithNLP(resumeText: string): Promise<StructuredResumeData> {
  if (!openai || !process.env.OPENAI_API_KEY) {
    throw new Error('OpenAI API key not configured');
  }

  try {
    const prompt = `Parse this resume text using advanced NLP/NLU to extract and structure all information. Understand the context and meaning, not just keywords.

Resume text:
${resumeText}

Extract and return a comprehensive JSON structure with:
- personalInfo (name, email, phone, location, linkedin, website)
- professionalSummary (if present)
- experience (array with company, position, dates, location, responsibilities array, achievements array)
- education (array with institution, degree, field, graduation date, gpa if mentioned)
- skills (technical array, soft array, languages array if mentioned, certifications array if mentioned)
- projects (array with name, description, technologies if mentioned)

Be intelligent about parsing dates, understanding job titles, identifying achievements vs responsibilities, and extracting skills from context.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert NLP system specialized in understanding and parsing resume documents. Extract structured information with high accuracy, understanding context and implicit information."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.2,
    });

    const parsed = JSON.parse(response.choices[0].message.content || '{}');
    return parsed as StructuredResumeData;
  } catch (error) {
    console.error('Error parsing resume with NLP:', error);
    throw new Error('Failed to parse resume');
  }
}

export async function restructureResumeWithBestPractices(
  resumeData: StructuredResumeData,
  bestPractices: string
): Promise<StructuredResumeData> {
  if (!openai || !process.env.OPENAI_API_KEY) {
    throw new Error('OpenAI API key not configured');
  }

  try {
    const prompt = `Restructure this resume according to current industry best practices and ATS optimization guidelines.

Current Resume Data:
${JSON.stringify(resumeData, null, 2)}

Best Practices to Apply:
${bestPractices}

Reorganize the resume with:
1. Proper section headings (Work Experience, Education, Skills, etc.)
2. Optimized content order (most relevant first)
3. Quantified achievements with metrics
4. Action verbs for bullet points
5. ATS-friendly formatting (no fancy characters)
6. Keyword optimization
7. Remove outdated sections
8. Add professional summary if missing
9. Improve bullet points with STAR method where applicable

Return the restructured resume data in the same JSON format, but improved.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert resume writer and career coach. Restructure resumes following current industry best practices, ATS optimization, and professional standards."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
    });

    const restructured = JSON.parse(response.choices[0].message.content || '{}');
    return restructured as StructuredResumeData;
  } catch (error) {
    console.error('Error restructuring resume:', error);
    throw new Error('Failed to restructure resume');
  }
}

export async function analyzeJobMatch(
  resumeText: string,
  jobDescription: string
): Promise<JobMatchAnalysis> {
  if (!openai || !process.env.OPENAI_API_KEY) {
    throw new Error('OpenAI API key not configured');
  }

  try {
    const prompt = `Analyze how well this resume matches the job description. Provide detailed insights.

Resume:
${resumeText}

Job Description:
${jobDescription}

Analyze and return JSON with:
- overallMatch (0-100 score)
- keywordMatches (array with keyword, present boolean, importance level)
- skillsGap (array of missing skills)
- recommendations (array with category, suggestion, priority)
- strengthsAlignment (array of matching strengths)
- tailoredSuggestions (array of specific changes to make resume fit better)`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert at analyzing job-resume fit. Provide detailed, actionable insights on how to tailor resumes for specific job opportunities."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
    });

    const analysis = JSON.parse(response.choices[0].message.content || '{}');
    return analysis as JobMatchAnalysis;
  } catch (error) {
    console.error('Error analyzing job match:', error);
    throw new Error('Failed to analyze job match');
  }
}

export async function generateInterviewQuestions(
  jobDescription: string,
  resumeText: string,
  researchedQuestions: string,
  previousQuestions: InterviewQuestion[] = []
): Promise<InterviewQuestion> {
  if (!openai || !process.env.OPENAI_API_KEY) {
    throw new Error('OpenAI API key not configured');
  }

  try {
    const previousQuestionsText = previousQuestions.length > 0 
      ? `Previously asked: ${previousQuestions.map(q => q.question).join(', ')}`
      : 'This is the first question';

    const prompt = `Generate a relevant interview question based on the job description and candidate's resume.

Job Description:
${jobDescription}

Resume:
${resumeText}

Research on Common Interview Questions for This Role:
${researchedQuestions}

${previousQuestionsText}

Generate ONE new, unique interview question that:
1. Is relevant to the job role
2. Tests skills mentioned in the job description
3. Relates to the candidate's experience
4. Is not a duplicate of previous questions
5. Includes context and suggested approach

Return JSON with: id, question, type (behavioral/technical/situational/cultural), difficulty (easy/medium/hard), context, suggestedApproach`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert interviewer and talent assessor. Generate thoughtful, relevant interview questions that assess both technical skills and cultural fit."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.6,
    });

    const question = JSON.parse(response.choices[0].message.content || '{}');
    return question as InterviewQuestion;
  } catch (error) {
    console.error('Error generating interview question:', error);
    throw new Error('Failed to generate interview question');
  }
}

export async function evaluateInterviewAnswer(
  question: InterviewQuestion,
  answer: string,
  jobDescription: string
): Promise<InterviewFeedback> {
  if (!openai || !process.env.OPENAI_API_KEY) {
    throw new Error('OpenAI API key not configured');
  }

  try {
    const prompt = `Evaluate this interview answer and provide detailed feedback.

Question: ${question.question}
Type: ${question.type}
Difficulty: ${question.difficulty}

Candidate's Answer:
${answer}

Job Context:
${jobDescription}

Evaluate and return JSON with:
- score (0-10)
- strengths (array of what was good)
- improvements (array of specific areas to improve)
- suggestedAnswer (a better version of the answer)
- detailedFeedback (comprehensive feedback paragraph)

Consider: STAR method usage, specificity, relevance, communication clarity, and alignment with job requirements.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert interview coach and talent evaluator. Provide constructive, detailed feedback that helps candidates improve their interview performance."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.4,
    });

    const feedback = JSON.parse(response.choices[0].message.content || '{}');
    return feedback as InterviewFeedback;
  } catch (error) {
    console.error('Error evaluating interview answer:', error);
    throw new Error('Failed to evaluate answer');
  }
}

export async function generateImprovedContent(originalText: string, suggestions: string[]): Promise<string> {
  if (!openai || !process.env.OPENAI_API_KEY) {
    throw new Error('OpenAI API key not configured');
  }

  try {
    const prompt = `Improve this resume content based on the following suggestions:
${suggestions.join('\n')}

Original content:
${originalText}

Provide only the improved version without explanations.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a professional resume writer. Improve the given content to be more impactful, quantified, and professionally written while maintaining accuracy."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.4,
    });

    return response.choices[0].message.content || originalText;
  } catch (error) {
    console.error('Error generating improved content:', error);
    return originalText;
  }
}