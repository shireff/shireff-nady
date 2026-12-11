import type { Lang } from "./knowledge";
import { projectsKnowledge, generalKnowledge, skillsKnowledge, pick } from "./knowledge";

export interface Message {
  role: "user" | "assistant";
  content: string;
  language?: Lang;
  topic?: string;
  projectId?: string;
}

export interface EngineResult {
  text: string;
  language: Lang;
  topic?: string;
  projectId?: string;
  options?: string[];
  tone?: "neutral" | "friendly" | "confident";
}

function normalizeInput(s: string): string {
  return (s || "")
    .toLowerCase()
    .replace(/[إأآا]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ؤ|ئ/g, "ء")
    .replace(/ة/g, "ه")
    .replace(/\s+/g, " ")
    .replace(/[?؟]/g, "")
    .trim();
}

function hasArabic(text: string) {
  return /[اأإآء-ي]/.test(text);
}

function hasEnglish(text: string) {
  return /[a-zA-Z]/.test(text);
}

export function decideLanguage(input: string, history?: Message[]): Lang {
  if (hasArabic(input) && !hasEnglish(input)) return "ar";
  if (hasEnglish(input) && !hasArabic(input)) return "en";
  const recent = [...(history || [])].reverse().find((m) => m.language);
  if (recent?.language) return recent.language;
  return hasArabic(input) ? "ar" : "en";
}

export function buildResponse(
  rawMessage: string,
  language: Lang,
  history?: Message[]
): EngineResult {
  const lang: Lang = language || "en";
  const input = normalizeInput(rawMessage || "");
  const base = generalKnowledge[lang];
  const pK = projectsKnowledge[lang];
  // The knowledge keys are funzoneFrontend, funzoneBackend, oura,
  // selvaFrontend, selvaBackend, hardNonaFrontend, hardNonaBackend. The short
  // ids used by the intents have to be mapped onto them or every project
  // branch below silently never matches.
  const PROJ_KEYS: Record<string, string> = {
    funzone: "funzoneFrontend",
    oura: "oura",
    selva: "selvaFrontend",
    hardnona: "hardNonaFrontend",
  };
  const pFor = (id: string): any => pK[PROJ_KEYS[id] || id];
  const sK = skillsKnowledge[lang];

  const lastAssistant = [...(history || [])]
    .reverse()
    .find((m) => m.role === "assistant" && m.topic);
  const lastTopic = lastAssistant?.topic || "";
  const lastProjId = lastAssistant?.projectId || "";

  const list = (items: string[]) => items.map(i => `• ${i}`).join("\n");

  const getOptions = (topic: string) => {
    if (lang === "en") {
      switch (topic) {
        case "greeting": return ["View Projects", "Technical Skills", "Career Experience"];
        case "skills_summary": return ["Technical Depth", "View Projects"];
        case "project_details": return ["Live Demo", "Tech Challenges", "Another Project"];
        case "experience": return ["Key Projects", "Technical Skills"];
        case "projects_list": return ["FunZone Details", "ŌURA Details", "Technical Skills"];
        default: return ["Latest Projects", "Full Stack Details"];
      }
    } else {
      switch (topic) {
        case "greeting": return ["عرض المشاريع", "المهارات التقنية", "الخبرة العملية"];
        case "skills_summary": return ["التفاصيل العميقة", "عرض المشاريع"];
        case "project_details": return ["الديمو الحي", "التحديات التقنية", "مشروع آخر"];
        case "experience": return ["أهم المشاريع", "المهارات التقنية"];
        case "projects_list": return ["تفاصيل فنزون", "تفاصيل أورا", "المهارات التقنية"];
        default: return ["آخر المشاريع", "تفاصيل الفول ستاك"];
      }
    }
  };

  // 1️⃣ Greetings & Who is Shireff
  if (/(\bhello\b|\bhi\b|\bhey\b|good morning|assalam|salam alaikum|مرحبا|اهلا|أهلا|السلام عليكم|صباح الخير|صباح النور|هاي|ازيك|مين شريف|\bwho is (shireff|he|this guy)\b|نفسك|\bidentity\b)/i.test(input)) {
    const isWhoIs = /(مين شريف|\bwho is\b|yourself|نفسك|\bidentity\b)/i.test(input);
    const text = isWhoIs ? base.whoIs : base.intro;
    const topic = isWhoIs ? "about" : "greeting";
    return { language: lang, text, topic, options: getOptions(topic) };
  }

  // 1.4 Asking about him in general
  if (/(tell me about him|about him|introduce him|what kind of developer|describe him|\bwho is he\b|عرفني بيه|كلمني عنه|هو مين)/i.test(input)) {
    const topic = "about";
    return { language: lang, text: base.whoIs, topic, options: getOptions(topic) };
  }

  // 1.5 Any named project in the message
  const namedProject = /(funzone|فنزون)/i.test(input)
    || /((o|ō)ura|اورا|أورا)/i.test(input)
    || /(selva|سيلفا)/i.test(input)
    || /(hard.?nona|هارد نونا|هاردنونا)/i.test(input);

  // 1.6 A request for a link or demo, with no project named: give one live link
  if (/(\blink\b|\bdemo\b|\burl\b|رابط|لينك|ديمو|(see|show|view).{0,25}\blive\b)/i.test(input) && !namedProject) {
    const showcase = pFor("funzone") || pFor("selvaFrontend") || pFor("hardnona");
    if (showcase && showcase.demo) {
      const topic = "project_demo";
      const text = lang === "en"
        ? `Here is a live project: ${showcase.title}\n${showcase.demo}\n\nBuilt with ${showcase.techStack.join(", ")}. Ask me about any other project by name.`
        : `ده مشروع شغّال: ${showcase.title}\n${showcase.demo}\n\nمبني بـ ${showcase.techStack.join(", ")}. اسألني عن أي مشروع تاني بالاسم.`;
      return { language: lang, text, topic, options: getOptions("project_details") };
    }
  }

  // 2️⃣ Project Listing (View Projects / عرض المشاريع)
  if (/(view projects|what has he built|what did he build|has he built|\bprojects?\b|عرض المشاريع|آخر المشاريع|latest projects|portfolio|اعمال|مشاريع|اريني|وريني|ورينى|ورينا|شوفنا|سابقة اعمال)/i.test(input)) {
    const topic = "projects_list";
    const projectNames = Object.values(pK).map(p => p.title).join(", ");
    const text = lang === "en" 
      ? `I can show you Shireff's latest work, including ${projectNames} and more from the live backend. What are you interested in?`
      : `أقدر أعرضلك أحدث أعمال شريف زي: ${projectNames} ومشاريع تانية كتير. تحب تعرف تفاصيل أي مشروع فيهم؟`;
    return { language: lang, text, topic, options: getOptions(topic) };
  }

  // 3️⃣ Skills & Technical Depth
  if (!namedProject && /(skill|good at|technologies|what can he do|مهاره|شاطر|بيعرف|تعرف|تقنيات|tools|stack|تقني|بيستخدم|technical skills|تفاصيل الفول ستاك|full stack details|deep skills|قدرات|بيعرف يعمل ايه)/i.test(input)) {
    const isDeep = /(تفاصيل|deep|expert|architecture|how|details|full stack|عمق)/i.test(input);
    if (isDeep) {
      const text = lang === "en" 
        ? `Technical Depth and Full Stack Expertise:\n\nFrontend Architect:\n${list(sK.frontend)}\n\nReliable Backend:\n${list(sK.backend)}\n\nTesting & Quality:\n${list(sK.testing)}\n\nData Ops:\n${list(sK.databases)}`
        : `تفاصيل الخبرة في الـ Full Stack والمهارات العميقة:\n\nمعمارية الواجهات (Frontend):\n${list(sK.frontend)}\n\nالأنظمة الخلفية (Backend):\n${list(sK.backend)}\n\nالجودة والاختبارات (Testing):\n${list(sK.testing)}\n\nقواعد البيانات (Databases):\n${list(sK.databases)}`;
      const topic = "skills_deep";
      return { language: lang, text, topic, options: getOptions(topic) };
    }
    const text = `${base.skills_intro}\n\n` + 
      (lang === "en" 
        ? `• Frontend: React, Next.js, TS\n• Backend: Node.js, Express\n• Testing: Jest, Cypress\n• Databases: MongoDB, Postgres`
        : `• الواجهات: React, Next.js, TS\n• الخلفية: Node.js, Express\n• الاختبارات: Jest, Cypress\n• البيانات: MongoDB, Postgres`);
    return { language: lang, text, topic: "skills_summary", options: getOptions("skills_summary") };
  }

  // 3.25 Years of experience
  if (/(how many years|how long has he|years of experience|years in the field|coding for|كام سنة|بقاله قد ايه|خبرته كام)/i.test(input)) {
    const topic = "years";
    const text = lang === "en"
      ? "Shireff has more than five years of professional experience building web applications: React and Next.js front ends in TypeScript, Node and Express APIs, MongoDB and Postgres, plus the testing and deployment around them."
      : "شريف عنده أكتر من خمس سنين خبرة عملية في بناء تطبيقات الويب: واجهات React وNext.js بـTypeScript، وAPIs بـNode وExpress، وMongoDB وPostgres، ومعاها الاختبارات والنشر.";
    return { language: lang, text, topic, options: getOptions("experience") };
  }

  // 3.3 Experience and employers
  if (/(\bexperience\b|career|employer|companies|\bworked\b|job history|work history|employment|اشتغل|خبرة|شركات)/i.test(input)) {
    const topic = "experience";
    return { language: lang, text: base.career, topic, options: getOptions(topic) };
  }

  // 3.4 What he does, in one line
  if (/(what does he do|what do you do|what is his job|job description|بيعمل ايه|بيشتغل ايه|شغله ايه)/i.test(input)) {
    const topic = "about";
    const text = lang === "en"
      ? "Shireff builds web applications end to end: React and Next.js front ends in TypeScript, Node and Express APIs, MongoDB and Postgres behind them, plus the testing and deployment that keeps them running. Day to day that is turning a design or a business need into a working, maintainable product."
      : "شريف بيبني تطبيقات ويب من الأول للآخر: واجهات React وNext.js بـ TypeScript، وAPIs بـ Node وExpress، وقواعد بيانات MongoDB وPostgres، ومعاها الاختبارات والنشر. يعني بيحوّل التصميم أو احتياج البيزنس لمنتج شغّال وقابل للصيانة.";
    return { language: lang, text, topic, options: getOptions(topic) };
  }

  // 3.9 References and recommendations
  if (/(reference|references|recommend|recommendation|testimonial|former colleague|colleague|رشحه|رشحوني|توصية|توصيات|ريفرنس)/i.test(input)) {
    const topic = "references";
    const text = lang === "en"
      ? "Recommendations from people Shireff has worked with are on the Recommendations page of this site, /recommendations, in their own words. For a reference he can put you in touch directly: email shireffn369@gmail.com."
      : "توصيات الناس اللي اشتغل معاهم موجودة في صفحة Recommendations في الموقع على /recommendations، بكلامهم هم. ولو عايز ريفرنس مباشر، ابعت على shireffn369@gmail.com وهو يوصلك بيهم.";
    return { language: lang, text, topic, options: getOptions(topic) };
  }

  // 3.5 Contact and hiring
  if (/(\bcontact\b|\bemail\b|whatsapp|\breach\b|in touch|\bhire\b|تواصل|ايميل|إيميل|واتساب|جيميل|كلمني)/i.test(input)) {
    const topic = "contact";
    const text = lang === "en"
      ? "You can reach Shireff at shireffn369@gmail.com, on WhatsApp at +201274068946, or through the contact form at /contact on this site. Email is the fastest."
      : "تقدر تتواصل مع شريف على الإيميل shireffn369@gmail.com، أو واتساب على +201274068946، أو من فورم التواصل على /contact. الإيميل أسرع طريقة.";
    return { language: lang, text, topic, options: getOptions(topic) };
  }

  // 3.6 Availability, remote work and relocation
  if (/(\bavailable\b|availability|freelance|full.?time|remote|relocat|contract|looking for a job|\bvisa\b|\bbased\b|\bwhere\b|dubai|دبي|gulf|خليج|in egypt|from egypt|another country|متاح|فريلانس|فريلانسر|وظيفة|ريموت|تأشيرة|فيزا|بره مصر|في مصر|مقره|فين)/i.test(input)) {
    const topic = "availability";
    const text = lang === "en"
      ? "Shireff is open to full-time roles and to freelance projects. He is based in Fayoum, Egypt and works remotely, and he can also work on-site in Egypt. On roles abroad, his position is that he is open to on-site roles in the Gulf where the employer sponsors the visa. That is his stance on the kind of role he will take, not a promise to relocate. For anything concrete, email shireffn369@gmail.com."
      : "شريف متاح لشغل full-time وللفريلانس. مقره في الفيوم في مصر ويشتغل ريموت، ويقدر كمان يشتغل أون سايت في مصر. بالنسبة للشغل بره مصر، موقفه إنه منفتح على وظايف أون سايت في الخليج لو الشركة هي اللي تتعامل مع التأشيرة. ده موقفه من نوع الوظيفة اللي يقبلها، مش وعد بالسفر. لأي تفاصيل، ابعت على shireffn369@gmail.com.";
    return { language: lang, text, topic, options: getOptions(topic) };
  }

  // 3.7 Rates, salary and budget - he does not publish numbers
  if (/(\brate\b|rates|price|pricing|salary|cost|budget|charge|charges|how much|سعر|أسعار|اسعار|تكلفة|راتب|ميزانية|فلوس|بياخد كام|بكام)/i.test(input)) {
    const topic = "rates";
    const text = lang === "en"
      ? "Shireff does not publish rates or a salary figure, and I will not guess one. Send the scope, the timeline and the role to shireffn369@gmail.com and he will come back with a number."
      : "شريف مش بينشر أسعار ولا أرقام رواتب، وأنا مش هخمّن. ابعت تفاصيل الشغل والمدة والوظيفة على shireffn369@gmail.com وهو هيرجعلك برقم.";
    return { language: lang, text, topic, options: getOptions(topic) };
  }

  // 3.8 CV
  if (/(\bcv\b|\bresume\b|سيرة|سيره|السيفي|السي في)/i.test(input)) {
    const topic = "cv";
    const text = lang === "en"
      ? "The MY RESUME button at the top of this site opens Shireff's CV. If you need it sent directly, email shireffn369@gmail.com and he will send the PDF."
      : "زرار MY RESUME في أول الموقع بيفتح السيرة الذاتية. ولو عايزها تتبعتلك مباشرة، ابعت على shireffn369@gmail.com وهو هيبعتلك الـ PDF.";
    return { language: lang, text, topic, options: getOptions(topic) };
  }

  // 4️⃣ Project Context
  const mentioned: string[] = [];
  if (/(funzone|فنزون)/i.test(input)) mentioned.push("funzone");
  if (/((o|ō)ura|اورا|أورا)/i.test(input)) mentioned.push("oura");
  if (/(selva|سيلفا)/i.test(input)) mentioned.push("selva");
  if (/(hard.?nona|هارد نونا|هاردنونا)/i.test(input)) mentioned.push("hardnona");
  const detectedProjId = mentioned.length ? mentioned[0] : "";

  // 4.0 Technical comparison between two named projects
  if (/(compare|\bvs\b|versus|difference|مقارنة|قارن|الفرق)/i.test(input) && mentioned.length >= 2) {
    const first = pFor(mentioned[0]);
    const second = pFor(mentioned[1]);
    if (first && second) {
      const describe = (p: { title: string; techStack: string[]; role: string; demo?: string }) =>
        `${p.title}\n  Stack: ${p.techStack.join(", ")}\n  Role: ${p.role}\n  Live: ${p.demo || (lang === "en" ? "no public demo" : "مفيش ديمو عام")}`;
      const text = (lang === "en" ? "Technical comparison:\n\n" : "مقارنة تقنية:\n\n") + describe(first) + "\n\n" + describe(second);
      return { language: lang, text, topic: "project_compare", projectId: mentioned[0], options: getOptions("project_details") };
    }
  }

  const currentProjId = detectedProjId || lastProjId;
  const isAskingDemo = /(demo|ديمو|رابط|لينك|link|view|live)/i.test(input);
  const isAskingChallenges = /(challenge|تحدي|صعب|problem|مشكله|solve)/i.test(input);

  if (currentProjId && pFor(currentProjId)) {
    const p = pFor(currentProjId);
    if (isAskingDemo) {
      const topic = "project_demo";
      return {
        language: lang,
        text: p.demo 
          ? (lang === "en" ? `🔗 Live demo for ${p.title}:\n${p.demo}` : `🔗 الديمو الحي لمشروع ${p.title}:\n${p.demo}`)
          : base.no_demo,
        topic,
        projectId: currentProjId,
        options: getOptions(topic)
      };
    }
    if (isAskingChallenges) {
      const topic = "project_challenges";
      return {
        language: lang,
        text: (lang === "en" ? `Key Challenges in ${p.title}:\n` : `أهم التحديات في ${p.title}:\n`) + list(p.challenges),
        topic,
        projectId: currentProjId,
        options: getOptions(topic)
      };
    }
    if (detectedProjId || /(details|تفاصيل)/i.test(input)) {
      const topic = "project_details";
      return {
        language: lang,
        text: `${p.title}\n\n${p.description}\n\nStack: ${p.techStack.join(", ")}\nRole: ${p.role}${p.demo ? `\nLive: ${p.demo}` : ""}`,
        topic,
        projectId: currentProjId,
        options: getOptions(topic)
      };
    }

    if (currentProjId && pFor(currentProjId)) {
  const p = pFor(currentProjId);
  if (/(story|قصة|details)/i.test(input)) {
    const topic = "project_story";
    return {
      language: lang,
      text: p.story || (lang === "en" ? "No story available for this project." : "لا توجد قصة لهذا المشروع حالياً."),
      topic,
      projectId: currentProjId,
      options: getOptions(topic)
    };
  }
}

  }

  // 5️⃣ Comparisons
  if (/(compare|مقارنه|فرق|افضل|vs)/i.test(input)) {
    const topic = "comparison";
    const text = lang === "en"
      ? "Shireff chooses tech based on scale:\n• Next.js for high SEO & performance.\n• React for complex SPAs.\n• Postgres for relational data, MongoDB for flexible schemas."
      : "شريف بيختار التقنيات حسب احتياج المشروع:\n• Next.js للأداء العالي والـ SEO.\n• React للتطبيقات المعقدة (SPA).\n• Postgres للبيانات المترابطة، و MongoDB للمرونة.";
    return { language: lang, text, topic, options: getOptions(topic) };
  }

  // 6️⃣ Experience
  if (/(experience|خبره|career|شغل|وظيفه|background)/i.test(input)) {
    const topic = "experience";
    return { language: lang, text: base.career, topic, options: getOptions(topic) };
  }

  // 7 Grounded fallback: answer from the site's own knowledge instead of a
  // canned line. It never invents anything; it returns the closest section of
  // the static knowledge or a project record, and otherwise says it does not
  // know and offers the contact address.
  const words = (value: string) =>
    value.toLowerCase().split(/[^a-z0-9\u0600-\u06FF]+/).filter((w) => w.length > 2);
  const STOP = new Set(["the","and","for","with","his","her","him","she","you","your","can","could","would","should","what","when","where","which","who","how","why","does","did","are","was","were","will","have","has","had","that","this","these","those","from","about","into","there","here","they","them","our","out","any","some","not","but","all","just","very","more","most","much","many","please","tell","give","show","know","want","need","like","get","got","make","made","also","its","it's","than","then","been","being","one","two","use","used","using","sure","okay","yes"]);
  const query = words(input).filter((w) => !STOP.has(w));
  const scoreOf = (text: string) => {
    const hay = words(text);
    let score = 0;
    for (const q of query) {
      if (hay.some((w) => w === q)) score += 2;
      else if (hay.some((w) => w.startsWith(q) || q.startsWith(w))) score += 1;
    }
    return score;
  };

  const candidates: { text: string }[] = [];
  for (const key of Object.keys(base)) {
    const value = (base as unknown as Record<string, unknown>)[key];
    if (typeof value === "string") candidates.push({ text: value });
  }
  for (const key of Object.keys(pK)) {
    const p = pK[key];
    candidates.push({
      text: `${p.title}. ${p.description} Stack: ${p.techStack.join(", ")}. Role: ${p.role}${p.demo ? `. Live: ${p.demo}` : ""}`,
    });
  }

  let best: { text: string; score: number } = { text: "", score: 0 };
  for (const candidate of candidates) {
    const s = scoreOf(candidate.text);
    if (s > best.score) best = { text: candidate.text, score: s };
  }

  if (best.score >= 6) {
    return {
      language: lang,
      text: best.text,
      topic: "grounded",
      options: getOptions("fallback"),
    };
  }

  return {
    language: lang,
    text: lang === "en"
      ? "I don't have that in Shireff's own records, so I won't guess. What I can tell you: he is a Senior Front-End Engineer at Appy, he builds with React, Next.js and TypeScript, and his projects, experience and recommendations are all on this site. For anything else, email shireffn369@gmail.com."
      : "الحاجة دي مش موجودة في سجلات شريف نفسه، فمش هخمّن. اللي أقدر أقوله: هو سينيور فرونت إند في Appy، بيبني بـ React وNext.js وTypeScript، ومشاريعه وخبراته وتوصياته كلها على الموقع. ولأي حاجة تانية ابعت على shireffn369@gmail.com.",
    topic: "grounded",
    options: getOptions("fallback"),
  };
}




