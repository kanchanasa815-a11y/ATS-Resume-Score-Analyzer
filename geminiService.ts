import { GoogleGenAI, Type } from "@google/genai";

const getAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "undefined" || apiKey === "") {
    throw new Error("GEMINI_API_KEY is missing. Please check your .env file and ensure you have added your key correctly.");
  }
  return new GoogleGenAI({ apiKey });
};

export interface ScoreBreakdown {
  ats: number;
  formatting: number;
  keywords: number;
  impact: number;
}

export interface ResumeAnalysis {
  score: number;
  scoreBreakdown: ScoreBreakdown;
  percentile: number;
  tone: string;
  quantifiableAchievements: number;
  strengths: string[];
  weaknesses: string[];
  suggestions: string;
  jobRoles: {
    role: string;
    match: number;
  }[];
  elevatorPitch: string;
  interviewQuestions: string[];
  actionPlan: {
    task: string;
    priority: 'High' | 'Medium' | 'Low';
    impact: string;
  }[];
}

export interface JobMatchAnalysis {
  matchScore: number;
  missingKeywords: string[];
  resumeGaps: string[];
  tailoringSuggestions: string;
  coverLetter: string;
}

export interface LinkedInOptimization {
  headline: string;
  about: string;
  experienceSuggestions: string;
  skillsToHighlight: string[];
  profileTips: string;
}

function extractJSON(text: string) {
  try {
    // Try to find JSON block if AI wrapped it in markdown
    const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/\{[\s\S]*\}/);
    const jsonStr = jsonMatch ? (jsonMatch[1] || jsonMatch[0]) : text;
    return JSON.parse(jsonStr);
  } catch (e) {
    console.error("Failed to parse AI response as JSON:", text);
    throw new Error("The AI returned an invalid response format. Please try again.");
  }
}

export async function analyzeResume(resumeText: string): Promise<ResumeAnalysis> {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        role: "user",
        parts: [
          {
            text: `You are an expert AI Resume Analyzer and Career Advisor. Analyze the following resume and provide a detailed structured report.

Resume Text:
${resumeText}

Please provide the output in JSON format with the following structure:
{
  "score": number (0-100),
  "scoreBreakdown": {
    "ats": number (0-100),
    "formatting": number (0-100),
    "keywords": number (0-100),
    "impact": number (0-100)
  },
  "percentile": number (0-100, e.g. 85 means top 15%),
  "tone": string (e.g. "Professional & Authoritative", "Creative & Energetic"),
  "quantifiableAchievements": number (count of metrics/numbers found),
  "strengths": string[],
  "weaknesses": string[],
  "suggestions": string (markdown formatted detailed suggestions),
  "jobRoles": [
    { "role": string, "match": number (0-100) }
  ],
  "elevatorPitch": string (a compelling 30-second summary of the candidate),
  "interviewQuestions": string[] (3-5 tailored behavioral or technical interview questions based on the resume),
  "actionPlan": [
    { "task": string, "priority": "High" | "Medium" | "Low", "impact": string }
  ]
}`
          }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.NUMBER },
          scoreBreakdown: {
            type: Type.OBJECT,
            properties: {
              ats: { type: Type.NUMBER },
              formatting: { type: Type.NUMBER },
              keywords: { type: Type.NUMBER },
              impact: { type: Type.NUMBER }
            },
            required: ["ats", "formatting", "keywords", "impact"]
          },
          percentile: { type: Type.NUMBER },
          tone: { type: Type.STRING },
          quantifiableAchievements: { type: Type.NUMBER },
          strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
          weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
          suggestions: { type: Type.STRING },
          jobRoles: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                role: { type: Type.STRING },
                match: { type: Type.NUMBER }
              },
              required: ["role", "match"]
            }
          },
          elevatorPitch: { type: Type.STRING },
          interviewQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
          actionPlan: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                task: { type: Type.STRING },
                priority: { type: Type.STRING },
                impact: { type: Type.STRING }
              },
              required: ["task", "priority", "impact"]
            }
          }
        },
        required: ["score", "scoreBreakdown", "percentile", "tone", "quantifiableAchievements", "strengths", "weaknesses", "suggestions", "jobRoles", "elevatorPitch", "interviewQuestions", "actionPlan"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI. The service might be busy, please try again in a few seconds.");
  
  return extractJSON(text) as ResumeAnalysis;
}

export async function analyzeJobMatch(resumeText: string, jobDescription: string): Promise<JobMatchAnalysis> {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        role: "user",
        parts: [
          {
            text: `You are an expert Career Coach. Compare the following resume with the job description provided.
            
Resume:
${resumeText}

Job Description:
${jobDescription}

Please provide:
1. A match score (0-100).
2. Keywords from the job description missing in the resume.
3. Specific gaps in experience or skills.
4. Suggestions on how to tailor the resume for this specific job.
5. A professionally written, tailored cover letter.

Provide the output in JSON format:
{
  "matchScore": number,
  "missingKeywords": string[],
  "resumeGaps": string[],
  "tailoringSuggestions": string (markdown),
  "coverLetter": string (markdown)
}`
          }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          matchScore: { type: Type.NUMBER },
          missingKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
          resumeGaps: { type: Type.ARRAY, items: { type: Type.STRING } },
          tailoringSuggestions: { type: Type.STRING },
          coverLetter: { type: Type.STRING }
        },
        required: ["matchScore", "missingKeywords", "resumeGaps", "tailoringSuggestions", "coverLetter"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");
  
  return extractJSON(text) as JobMatchAnalysis;
}

export async function optimizeLinkedIn(resumeText: string): Promise<LinkedInOptimization> {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        role: "user",
        parts: [
          {
            text: `You are a LinkedIn Profile Expert. Based on this resume, provide a comprehensive LinkedIn profile optimization plan.

Resume:
${resumeText}

Please provide:
1. A compelling LinkedIn Headline.
2. A professional 'About' summary.
3. Suggestions for the 'Experience' section.
4. Top 5-10 skills to highlight.
5. General profile improvement tips (banner, photo, settings).

Provide the output in JSON format:
{
  "headline": string,
  "about": string (markdown),
  "experienceSuggestions": string (markdown),
  "skillsToHighlight": string[],
  "profileTips": string (markdown)
}`
          }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          headline: { type: Type.STRING },
          about: { type: Type.STRING },
          experienceSuggestions: { type: Type.STRING },
          skillsToHighlight: { type: Type.ARRAY, items: { type: Type.STRING } },
          profileTips: { type: Type.STRING }
        },
        required: ["headline", "about", "experienceSuggestions", "skillsToHighlight", "profileTips"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");
  
  return extractJSON(text) as LinkedInOptimization;
}
