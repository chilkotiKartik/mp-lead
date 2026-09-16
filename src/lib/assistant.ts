import "server-only";
import { getFaqs, getOpenBatch, getPublicEvents, getSettings } from "@/lib/public-data";
import { fmtDate, fmtTime } from "@/lib/format";

export type AssistantLink = { label: string; href: string };
export type AssistantReply = { text: string; links: AssistantLink[]; suggestions: string[] };
export type ChatTurn = { role: "user" | "assistant"; content: string };

type Entry = { id: string; keywords: string[]; question: string; answer: string; links: AssistantLink[] };

const STOP = new Set(
  "a an the is are am was were be been of to in on for at by with and or but if how what when where who why which can could do does did i me my we you your our it its this that these those there here about from as into will would should please tell know want need get".split(
    " ",
  ),
);

const tokens = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP.has(t))
    .map((t) => t.replace(/(ing|ed|es|s)$/, ""));

async function knowledge(): Promise<{ entries: Entry[]; context: string }> {
  const [settings, batch, faqs, events] = await Promise.all([getSettings(), getOpenBatch(), getFaqs(), getPublicEvents()]);
  const { impact, contact, about } = settings;
  const upcoming = events.filter((e) => new Date(e.starts_at).getTime() >= Date.now()).slice(0, 4);
  const batchLine = batch
    ? `Applications are open for ${batch.name}. The fellowship runs ${fmtDate(batch.starts_on, { day: "numeric", month: "long", year: "numeric" })} to ${fmtDate(batch.ends_on, { day: "numeric", month: "long", year: "numeric" })}.`
    : "Applications are closed right now; the next call is announced on the News page.";

  const entries: Entry[] = [
    {
      id: "about",
      keywords: ["mp", "lead", "what", "fellowship", "about", "programme", "program", "overview"],
      question: "What is MP LEAD?",
      answer: `${about.body} It lasts ${impact.duration_months} months and each cohort has about ${impact.fellows} fellows from ${impact.states} states.`,
      links: [
        { label: "About the fellowship", href: "/fellowship" },
        { label: "About MP LEAD", href: "/about" },
      ],
    },
    {
      id: "apply",
      keywords: ["apply", "application", "register", "form", "join", "deadline", "open", "batch", "admission"],
      question: "How do I apply?",
      answer: `${batchLine} Applying takes about 20 minutes: five short steps plus your CV as a PDF (up to 5 MB). You get a reference code at the end to track your status.`,
      links: [
        { label: "Start your application", href: "/apply" },
        { label: "Track an application", href: "/apply/track" },
      ],
    },
    {
      id: "track",
      keywords: ["status", "track", "reference", "code", "result", "selected", "shortlist", "interview"],
      question: "How do I check my application status?",
      answer: "Open the Track page and enter your reference code with the email you applied with. You'll see every stage your application has passed through, and your interview time if one is scheduled.",
      links: [{ label: "Track my application", href: "/apply/track" }],
    },
    {
      id: "journey",
      keywords: ["stage", "journey", "week", "schedule", "timeline", "structure", "orientation", "training", "workshop", "graduation"],
      question: "What happens during the fellowship?",
      answer: "The fellowship runs in nine stages: orientation, training, workshops, institutional exposure, field engagement, mentorship, research, final project and graduation.",
      links: [{ label: "See the nine stages", href: "/journey" }],
    },
    {
      id: "institutions",
      keywords: ["parliament", "lok", "rajya", "sabha", "ministry", "ministries", "institution", "visit", "exposure", "delhi"],
      question: "Which institutions do fellows visit?",
      answer: "Fellows engage with Parliament (Lok Sabha and Rajya Sabha), ministries and constitutional offices in New Delhi, then spend two weeks in a project district for field research.",
      links: [{ label: "Institutions", href: "/institutions" }],
    },
    {
      id: "projects",
      keywords: ["project", "research", "field", "district", "report", "policy"],
      question: "What projects do fellows work on?",
      answer: "Every fellow carries a district-level research project from topic to recommendations, guided by a mentor. Completed projects are published on the website.",
      links: [{ label: "Field projects", href: "/projects" }],
    },
    {
      id: "certificate",
      keywords: ["certificate", "lor", "recommendation", "letter", "verify", "credential"],
      question: "Do fellows get a certificate?",
      answer: "Fellows who meet the attendance (85%) and submission requirements receive a certificate with a serial number anyone can verify online. Letters of recommendation are issued on merit.",
      links: [
        { label: "Verify a certificate", href: "/verify" },
        { label: "The fellowship", href: "/fellowship" },
      ],
    },
    {
      id: "contact",
      keywords: ["contact", "email", "phone", "address", "office", "reach", "help", "talk", "human"],
      question: "How do I contact the programme office?",
      answer: `You can write to the programme office through the contact form.${contact.email ? ` Email: ${contact.email}.` : ""} Office: ${contact.address}. Hours: ${contact.hours}.`,
      links: [{ label: "Contact the office", href: "/contact" }],
    },
    {
      id: "events",
      keywords: ["event", "calendar", "date", "when", "upcoming", "presentation", "session"],
      question: "What events are coming up?",
      answer: upcoming.length
        ? `Coming up: ${upcoming.map((e) => `${e.title} on ${fmtDate(e.starts_at, { day: "numeric", month: "long" })} at ${fmtTime(e.starts_at)} IST`).join("; ")}.`
        : "There are no public events scheduled right now.",
      links: [{ label: "All events", href: "/events" }],
    },
    {
      id: "login",
      keywords: ["login", "sign", "password", "dashboard", "portal", "account"],
      question: "How do fellows sign in?",
      answer: "Fellows and the programme team sign in with the email and password sent by the programme office. If you've forgotten your password, use the reset link on the sign-in page. Applicants don't need an account.",
      links: [
        { label: "Sign in", href: "/login" },
        { label: "Reset password", href: "/forgot-password" },
      ],
    },
    {
      id: "alumni",
      keywords: ["alumni", "graduate", "career", "after", "network"],
      question: "What do fellows do after MP LEAD?",
      answer: "Graduates join the MP LEAD alumni network and go on to work in policy research, public administration, law and legislative offices.",
      links: [{ label: "Alumni", href: "/alumni" }],
    },
    ...faqs.map((f) => ({
      id: `faq-${f.id}`,
      keywords: tokens(`${f.question} ${f.category}`),
      question: f.question,
      answer: f.answer,
      links: [{ label: "All FAQs", href: "/faq" }],
    })),
  ];

  const context = [
    `About: ${about.body}`,
    `Programme figures: ${impact.applicants}+ applicants, ${impact.fellows} fellows per cohort, ${impact.women_percent}% women, ${impact.states} states, ${impact.duration_months} months.`,
    batchLine,
    `Contact: ${contact.address}; hours ${contact.hours}${contact.email ? `; email ${contact.email}` : ""}.`,
    ...entries.map((e) => `Q: ${e.question}\nA: ${e.answer}`),
    "Site pages: /apply, /apply/track, /fellowship, /journey, /institutions, /fellows, /projects, /events, /stories, /news, /media, /alumni, /faq, /contact, /verify, /login.",
  ].join("\n\n");

  return { entries, context };
}

const SUGGESTIONS = ["How do I apply?", "Who can apply?", "What happens during the fellowship?", "Do fellows get a certificate?"];

function localAnswer(question: string, entries: Entry[]): AssistantReply {
  const q = tokens(question);
  if (q.length === 0 || /^(hi|hello|hey|namaste|namaskar)\b/i.test(question.trim())) {
    return {
      text: "Namaste! I'm the MP LEAD assistant. Ask me about applying, eligibility, the nine stages of the fellowship, certificates or upcoming events.",
      links: [{ label: "Apply", href: "/apply" }],
      suggestions: SUGGESTIONS,
    };
  }
  const scored = entries
    .map((e) => {
      const kw = new Set(e.keywords.map((k) => k.replace(/(ing|ed|es|s)$/, "")));
      const qw = new Set(tokens(e.question));
      let score = 0;
      for (const t of q) {
        if (kw.has(t)) score += 2;
        if (qw.has(t)) score += 1.5;
      }
      return { e, score: score / Math.sqrt(q.length) };
    })
    .sort((a, b) => b.score - a.score);
  const best = scored[0];
  if (!best || best.score < 1.4) {
    return {
      text: "I don't have a confident answer to that. The programme office can help — or try one of these questions.",
      links: [
        { label: "Contact the office", href: "/contact" },
        { label: "Read the FAQ", href: "/faq" },
      ],
      suggestions: SUGGESTIONS,
    };
  }
  const related = scored
    .slice(1, 4)
    .filter((s) => s.score > 0.8)
    .map((s) => s.e.question);
  return { text: best.e.answer, links: best.e.links, suggestions: related.length ? related : SUGGESTIONS.filter((s) => s !== best.e.question).slice(0, 3) };
}

async function claudeAnswer(messages: ChatTurn[], context: string, key: string): Promise<string | null> {
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: process.env.ASSISTANT_MODEL || "claude-haiku-4-5",
        max_tokens: 400,
        system: `You are the website assistant for the MP LEAD Fellowship (Legislative Exposure & Administrative Development), an Indian public-policy fellowship. Answer briefly (2-4 sentences), warmly and only from the facts below. If the answer isn't in the facts, say so and suggest the contact page. Never invent dates, fees, names or numbers. Mention relevant site paths like /apply when useful.\n\nFACTS:\n${context}`,
        messages: messages.slice(-8).map((m) => ({ role: m.role, content: m.content.slice(0, 1000) })),
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { content?: { type: string; text?: string }[] };
    return data.content?.find((c) => c.type === "text")?.text?.trim() || null;
  } catch {
    return null;
  }
}

export async function answer(messages: ChatTurn[]): Promise<AssistantReply> {
  const { entries, context } = await knowledge();
  const last = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";
  const local = localAnswer(last, entries);
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key || !last.trim()) return local;
  const ai = await claudeAnswer(messages, context, key);
  if (!ai) return local;
  const paths = [...new Set(ai.match(/\/(apply\/track|apply|fellowship|journey|institutions|fellows|projects|events|stories|news|media|alumni|faq|contact|verify|login)\b/g) ?? [])];
  const labels: Record<string, string> = {
    "/apply": "Apply", "/apply/track": "Track application", "/fellowship": "The fellowship", "/journey": "Journey",
    "/institutions": "Institutions", "/fellows": "The cohort", "/projects": "Projects", "/events": "Events", "/stories": "Stories",
    "/news": "News", "/media": "Media", "/alumni": "Alumni", "/faq": "FAQ", "/contact": "Contact", "/verify": "Verify", "/login": "Sign in",
  };
  return { text: ai, links: paths.length ? paths.slice(0, 3).map((p) => ({ label: labels[p] ?? p, href: p })) : local.links, suggestions: local.suggestions };
}
