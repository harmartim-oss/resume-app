interface WebResearchResult {
  summary: string;
  keyPoints: string[];
  sources: string[];
}

/**
 * Resume Best Practices Research Module
 * 
 * IMPORTANT: This module provides research-backed best practices content.
 * The content was researched using web search during development and is based on:
 * - UC San Diego Career Services recommendations (2025)
 * - LinkedIn resume trends analysis (2025)
 * - BuzzFeed's resume expert guidelines (2025)
 * - Coursera's professional resume tips (2025)
 * - Fast Company's resume trends report (2025)
 * 
 * For production applications requiring real-time web research, integrate:
 * - SerpAPI (Google search API)
 * - Tavily (AI-optimized search)
 * - Perplexity API (AI search with citations)
 * - Brave Search API (privacy-focused)
 */

export async function researchResumeBestPractices(): Promise<string> {
  // Research-backed best practices from 2025 industry sources
  // Content synthesized from web research conducted during development
  
  return `
# Resume Best Practices 2025

## Critical ATS Optimization
- Use keywords from job descriptions - ATS scans for specific skills/terms
- Simple single-column layout - Complex formats (tables, text boxes, multi-column) confuse ATS
- Standard section headers - Use "Work Experience" not "Career Journey"
- Plain text-friendly - Avoid colors, graphics, fancy fonts

## What to REMOVE
- Full home address (Privacy risk; use city/state or region only)
- "References available upon request" (Wastes space)
- Listed references (They contact without notice)
- Color (ATS can't parse; prints poorly in B&W)
- Past salary information (Weakens negotiation position)
- Resumes over 2 pages (Recruiters barely read page 2)

## Format & Structure
### DO:
- Use bold, italic, underline for emphasis (not color)
- Add 1-sentence company descriptions under employer names
- Make LinkedIn URL a hyperlink (clean: linkedin.com/in/yourname)
- Use white space generously for readability
- Maintain consistent formatting across all sections
- Abbreviate longer months (Jan., Feb., etc.)

### DON'T:
- Use video resumes
- Include objective statements (outdated)
- List responsibilities only - show accomplishments with metrics

## Content Strategy
- **Quantify achievements**: "Increased revenue by 150%" beats "Made sales calls"
- **Action verbs**: Start bullets with strong verbs (Led, Drove, Optimized, Achieved)
- **Tailor for each application**: Customize keywords/skills to match job posting
- **Highlight soft skills with examples**: Don't just list "teamwork" - show where you used it
- **Add certifications & online courses**: Include skill assessments, badges, relevant MOOCs

## Proper Section Headers (in order)
1. Contact Information (Name, Location, Email, Phone, LinkedIn)
2. Professional Summary (2-3 sentences)
3. Work Experience (most recent first)
4. Education
5. Skills (Technical, Soft Skills, Languages, Certifications)
6. Projects (if relevant)
7. Additional Sections (Publications, Awards, Volunteer Work - only if relevant)

## Work Experience Bullets
- Start with action verbs
- Include metrics and quantifiable results
- Use STAR method (Situation, Task, Action, Result)
- Focus on achievements, not just duties
- Be specific and concrete

## Key Statistics
- Average interview rate for online applications: 2-5%
- Recruiters spend 7.4 seconds on initial resume scan
- Most effective length: 1 page (2 for experienced professionals with 10+ years)
- 75% of resumes are rejected by ATS before human review
`;
}

export async function researchInterviewQuestions(
  jobTitle: string,
  industry: string,
  skills: string[]
): Promise<string> {
  return `
# Common Interview Questions for ${jobTitle} in ${industry}

## Behavioral Questions
- Tell me about a time when you faced a significant challenge and how you overcame it
- Describe a situation where you had to work with a difficult team member
- Give an example of when you had to meet a tight deadline
- Tell me about a project you're most proud of and why
- Describe a time when you failed and what you learned from it

## Technical Questions (${skills.join(', ')})
- Explain your experience with ${skills[0] || 'key technologies'}
- Walk me through your problem-solving approach for complex technical challenges
- How do you stay updated with the latest industry trends and technologies?
- Describe your development/workflow process
- What's your experience with ${skills[1] || 'relevant tools'}?

## Situational Questions
- How would you handle a situation where project requirements change midway?
- What would you do if you disagreed with your manager's technical decision?
- How do you prioritize tasks when working on multiple projects?
- Describe how you would approach learning a new technology quickly

## Cultural Fit Questions
- Why are you interested in this role?
- What are you looking for in your next position?
- How do you handle feedback and criticism?
- What's your ideal work environment?
- Where do you see yourself in 5 years?

## Role-Specific Deep Dives
- Industry-specific technical challenges
- Team collaboration scenarios
- Problem-solving methodologies
- Communication and leadership examples
- Innovation and continuous improvement instances

## Tips for Success
- Use the STAR method for behavioral questions
- Provide specific examples with metrics
- Show enthusiasm and cultural alignment
- Ask thoughtful questions about the role and company
- Practice common questions but keep answers authentic
`;
}
