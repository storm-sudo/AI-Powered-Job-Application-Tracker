import Anthropic from '@anthropic-ai/sdk'
import OpenAI from 'openai'
import { aiFitAnalysisResponseSchema, aiInterviewTopicsResponseSchema } from '@/schemas/application'
import type { AiFitAnalysis, AiInterviewTopics, AiResumeFeedback } from '@/types'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || 'mock_anthropic_api_key',
})

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'mock_openai_api_key',
})

const SYSTEM_PROMPT = `You are an expert technical recruiter and career coach with 15 years of experience evaluating candidates for software engineering roles. You analyze resumes against job descriptions with precision and give actionable, honest feedback.

Always respond with valid JSON only. No markdown, no explanation outside the JSON structure.`

const hasRealAI = 
  (process.env.ANTHROPIC_API_KEY && process.env.ANTHROPIC_API_KEY !== 'mock_anthropic_api_key') ||
  (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'mock_openai_api_key')

async function callClaude(userPrompt: string): Promise<string> {
  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-5',
    max_tokens: 2000,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: userPrompt }],
  })
  const block = message.content[0]
  if (block.type !== 'text') throw new Error('Unexpected response type from Claude')
  return block.text
}

async function callOpenAI(userPrompt: string): Promise<string> {
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: userPrompt },
    ],
    response_format: { type: 'json_object' },
    max_tokens: 2000,
  })
  return completion.choices[0]?.message?.content ?? '{}'
}

async function callAI(userPrompt: string): Promise<string> {
  if (process.env.ANTHROPIC_API_KEY && process.env.ANTHROPIC_API_KEY !== 'mock_anthropic_api_key') {
    try {
      return await callClaude(userPrompt)
    } catch (err) {
      console.error('Claude failed, falling back to OpenAI:', err)
    }
  }
  if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'mock_openai_api_key') {
    return await callOpenAI(userPrompt)
  }
  throw new Error('No AI API key configured. Set ANTHROPIC_API_KEY or OPENAI_API_KEY.')
}

export async function analyzeFit(
  resumeText: string,
  jobDescription: string
): Promise<AiFitAnalysis> {
  if (!hasRealAI) {
    console.log('[MOCK AI] Running analyzeFit')
    return {
      fitScore: 85,
      fitSummary: "The candidate's background matches the requirements of the job description very well. Strong TypeScript and frontend engineering skills align with the core requirements.",
      fitBreakdown: {
        technicalSkills: 88,
        experience: 82,
        keywords: 80,
        education: 90,
        overallAlignment: 85
      },
      strengths: ["Strong React and TypeScript knowledge", "Experience building rich dashboards", "Solid understanding of API design"],
      gaps: ["No direct experience with AWS or cloud deployments in the resume", "Lacks detailed background with testing tools"],
      resumeSuggestions: [
        {
          priority: "HIGH",
          section: "Skills",
          suggestion: "List experience with AWS and PostgreSQL if you have worked with them.",
          reason: "These are explicitly listed as preferred or required tools in the JD."
        }
      ],
      missingKeywords: ["AWS", "PostgreSQL", "CI/CD"],
      matchedKeywords: ["TypeScript", "React", "Next.js", "Tailwind CSS"]
    }
  }

  const prompt = `Analyze this resume against this job description and return a detailed fit assessment.

RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}

Return ONLY this exact JSON structure:
{
  "fitScore": <integer 0-100>,
  "fitSummary": "<2-3 sentence plain-English summary>",
  "fitBreakdown": {
    "technicalSkills": <0-100>,
    "experience": <0-100>,
    "keywords": <0-100>,
    "education": <0-100>,
    "overallAlignment": <0-100>
  },
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "gaps": ["<gap 1>", "<gap 2>"],
  "resumeSuggestions": [
    {
      "priority": "HIGH|MEDIUM|LOW",
      "section": "Skills|Experience|Summary|Projects",
      "suggestion": "<specific, actionable suggestion>",
      "reason": "<why this matters for this JD>"
    }
  ],
  "missingKeywords": ["<keyword from JD not in resume>"],
  "matchedKeywords": ["<keyword present in both>"]
}`

  const raw = await callAI(prompt)
  const parsed = JSON.parse(raw)
  return aiFitAnalysisResponseSchema.parse(parsed)
}

export async function generateInterviewTopics(
  jobDescription: string,
  resumeText: string
): Promise<AiInterviewTopics> {
  if (!hasRealAI) {
    console.log('[MOCK AI] Running generateInterviewTopics')
    return {
      technical: [
        { topic: "React performance optimization", likelihood: "HIGH", sampleQuestion: "How do you optimize a page with a very long list of dynamic items in React?" }
      ],
      behavioral: [
        { topic: "Prioritization and deadlines", likelihood: "HIGH", sampleQuestion: "Tell me about a time you had to balance building features against fixing tech debt." }
      ],
      systemDesign: [
        { topic: "Real-time updates", likelihood: "MEDIUM", sampleQuestion: "How would you design a dashboard that updates metrics in real-time as users make changes?" }
      ],
      companySpecific: [
        { topic: "Culture and values", likelihood: "MEDIUM", sampleQuestion: "Why do you want to join our engineering team and how do you align with our focus on product-led growth?" }
      ],
      prepAdvice: "Focus on explaining your design choices in frontend performance and basic system design. Be ready with structured STAR responses for behavioral questions."
    }
  }

  const prompt = `Based on this job description and candidate resume, predict the most likely interview topics and questions.

JOB DESCRIPTION:
${jobDescription}

CANDIDATE BACKGROUND SUMMARY:
${resumeText}

Return ONLY this JSON:
{
  "technical": [
    { "topic": "<topic name>", "likelihood": "HIGH|MEDIUM|LOW", "sampleQuestion": "<question>" }
  ],
  "behavioral": [
    { "topic": "<topic>", "likelihood": "HIGH|MEDIUM|LOW", "sampleQuestion": "<STAR-format question>" }
  ],
  "systemDesign": [
    { "topic": "<topic>", "likelihood": "HIGH|MEDIUM|LOW", "sampleQuestion": "<design question>" }
  ],
  "companySpecific": [
    { "topic": "<topic>", "likelihood": "HIGH|MEDIUM|LOW", "sampleQuestion": "<question about company/role>" }
  ],
  "prepAdvice": "<2-3 sentences of specific prep advice>"
}`

  const raw = await callAI(prompt)
  const parsed = JSON.parse(raw)
  return aiInterviewTopicsResponseSchema.parse(parsed)
}

export async function generateCoverLetter(
  userName: string,
  jobTitle: string,
  companyName: string,
  jobDescription: string,
  resumeText: string
): Promise<string> {
  if (!hasRealAI) {
    console.log('[MOCK AI] Running generateCoverLetter')
    return `Dear Hiring Team,

I am writing to express my strong interest in the ${jobTitle} position at ${companyName}. With my background in full-stack development and building high-performance web applications, I am excited about the opportunity to contribute to your team.

At my previous roles, I designed and optimized complex systems using React, TypeScript, and database technologies. I enjoy crafting robust, state-of-the-art architectures with smooth user experiences, aligning perfectly with your requirements for visual excellence and premium quality.

Thank you for your time and consideration. I look forward to discussing how my experience can help your team succeed.

Sincerely,
${userName}`
  }

  const prompt = `Write a professional, genuine cover letter for this job application.

CANDIDATE NAME: ${userName}
JOB TITLE: ${jobTitle}
COMPANY: ${companyName}
JOB DESCRIPTION: ${jobDescription}
RESUME/BACKGROUND: ${resumeText}

Guidelines:
- 3 short paragraphs max
- Opening: Hook that shows genuine interest, not "I am writing to apply"
- Middle: Connect 2-3 specific resume achievements to JD requirements
- Closing: Clear CTA, professional sign-off
- Tone: Confident, human, direct
- Length: 200-280 words

Return only the cover letter text, no JSON wrapper, no subject line.`

  return await callAI(prompt)
}

export async function analyzeResume(resumeText: string): Promise<AiResumeFeedback> {
  if (!hasRealAI) {
    console.log('[MOCK AI] Running analyzeResume')
    return {
      overallScore: 82,
      sections: {
        summary: { score: 85, feedback: "Solid, professional summary that sets clear expectations.", suggestions: ["Quantify your overall years of experience and core specialties."] },
        experience: { score: 80, feedback: "Good descriptions of roles, but could use more metrics.", suggestions: ["Add numbers to show the impact of your changes, e.g., improved load time by 30%."] },
        skills: { score: 90, feedback: "Well-organized skills section featuring relevant modern technologies.", suggestions: ["Group skills by category like Languages, Frameworks, and Tools for readability."] },
        projects: { score: 75, feedback: "Interesting projects but lacks clear alignment with modern production best practices.", suggestions: ["Elaborate on database schemas and hosting/deployment architectures used."] }
      },
      quickWins: ["Bold key technologies in your experience descriptions.", "Quantify achievements with percentages and dollar amounts.", "Align formatting to a clean, modern single-column layout."],
      atsScore: 78,
      atsTips: ["Ensure you use standard section headings like 'Professional Experience' instead of custom titles.", "Avoid placing critical details inside tables or text boxes as parsing engines might ignore them."]
    }
  }

  const prompt = `Review this resume as a senior engineering recruiter. Provide specific, actionable improvements.

RESUME:
${resumeText}

Return ONLY this JSON:
{
  "overallScore": <0-100>,
  "sections": {
    "summary": { "score": <0-100>, "feedback": "<feedback>", "suggestions": ["<s1>", "<s2>"] },
    "experience": { "score": <0-100>, "feedback": "<feedback>", "suggestions": ["<s1>", "<s2>"] },
    "skills": { "score": <0-100>, "feedback": "<feedback>", "suggestions": ["<s1>", "<s2>"] },
    "projects": { "score": <0-100>, "feedback": "<feedback>", "suggestions": ["<s1>", "<s2>"] }
  },
  "quickWins": ["<high-impact improvement 1>", "<2>", "<3>"],
  "atsScore": <0-100>,
  "atsTips": ["<ATS optimization tip>"]
}`

  const raw = await callAI(prompt)
  const parsed = JSON.parse(raw)
  return parsed as AiResumeFeedback
}

export function estimateTokenCost(inputTokens: number, outputTokens: number, model: string): number {
  // Approximate costs in USD
  const costs: Record<string, { input: number; output: number }> = {
    'claude-sonnet-4-5': { input: 0.000003, output: 0.000015 },
    'gpt-4o': { input: 0.000005, output: 0.000015 },
  }
  const c = costs[model] ?? costs['claude-sonnet-4-5']
  return inputTokens * c.input + outputTokens * c.output
}
