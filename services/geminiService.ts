import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AnalysisResult } from "../types";

const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    score: {
      type: Type.NUMBER,
      description: "Overall resume score from 0 to 100 based on quality, relevance, and ATS friendliness.",
    },
    summary: {
      type: Type.STRING,
      description: "A 2-3 sentence executive summary of the resume's quality.",
    },
    strengths: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of 3-5 strong points.",
    },
    weaknesses: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of 3-5 weak points.",
    },
    missingKeywords: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of critical keywords missing from the resume based on the job description or general industry standards.",
    },
    grammarIssues: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          original: { type: Type.STRING },
          suggestion: { type: Type.STRING },
          reason: { type: Type.STRING },
        },
        required: ["original", "suggestion", "reason"],
      },
      description: "List of grammar or phrasing improvements.",
    },
    detailedSuggestions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          section: { type: Type.STRING },
          suggestion: { type: Type.STRING },
          priority: { type: Type.STRING, enum: ["High", "Medium", "Low"] },
        },
        required: ["section", "suggestion", "priority"],
      },
      description: "Actionable suggestions for improvement.",
    },
  },
  required: ["score", "summary", "strengths", "weaknesses", "missingKeywords", "grammarIssues", "detailedSuggestions"],
};

export const analyzeResume = async (
  resumeText: string,
  jobDescription: string,
  apiKey: string
): Promise<AnalysisResult> => {
  if (!apiKey) throw new Error("API Key is missing");

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
    You are an expert Senior Technical Recruiter and Resume Coach. 
    Analyze the following resume text against the provided job description (if any).
    
    RESUME TEXT:
    "${resumeText.slice(0, 15000)}" 
    
    JOB DESCRIPTION:
    "${jobDescription ? jobDescription.slice(0, 5000) : "General AI Software Engineer Role"}"
    
    Provide a strict JSON response.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        systemInstruction: "You are a strict, helpful, and highly observant AI Resume Analyzer. Be critical but constructive.",
      },
    });

    const text = response.text;
    if (!text) throw new Error("Empty response from AI");
    
    return JSON.parse(text) as AnalysisResult;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};