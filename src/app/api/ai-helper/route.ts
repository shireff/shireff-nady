import { NextRequest, NextResponse } from "next/server";
import { buildResponse, decideLanguage, Message, EngineResult } from "@/lib/intentEngine";
import { generateAIResponse } from "@/lib/aiHelper";

const BACKEND_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://shireff-nady-server.vercel.app/api";

type Rec = Record<string, unknown>;

const asText = (value: unknown): string => (typeof value === "string" ? value : "");
const asList = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "what", "which", "who", "how", "your", "you", "did", "does",
  "has", "have", "was", "were", "are", "can", "could", "would", "tell", "about", "project",
  "projects", "work", "worked", "build", "built", "using", "used", "one", "any", "his",
  "her", "its", "our", "their", "that", "this", "there", "here", "from", "into", "most",
  "much", "many", "some", "them", "then", "than", "but", "not", "all", "also", "just",
  "مشروع", "مشاريع", "حدثني", "عايز", "اعرف", "ايه", "عن", "في", "من", "على", "اللي", "هو", "هي", "ازاي"
]);

const compact = (input: string): string => input.toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]+/g, "");

function tokens(input: string): string[] {
  return input
    .toLowerCase()
    .split(/[^a-z0-9\u0600-\u06FF]+/)
    .filter((word) => word.length > 2 && !STOP_WORDS.has(word));
}

function scoreRecord(queryTokens: string[], record: Rec, fields: string[]): number {
  const haystack = tokens(fields.map((field) => asText(record[field])).join(" "));
  if (!haystack.length) return 0;
  let score = 0;
  for (const token of queryTokens) {
    if (haystack.some((word) => word === token)) score += 2;
    else if (haystack.some((word) => word.startsWith(token) || token.startsWith(word))) score += 1;
  }
  return score;
}

function firstSentence(text: string, limit = 220): string {
  const clean = text.replace(/\s+/g, " ").trim();
  const cut = clean.split(/(?<=\.)\s/)[0] || clean;
  return cut.length > limit ? `${cut.slice(0, limit - 1)}…` : cut;
}

function buildLiveAnswer(
  message: string,
  language: "ar" | "en",
  projects: unknown[],
  experiences: unknown[]
): { text: string; topic: string; options: string[] } | null {
  const query = tokens(message);
  if (!query.length) return null;

  const asksExperience = /experience|career|compan|employ|worked at|job|role|خبرة|خبرتك|شغل/i.test(message);

  const projectRecords = projects.filter((item): item is Rec => typeof item === "object" && item !== null);
  const experienceRecords = experiences.filter((item): item is Rec => typeof item === "object" && item !== null);

  const compactTitleScore = (record: Rec): number => {
    const title = compact(asText(record.title));
    if (!title) return 0;
    let bonus = 0;
    for (const token of query) {
      const t = compact(token);
      if (t.length > 2 && title.includes(t)) bonus += 2;
    }
    return bonus;
  };

  const rankedProjects = projectRecords
    .map((record) => ({
      record,
      score: scoreRecord(query, record, ["title", "category", "desc"]) + compactTitleScore(record)
    }))
    .sort((a, b) => b.score - a.score);
  const bestProject = rankedProjects[0];

  const titleMatch = (record: Rec): boolean => {
    const titleTokens = tokens(asText(record.title));
    return query.some((token) => titleTokens.some((word) => word === token || word.startsWith(token)));
  };

  const stackMatches = projectRecords.filter((record) =>
    query.every((token) =>
      tokens(`${asText(record.category)} ${asText(record.desc)}`).some(
        (word) => word === token || word.startsWith(token)
      )
    )
  );

  if (!asksExperience && query.length && stackMatches.length >= 2 && stackMatches.length < projectRecords.length) {
    const titles = stackMatches.map((record) => asText(record.title)).filter(Boolean).slice(0, 8);
    if (titles.length >= 2) {
      const heading = language === "ar" ? "مشاريع بتستخدم التقنية دي:" : "Projects using that:";
      return {
        text: `${heading}\n${titles.map((title) => `• ${title}`).join("\n")}`,
        topic: "live_project_list",
        options: language === "ar" ? ["تفاصيل مشروع", "المهارات"] : ["Project details", "Skills"]
      };
    }
  }

  if (!asksExperience && bestProject && (bestProject.score >= 3 || (bestProject.score >= 2 && titleMatch(bestProject.record)))) {
    const title = asText(bestProject.record.title);
    const category = asText(bestProject.record.category);
    const demoRaw = asText(bestProject.record.demo).trim();
    const demo = demoRaw.length > 8 && demoRaw.includes(".") ? demoRaw : "";
    const summary = firstSentence(asText(bestProject.record.desc));
    const stack = category ? (language === "ar" ? `\n\nالتقنية: ${category}` : `\n\nBuilt with: ${category}`) : "";
    const link = demo ? (language === "ar" ? `\n\nمباشر: ${demo}` : `\n\nLive: ${demo}`) : "";
    const intro = language === "ar" ? `المشروع ${title}.` : `${title}.`;
    return {
      text: `${intro} ${summary}${stack}${link}`,
      topic: "live_project",
      options: language === "ar" ? ["مشاريع تانية", "المهارات التقنية"] : ["Other projects", "Technical skills"]
    };
  }

  const rankedExperiences = experienceRecords
    .map((record) => ({
      record,
      score: scoreRecord(query, record, ["company", "position", "period", "description", "technologies"])
    }))
    .sort((a, b) => b.score - a.score);
  const bestExperience = rankedExperiences[0];

  if (bestExperience && bestExperience.score >= 3) {
    const company = asText(bestExperience.record.company);
    const position = asText(bestExperience.record.position);
    const period = asText(bestExperience.record.period);
    const details = asList(bestExperience.record.description);
    const tech = asList(bestExperience.record.technologies);
    const headline = [position, company].filter(Boolean).join(" at ");
    const when = period ? (language === "ar" ? ` (${period})` : ` (${period})`) : "";
    const body = details.length ? ` ${firstSentence(details[0])}` : "";
    const techLine = tech.length
      ? language === "ar"
        ? `\n\nالتقنيات: ${tech.slice(0, 6).join(", ")}`
        : `\n\nStack: ${tech.slice(0, 6).join(", ")}`
      : "";
    return {
      text: `${headline}${when}.${body}${techLine}`,
      topic: "live_experience",
      options: language === "ar" ? ["الخبرة كلها", "المشاريع"] : ["Full experience", "Projects"]
    };
  }

  const asksForList = query.some((token) => ["project", "projects", "built", "build", "worked"].includes(token));
  if (asksForList && projectRecords.length) {
    const titles = projectRecords
      .map((record) => {
        const title = asText(record.title);
        const category = asText(record.category);
        return category ? `${title} (${category})` : title;
      })
      .filter(Boolean)
      .slice(0, 8);
    if (titles.length) {
      const heading = language === "ar" ? "المشاريع اللي على الموقع:" : "Projects on the site:";
      return {
        text: `${heading}\n${titles.map((title) => `• ${title}`).join("\n")}`,
        topic: "live_project_list",
        options: language === "ar" ? ["تفاصيل مشروع", "المهارات"] : ["Project details", "Skills"]
      };
    }
  }

  return null;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { 
      message?: string; 
      conversationHistory?: Message[];
    };
    const { message, conversationHistory = [] } = body;

    if (!message || typeof message !== "string") {
      return NextResponse.json({ error: "Invalid message" }, { status: 400 });
    }

    // 1. Determine language and detect intent
    const language = decideLanguage(message, conversationHistory);
    const intent: EngineResult = buildResponse(message, language, conversationHistory);

    // 2. Priority: Fetch Context for AI
    let projectsData: unknown[] = [];
    let experiencesData: unknown[] = [];
    
    try {
      const [projectsRes, experiencesRes] = await Promise.all([
        fetch(`${BACKEND_URL}/projects`, { next: { revalidate: 3600 } }),
        fetch(`${BACKEND_URL}/experiences`, { next: { revalidate: 3600 } })
      ]);

      if (projectsRes.ok) {
        const data = (await projectsRes.json()) as
          | unknown[]
          | { projects?: unknown[]; data?: unknown[]; totalPages?: number };
        projectsData = Array.isArray(data) ? data : (data.projects || data.data || []);
        const totalPages = Array.isArray(data) ? 1 : Number(data.totalPages || 1);
        for (let page = 2; page <= Math.min(totalPages, 6); page += 1) {
          try {
            const nextRes = await fetch(`${BACKEND_URL}/projects?page=${page}`, { next: { revalidate: 3600 } });
            if (!nextRes.ok) break;
            const nextData = (await nextRes.json()) as unknown[] | { projects?: unknown[]; data?: unknown[] };
            const rows = Array.isArray(nextData) ? nextData : (nextData.projects || nextData.data || []);
            if (!rows.length) break;
            projectsData = projectsData.concat(rows);
          } catch {
            break;
          }
        }
      }
      
      if (experiencesRes.ok) {
        const data = (await experiencesRes.json()) as unknown[] | { experiences?: unknown[]; data?: unknown[] };
        experiencesData = Array.isArray(data) ? data : (data.experiences || data.data || []);
      }
    } catch (fetchError) {
      console.warn("⚠️ Error fetching backend data for context:", fetchError);
    }

    // 3. A specific intent answer wins over the generic live-data card, so
    // project and comparison questions reach the intent engine first.
    const SPECIFIC_TOPICS = [
      "about", "contact", "availability", "rates", "cv", "references",
      "experience", "skills_summary", "skills_deep", "projects_list",
      "project_details", "project_demo", "project_challenges", "project_story", "project_compare",
    ];
    if (intent && intent.topic && SPECIFIC_TOPICS.indexOf(intent.topic) !== -1) {
      return NextResponse.json({
        response: intent.text,
        language,
        topic: intent.topic,
        options: intent.options,
        projectId: intent.projectId,
        source: "intent",
      });
    }

    // 4. Fall back to the portfolio's own live records.
    const liveAnswer = buildLiveAnswer(message, language, projectsData, experiencesData);
    if (liveAnswer) {
      return NextResponse.json({
        response: liveAnswer.text,
        language,
        topic: liveAnswer.topic,
        options: liveAnswer.options,
        source: "live_data",
        fromBackend: true,
      });
    }

    // 4. Try AIHelper to generate a "Smart" and "Varied" response
    // Maintain more context (last 10 messages)
    const aiResponse = await generateAIResponse(
      message,
      language,
      conversationHistory.slice(-10),
      projectsData as Record<string, unknown>[],
      experiencesData as Record<string, unknown>[],
      intent.topic !== "fallback" ? intent.text : undefined
    );

    let finalResponse = "";
    let source = "ai";
    let topic = intent.topic;
    const options = intent.options;

    if (aiResponse && aiResponse.trim() !== "") {
      finalResponse = aiResponse;
    } else {
      // 4. Fallback to Intent/Knowledge if AI fails
      finalResponse = intent.text;
      source = "knowledge_fallback";
    }

    // 5. Final Formatting Pass: Remove any lingering markdown-like bolding **
    const cleanResponse = finalResponse.replace(/\*\*/g, "");

    return NextResponse.json({
      response: cleanResponse,
      language,
      topic: source === "ai" ? "smart_ai" : topic,
      options,
      source,
      fromBackend: projectsData.length > 0,
    });

  } catch (fatalError: unknown) {
    console.error("[AIHelper Route] Fatal error:", fatalError);
    return NextResponse.json({
      response: "I'm having a bit of trouble right now. Feel free to check my projects or contact me directly!",
      language: "en",
      source: "error_fallback",
    });
  }
}


