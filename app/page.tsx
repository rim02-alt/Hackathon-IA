"use client";

import { useEffect, useState } from "react";
import { ArrowRight, BriefcaseBusiness, Compass, FileText, Mic, Sparkles, UserRound, Zap } from "lucide-react";
import type { ApplicationItem, InternshipOffer, StudentProfile } from "@/types";
import ProfileSearchModule from "@/components/ProfileSearchModule";
import TinderDeck from "@/components/TinderDeck";
import TailorModule from "@/components/TailorModule";
import VoiceCoachModule from "@/components/VoiceCoachModule";

type Tab = "Profil" | "Explorer" | "Candidatures" | "Coach Live";
const offersSeed: InternshipOffer[] = [
  { id: "stage-1", title: "Data Engineer Intern", company: "Deloitte Digital", location: "Casablanca, Maroc", description: "Rejoins une équipe data ambitieuse pour concevoir des pipelines robustes, exploiter des architectures cloud et transformer des données complexes en décisions concrètes.", url: "https://www.linkedin.com/jobs/", matchScore: 94, missingSkills: ["Apache Airflow", "AWS Glue"] },
  { id: "stage-2", title: "Analyste Cybersécurité", company: "Orange Business", location: "Casablanca, Maroc", description: "Participe à la surveillance des environnements cloud, à l’analyse des incidents et à l’amélioration continue de la posture sécurité de nos clients.", url: "https://www.linkedin.com/jobs/", matchScore: 88, missingSkills: ["SIEM / Splunk", "ISO 27001"] },
  { id: "stage-3", title: "Data Science & IA", company: "Attijariwafa bank", location: "Casablanca, Maroc", description: "Expérimente des modèles de machine learning sur des cas d’usage réels, au croisement de la finance, de l’intelligence artificielle et du big data.", url: "https://www.linkedin.com/jobs/", matchScore: 86, missingSkills: ["MLflow", "NLP"] },
];
const demoProfile: StudentProfile = { name: "Yasmine El Amrani", email: "yasmine.elamrani@edu.ma", title: "Étudiante ingénieure · Big Data & Sécurité", skills: ["Python", "SQL", "Apache Spark", "Linux", "Machine Learning", "Cybersecurity"], targetRole: "Data Engineer / Cybersecurity", location: "Casablanca, Maroc", rawText: "Étudiante ingénieure passionnée par le Big Data et la cybersécurité. Python, SQL, Apache Spark, Linux et Machine Learning." };
const tabs: { label: Tab; icon: typeof UserRound }[] = [{ label: "Profil", icon: UserRound }, { label: "Explorer", icon: Compass }, { label: "Candidatures", icon: BriefcaseBusiness }, { label: "Coach Live", icon: Mic }];

export default function Home() {
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [offersQueue, setOffersQueue] = useState<InternshipOffer[]>(offersSeed);
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [tab, setTab] = useState<Tab>("Explorer");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedProfile = localStorage.getItem("stagepilot-profile");
      const savedOffers = localStorage.getItem("stagepilot-offers");
      const savedApplications = localStorage.getItem("stagepilot-applications");
      if (savedProfile) setProfile(JSON.parse(savedProfile));
      if (savedOffers) setOffersQueue(JSON.parse(savedOffers));
      if (savedApplications) setApplications(JSON.parse(savedApplications));
    } catch { /* Ignore malformed local demo state. */ }
    setHydrated(true);
  }, []);
  useEffect(() => { if (hydrated) localStorage.setItem("stagepilot-profile", JSON.stringify(profile)); }, [profile, hydrated]);
  useEffect(() => { if (hydrated) localStorage.setItem("stagepilot-offers", JSON.stringify(offersQueue)); }, [offersQueue, hydrated]);
  useEffect(() => { if (hydrated) localStorage.setItem("stagepilot-applications", JSON.stringify(applications)); }, [applications, hydrated]);

  function start(profileValue: StudentProfile) { setProfile(profileValue); setTab("Explorer"); }
  function onboarding() {
    return <main className="onboarding-screen flex min-h-dvh items-center justify-center px-5 py-8">
      <div className="w-full max-w-[370px]">
        <header className="flex items-center gap-2.5"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#5967d9] text-white shadow-lg shadow-indigo-200"><Sparkles size={18}/></span><span className="text-[17px] font-bold tracking-[-.045em] text-slate-900">stagepilot<span className="text-[#5967d9]">.</span></span><span className="ml-auto rounded-full border border-slate-200 bg-white/70 px-2.5 py-1 text-[9px] font-semibold text-slate-500">BETA · 2025</span></header>
        <section className="welcome-visual relative mt-8 overflow-hidden rounded-[28px] bg-[#222747] px-6 pb-6 pt-7 text-white"><div className="welcome-grid absolute inset-0 opacity-40"/><div className="hero-orb absolute -right-12 -top-16 h-52 w-52 rounded-full border border-white/10"/><div className="hero-orb absolute -right-3 -top-7 h-36 w-36 rounded-full border border-white/10"/><div className="relative inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1.5 text-[9px] font-semibold tracking-wide text-indigo-100"><Zap size={11} className="text-amber-300"/> TON COPILOTE CARRIÈRE IA</div><h1 className="relative mt-5 max-w-[310px] text-[38px] font-semibold leading-[1.02] tracking-[-.065em]">Le bon stage.<br/>Le bon <span className="text-[#aab3ff]">déclic.</span></h1><p className="relative mt-3 max-w-[280px] text-[12px] leading-5 text-indigo-100/75">Trouve un stage qui te ressemble et prépare chaque étape avec un copilote à tes côtés.</p><div className="relative mt-6 grid grid-cols-3 gap-2">{[{icon:Compass,label:"Explore",n:"01"},{icon:FileText,label:"Postule",n:"02"},{icon:Mic,label:"Progresse",n:"03"}].map(({icon:Icon,label,n})=><div key={label} className="rounded-2xl border border-white/10 bg-white/[.07] p-3"><Icon size={15} className="text-[#aab3ff]"/><p className="mt-3 text-[10px] font-semibold">{label}</p><p className="mt-0.5 text-[9px] text-indigo-100/50">Étape {n}</p></div>)}</div></section>
        <div className="mt-5"><button onClick={()=>start({...demoProfile,name:"Yasmine El Amrani · LinkedIn",rawText:"Profil LinkedIn importé en mode simulation."})} className="flex w-full items-center justify-center gap-2.5 rounded-[15px] bg-[#5967d9] py-4 text-[13px] font-semibold text-white shadow-[0_9px_20px_rgba(89,103,217,.24)] transition hover:bg-[#4b59cc]"><span aria-hidden="true" className="grid h-[17px] w-[17px] place-items-center rounded-[3px] bg-white text-[12px] font-extrabold leading-none text-[#5967d9]">in</span>Continuer avec LinkedIn<ArrowRight size={15} className="ml-1"/></button><button onClick={()=>start(demoProfile)} className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-[15px] border border-slate-200 bg-white py-3.5 text-[12px] font-semibold text-slate-700 transition hover:bg-slate-50"><Sparkles size={15} className="text-[#5967d9]"/>Mode Démo Rapide</button><p className="mt-3 text-center text-[9px] text-slate-400">LinkedIn est simulé pour cette démo · Aucune donnée envoyée</p></div>
        <div className="mt-5 flex items-center justify-center gap-2 text-[10px] text-slate-400"><span className="h-1 w-1 rounded-full bg-emerald-400"/>Pensé pour les étudiants, avec ambition.</div>
      </div>
    </main>;
  }

  if (!hydrated) return <div className="min-h-dvh bg-[#f4f5f9]"/>;
  if (!profile) return onboarding();
  return <main className="app-shell mx-auto flex h-dvh max-w-4xl flex-col overflow-hidden border-x border-slate-200/80 bg-[#f5f6fa] shadow-2xl">
    <header className="z-10 flex shrink-0 items-center justify-between border-b border-slate-200/70 bg-[#f8f9fc]/95 px-5 pb-3 pt-[max(12px,env(safe-area-inset-top))] backdrop-blur"><button onClick={()=>setTab("Explorer")} className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-[11px] bg-[#5967d9] text-white"><Sparkles size={15}/></span><span className="text-[15px] font-bold tracking-[-.045em] text-slate-900">stagepilot<span className="text-[#5967d9]">.</span></span></button><div className="flex items-center gap-2"><span className="rounded-full bg-white px-2.5 py-1 text-[9px] font-semibold text-slate-500 ring-1 ring-slate-200/70">CASABLANCA</span><button aria-label="Profil" onClick={()=>setTab("Profil")} className="grid h-8 w-8 place-items-center rounded-full bg-[#e6e9ff] text-[10px] font-bold text-[#4e5bc5]">{profile.name.split(" ").map(word=>word[0]).slice(0,2).join("")}</button></div></header>
    <div className="flex min-h-0 flex-1 flex-col">{tab==="Profil"?<ProfileSearchModule profile={profile} setProfile={setProfile} setOffersQueue={setOffersQueue} onSearchComplete={()=>setTab("Explorer")}/>:tab==="Explorer"?<TinderDeck offersQueue={offersQueue} setOffersQueue={setOffersQueue} applications={applications} setApplications={setApplications} onOpenApplications={()=>setTab("Candidatures")}/>:tab==="Candidatures"?<TailorModule applications={applications} setApplications={setApplications}/>:<VoiceCoachModule applications={applications}/>}</div>
    <nav className="z-20 grid shrink-0 grid-cols-4 border-t border-slate-200/70 bg-white/95 px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-2 backdrop-blur">{tabs.map(({label,icon:Icon})=>{const active=tab===label;return <button key={label} onClick={()=>setTab(label)} className={`relative flex flex-col items-center gap-1 py-1.5 text-[9px] font-semibold transition ${active?"text-[#5967d9]":"text-slate-400 hover:text-slate-600"}`}><span className={`grid h-7 w-9 place-items-center rounded-xl transition ${active?"bg-[#eef0ff]":""}`}><Icon size={17} strokeWidth={active?2.3:1.8}/></span>{label}{active&&<span className="absolute -top-2 h-[2px] w-7 rounded-full bg-[#5967d9]"/>}{label==="Candidatures"&&applications.length>0&&<span className="absolute right-[22%] top-0 grid h-4 min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[8px] font-bold text-white">{applications.length}</span>}</button>})}</nav>
  </main>;
}
