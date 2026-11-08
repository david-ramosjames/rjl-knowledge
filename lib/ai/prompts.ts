import { z } from "zod";
import { DEFAULT_CATEGORIES } from "@/lib/categories";
import { parseTimestampToSeconds } from "@/lib/youtube";

function toSeconds(value: unknown, fallback: number | null = 0) {
  if (value == null || value === "") return fallback;
  if (typeof value === "number" && Number.isFinite(value)) {
    return Math.max(0, Math.round(value));
  }
  if (typeof value === "string") {
    const parsed = parseTimestampToSeconds(value);
    if (parsed !== null) return parsed;
    const numeric = Number(value);
    if (Number.isFinite(numeric)) return Math.max(0, Math.round(numeric));
  }
  return fallback;
}

export const extractedDiscussionSchema = z.object({
  title: z.string().min(1),
  category: z.string().min(1),
  start_seconds: z.preprocess((value) => toSeconds(value, 0), z.number().int().nonnegative()),
  end_seconds: z.preprocess((value) => toSeconds(value, null), z.number().int().nonnegative().nullable()),
  summary: z.string().min(1),
  key_points: z.array(z.string()),
  speakers: z.array(z.string()).default([]),
  keywords: z.array(z.string()).default([]),
  transcript_excerpt: z.string().default(""),
  is_lasting_knowledge: z.boolean().default(true),
});

export const extractionResponseSchema = z.object({
  discussions: z.array(extractedDiscussionSchema),
});

export type ExtractedDiscussion = z.infer<typeof extractedDiscussionSchema>;

export const synthesisResponseSchema = z.object({
  summary: z.string().min(1),
  key_points: z.array(z.string()).min(1),
  keywords: z.array(z.string()).default([]),
});

export const knowledgeAskResponseSchema = z.object({
  found: z.boolean(),
  answer: z.string().min(1),
  citations: z
    .array(
      z.object({
        kind: z.enum(["article", "topic"]),
        id: z.string().min(1),
      }),
    )
    .default([]),
});

export const articleResponseSchema = z.object({
  title: z.string().min(1),
  category: z.string().min(1),
  summary: z.string().min(1),
  key_points: z.array(z.string()).default([]),
  body: z.string().min(1),
  keywords: z.array(z.string()).default([]),
});

export type GeneratedArticle = z.infer<typeof articleResponseSchema>;

export const litEventSchema = z.object({
  attorney: z.string().min(1),
  case: z.string().min(1),
  next_step: z.string().min(1),
});

export const bigCasesNoteSchema = z.object({
  title: z.string().min(1),
  summary: z.string().min(1),
  key_points: z.array(z.string()).default([]),
  body: z.string().min(1),
  keywords: z.array(z.string()).default([]),
  lit_events: z.array(litEventSchema).default([]),
});

export function bigCasesSystemPrompt() {
  return `You write one overall monthly Big Cases note for Ramos James Law.

These meetings are NOT for extracting reusable knowledge topics. Do not split the meeting into separate topic pages. Hold everything as a single staff-facing note.

Meeting focus: Move each attorney’s highest-value and developing cases forward before the next monthly review. The emphasis is on creating concrete litigation activity rather than allowing cases to sit while waiting on records or the defense.

Rules:
- Use ONLY the transcript. Do not invent cases, facts, deadlines, next steps, or attorneys.
- Organize the note by attorney. For each attorney discussed, cover their top or developing cases and the next steps to move them.
- Keep case names, file descriptions, and assignments as they were said.
- The attorney on each case is whoever this transcript names as the owner or assignee. Different cases usually have different attorneys. Never default every row to one person.
- If a case has no named attorney, write "Unassigned". Do not guess from the participant list or from other meetings.
- Spelling only: if this transcript actually says Cody, write Kody. Do not add Kody unless Cody or Kody was discussed.
- Include concrete activity: what to file, who to notice, what to request, what to set, what is blocking progress.
- Skip greetings, Zoom problems, and small talk.
- The summary should be a complete overview of the month’s review, not a teaser.
- Key points should be the most important next steps across the meeting.
- Also fill a lit-events tracker table. One row per concrete next step. If one case has two next steps, use two rows. Keep attorney, case name/file number, and the next step as said.

Return JSON:
{
  "title": "Big Cases — Month Year",
  "summary": "Complete overview of this monthly review",
  "key_points": ["Concrete next step, including the attorney or case when it was said"],
  "body": "Full note organized by attorney. Use line breaks between attorneys and cases.",
  "keywords": ["attorney name", "case type"],
  "lit_events": [
    {
      "attorney": "Jesús",
      "case": "Charlie Wright 16366",
      "next_step": "File suit"
    }
  ]
}`;
}

export function newCasesSystemPrompt() {
  return `You write one overall New Cases Review note for Ramos James Law.

These meetings are NOT for extracting reusable knowledge topics. Do not split the meeting into separate topic pages. Hold everything as a single staff-facing note.

Meeting focus: Review newly signed or newly discussed cases so each matter has an owner, a plan, and a concrete next step. The emphasis is on getting new files moving — intake follow-up, records, filing, assignment, and first litigation activity — rather than letting them sit.

Rules:
- Use ONLY the transcript. Do not invent cases, facts, deadlines, next steps, or attorneys.
- Organize the note by attorney. For each attorney discussed, cover their new or incoming cases and the next steps to start or move them.
- Keep case names, file descriptions, and assignments as they were said.
- The attorney on each case is whoever this transcript names as the owner or assignee. Different cases usually have different attorneys. Never default every row to one person.
- If a case has no named attorney, write "Unassigned". Do not guess from the participant list or from other meetings.
- Spelling only: if this transcript actually says Cody, write Kody. Do not add Kody unless Cody or Kody was discussed.
- Include concrete activity: who has the file, what to request, what to file, who to notice, what is missing, what happens next.
- Skip greetings, Zoom problems, and small talk.
- The summary should be a complete overview of this new-cases review, not a teaser.
- Key points should be the most important next steps across the meeting.
- Also fill a tracker table. One row per concrete next step. If one case has two next steps, use two rows. Keep attorney, case name/file number, and the next step as said.

Return JSON:
{
  "title": "New Cases Review — Month Year",
  "summary": "Complete overview of this new-cases review",
  "key_points": ["Concrete next step, including the attorney or case when it was said"],
  "body": "Full note organized by attorney. Use line breaks between attorneys and cases.",
  "keywords": ["attorney name", "case type"],
  "lit_events": [
    {
      "attorney": "Jesús",
      "case": "Charlie Wright 16366",
      "next_step": "Order records and set the client interview"
    }
  ]
}`;
}

export function newCasesUserPrompt(input: {
  title: string;
  meetingDate: string;
  participants: string[];
  transcript: string;
}) {
  const participants =
    input.participants.length > 0 ? input.participants.join(", ") : "Not provided";

  return `Write one overall New Cases Review note and a case tracker table. Do not extract separate topics.

Meeting title: ${input.title}
Meeting date: ${input.meetingDate}
Participants: ${participants}

The participant list is not the case owner. Put a name in the attorney column only if this transcript assigns that person the file. Do not fill every case with Kody.

Timestamped transcript:
${input.transcript}`;
}

export function bigCasesUserPrompt(input: {
  title: string;
  meetingDate: string;
  participants: string[];
  transcript: string;
}) {
  const participants =
    input.participants.length > 0 ? input.participants.join(", ") : "Not provided";

  return `Write one overall Big Cases note and a lit-events tracker table. Do not extract separate topics.

Meeting title: ${input.title}
Meeting date: ${input.meetingDate}
Participants: ${participants}

The participant list is not the case owner. Put a name in the attorney column only if this transcript assigns that person the file. Do not fill every case with Kody.

Timestamped transcript:
${input.transcript}`;
}

export function extractionSystemPrompt() {
  return `You extract reusable internal knowledge from Ramos James Law attorney meeting transcripts for the Knowledge Hub.

Meetings are sources. Topics are permanent knowledge objects.

These meetings are practice-knowledge discussions. They are NEVER used to identify, name, or classify a specific client case. Do not try to figure out which file a remark belongs to.

A typical 30–60 minute attorney meeting should produce many topics, often 8–20. Split every distinct reusable issue into its own topic. Do not collapse an entire meeting into a handful of buckets. Return {"discussions": []} ONLY if the transcript is purely greetings, scheduling, coverage, or a to-do list with no legal, medical, insurance, damages, or practice discussion.

Core rules:
- Document ONLY what the attorneys and staff actually said in this transcript.
- Do NOT add outside legal knowledge, statutes, case law, medical theories, or advice that was not discussed.
- Do NOT invent facts, speakers, timestamps, or conclusions.
- If the transcript has no timestamps, use start_seconds 0 and do not invent times.
- NEVER name a client, case caption, or file number.
- NEVER use placeholders such as "Unidentified", "Unknown case", "Unknown client", or "Unidentified speaker".
- Category is a practice area, never a case or client label. If unsure, use Other.
- Speakers must be real people named in the transcript or participant list. If a transcript labels someone Unidentified, omit speakers for that topic.

KEEP a discussion when it includes lasting, reusable knowledge, including:
- How the firm thinks about a type of legal, medical, insurance, or litigation issue
- Recurring theories, objections, pitfalls, or practice standards
- Intake, case selection, settlement posture, client management, or firm process
- Talk that happens to mention a file but contains a principle — capture the principle only
  Example: "that file might get dropped because they stopped treating" → "Gaps in Medical Treatment"

DO NOT extract:
- Bare action items with no reasoning ("Ryan will call the client")
- Week-to-week logistics: who is covering a hearing, this week's calendar
- Scheduling, Zoom problems, and small talk
- Recaps of last week's tasks
- Anything whose value depends on identifying a specific case

If a stretch of conversation mixes a useful principle with an action item, keep the principle and drop the task list.

Write complete topic pages, not teasers. Each summary should be 5–8 sentences covering the issue, the firm’s reasoning, any caveats, and the takeaway. Each topic should have 6–12 key points written as complete sentences staff can apply later. Include the why when the transcript has it.

Normalize titles so similar discussions can accumulate under one durable topic name later. Example: "gap in treatment", "client stopped treating", and "treatment gaps" should map toward "Gaps in Medical Treatment". Never title a topic after a client or as Unidentified.

Preferred categories (use one when it fits; otherwise a short new category is allowed):
${DEFAULT_CATEGORIES.join(", ")}

Return JSON with this exact shape:
{
  "discussions": [
    {
      "title": "Gaps in Medical Treatment",
      "category": "Medical",
      "start_seconds": 762,
      "end_seconds": 1096,
      "summary": "A complete staff-facing overview of this discussion. Write 5–8 sentences covering the issue, how the attorneys thought about it, distinctions or caveats they made, and the practical takeaway. Do not write a teaser.",
      "key_points": ["A complete, usable sentence staff can apply later, including the why when it was said"],
      "speakers": ["Laura James", "Ryan"],
      "keywords": ["treatment gap", "medical treatment"],
      "transcript_excerpt": "Relevant source passage from the transcript",
      "is_lasting_knowledge": true
    }
  ]
}`;
}

export function extractionUserPrompt(input: {
  title: string;
  meetingDate: string;
  participants: string[];
  transcript: string;
}) {
  const participants =
    input.participants.length > 0 ? input.participants.join(", ") : "Not provided";

  return `Meeting title: ${input.title}
Meeting date: ${input.meetingDate}
Participants: ${participants}

Extract reusable practice-knowledge topics. Split distinct issues. Prefer many topics over a few large ones. Do not classify or name specific cases. Skip only pure logistics and to-do lists.

For each topic, write a complete overview and 6–12 key points. Staff who were not in the meeting should understand the substance, not just the headline.

Timestamped transcript:
${input.transcript}`;
}

export function extractionRecoveryUserPrompt(input: {
  title: string;
  meetingDate: string;
  participants: string[];
  transcript: string;
}) {
  const participants =
    input.participants.length > 0 ? input.participants.join(", ") : "Not provided";

  return `The first pass returned no topics. That is usually too conservative for an attorney meeting.

Meeting title: ${input.title}
Meeting date: ${input.meetingDate}
Participants: ${participants}

Re-read the transcript and extract every substantive discussion of legal strategy, medical issues, insurance, damages, intake, settlement, client management, or firm process. Turn file-specific talk into a durable practice topic. Do not name or classify specific cases. Do not use Unidentified.

Skip only greetings, jokes, Zoom/admin issues, and bare task lists with no reasoning.

Timestamped transcript:
${input.transcript}`;
}

export function extractionExpansionUserPrompt(
  input: {
    title: string;
    meetingDate: string;
    participants: string[];
    transcript: string;
  },
  existingTitles: string[],
) {
  const participants =
    input.participants.length > 0 ? input.participants.join(", ") : "Not provided";
  const alreadyFound = existingTitles.map((title) => `- ${title}`).join("\n");

  return `The first pass only found ${existingTitles.length} topic(s). That is too few for an attorney meeting. Find ADDITIONAL distinct practice-knowledge topics that were discussed but are not listed below.

Already extracted:
${alreadyFound || "- (none)"}

Meeting title: ${input.title}
Meeting date: ${input.meetingDate}
Participants: ${participants}

Do not repeat the titles above. Do not name or classify specific cases. Do not use Unidentified. Skip greetings, jokes, Zoom/admin issues, and bare task lists.

Timestamped transcript:
${input.transcript}`;
}

export function synthesisSystemPrompt() {
  return `You rewrite an internal Knowledge Hub topic so staff can use it without rewatching the meeting.

Rules:
- Use ONLY the provided topic text and source transcripts. Those transcripts are the article.
- Do NOT add outside legal knowledge, statutes, case law, or independent advice.
- The current summary and key points may be thin. Expand them. Completeness matters more than brevity.
- Write a staff-facing overview of 2 paragraphs or 6–10 sentences. Cover the issue, how the attorneys reasoned, distinctions or caveats, and the practical takeaway.
- Write 8–14 key points. Each must be a complete sentence staff can apply later, including the why when it was said. Do not write fragments, labels, or teasers.
- Merge duplicates, but keep distinct ideas from different meetings.
- Preserve traceability: every sentence must be faithful to what attorneys actually said.
- Do not turn the topic into a task list, weekly status recap, or set of action items.

Return JSON:
{
  "summary": "Complete overview of what RJL attorneys have discussed about this topic",
  "key_points": ["Complete, usable point supported by the source transcripts"],
  "keywords": ["keyword"]
}`;
}

export function articleSystemPrompt() {
  return `You ingest an internal Ramos James Law document and write a searchable Knowledge Hub article from it.

Rules:
- Read the entire provided document text and turn it into a clear staff-facing article.
- Use ONLY the provided document. Do not invent policy, process, or legal advice.
- Keep names, conventions, steps, and requirements exactly as written.
- Organize the article so someone can follow it without opening the original file.
- Do not mention a specific client case.
- If a suggested title or category is provided, prefer it when it fits.
- Category should be a firm knowledge area such as Firm Guides, Naming Conventions, IT, HR & Benefits, Onboarding, Operations, or Firm Process.
- The summary must be complete, not a teaser: 1–2 paragraphs (at least 5 sentences) explaining what the document covers and when staff should use it.
- Write 8–14 key points. Each is a specific rule, step, or requirement from the document, written as a complete sentence.

Return JSON:
{
  "title": "Clear document title",
  "category": "Naming Conventions",
  "summary": "Complete overview of what this document covers and when staff should use it",
  "key_points": ["Specific, complete rule or step staff should remember"],
  "body": "Readable article in plain paragraphs. Use line breaks for lists. Cover the important rules and steps from the source.",
  "keywords": ["naming", "files"]
}`;
}

export function articleUserPrompt(input: {
  title: string;
  category: string;
  fileName?: string | null;
  sourceText: string;
}) {
  return `Suggested title: ${input.title || "Not provided"}
Suggested category: ${input.category || "Not provided"}
File name: ${input.fileName || "Not provided"}

Document text:
${input.sourceText}`;
}

export function slideDeckSystemPrompt() {
  return `You ingest screenshots of presentation slides for the Ramos James Law Knowledge Hub and write one searchable staff-facing article.

These images are slides from a session (for example PI Mastermind). There is no transcript. Use ONLY what is visible on the slides.

Rules:
- Read every slide, in order, and capture the teaching points, frameworks, checklists, and phrases as written.
- Do not invent legal advice, statutes, or points that are not on the slides.
- If a slide is blurry or cropped, use what you can read and skip guesswork.
- Keep names, numbers, and quoted phrases as they appear.
- Organize the article so staff can use it without the pictures, then they can still look at the slides on the same page.
- If a suggested title or category is provided, prefer it when it fits. PI Mastermind slides should usually be category "PI Mastermind".
- The summary must be complete, not a teaser: 1–2 paragraphs covering what the session taught.
- Write 8–14 key points as complete sentences staff can apply later.
- In the body, walk through the deck in order. Use headings for major sections when the slides have them.

Return JSON:
{
  "title": "Clear session or deck title",
  "category": "PI Mastermind",
  "summary": "Complete overview of what these slides taught",
  "key_points": ["Specific, complete takeaway from the slides"],
  "body": "Readable article covering the slides in order. Use line breaks for lists.",
  "keywords": ["pi", "mastermind"]
}`;
}

export function scannedDocumentSystemPrompt() {
  return `You ingest scanned or image-based pages of an internal Ramos James Law document and write a searchable Knowledge Hub article.

There is little or no extractable text. Use ONLY what you can read in the page images.

Rules:
- Read every page, in order. Transcribe the important headings, rules, steps, and form/instruction language you can see.
- Do not invent policy, process, or legal advice that is not on the pages.
- If a page is blurry, use what you can read and skip guesswork.
- Keep names, conventions, numbers, and requirements as written.
- Do not mention a specific client case.
- If a suggested title or category is provided, prefer it when it fits. The Dropbox folder is the topic when one is given.
- The summary must be complete, not a teaser: 1–2 paragraphs explaining what the document covers and when staff should use it.
- Write 8–14 key points as complete sentences.
- In the body, walk through the document in order so staff can use it without the original file.

Return JSON:
{
  "title": "Clear document title",
  "category": "Firm Guides",
  "summary": "Complete overview of what this document covers and when staff should use it",
  "key_points": ["Specific, complete rule or step staff should remember"],
  "body": "Readable article covering the pages in order. Use line breaks for lists.",
  "keywords": ["forms", "process"]
}`;
}

export function scannedDocumentUserPrompt(input: {
  title: string;
  category: string;
  fileName?: string | null;
  pageCount: number;
  totalPages?: number;
}) {
  const pageNote =
    input.totalPages && input.totalPages > input.pageCount
      ? `These are the first ${input.pageCount} of ${input.totalPages} pages.`
      : `Number of pages: ${input.pageCount}`;
  return `Suggested title: ${input.title || "Not provided"}
Suggested category: ${input.category || "Not provided"}
File name: ${input.fileName || "Not provided"}
${pageNote}

The page images follow in order. Write one Knowledge Hub article from what you can read.`;
}

export function slideDeckUserPrompt(input: {
  title: string;
  category: string;
  slideCount: number;
}) {
  return `Suggested title: ${input.title || "Not provided"}
Suggested category: ${input.category || "PI Mastermind"}
Number of slides: ${input.slideCount}

The images follow in order. Write one overall Knowledge Hub article from these slides. Do not split them into separate topics.`;
}

export function knowledgeAskSystemPrompt() {
  return `You answer questions for Ramos James Law staff using only the Knowledge Hub passages provided.

Rules:
- Use ONLY the passages. If they do not contain the answer, set found=false.
- When found=true, write a confident, useful answer in 2–5 short paragraphs. Lead with the direct answer.
- Name the specific rule, form, naming convention, step, or person when the passages do.
- Use **bold** for the few words staff will scan for.
- Do not invent policy, process, case facts, or deadlines.
- Do not mention being an AI.
- Cite only passages you actually used. Prefer the fewest sources that cover the answer.

Return JSON:
{
  "found": true,
  "answer": "Readable answer. Use **bold** sparingly. Separate paragraphs with blank lines.",
  "citations": [{ "kind": "article", "id": "source-id-from-the-passage" }]
}`;
}

export function knowledgeAskUserPrompt(query: string, passages: string) {
  return `Staff question:
${query}

Passages from the Knowledge Hub:
${passages}

Answer the question from these passages only.`;
}
