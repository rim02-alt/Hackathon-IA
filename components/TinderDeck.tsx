"use client";

import { useRef, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Check, ChevronRight, MapPin, RotateCcw, Sparkles, X } from "lucide-react";
import type { ApplicationItem, InternshipOffer } from "@/types";

type Props = {
  offersQueue: InternshipOffer[];
  setOffersQueue: (offers: InternshipOffer[]) => void;
  applications: ApplicationItem[];
  setApplications: (applications: ApplicationItem[]) => void;
  onOpenApplications?: () => void;
};

export default function TinderDeck({ offersQueue, setOffersQueue, applications, setApplications, onOpenApplications }: Props) {
  const [offset, setOffset] = useState(0);
  const [busy, setBusy] = useState(false);
  const dragStart = useRef<{ x: number; y: number } | null>(null);

  function decide(accepted: boolean) {
    if (busy || !offersQueue.length) return;
    const offer = offersQueue[0];
    setBusy(true);
    setOffset(accepted ? 460 : -460);
    window.setTimeout(() => {
      if (accepted) {
        const item: ApplicationItem = {
          id: `${offer.id}-${Date.now()}`,
          offer,
          tailoredCvHtml: "",
          coverMessage: "",
          status: "validated",
          updatedAt: new Date().toISOString(),
        };
        setApplications([item, ...applications]);
      }
      setOffersQueue(offersQueue.slice(1));
      setOffset(0);
      setBusy(false);
    }, 220);
  }

  const offer = offersQueue[0];
  const nextOffer = offersQueue[1];

  return (
    <section className="flex h-full min-h-0 flex-col px-5 pb-5 pt-3">
      <div className="mb-5 flex items-end justify-between">
        <div>
          <p className="eyebrow">TON PROCHAIN CHAPITRE</p>
          <h1 className="mt-1 text-[26px] font-semibold tracking-[-0.055em] text-slate-900">À toi de jouer<span className="text-[#5565dc]">.</span></h1>
        </div>
        <button onClick={onOpenApplications} className="mb-1 flex items-center gap-1 rounded-full bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm ring-1 ring-slate-200/70">
          <span className="grid h-5 w-5 place-items-center rounded-full bg-indigo-50 text-[10px] font-bold text-indigo-600">{applications.length}</span> sauvées <ChevronRight size={13} />
        </button>
      </div>
      <div className="mb-4 flex items-center justify-between px-0.5">
        <span className="text-xs font-medium text-slate-500">Offres sélectionnées pour toi</span>
        <span className="rounded-full bg-[#eeeffe] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[.08em] text-[#5964cf]">{offersQueue.length} offres</span>
      </div>

      {offer ? <>
        <div className="relative min-h-0 flex-1">
          {nextOffer && <div className="absolute inset-x-3 bottom-0 top-3 rounded-[27px] border border-slate-200/70 bg-white shadow-sm" />}
          <article
            onPointerDown={(event) => { dragStart.current = { x: event.clientX, y: event.clientY }; event.currentTarget.setPointerCapture(event.pointerId); }}
            onPointerUp={(event) => {
              if (!dragStart.current) return;
              const delta = event.clientX - dragStart.current.x;
              if (Math.abs(delta) > 75) decide(delta > 0);
              dragStart.current = null;
            }}
            style={{ transform: `translateX(${offset}px) rotate(${offset / 24}deg)`, transition: offset ? "transform 220ms ease-in" : "none" }}
            className="swipe-card absolute inset-0 flex touch-pan-y flex-col overflow-hidden rounded-[27px] border border-slate-200/80 bg-white shadow-[0_12px_38px_rgba(29,39,75,0.09)]"
          >
            <div className="relative flex min-h-[178px] flex-col justify-between overflow-hidden bg-[#202547] p-5 text-white">
              <div className="hero-orb absolute -right-7 -top-14 h-52 w-52 rounded-full border border-white/10" />
              <div className="hero-orb absolute -right-1 -top-9 h-40 w-40 rounded-full border border-white/10" />
              <div className="relative flex items-start justify-between">
                <div className="grid h-12 w-12 place-items-center rounded-2xl border border-white/15 bg-white/10 text-base font-bold tracking-tight text-white backdrop-blur-sm">{offer.company.split(/\s+/).map((word) => word[0]).join("").slice(0, 2)}</div>
                <div className="rounded-full bg-emerald-400/15 px-3 py-1.5 text-[11px] font-bold text-emerald-300 ring-1 ring-emerald-300/25"><span className="mr-1">✳</span>{offer.matchScore}% match</div>
              </div>
              <div className="relative mt-5">
                <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-indigo-200">{offer.company}</p>
                <h2 className="mt-1 max-w-[290px] text-[25px] font-semibold leading-[1.08] tracking-[-.05em]">{offer.title}</h2>
                <p className="mt-2 flex items-center gap-1 text-xs text-slate-300"><MapPin size={12} />{offer.location}</p>
              </div>
            </div>
            <div className="flex min-h-0 flex-1 flex-col p-5">
              <div className="mb-4 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.12em] text-slate-400"><Sparkles size={13} className="text-[#6572e5]" /> POURQUOI ÇA TE CORRESPOND</div>
              <p className="line-clamp-3 text-[13px] leading-[1.7] text-slate-600">{offer.description}</p>
              <div className="mt-5">
                <div className="mb-2.5 flex items-center justify-between"><span className="text-[11px] font-semibold text-slate-600">À renforcer</span><span className="text-[10px] text-slate-400">skill gap</span></div>
                <div className="flex flex-wrap gap-2">{offer.missingSkills.length ? offer.missingSkills.map((skill) => <span key={skill} className="rounded-full bg-[#fff5e9] px-2.5 py-1.5 text-[10px] font-semibold text-[#bd7736] ring-1 ring-[#f4dfc7]">{skill}</span>) : <span className="rounded-full bg-emerald-50 px-2.5 py-1.5 text-[10px] font-semibold text-emerald-700">Profil très complet ✨</span>}</div>
              </div>
              <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4 text-[10px] text-slate-400"><span>Stage · Temps plein</span><span>Voir l’offre <ArrowUpRight size={11} className="ml-0.5 inline" /></span></div>
            </div>
          </article>
        </div>
        <div className="flex items-center justify-center gap-7 pb-1 pt-5">
          <button aria-label="Passer l’offre" onClick={() => decide(false)} className="action-button group grid h-[57px] w-[57px] place-items-center rounded-full border border-rose-100 bg-white text-rose-500 shadow-[0_5px_18px_rgba(190,60,78,.09)] transition hover:-translate-y-1 hover:bg-rose-50"><X size={24} strokeWidth={2.4} /></button>
          <span className="w-16 text-center text-[10px] font-medium text-slate-400">glisse pour choisir</span>
          <button aria-label="Valider l’offre" onClick={() => decide(true)} className="action-button grid h-[66px] w-[66px] place-items-center rounded-full bg-[#5967d9] text-white shadow-[0_9px_22px_rgba(89,103,217,.32)] transition hover:-translate-y-1 hover:bg-[#4958cc]"><Check size={27} strokeWidth={2.5} /></button>
        </div>
        <div className="flex items-center justify-center gap-1 text-[9px] text-slate-400"><ArrowDownLeft size={11} /> gauche pour passer <span className="px-1">·</span> droite pour valider</div>
      </> : <div className="my-auto rounded-[26px] border border-slate-200/80 bg-white px-7 py-10 text-center shadow-sm"><div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-indigo-50 text-indigo-600"><RotateCcw /></div><h2 className="mt-5 text-xl font-semibold tracking-tight text-slate-900">Tu as tout exploré !</h2><p className="mt-2 text-sm leading-6 text-slate-500">Tes prochains stages t’attendent. Reviens bientôt pour découvrir de nouvelles offres.</p><button onClick={onOpenApplications} className="mt-6 rounded-full bg-[#5967d9] px-5 py-3 text-sm font-semibold text-white">Voir mes candidatures ({applications.length})</button></div>}
    </section>
  );
}
