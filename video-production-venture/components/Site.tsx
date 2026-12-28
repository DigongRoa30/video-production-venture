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

function BrandMark({ compact = false }: { compact?: boolean }) {
  return <span className={`brand-lockup ${compact ? "brand-compact" : ""}`}>
    <svg className="brand-symbol" viewBox="0 0 72 58" role="img" aria-label="VP monogram">
      <path d="M5 8 L24 49 L34 49 L48 8" fill="none" stroke="currentColor" strokeWidth="8" strokeLinejoin="miter"/>
      <path d="M34 16 H52 C65 16 66 37 52 37 H37 L31 49 H51 C76 49 78 4 51 4 H29" fill="none" stroke="#F45135" strokeWidth="8" strokeLinejoin="round"/>
      <path d="M43 21 L54 27 L43 33 Z" fill="currentColor"/>
    </svg>
    {!compact && <span className="brand-type"><strong>VIDEO PRODUCTION</strong><b>VENTURE</b></span>}
  </span>;
}

function SectionCTA({ label = "Book a partnership call" }: { label?: string }) {
  return <div className="section-cta"><span>Ready to build a consistent content rhythm?</span><a className="btn" href={siteContent.calendly} target="_blank" rel="noreferrer">{label} <ArrowRight size={14}/></a></div>;
}

function CustomCursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (window.matchMedia("(pointer: coarse), (prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;
    if (!el) return;
    let x = -100, y = -100, tx = x, ty = y, raf = 0;
    const move = (e: MouseEvent) => { tx = e.clientX; ty = e.clientY; el.classList.add("is-visible"); };
    const animate = () => { x += (tx-x)*.22; y += (ty-y)*.22; el.style.transform = `translate3d(${x}px,${y}px,0)`; raf = requestAnimationFrame(animate); };
    const over = (e: Event) => { const target = e.target as HTMLElement; el.classList.toggle("is-hover", !!target.closest("a,button,video,[role=button]")); };
    window.addEventListener("mousemove", move);
    document.addEventListener("mouseover", over);
    raf = requestAnimationFrame(animate);
    return () => { window.removeEventListener("mousemove", move); document.removeEventListener("mouseover", over); cancelAnimationFrame(raf); };
  }, []);
  return <div className="custom-cursor" ref={ref} aria-hidden="true"><span/></div>;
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
    <a className="wordmark" href="#top" aria-label="Video Production Venture home"><BrandMark/></a>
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
  const buttonRef = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const el = buttonRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const move = (e: MouseEvent) => { const r = el.getBoundingClientRect(); gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.1, y: (e.clientY - r.top - r.height / 2) * 0.12, duration: 0.35, ease: "power2.out" }); };
    const reset = () => gsap.to(el, { x: 0, y: 0, duration: 0.55, ease: "elastic.out(1,.4)" });
    el.addEventListener("mousemove", move); el.addEventListener("mouseleave", reset);
    return () => { el.removeEventListener("mousemove", move); el.removeEventListener("mouseleave", reset); };
  }, []);
  return <section className="hero" id="top">
    <div className="hero-media"><video autoPlay muted loop playsInline preload="metadata" poster={siteContent.media.showreelPoster} aria-hidden="true"><source src={siteContent.media.showreel} type="video/mp4"/></video><div className="hero-vignette"/></div>
    <div className="hero-grain"/>
    <div className="wrap hero-content"><div className="hero-copy">
      <div className="eyebrow">{siteContent.hero.eyebrow}</div>
      <h1 className="display">{siteContent.hero.headline.map((line, i) => <span className="hero-line" key={i}><i>{line}</i></span>)}</h1>
      <p className="hero-sub">{siteContent.hero.supporting}</p>
      <div className="hero-actions">
        <a ref={buttonRef} className="btn hero-primary" href={siteContent.calendly} target="_blank" rel="noreferrer">Book a partnership call <ArrowRight size={15}/></a>
        <a className="btn btn-ghost hero-sample" href={siteContent.hero.reelUrl} target="_blank" rel="noreferrer"><span className="watch-icon"><Play size={11} fill="currentColor"/></span>Watch Sample</a>
      </div>
    </div><div className="hero-side">An ongoing creative relationship, built around the rhythm your brand needs to show up consistently.</div></div>
    <div className="hero-bottom"><span>Independent creative production</span><span>Scroll to explore <ArrowDownRight size={12} style={{ display: "inline", verticalAlign: "middle" }}/></span></div>
  </section>;
}

function WorkCard({ item }: { item: (typeof siteContent.work)[number] }) {
  return <article className="work-item" data-reveal>
    <div className={`work-frame ${item.shape}`}>
      <video className="work-player" controls preload="metadata" playsInline aria-label={`${item.format} video editing sample`}>
        <source src={item.videoSrc} type="video/mp4"/>
        Your browser does not support HTML video.
      </video>
    </div>
    <div className="work-meta"><span>{item.client} · {item.format}</span><span>{item.role}</span></div>
  </article>;
}

function WorkDust() {
 const canvasRef=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const canvas=canvasRef.current, host=canvas?.parentElement;
  if(!canvas||!host||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const ctx=canvas.getContext("2d");if(!ctx)return;
  let frame=0,active=false,w=0,h=0;
  const particles=Array.from({length:36},()=>({x:Math.random(),y:Math.random(),r:.45+Math.random()*1.15,v:.00018+Math.random()*.00035,a:.12+Math.random()*.38}));
  const resize=()=>{const b=host.getBoundingClientRect();w=b.width;h=b.height;const d=Math.min(window.devicePixelRatio||1,1.5);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0)};
  const draw=()=>{if(!active)return;ctx.clearRect(0,0,w,h);const beam=ctx.createLinearGradient(w*.12,h,w*.8,0);beam.addColorStop(0,"rgba(255,255,255,0)");beam.addColorStop(.5,"rgba(242,167,137,.075)");beam.addColorStop(1,"rgba(255,255,255,0)");ctx.globalAlpha=.55+Math.sin(Date.now()/2600)*.12;ctx.fillStyle=beam;ctx.fillRect(0,0,w,h);ctx.globalAlpha=1;particles.forEach(q=>{q.y-=q.v*16;if(q.y<-.02){q.y=1.02;q.x=Math.random()}const inside=Math.abs(q.x-(.16+q.y*.55))<.25;ctx.beginPath();ctx.arc(q.x*w,q.y*h,q.r,0,Math.PI*2);ctx.fillStyle=inside?"rgba(255,225,204,"+(q.a+.2)+")":"rgba(255,255,255,"+(q.a*.45)+")";ctx.fill()});frame=requestAnimationFrame(draw)};
  const io=new IntersectionObserver(es=>{active=es[0].isIntersecting;if(active){resize();cancelAnimationFrame(frame);frame=requestAnimationFrame(draw)}else cancelAnimationFrame(frame)},{threshold:0});
  io.observe(host);const ro=new ResizeObserver(resize);ro.observe(host);resize();
  return()=>{io.disconnect();ro.disconnect();cancelAnimationFrame(frame)};
 },[]);
 return <canvas ref={canvasRef} className="work-dust-canvas" aria-hidden="true"/>;
}

function Work() {
  return <section className="section work-section" id="work"><div className="work-dust" aria-hidden="true"><WorkDust/></div><div className="wrap"><div className="section-top" data-reveal><div className="eyebrow">01 / Selected work</div><h2 className="display">Long-form, short-form<br/>and podcast editing.</h2><p>Explore selected edits from our creative team. Podcast editing is also available for ongoing shows and creators.</p></div><div className="work-grid">{siteContent.work.map((item) => <WorkCard item={item} key={item.id}/>)}</div><SectionCTA/><div className="work-links"><a href="https://aretheynine.carrd.co/" target="_blank" rel="noreferrer">More video editing samples <ArrowRight size={14}/></a><a href="https://www.behance.net/gallery/258780945/fromyola-portfolio-2026" target="_blank" rel="noreferrer">Explore graphic design work <ArrowRight size={14}/></a></div></div><div className="cross-marquee" aria-hidden="true"><div className="marquee-band marquee-band-one"><span>CREATE WITH PURPOSE ✦ EDIT WITH IMPACT ✦ BUILT TO BE SEEN ✦ CREATE WITH PURPOSE ✦ EDIT WITH IMPACT ✦ BUILT TO BE SEEN ✦</span></div><div className="marquee-band marquee-band-two"><span>VIDEO ✦ DESIGN ✦ STORY ✦ VIDEO ✦ DESIGN ✦ STORY ✦</span></div><i className="marquee-spark spark-one">✦</i><i className="marquee-spark spark-two">✧</i></div></section>;
}

function Partnership() {
  return <section className="section rule" id="partnership"><div className="wrap"><div className="section-top" data-reveal><div className="eyebrow">02 / Why partner</div><h2 className="display">Consistency is a creative advantage.</h2><p>Great content compounds when the people making it understand your brand, your audience and what you are building.</p></div><div className="compare" data-reveal><div className="compare-col"><div className="eyebrow">One-off production</div><h3 className="compare-title">A project.<br/>Then a reset.</h3><ul>{siteContent.comparison.once.map(x => <li key={x}>{x}</li>)}</ul></div><div className="compare-col good"><div className="eyebrow">Ongoing partnership</div><h3 className="compare-title">A rhythm that<br/>gets stronger.</h3><ul>{siteContent.comparison.ongoing.map(x => <li key={x}>{x}</li>)}</ul></div></div><SectionCTA/></div></section>;
}

function Process() {
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!listRef.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.innerWidth < 900) return;
    const ctx = gsap.context(() => { ScrollTrigger.create({ trigger: listRef.current, start: "top 18%", end: "bottom 82%", pin: ".process-intro", pinSpacing: false }); gsap.fromTo(".process-progress", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: listRef.current, start: "top 70%", end: "bottom 55%", scrub: true } }); }, listRef);
    return () => ctx.revert();
  }, []);
  return <section className="section rule" id="process"><div className="wrap process-layout" ref={listRef}><div className="process-intro" data-reveal><div className="eyebrow">03 / How it works</div><h2 className="display">A clear process.<br/>A better rhythm.</h2><p>Five connected stages keep the work thoughtful, organized and moving forward.</p></div><div className="process-list"><span className="process-progress" aria-hidden="true"/>{siteContent.process.map((step) => <article className="process-step" key={step.number}><div className="num">{step.number}</div><div><h3>{step.title}</h3><p>{step.text}</p></div></article>)}</div><SectionCTA/></div></section>;
}

function Plans() {
  return <section className="section rule" id="plans"><div className="wrap"><div className="section-top" data-reveal><div className="eyebrow">04 / Partnership options</div><h2 className="display">Choose the rhythm<br/>your brand needs.</h2><p>Monthly creative support with clear output and a defined workflow. Video and podcast editing are available, with final scope confirmed before kickoff.</p></div><div className="plan-grid">{siteContent.plans.map((plan) => <article className={`plan ${plan.featured ? "featured" : ""}`} key={plan.name}><div className="plan-label"><span>{plan.name}</span>{plan.featured && <span>Most selected</span>}</div><h3>{plan.name}</h3><div className="plan-price">{plan.price}<small> / month</small></div><p className="plan-desc">{plan.descriptor}</p><span className="podcast-tag">PODCAST EDITING AVAILABLE</span><ul>{plan.deliverables.map(x => <li key={x}>{x}</li>)}</ul><p className="turnaround">{plan.turnaround}</p><a className={plan.featured ? "btn" : "btn btn-ghost"} href={siteContent.calendly} target="_blank" rel="noreferrer">Discuss this plan <ArrowRight size={14}/></a></article>)}</div><p className="small" style={{ color: "var(--muted)", fontSize: 10, marginTop: 17 }}>*Turnaround begins once complete footage, references and an approved brief are received. Actual delivery schedules depend on complexity and agreed workload.</p><SectionCTA label="Talk about your content"/></div></section>;
}

function Proof() {
 const reviews=[
 {name:"Nhu Tran",quote:"We worked with Video Production Venture on a filming and photoshoot for our company’s renewable energy project. We are very pleased with the results; the team was also very dedicated and professional. Highly recommended."},
 {name:"Madmax",quote:"Video Production Venture has been our go-to agency for all our digital marketing needs. Their team is responsive, creative, and very strategic. We’ve seen great improvements in our online presence since working with them."},
 {name:"JL CS",quote:"Everything is on pack! Good quality of service, good quality of equipments. It was a great deal with Video Production Venture."}
 ];
 return <section className="section rule" id="proof"><div className="wrap"><div className="proof-heading" data-reveal><div><div className="eyebrow">05 / Client feedback</div><h2 className="proof-quote">Good work.<br/>Real words.</h2></div><p className="proof-note">Feedback shared with permission from clients who have worked with our team. Their words are presented as provided.</p></div><div className="review-grid">{reviews.map(r=><article className="review-card" key={r.name} data-reveal><div className="review-stars" aria-label="Five stars">★★★★★</div><p>“{r.quote}”</p><div className="review-person"><span className="review-avatar">{r.name.slice(0,1)}</span><span><strong>{r.name}</strong><small>Verified client feedback · Video Production Venture</small></span></div></article>)}</div><SectionCTA/></div></section>;
}

function FAQ() {
  const [active, setActive] = useState<number | null>(0);
  return <section className="section rule" id="faq"><div className="wrap faq-layout"><div><div className="eyebrow">06 / Good to know</div><h2 className="display">A few things<br/>you might ask.</h2></div><div className="faq-list">{siteContent.faqs.map((item, i) => <div className="faq-item" key={item.q}><button className="faq-question" aria-controls={`faq-answer-${i}`} aria-expanded={active === i} onClick={() => setActive(active === i ? null : i)}><span>{item.q}</span><span aria-hidden="true">{active === i ? "−" : "+"}</span></button><div className="faq-answer" id={`faq-answer-${i}`} hidden={active !== i}>{item.a}</div></div>)}</div><SectionCTA/></div></section>;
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
  return <section className="cta-section" id="inquiry"><div className="wrap cta-grid"><div><div className="eyebrow">07 / Start a conversation</div><h2 className="display">Let's build your content rhythm.</h2><p>Tell us what you are creating, where you want to show up and what consistent content would make possible. Or book a partnership call directly.</p><a className="btn" href={siteContent.calendly} target="_blank" rel="noreferrer">Book a partnership call <ArrowRight size={15}/></a></div><form className="form" onSubmit={submit}><div className="field" aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}><label htmlFor="website">Leave this field empty</label><input id="website" name="website" tabIndex={-1} autoComplete="off"/></div><div className="field"><label htmlFor="name">Your name</label><input id="name" name="name" autoComplete="name" required minLength={2} placeholder="Name"/></div><div className="field"><label htmlFor="email">Work email</label><input id="email" name="email" type="email" autoComplete="email" required placeholder="you@company.com"/></div><div className="field"><label htmlFor="business">Brand / business</label><input id="business" name="business" required placeholder="Your brand or business"/></div><div className="field"><label htmlFor="need">What do you need help creating?</label><select id="need" name="need" required defaultValue=""><option value="" disabled>Select a content need</option><option>Short-form video / Reels / Shorts</option><option>YouTube / long-form editing</option><option>Podcast editing</option><option>Ongoing social media content</option><option>Full content partnership</option><option>Not sure yet</option></select></div><div className="field"><label htmlFor="message">A little about your goals</label><textarea id="message" name="message" required minLength={10} placeholder="Tell us about your content, audience and goals..."/></div><button className="btn" type="submit" disabled={status === "loading"}>{status === "loading" ? "Sending…" : "Send inquiry"} <ArrowRight size={14}/></button><p className="form-status" role="status" aria-live="polite">{message || "Your details will only be used to respond to this inquiry."}</p></form></div></section>;
}

function AddOnServices() {
 const items=[["01","Social media management","Publishing support, content calendars and a consistent brand presence."],["02","Lead generation","Prospect research and outreach support to help fill your pipeline."],["03","Marketing automation","Follow-up workflows, lead routing and appointment booking systems."],["04","Graphic design","Branded graphics, campaign creatives and visual assets."]];
 return <section className="section rule add-ons" id="add-ons"><div className="wrap"><div className="section-top" data-reveal><div className="eyebrow">06 / Beyond the edit</div><h2 className="display">More ways to move<br/>your brand forward.</h2><p>Extend your content with practical creative and growth support from one connected team.</p></div><div className="addon-grid">{items.map(([n,t,d])=><article className="addon-card" key={n} data-reveal><span>{n}</span><h3>{t}</h3><p>{d}</p></article>)}</div><div className="addon-cta"><p>Need more than video editing?</p><a className="btn" href={siteContent.calendly} target="_blank" rel="noreferrer">Let’s discuss your project <ArrowRight size={14}/></a></div><SectionCTA label="Book a partnership call"/></div></section>;
}
function FinalCTA() {
 return <section className="final-cta" data-reveal><div className="wrap final-cta-inner"><div className="eyebrow">LET’S MAKE SOMETHING THAT MATTERS</div><h2 className="display">Your next chapter<br/>starts with a conversation.</h2><a className="btn" href={siteContent.calendly} target="_blank" rel="noreferrer">Book a partnership call <ArrowRight size={14}/></a></div></section>;
}
function Footer() {
  return <footer className="footer"><div className="wrap"><div className="footer-top"><div><div className="footer-brand"><BrandMark/></div><p style={{ color: "var(--muted)", fontSize: 12, marginTop: 8 }}>{siteContent.footerLine}</p></div><nav className="footer-links" aria-label="Footer navigation"><a href="#work">Work</a><a href="#process">Process</a><a href="#plans">Partnerships</a><a href="#faq">FAQ</a><a href={siteContent.calendly} target="_blank" rel="noreferrer">Book a call ↗</a></nav></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Video Production Venture. All rights reserved.</span><span>Independent creative production · Ongoing partnerships</span></div></div></footer>;
}

export default function Site() {
  useMotion();
  return <><CustomCursor/><Navigation/><main><Hero/><Work/><Partnership/><Process/><Plans/><Proof/><AddOnServices/><FAQ/><InquiryForm/></main><FinalCTA/><Footer/></>;
}
