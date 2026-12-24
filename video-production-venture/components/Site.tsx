"use client";
import { FormEvent, useEffect, useRef, useState } from "react";
import { ArrowDownRight, ArrowRight, Menu, Play, X } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { siteContent } from "@/content/site-content";

gsap.registerPlugin(ScrollTrigger);

function useMotion() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const lenis = new Lenis({ duration: 1.05, smoothWheel: true, wheelMultiplier: 0.9 });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    const ctx = gsap.context(() => {
      gsap.from(".hero-line i", { yPercent: 115, duration: 1.05, stagger: 0.13, ease: "power4.out", delay: 0.15 });
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.fromTo(el, { y: 32, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.85, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
      });
      gsap.utils.toArray<HTMLElement>(".process-step").forEach((el) => {
        gsap.fromTo(el, { opacity: 0.35 }, { opacity: 1, duration: 0.55, scrollTrigger: { trigger: el, start: "top 75%", end: "top 40%", scrub: true } });
      });
    });
    return () => { ctx.revert(); gsap.ticker.remove(tick); lenis.destroy(); };
  }, []);
}

function Navigation() {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);
      setHidden(y > last && y > 180);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return <header className={`nav ${scrolled ? "scrolled" : ""} ${hidden && !open ? "hidden" : ""}`}>
    <a className="wordmark" href="#top" aria-label="Video Production Venture home">VIDEO PRODUCTION VENTURE<span style={{ color: "var(--accent)" }}>.</span></a>
    <nav className="navlinks" aria-label="Main navigation"><a href="#work">Work</a><a href="#partnership">Why partner</a><a href="#process">Process</a><a href="#plans">Partnerships</a><a href="#faq">FAQ</a></nav>
    <a className="btn nav-cta" href={siteContent.calendly} target="_blank" rel="noreferrer">Book a partnership call <ArrowRight size={14}/></a>
    <button className="mobile-menu" onClick={() => setOpen(v => !v)} aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"}>{open ? "Close" : "Menu"}</button>
    {open && <nav aria-label="Mobile navigation" style={{ position: "absolute", top: 66, left: 0, width: "100%", background: "#111", padding: 22, display: "grid", gap: 20, borderBottom: "1px solid var(--line)" }}><a onClick={() => setOpen(false)} href="#work">Work</a><a onClick={() => setOpen(false)} href="#partnership">Why partner</a><a onClick={() => setOpen(false)} href="#process">Process</a><a onClick={() => setOpen(false)} href="#plans">Partnerships</a><a onClick={() => setOpen(false)} href="#faq">FAQ</a><a className="btn" href={siteContent.calendly}>Book a partnership call <ArrowRight size={14}/></a></nav>}
  </header>;
}

function ReelModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (open) {
      previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      document.body.style.overflow = "hidden";
      closeRef.current?.focus();
      videoRef.current?.play().catch(() => undefined);
    } else {
      document.body.style.overflow = "";
      videoRef.current?.pause();
      previousFocus.current?.focus();
    }
    return () => { document.body.style.overflow = ""; };
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab") {
        const focusable = Array.from(document.querySelectorAll<HTMLElement>(".modal button, .modal video"));
        if (!focusable.length) return;
        const first = focusable[0], last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key);
  }, [open, onClose]);
  if (!open) return null;
  return <div className="modal" role="dialog" aria-modal="true" aria-label="Showreel player" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}><div className="modal-inner"><button ref={closeRef} className="modal-close" onClick={onClose} aria-label="Close video player"><X size={16}/> CLOSE</button><video ref={videoRef} className="modal-video" controls playsInline preload="none" aria-label="Video Production Venture showreel"><source src={siteContent.media.showreel} type="video/mp4"/><track kind="captions" src={siteContent.media.captions} srcLang="en" label="English" default/>Your browser does not support HTML video. Add your showreel at public/videos/showreel.mp4.</video><p className="modal-caption">Showreel media placeholder — replace with an approved video and matching caption file.</p></div></div>;
}

function Hero() {
  const [player, setPlayer] = useState(false);
  const buttonRef = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const el = buttonRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const move = (e: MouseEvent) => { const r = el.getBoundingClientRect(); gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.12, y: (e.clientY - r.top - r.height / 2) * 0.16, duration: 0.35, ease: "power2.out" }); };
    const reset = () => gsap.to(el, { x: 0, y: 0, duration: 0.55, ease: "elastic.out(1,.4)" });
    el.addEventListener("mousemove", move); el.addEventListener("mouseleave", reset);
    return () => { el.removeEventListener("mousemove", move); el.removeEventListener("mouseleave", reset); };
  }, []);
  return <><section className="hero" id="top"><div className="hero-media"><video autoPlay muted loop playsInline preload="none" poster={siteContent.media.showreelPoster} aria-hidden="true"><source src={siteContent.media.showreel} type="video/mp4"/></video></div><div className="hero-grain"/><div className="wrap hero-content"><div className="hero-copy"><div className="eyebrow">{siteContent.hero.eyebrow}</div><h1 className="display">{siteContent.hero.headline.map((line, i) => <span className="hero-line" key={i}><i>{line}</i></span>)}</h1><p className="hero-sub">{siteContent.hero.supporting}</p><div className="hero-actions"><a ref={buttonRef} className="btn" href={siteContent.calendly} target="_blank" rel="noreferrer">Book a partnership call <ArrowRight size={15}/></a><button className="btn btn-ghost" onClick={() => setPlayer(true)}><span className="watch-icon"><Play size={11} fill="currentColor"/></span>{siteContent.hero.reelLabel}</button></div></div><div className="hero-side">An ongoing creative relationship, built around the rhythm your brand needs to show up consistently.</div></div><div className="hero-bottom"><span>Independent creative production</span><span>Scroll to explore <ArrowDownRight size={12} style={{ display: "inline", verticalAlign: "middle" }}/></span></div></section><ReelModal open={player} onClose={() => setPlayer(false)}/></>;
}

function WorkCard({ item }: { item: (typeof siteContent.work)[number] }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !item.videoSrc) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && window.matchMedia("(hover: none)").matches) video.play().catch(() => undefined);
      else if (!entry.isIntersecting) video.pause();
    }, { threshold: 0.55 });
    observer.observe(video);
    return () => observer.disconnect();
  }, [item.videoSrc]);
  const play = () => videoRef.current?.play().catch(() => undefined);
  const pause = () => { if (videoRef.current) { videoRef.current.pause(); videoRef.current.currentTime = 0; } };
  return <article className="work-item" data-reveal><div className="work-frame" onMouseEnter={play} onMouseLeave={pause} onMouseMove={(e) => { const cursor = e.currentTarget.querySelector<HTMLElement>(".play-cursor"); if (cursor) { const rect = e.currentTarget.getBoundingClientRect(); cursor.style.left = `${e.clientX - rect.left}px`; cursor.style.top = `${e.clientY - rect.top}px`; } }}><div className={`work-art ${item.visual}`}><span className="frame-word">{item.id}</span></div>{item.videoSrc && <video ref={videoRef} className="work-preview" muted loop playsInline preload="none" aria-label={`${item.format} portfolio preview`}><source src={item.videoSrc} type="video/mp4"/></video>}<span className="placeholder-label">{item.videoSrc ? "Portfolio preview" : "Portfolio media placeholder"}</span>{item.videoSrc && <span className="play-cursor">PLAY</span>}</div><div className="work-meta"><span>{item.client} · {item.format}</span><span>{item.role}</span></div></article>;
}

function Work() {
  return <section className="section" id="work"><div className="wrap"><div className="section-top" data-reveal><div className="eyebrow">01 / Selected work</div><h2 className="display">Different stories.<br/>One considered craft.</h2><p>From social-first edits to longer-form storytelling, we shape footage into content made for the way people watch today.</p></div><div className="work-grid">{siteContent.work.map((item) => <WorkCard item={item} key={item.id}/>)}</div></div></section>;
}

function Partnership() {
  return <section className="section rule" id="partnership"><div className="wrap"><div className="section-top" data-reveal><div className="eyebrow">02 / Why partner</div><h2 className="display">Consistency is a creative advantage.</h2><p>Great content compounds when the people making it understand your brand, your audience and what you are building.</p></div><div className="compare" data-reveal><div className="compare-col"><div className="eyebrow">One-off production</div><h3 className="compare-title">A project.<br/>Then a reset.</h3><ul>{siteContent.comparison.once.map(x => <li key={x}>{x}</li>)}</ul></div><div className="compare-col good"><div className="eyebrow">Ongoing partnership</div><h3 className="compare-title">A rhythm that<br/>gets stronger.</h3><ul>{siteContent.comparison.ongoing.map(x => <li key={x}>{x}</li>)}</ul></div></div></div></section>;
}

function Process() {
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!listRef.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.innerWidth < 900) return;
    const ctx = gsap.context(() => { ScrollTrigger.create({ trigger: listRef.current, start: "top 18%", end: "bottom 82%", pin: ".process-intro", pinSpacing: false }); gsap.fromTo(".process-progress", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: listRef.current, start: "top 70%", end: "bottom 55%", scrub: true } }); }, listRef);
    return () => ctx.revert();
  }, []);
  return <section className="section rule" id="process"><div className="wrap process-layout" ref={listRef}><div className="process-intro" data-reveal><div className="eyebrow">03 / How it works</div><h2 className="display">A clear process.<br/>A better rhythm.</h2><p>Five connected stages keep the work thoughtful, organized and moving forward.</p></div><div className="process-list"><span className="process-progress" aria-hidden="true"/>{siteContent.process.map((step) => <article className="process-step" key={step.number}><div className="num">{step.number}</div><div><h3>{step.title}</h3><p>{step.text}</p></div></article>)}</div></div></section>;
}

function Plans() {
  return <section className="section rule" id="plans"><div className="wrap"><div className="section-top" data-reveal><div className="eyebrow">04 / Partnership options</div><h2 className="display">Choose the rhythm<br/>your brand needs.</h2><p>Monthly creative support with clear output and a defined workflow. Final scope, footage limits and posting requirements are confirmed before kickoff.</p></div><div className="plan-grid">{siteContent.plans.map((plan) => <article className={`plan ${plan.featured ? "featured" : ""}`} key={plan.name}><div className="plan-label"><span>{plan.name}</span>{plan.featured && <span>Most selected</span>}</div><h3>{plan.name}</h3><div className="plan-price">{plan.price}<small> / month</small></div><p className="plan-desc">{plan.descriptor}</p><ul>{plan.deliverables.map(x => <li key={x}>{x}</li>)}</ul><p className="turnaround">{plan.turnaround}</p><a className={plan.featured ? "btn" : "btn btn-ghost"} href={siteContent.calendly} target="_blank" rel="noreferrer">Discuss this plan <ArrowRight size={14}/></a></article>)}</div><p className="small" style={{ color: "var(--muted)", fontSize: 10, marginTop: 17 }}>*Turnaround begins once complete footage, references and an approved brief are received. Actual delivery schedules depend on complexity and agreed workload.</p></div></section>;
}

function Proof() {
  return <section className="section rule" id="proof"><div className="wrap proof"><div data-reveal><div className="eyebrow">05 / Proof &amp; perspective</div><h2 className="proof-quote">{siteContent.proof.heading}</h2><p className="proof-note">{siteContent.proof.note}</p></div><div className="proof-slots" data-reveal>{siteContent.proof.placeholders.map((x, i) => <div className="proof-slot" key={x}><span>Evidence slot / 0{i + 1}</span><strong>{x}</strong></div>)}</div></div></section>;
}

function FAQ() {
  const [active, setActive] = useState<number | null>(0);
  return <section className="section rule" id="faq"><div className="wrap faq-layout"><div><div className="eyebrow">06 / Good to know</div><h2 className="display">A few things<br/>you might ask.</h2></div><div className="faq-list">{siteContent.faqs.map((item, i) => <div className="faq-item" key={item.q}><button className="faq-question" aria-controls={`faq-answer-${i}`} aria-expanded={active === i} onClick={() => setActive(active === i ? null : i)}><span>{item.q}</span><span aria-hidden="true">{active === i ? "−" : "+"}</span></button><div className="faq-answer" id={`faq-answer-${i}`} hidden={active !== i}>{item.a}</div></div>)}</div></div></section>;
}

function InquiryForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setStatus("loading"); setMessage("");
    const form = e.currentTarget; const data = Object.fromEntries(new FormData(form).entries());
    try {
      const res = await fetch("/api/inquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "The form could not be sent. Please book a call instead.");
      setStatus("success"); setMessage("Thanks — your inquiry has been received."); form.reset();
    } catch (err) { setStatus("error"); setMessage(err instanceof Error ? err.message : "Something went wrong. Please try again."); }
  }
  return <section className="cta-section" id="inquiry"><div className="wrap cta-grid"><div><div className="eyebrow">07 / Start a conversation</div><h2 className="display">Let's build your content rhythm.</h2><p>Tell us what you are creating, where you want to show up and what consistent content would make possible. Or book a partnership call directly.</p><a className="btn" href={siteContent.calendly} target="_blank" rel="noreferrer">Book a partnership call <ArrowRight size={15}/></a></div><form className="form" onSubmit={submit}><div className="field" aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}><label htmlFor="website">Leave this field empty</label><input id="website" name="website" tabIndex={-1} autoComplete="off"/></div><div className="field"><label htmlFor="name">Your name</label><input id="name" name="name" autoComplete="name" required minLength={2} placeholder="Name"/></div><div className="field"><label htmlFor="email">Work email</label><input id="email" name="email" type="email" autoComplete="email" required placeholder="you@company.com"/></div><div className="field"><label htmlFor="business">Brand / business</label><input id="business" name="business" required placeholder="Your brand or business"/></div><div className="field"><label htmlFor="need">What do you need help creating?</label><select id="need" name="need" required defaultValue=""><option value="" disabled>Select a content need</option><option>Short-form video / Reels / Shorts</option><option>YouTube / long-form editing</option><option>Ongoing social media content</option><option>Full content partnership</option><option>Not sure yet</option></select></div><div className="field"><label htmlFor="message">A little about your goals</label><textarea id="message" name="message" required minLength={10} placeholder="Tell us about your content, audience and goals..."/></div><button className="btn" type="submit" disabled={status === "loading"}>{status === "loading" ? "Sending…" : "Send inquiry"} <ArrowRight size={14}/></button><p className="form-status" role="status" aria-live="polite">{message || "Your details will only be used to respond to this inquiry."}</p></form></div></section>;
}

function Footer() {
  return <footer className="footer"><div className="wrap"><div className="footer-top"><div><div className="footer-brand">VIDEO PRODUCTION VENTURE<span style={{ color: "var(--accent)" }}>.</span></div><p style={{ color: "var(--muted)", fontSize: 12, marginTop: 8 }}>{siteContent.footerLine}</p></div><nav className="footer-links" aria-label="Footer navigation"><a href="#work">Work</a><a href="#process">Process</a><a href="#plans">Partnerships</a><a href="#faq">FAQ</a><a href={siteContent.calendly} target="_blank" rel="noreferrer">Book a call ↗</a></nav></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Video Production Venture. All rights reserved.</span><span>Independent creative production · Ongoing partnerships</span></div></div></footer>;
}

export default function Site() {
  useMotion();
  return <><Navigation/><main><Hero/><Work/><Partnership/><Process/><Plans/><Proof/><FAQ/><InquiryForm/></main><Footer/></>;
}
