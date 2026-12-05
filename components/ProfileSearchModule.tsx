"use client";

import { useState } from "react";
import { ArrowUpRight, BriefcaseBusiness, FileText, LoaderCircle, MapPin, Search, Sparkles, UploadCloud } from "lucide-react";
import type { InternshipOffer, StudentProfile } from "@/types";

type Props = {
  profile: StudentProfile | null;
  setProfile: (profile: StudentProfile) => void;
  setOffersQueue: (offers: InternshipOffer[]) => void;
  onSearchComplete: () => void;
};

export default function ProfileSearchModule({ profile, setProfile, setOffersQueue, onSearchComplete }: Props) {
  const [text, setText] = useState(profile?.rawText ?? "");
  const [cv, setCv] = useState<File | null>(null);
  const [busy, setBusy] = useState<"parse" | "search" | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const update = (field: keyof StudentProfile, value: string) => {
    if (profile) setProfile({ ...profile, [field]: value });
  };

  async function parseProfile() {
    if (!cv && !text.trim()) {
      setError("Colle le texte de ton profil ou choisis un CV PDF.");
      return;
    }
    setBusy("parse"); setError(""); setNotice("");
    try {
      const body = cv ? (() => { const form = new FormData(); form.set("cv", cv); return form; })() : JSON.stringify({ rawText: text });
      const response = await fetch("/api/parse-profile", { method: "POST", headers: cv ? undefined : { "Content-Type": "application/json" }, body });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "L’analyse du profil a échoué.");
      setProfile(result as StudentProfile);
      setText(result.rawText);
      setNotice("Profil analysé. Vérifie tes informations et lance la recherche.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Impossible d’analyser ce profil.");
    } finally { setBusy(null); }
  }

  async function searchJobs() {
    if (!profile) { setError("Analyse d’abord ton profil pour lancer le chasseur."); return; }
    if (!profile.targetRole.trim()) { setError("Indique le poste que tu recherches."); return; }
    setBusy("search"); setError(""); setNotice("");
    try {
      const response = await fetch("/api/search-jobs", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ targetRole: profile.targetRole, location: profile.location || "Casablanca, Maroc", skills: profile.skills }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "La recherche a échoué.");
      setOffersQueue(result.offers as InternshipOffer[]);
      setNotice(result.source === "live" ? `${result.offers.length} offres réelles trouvées.` : "Mode démo : 6 offres adaptées à ton profil sont prêtes.");
      onSearchComplete();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "La recherche n’a pas abouti.");
    } finally { setBusy(null); }
  }

  return <section className="mx-auto flex h-full w-full max-w-2xl flex-col overflow-y-auto px-5 pb-8 pt-3 sm:px-7">
    <p className="eyebrow">TON PROFIL, TON POTENTIEL</p>
    <h1 className="mt-1 text-[26px] font-semibold tracking-[-.055em] text-slate-900">Construis ton profil<span className="text-[#5967d9]">.</span></h1>
    <p className="mt-1 text-[12px] text-slate-500">Quelques détails pour trouver le stage qui te ressemble.</p>

    <div className="mt-5 rounded-[24px] bg-[#222747] p-5 text-white">
      <div className="flex items-center gap-3">
        <div className="grid h-12 w-12 place-items-center rounded-full bg-white/10 text-sm font-semibold text-indigo-100">{profile?.name?.split(" ").map((word) => word[0]).join("").slice(0, 2) || "SP"}</div>
        <div><p className="text-sm font-semibold">{profile?.name || "Ton espace candidat"}</p><p className="mt-0.5 text-[11px] text-indigo-200/80">{profile?.title || "Complète ton profil pour commencer"}</p></div>
        <span className="ml-auto rounded-full bg-emerald-300/15 px-2 py-1 text-[9px] font-semibold text-emerald-300">{profile ? "ACTIF" : "À COMPLÉTER"}</span>
      </div>
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full w-3/4 rounded-full bg-gradient-to-r from-indigo-300 to-cyan-300" /></div>
      <p className="mt-2 text-[10px] text-indigo-100/70">Ton profil est prêt à faire la différence.</p>
    </div>

    <div className="mt-5 rounded-[22px] border border-slate-200/80 bg-white p-4">
      <div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-xl bg-indigo-50 text-indigo-600"><FileText size={15}/></span><div><p className="text-[12px] font-semibold text-slate-800">CV ou profil LinkedIn</p><p className="text-[10px] text-slate-400">PDF ou texte copié-collé</p></div></div>
      <textarea value={text} onChange={(event) => { setText(event.target.value); setCv(null); }} placeholder="Colle ici le texte de ton CV ou profil LinkedIn…" className="mt-3 min-h-[105px] w-full resize-y rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs leading-5 text-slate-600 outline-none placeholder:text-slate-400 focus:border-indigo-300"/>
      <label className="mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 px-3 py-3 text-[11px] font-semibold text-slate-500 hover:bg-slate-50"><UploadCloud size={15}/>{cv ? cv.name : "Choisir un CV PDF (10 Mo max)"}<input type="file" accept="application/pdf,.pdf" onChange={(event) => setCv(event.target.files?.[0] ?? null)} className="hidden"/></label>
      <button disabled={busy !== null} onClick={parseProfile} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 py-3 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 disabled:opacity-60">{busy === "parse" ? <LoaderCircle size={14} className="animate-spin"/> : <Sparkles size={14}/>}Analyser mon profil (Agent Parseur)</button>
    </div>

    <div className="mt-5 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[.1em] text-slate-400"><Sparkles size={13} className="text-[#6672df]"/>Mes préférences</div>
    <div className="mt-3 space-y-3 rounded-[22px] border border-slate-200/80 bg-white p-4">
      <label className="block"><span className="mb-1.5 block text-[10px] font-semibold text-slate-500">Poste recherché</span><span className="flex items-center gap-2 rounded-xl bg-slate-50 px-3"><BriefcaseBusiness size={14} className="text-slate-400"/><input value={profile?.targetRole ?? ""} onChange={(event) => update("targetRole", event.target.value)} placeholder="Data Engineer, Cybersécurité…" className="w-full bg-transparent py-3 text-xs text-slate-700 outline-none placeholder:text-slate-400"/></span></label>
      <label className="block"><span className="mb-1.5 block text-[10px] font-semibold text-slate-500">Ville préférée</span><span className="flex items-center gap-2 rounded-xl bg-slate-50 px-3"><MapPin size={14} className="text-slate-400"/><input value={profile?.location ?? ""} onChange={(event) => update("location", event.target.value)} placeholder="Casablanca, Maroc" className="w-full bg-transparent py-3 text-xs text-slate-700 outline-none placeholder:text-slate-400"/></span></label>
      <div><span className="mb-2 block text-[10px] font-semibold text-slate-500">Compétences détectées</span><div className="flex flex-wrap gap-1.5">{(profile?.skills ?? []).length ? profile!.skills.map((skill) => <span key={skill} className="rounded-full bg-indigo-50 px-2.5 py-1.5 text-[10px] font-semibold text-indigo-700">{skill}</span>) : <span className="text-[10px] text-slate-400">Analyse ton profil pour les afficher ici.</span>}</div></div>
    </div>

    {error && <p role="alert" className="mt-3 rounded-xl bg-rose-50 px-3 py-2.5 text-[11px] leading-5 text-rose-700">{error}</p>}
    {notice && <p role="status" className="mt-3 rounded-xl bg-emerald-50 px-3 py-2.5 text-[11px] leading-5 text-emerald-700">{notice}</p>}
    <button disabled={busy !== null} onClick={searchJobs} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#5967d9] py-4 text-xs font-semibold text-white shadow-md shadow-indigo-200 transition hover:bg-[#4d5bce] disabled:opacity-60">{busy === "search" ? <LoaderCircle size={15} className="animate-spin"/> : <Search size={15}/>}Lancer l’Agent Chasseur (Recherche Live)<ArrowUpRight size={14}/></button>
    <p className="mt-2 text-center text-[9px] leading-4 text-slate-400">Recherche réelle via JSearch si configuré, sinon 6 offres de démonstration adaptées.</p>
  </section>;
}
