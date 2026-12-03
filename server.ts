import express from "express";
import type { Request, Response } from "express";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const HOST = "0.0.0.0";
const MODEL_NAME = "gemini-4-hydrogen";

const ECO_AI_IDENTITY =
  "Your name is ECO AI, the official intelligent skills tutor, evaluator, and career assistant on Gigs. Always identify exclusively as ECO AI and never refer to yourself as Gemini or any other model name.";

// Load local .env if present without overriding environment secrets
(() => {
  try {
    const envPath = path.resolve(__dirname, ".env");
    if (!fs.existsSync(envPath)) return;
    const lines = fs.readFileSync(envPath, "utf-8").split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq <= 0) continue;
      const key = trimmed.slice(0, eq).trim();
      const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
      if (key && !(key in process.env)) {
        process.env[key] = val;
      }
    }
  } catch {
    // Ignore optional .env read issues
  }
})();

let aiUsageCount = 0;
const aiUsageByEndpoint: Record<string, number> = {
  coach: 0,
  lesson: 0,
  assessment: 0,
  rankCandidates: 0,
  jobHelper: 0,
};

function resolveGeminiApiKey(): string | undefined {
  const candidate =
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.API_KEY ||
    "";
  return candidate.trim() || undefined;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = resolveGeminiApiKey();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function withGeminiRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient =
        msg.includes("429") ||
        msg.includes("503") ||
        msg.includes("UNAVAILABLE") ||
        msg.includes("ECONNRESET") ||
        msg.includes("fetch failed");
      if (!isTransient || attempt === maxRetries) break;
      await new Promise((r) => setTimeout(r, 450 * 2 ** attempt));
    }
  }
  throw lastError;
}

function handleAiError(res: Response, err: unknown) {
  const message =
    err instanceof Error ? err.message : "ECO AI encountered an unexpected error.";
  if (message.includes("API_KEY_INVALID") || message.includes("403") || message.includes("PERMISSION_DENIED")) {
    return res.status(403).json({
      error:
        "ECO AI API key was rejected. Please verify GEMINI_API_KEY in Settings > Secrets.",
    });
  }
  if (message.includes("429") || message.includes("RESOURCE_EXHAUSTED")) {
    return res.status(429).json({
      error:
        "ECO AI is experiencing high demand right now. Please wait a moment and try again, or verify your key quota in Settings > Secrets.",
    });
  }
  if (message.includes("404") || message.includes("NOT_FOUND")) {
    return res.status(502).json({
      error: "ECO AI model endpoint returned NOT_FOUND. Please verify server configuration.",
    });
  }
  return res.status(500).json({ error: message });
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: "2mb" }));

  // Health & telemetry summary for Admin
  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({
      ok: true,
      engineName: "ECO AI",
      aiConfigured: Boolean(resolveGeminiApiKey()),
      ecocashConfigured: Boolean(
        process.env.ECOCASH_API_KEY && process.env.ECOCASH_MERCHANT_CODE
      ),
      aiUsageCount,
      aiUsageByEndpoint,
    });
  });

  // 1. ECO AI General Coach, Career Advisor, CV & Interview Prep
  app.post("/api/ai/coach", async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          "ECO AI requires GEMINI_API_KEY to be configured in Settings > Secrets.",
      });
    }

    const { mode = "tutor", prompt, context, userProfile, history } = req.body ?? {};
    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
      return res.status(400).json({ error: "Please enter a question or prompt." });
    }

    const modeInstructions: Record<string, string> = {
      tutor:
        "Act as an encouraging practical skills tutor for Zimbabwe and Africa, specializing especially in Programming (React, TypeScript, APIs, Python, SQL), Graphic Design & UI/UX, Business, and Skilled Trades. Explain concepts clearly with step-by-step examples, real code or design specs when relevant, and actionable exercises.",
      career:
        "Act as a Career Advisor for Zimbabwe and Africa. Recommend high-demand skills, profitable freelance services, realistic USD/EcoCash income paths, and next courses based on the user's current skill levels and interests.",
      cv:
        "Act as a Professional CV & Application Coach. Help structure compelling, skills-first CVs, cover messages, and winning job proposals that highlight verified projects, certificates, and measurable outcomes.",
      interview:
        "Act as an Interview Preparation Coach. Conduct mock interview Q&A, evaluate answers constructively, and provide strong sample responses tailored to African employers and remote clients.",
      explain:
        "Act as an adaptive learning assistant. Break down complex ideas into simple fundamentals, give a concrete real-world example, and include one quick practice check.",
    };

    const systemInstruction = `${ECO_AI_IDENTITY} ${
      modeInstructions[String(mode)] || modeInstructions.tutor
    } Keep responses concise, structured with clear headings or bullet points, and practical.`;

    const fullContents = [
      userProfile ? `User Profile Context:\n${JSON.stringify(userProfile)}` : "",
      context ? `Page/Task Context:\n${JSON.stringify(context)}` : "",
      `User Request:\n${prompt.trim()}`,
    ]
      .filter(Boolean)
      .join("\n\n");

    try {
      aiUsageCount += 1;
      aiUsageByEndpoint.coach += 1;
      const validHistory = Array.isArray(history)
        ? history
            .filter(
              (m): m is { role: "user" | "assistant"; content: string } =>
                Boolean(m) &&
                (m.role === "user" || m.role === "assistant") &&
                typeof m.content === "string" &&
                m.content.trim().length > 0
            )
            .slice(-10)
        : [];

      const replyText = await withGeminiRetry(async () => {
        if (validHistory.length > 0) {
          const chat = ai.chats.create({
            model: MODEL_NAME,
            history: validHistory.map((m) => ({
              role: m.role === "assistant" ? "model" : "user",
              parts: [{ text: m.content }],
            })),
            config: { systemInstruction },
          });
          const chatResp = await chat.sendMessage({ message: fullContents });
          return chatResp.text ?? "";
        }
        const response = await ai.models.generateContent({
          model: MODEL_NAME,
          contents: fullContents,
          config: { systemInstruction },
        });
        return response.text ?? "";
      });

      res.json({ reply: replyText });
    } catch (err) {
      handleAiError(res, err);
    }
  });

  // 2. ECO AI Learn & Earn Lesson Assistant
  app.post("/api/ai/lesson-help", async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          "ECO AI requires GEMINI_API_KEY to be configured in Settings > Secrets.",
      });
    }

    const { courseTitle, lessonTitle, lessonContent, question, learnerLevel } =
      req.body ?? {};
    if (!courseTitle || !lessonTitle) {
      return res.status(400).json({ error: "Course and lesson details required." });
    }

    const promptText = question
      ? `The learner (current level: ${learnerLevel || "Beginner"}) is studying "${lessonTitle}" in "${courseTitle}".\nLesson summary: ${lessonContent || ""}\n\nLearner question: ${question}\n\nProvide a clear explanation, a practical Zimbabwean/African example, and a short practice task.`
      : `Generate a personalized deep-dive explanation, 2 practical examples relevant to Zimbabwe/Africa, and 1 hands-on micro-exercise for the lesson "${lessonTitle}" in the course "${courseTitle}" (adapted for learner level: ${learnerLevel || "Beginner"}). Base it on: ${lessonContent || ""}`;

    try {
      aiUsageCount += 1;
      aiUsageByEndpoint.lesson += 1;
      const response = await withGeminiRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: promptText,
          config: {
            systemInstruction: `${ECO_AI_IDENTITY} You are the Learn & Earn Skills Development Tutor. Teach practical, income-generating skills clearly with concrete code/design/trade examples and adapt difficulty to the learner's level.`,
          },
        })
      );
      res.json({ explanation: response.text ?? "" });
    } catch (err) {
      handleAiError(res, err);
    }
  });

  // 3. ECO AI Skills & Practical Project Assessment
  app.post("/api/ai/evaluate-assessment", async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          "ECO AI requires GEMINI_API_KEY to be configured in Settings > Secrets.",
      });
    }

    const {
      skillName,
      courseTitle,
      projectPrompt,
      submissionText,
      portfolioSamples,
      currentLevel = 1,
    } = req.body ?? {};

    if (!submissionText || typeof submissionText !== "string" || submissionText.trim().length < 15) {
      return res.status(400).json({
        error: "Please provide a detailed submission (at least 15 characters) for ECO AI to evaluate.",
      });
    }

    try {
      aiUsageCount += 1;
      aiUsageByEndpoint.assessment += 1;
      const response = await withGeminiRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: `Evaluate this practical skill submission for "${skillName || courseTitle}".
Task / Project Brief: ${projectPrompt || "Demonstrate practical mastery of this skill."}
Current Skill Level (1-6): ${currentLevel}
Portfolio Samples Count: ${Array.isArray(portfolioSamples) ? portfolioSamples.length : 0}
Learner Submission:
${submissionText}`,
          config: {
            systemInstruction: `${ECO_AI_IDENTITY} You are a strict yet constructive Skills Evaluator. Never award passing marks or level-ups for vague or empty answers. Grade demonstrated competence honestly from 0 to 100, list concrete strengths and weaknesses, recommend specific improvements, and determine if the work meets the passing bar (>= 70) for practical project verification.`,
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                score: { type: Type.INTEGER, description: "Competence score 0-100" },
                passed: { type: Type.BOOLEAN, description: "True if score >= 70 and practical competence is demonstrated" },
                estimatedLevel: { type: Type.INTEGER, description: "Estimated skill level from 1 to 6 based on demonstrated competence" },
                strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
                recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
                summary: { type: Type.STRING },
              },
              required: [
                "score",
                "passed",
                "estimatedLevel",
                "strengths",
                "weaknesses",
                "recommendations",
                "summary",
              ],
            },
          },
        })
      );

      const parsed = JSON.parse((response.text ?? "{}").trim());
      res.json(parsed);
    } catch (err) {
      handleAiError(res, err);
    }
  });

  // 4. ECO AI Candidate Ranking & Job Matching
  app.post("/api/ai/rank-candidates", async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          "ECO AI requires GEMINI_API_KEY to be configured in Settings > Secrets.",
      });
    }

    const { jobTitle, jobDescription, requiredSkills, candidates } = req.body ?? {};
    if (!jobDescription || !Array.isArray(candidates) || candidates.length === 0) {
      return res.status(400).json({
        error: "Job description and candidate list are required for AI ranking.",
      });
    }

    try {
      aiUsageCount += 1;
      aiUsageByEndpoint.rankCandidates += 1;
      const response = await withGeminiRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: `Analyze this job posting and rank the candidates strictly by demonstrated skill match, proficiency in required skills, portfolio projects, certificates, work experience, and verified ratings (not just overall level).

Job Title: ${jobTitle || "Open Role"}
Explicit Required Skills: ${Array.isArray(requiredSkills) ? requiredSkills.join(", ") : "Extract from description"}
Job Description:
${jobDescription}

Candidates:
${JSON.stringify(candidates)}`,
          config: {
            systemInstruction: `${ECO_AI_IDENTITY} You are the ECO AI Employment Matching Engine. Extract required skills from the job description, compare each candidate's demonstrated skills, levels (1-6), portfolio count, certificates, experience, and rating. Rank candidates from highest match to lowest, explain clearly why each candidate is recommended, and identify specific missing skills candidates should develop. Assist the employer without automatically rejecting applicants.`,
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                extractedSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                rankings: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      candidateId: { type: Type.STRING },
                      matchScore: { type: Type.INTEGER, description: "0-100 skill match score" },
                      reason: { type: Type.STRING },
                      matchedSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                      missingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                    },
                    required: [
                      "candidateId",
                      "matchScore",
                      "reason",
                      "matchedSkills",
                      "missingSkills",
                    ],
                  },
                },
              },
              required: ["extractedSkills", "rankings"],
            },
          },
        })
      );

      const parsed = JSON.parse((response.text ?? "{}").trim());
      res.json(parsed);
    } catch (err) {
      handleAiError(res, err);
    }
  });

  // 5. ECO AI Business Assistant (Job Description & Interview Questions)
  app.post("/api/ai/job-helper", async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          "ECO AI requires GEMINI_API_KEY to be configured in Settings > Secrets.",
      });
    }

    const { action = "job_description", title, employmentType, notes, candidateSummary } =
      req.body ?? {};

    try {
      aiUsageCount += 1;
      aiUsageByEndpoint.jobHelper += 1;

      if (action === "interview_questions") {
        const response = await withGeminiRetry(() =>
          ai.models.generateContent({
            model: MODEL_NAME,
            contents: `Generate 5 practical, skill-verifying interview questions for the role "${title || "Skilled Worker"}" (${employmentType || "Freelance"}).
Role notes: ${notes || ""}
Candidate profile: ${candidateSummary || "General candidate"}`,
            config: {
              systemInstruction: `${ECO_AI_IDENTITY} You are the ECO AI Business Assistant. Generate sharp practical interview questions that test real competence rather than generic theory.`,
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  questions: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        question: { type: Type.STRING },
                        whatToLookFor: { type: Type.STRING },
                      },
                      required: ["question", "whatToLookFor"],
                    },
                  },
                },
                required: ["questions"],
              },
            },
          })
        );
        return res.json(JSON.parse((response.text ?? "{}").trim()));
      }

      const response = await withGeminiRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: `Write a clear, professional job description and recommend required skills for:
Role Title: ${title || "Skilled Role"}
Employment Type: ${employmentType || "Freelance"}
Employer Notes: ${notes || "Need a reliable skilled specialist in Zimbabwe."}`,
          config: {
            systemInstruction: `${ECO_AI_IDENTITY} You are the ECO AI Business Assistant for African and Zimbabwean employers. Draft structured, realistic job descriptions with measurable deliverables and required skills.`,
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                description: { type: Type.STRING },
                recommendedSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                suggestedBudgetUsd: { type: Type.NUMBER },
              },
              required: ["description", "recommendedSkills", "suggestedBudgetUsd"],
            },
          },
        })
      );
      res.json(JSON.parse((response.text ?? "{}").trim()));
    } catch (err) {
      handleAiError(res, err);
    }
  });

  // 6. EcoCash Payment API Endpoint (supports real credentials or clearly labelled Demonstration Mode)
  app.post("/api/ecocash/initiate", async (req: Request, res: Response) => {
    const { amount, phone, currency = "USD", purpose = "Platform Payment" } = req.body ?? {};
    const numAmount = Number(amount);
    if (!Number.isFinite(numAmount) || numAmount <= 0) {
      return res.status(400).json({ error: "Invalid payment amount." });
    }
    if (!phone || !/^07[7-8]\d{7}$/.test(String(phone).trim())) {
      return res.status(400).json({
        error: "Enter a valid EcoCash number (e.g. 0771234567 or 0781234567).",
      });
    }

    const apiKey = process.env.ECOCASH_API_KEY;
    const merchantCode = process.env.ECOCASH_MERCHANT_CODE;
    const reference = `ECO-${Date.now().toString(36).toUpperCase()}`;

    if (apiKey && merchantCode) {
      // Real EcoCash Merchant API integration point when credentials are provided
      try {
        const endpoint =
          process.env.ECOCASH_API_URL ||
          "https://developers.ecocash.co.zw/api/ecocash_pay/api/v2/payment/instant/c2b/sandbox";
        const apiRes = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-API-KEY": apiKey,
          },
          body: JSON.stringify({
            customerMsisdn: String(phone).replace(/^0/, "263"),
            amount: numAmount,
            reason: purpose,
            currency,
            sourceReference: reference,
            merchantCode,
          }),
        });
        const data = await apiRes.json().catch(() => ({}));
        if (!apiRes.ok) {
          return res.status(apiRes.status).json({
            error: data?.message || "EcoCash API rejected the transaction.",
            mode: "live",
            isSimulation: false,
          });
        }
        return res.json({
          mode: "live",
          isSimulation: false,
          reference,
          status: data?.transactionStatus || "pending",
          message: "Live EcoCash USSD prompt sent to your phone.",
          raw: data,
        });
      } catch (err) {
        return res.status(502).json({
          error:
            err instanceof Error
              ? `EcoCash gateway unreachable: ${err.message}`
              : "EcoCash gateway error",
          mode: "live",
          isSimulation: false,
        });
      }
    }

    // Clearly labelled Demonstration Mode when official EcoCash credentials are unavailable
    return res.json({
      mode: "demonstration",
      isSimulation: true,
      reference,
      status: "simulated_completed",
      amount: numAmount,
      currency,
      phone,
      message:
        "Demonstration Mode: Simulated EcoCash USSD confirmation (no real funds were charged because EcoCash API credentials are not configured).",
    });
  });

  // Dev vs Production static / Vite handling
  if (process.env.NODE_ENV === "production") {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get(/^(?!\/api\/).*/, (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);

    // Express SPA fallback when Vite middleware doesn't handle an HTML route
    app.use(async (req: Request, res: Response, next) => {
      if (req.originalUrl.startsWith("/api/")) return next();
      try {
        const indexPath = path.resolve(__dirname, "index.html");
        let html = fs.readFileSync(indexPath, "utf-8");
        html = await vite.transformIndexHtml(req.originalUrl, html);
        res.status(200).set({ "Content-Type": "text/html" }).end(html);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`Server listening on http://${HOST}:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
