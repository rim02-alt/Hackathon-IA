import type { InternshipOffer } from "@/types";

export const runtime = "nodejs";

type SearchInput = { targetRole: string; location: string; skills: string[] };
type JobScore = { matchScore: number; missingSkills: string[] };

function createFallbackOffers({ targetRole, location }: SearchInput): InternshipOffer[] {
  const role = targetRole.trim() || "Data & cybersécurité";
  const city = location.trim() || "Casablanca, Maroc";
  const roles = [
    { title: `Stagiaire ${role}`, company: "Capgemini Maroc", skills: ["Agile", "Cloud computing"] },
    { title: `Stage PFE — ${role}`, company: "Deloitte Digital", skills: ["Docker", "CI/CD"] },
    { title: `Junior ${role} Intern`, company: "Orange Business Maroc", skills: ["Linux", "Monitoring"] },
    { title: `Stage de fin d'études en ${role}`, company: "Bank of Africa", skills: ["SQL avancé", "Power BI"] },
    { title: `Stage ${role} & Innovation`, company: "OCP Group", skills: ["Machine Learning", "Spark"] },
    { title: `PFE ${role}`, company: "Sofrecom Maroc", skills: ["Python", "Méthodes agiles"] },
  ];
  return roles.map((item, index) => ({
    id: `demo-${index + 1}-${slugify(role)}`,
    title: item.title,
    company: item.company,
    location: city,
    description: `Stage de pré-embauche au sein de l'équipe ${role} de ${item.company}. Participation à des projets concrets, collaboration avec des équipes pluridisciplinaires et accompagnement par un tuteur expérimenté.`,
    url: `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(`stage ${role} ${city}`)}`,
    matchScore: 70,
    missingSkills: item.skills,
  }));
}

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 36) || "stage";
}

async function searchJSearch(input: SearchInput): Promise<InternshipOffer[]> {
  const apiKey = process.env.RAPIDAPI_KEY;
  if (!apiKey) return [];
  const url = new URL("https://jsearch.p.rapidapi.com/search");
  url.searchParams.set("query", `stage ${input.targetRole} ${input.location}`);
  url.searchParams.set("page", "1");
  url.searchParams.set("num_pages", "1");
  url.searchParams.set("date_posted", "month");
  const response = await fetch(url, {
    headers: { "x-rapidapi-key": apiKey, "x-rapidapi-host": "jsearch.p.rapidapi.com" },
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) return [];
  const payload = await response.json();
  const jobs = Array.isArray(payload.data) ? payload.data : [];
  return jobs.slice(0, 6).map((job: Record<string, unknown>, index: number) => ({
    id: String(job.job_id ?? `jsearch-${index}-${Date.now()}`),
    title: String(job.job_title ?? "Stage"),
    company: String(job.employer_name ?? "Entreprise"),
    location: [job.job_city, job.job_country].filter((part) => typeof part === "string" && part).join(", ") || input.location,
    description: String(job.job_description ?? "Stage avec missions adaptées à votre profil.").slice(0, 900),
    url: typeof job.job_apply_link === "string" ? job.job_apply_link : "https://www.linkedin.com/jobs/",
    matchScore: 70,
    missingSkills: [],
  }));
}

async function scoreOffers(offers: InternshipOffer[], skills: string[]): Promise<InternshipOffer[]> {
  if (!offers.length) return offers;
  const apiKey = process.env.OPENAI_API_KEY;
  if (apiKey) {
    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: "Évalue chaque offre par rapport aux compétences du candidat. Retourne uniquement un JSON {\"results\":[{\"matchScore\": nombre entier entre 70 et 98, \"missingSkills\": [compétences requises explicitement pertinentes absentes du profil]}]}. Respecte l'ordre des offres. N'invente pas de prérequis non étayés par l'annonce." },
            { role: "user", content: JSON.stringify({ skills, offers: offers.map(({ title, description }) => ({ title, description: description.slice(0, 700) })) }) },
          ],
          temperature: 0.2,
        }),
        signal: AbortSignal.timeout(30_000),
      });
      if (response.ok) {
        const payload = await response.json();
        const content = payload.choices?.[0]?.message?.content;
        if (typeof content === "string") {
          const parsed = JSON.parse(content) as { results?: JobScore[] };
          if (Array.isArray(parsed.results)) return offers.map((offer, index) => {
            const score = parsed.results?.[index];
            return { ...offer, matchScore: Math.min(98, Math.max(70, Math.round(score?.matchScore ?? 80))), missingSkills: Array.isArray(score?.missingSkills) ? score.missingSkills.filter((skill): skill is string => typeof skill === "string") : [] };
          });
        }
      }
    } catch (error) {
      console.warn("AI offer scoring unavailable; using deterministic matching:", error instanceof Error ? error.message : error);
    }
  }

  const normalizedSkills = skills.map((skill) => skill.toLowerCase());
  return offers.map((offer, index) => {
    const text = `${offer.title} ${offer.description}`.toLowerCase();
    const present = normalizedSkills.filter((skill) => skill && text.includes(skill));
    return { ...offer, matchScore: Math.min(98, Math.max(70, 78 + present.length * 4 + (5 - index))), missingSkills: offer.missingSkills };
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null) as Partial<SearchInput> | null;
    if (!body || typeof body.targetRole !== "string" || typeof body.location !== "string" || !Array.isArray(body.skills) || !body.skills.every((skill) => typeof skill === "string")) {
      return Response.json({ error: "Fournis targetRole, location et skills." }, { status: 400 });
    }
    const input: SearchInput = { targetRole: body.targetRole, location: body.location, skills: body.skills };
    let offers: InternshipOffer[] = [];
    try { offers = await searchJSearch(input); }
    catch (error) { console.warn("JSearch unavailable; returning demo offers:", error instanceof Error ? error.message : error); }
    const source = offers.length ? "live" : "demo";
    if (!offers.length) offers = createFallbackOffers(input);
    return Response.json({ offers: await scoreOffers(offers, input.skills), source });
  } catch (error) {
    console.error("Job search failed:", error instanceof Error ? error.message : error);
    return Response.json({ error: "La recherche n'a pas abouti. Réessaie dans un instant." }, { status: 500 });
  }
}
