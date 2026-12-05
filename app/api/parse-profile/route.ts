import { PDFParse } from "pdf-parse";
import type { StudentProfile } from "@/types";

export const runtime = "nodejs";

async function extractWithOpenAI(rawText: string): Promise<StudentProfile> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY_MISSING");

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: "Tu extrais les informations d'un CV ou profil LinkedIn. Retourne uniquement un objet JSON avec les propriétés name, email, title, skills (tableau de chaînes), targetRole, location, rawText. N'invente jamais d'information absente : utilise une chaîne vide ou un tableau vide. Réponds en français quand le texte le permet. rawText doit reprendre le texte fourni.",
        },
        { role: "user", content: rawText.slice(0, 24000) },
      ],
      temperature: 0.1,
    }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`OPENAI_ERROR_${response.status}`);

  const payload = await response.json();
  const content = payload.choices?.[0]?.message?.content;
  if (typeof content !== "string") throw new Error("OPENAI_INVALID_RESPONSE");
  const parsed = JSON.parse(content) as Partial<StudentProfile>;
  return {
    name: typeof parsed.name === "string" ? parsed.name : "",
    email: typeof parsed.email === "string" ? parsed.email : "",
    title: typeof parsed.title === "string" ? parsed.title : "",
    skills: Array.isArray(parsed.skills) ? parsed.skills.filter((skill): skill is string => typeof skill === "string") : [],
    targetRole: typeof parsed.targetRole === "string" ? parsed.targetRole : "",
    location: typeof parsed.location === "string" ? parsed.location : "",
    rawText,
  };
}

export async function POST(request: Request) {
  try {
    let rawText = "";
    const contentType = request.headers.get("content-type") ?? "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("cv");
      if (!(file instanceof File)) return Response.json({ error: "Ajoute un fichier PDF dans le champ cv." }, { status: 400 });
      if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
        return Response.json({ error: "Le fichier doit être un PDF." }, { status: 400 });
      }
      if (file.size > 10 * 1024 * 1024) return Response.json({ error: "Le PDF doit faire moins de 10 Mo." }, { status: 413 });

      const parser = new PDFParse({ data: new Uint8Array(await file.arrayBuffer()) });
      try {
        rawText = (await parser.getText()).text.trim();
      } finally {
        await parser.destroy();
      }
    } else {
      const body = await request.json().catch(() => null) as { rawText?: unknown } | null;
      if (typeof body?.rawText !== "string" || !body.rawText.trim()) {
        return Response.json({ error: "Le champ rawText est requis." }, { status: 400 });
      }
      rawText = body.rawText.trim();
    }

    if (!rawText) return Response.json({ error: "Aucun texte n'a pu être extrait du document." }, { status: 422 });
    const profile = await extractWithOpenAI(rawText);
    return Response.json(profile);
  } catch (error) {
    const message = error instanceof Error ? error.message : "UNKNOWN_ERROR";
    if (message === "OPENAI_API_KEY_MISSING") return Response.json({ error: "OPENAI_API_KEY est absente du serveur." }, { status: 503 });
    console.error("Profile parsing failed:", message);
    return Response.json({ error: "Impossible d'analyser ce profil pour le moment." }, { status: 502 });
  }
}
