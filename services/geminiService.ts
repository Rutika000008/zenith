import { GoogleGenAI, Type } from "@google/genai";
import { Question, AIAnalysisResult, TimetableEntry, SyllabusModule, AcademicReport } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateExamQuestions = async (
  subject: string,
  topic: string,
  difficulty: string,
  count: number = 5
): Promise<Question[]> => {
  if (!apiKey) return [];

  const prompt = `Generate ${count} multiple-choice questions for a ${difficulty} level exam on the subject "${subject}", specifically focusing on "${topic}". 
  Provide the output in JSON format containing an array of objects with 'text' (question string), 'options' (array of 4 strings), and 'correctAnswer' (index 0-3).`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.INTEGER },
              text: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              correctAnswer: { type: Type.INTEGER }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    
    // Add IDs if missing or regenerate simple ones
    const questions = JSON.parse(text) as Question[];
    return questions.map((q, idx) => ({ ...q, id: Date.now() + idx }));
  } catch (error) {
    console.error("Gemini API Error:", error);
    return [];
  }
};

export const analyzeStudentPerformance = async (studentData: any): Promise<AIAnalysisResult | null> => {
  if (!apiKey) return null;

  const dataStr = JSON.stringify(studentData);
  const prompt = `Analyze the following student performance data and provide a brief summary, 3 actionable recommendations for improvement, and an overall risk assessment (Low, Medium, High).
  Data: ${dataStr}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            riskLevel: { type: Type.STRING, enum: ['Low', 'Medium', 'High'] }
          }
        }
      }
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(text) as AIAnalysisResult;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return null;
  }
};

export const generateTimetable = async (subjects: string[]): Promise<TimetableEntry[]> => {
  if (!apiKey) return [];

  const subjectsStr = subjects.join(", ");
  const prompt = `Create a balanced weekly school timetable (Monday to Friday) for the following subjects: ${subjectsStr}. 
  School hours are typically 09:00 to 15:00. Assign a realistic duration (e.g., 1 hour) for each slot.
  Assign random room numbers (e.g., Room 101, Lab A).
  Return a JSON array of objects with keys: day, startTime (HH:MM), endTime (HH:MM), subject, room.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              day: { type: Type.STRING, enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] },
              startTime: { type: Type.STRING },
              endTime: { type: Type.STRING },
              subject: { type: Type.STRING },
              room: { type: Type.STRING }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    
    const entries = JSON.parse(text) as Omit<TimetableEntry, 'id'>[];
    return entries.map((entry, idx) => ({ ...entry, id: `generated-${Date.now()}-${idx}` }));
  } catch (error) {
    console.error("Gemini Timetable Error:", error);
    return [];
  }
};

export const generateCourseDetails = async (courseName: string): Promise<{ description: string; topics: string[] } | null> => {
  if (!apiKey) return null;

  const prompt = `Generate a concise academic description (approx 50-70 words) and a list of 5 key syllabus topics for a university course titled "${courseName}".
  Return JSON with keys: "description" (string) and "topics" (array of strings).`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            description: { type: Type.STRING },
            topics: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Course Details Error:", error);
    return null;
  }
};

export const generateSyllabus = async (courseName: string, description: string): Promise<SyllabusModule[]> => {
  if (!apiKey) return [];

  const prompt = `Create a structured 10-week syllabus for the course "${courseName}". 
  Course Description: "${description}".
  For each week, provide a title and a brief description of the learning module.
  Return a JSON array of objects with keys: "week" (integer), "title" (string), "description" (string).`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              week: { type: Type.INTEGER },
              title: { type: Type.STRING },
              description: { type: Type.STRING }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    return JSON.parse(text) as SyllabusModule[];
  } catch (error) {
    console.error("Gemini Syllabus Error:", error);
    return [];
  }
};

export const generateAcademicReport = async (
  studentName: string,
  grade: string,
  gpa: number,
  attendance: number,
  subjects: Record<string, number>
): Promise<AcademicReport | null> => {
  if (!apiKey) return null;

  const subjectsStr = JSON.stringify(subjects);
  const prompt = `Act as a senior academic counselor. Generate a professional progress report for student ${studentName} (Grade: ${grade}).
  Current GPA: ${gpa}. Attendance: ${attendance}%.
  Subject Scores (out of 100): ${subjectsStr}.
  
  Provide a JSON response with:
  - "overallAssessment": A paragraph summarizing their performance.
  - "strengths": Array of 3 key academic strengths.
  - "areasForImprovement": Array of 3 specific areas to improve.
  - "semesterOutlook": A prediction/outlook for the rest of the semester based on current trends.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallAssessment: { type: Type.STRING },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            areasForImprovement: { type: Type.ARRAY, items: { type: Type.STRING } },
            semesterOutlook: { type: Type.STRING }
          }
        }
      }
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(text) as AcademicReport;
  } catch (error) {
    console.error("Gemini Academic Report Error:", error);
    return null;
  }
};
