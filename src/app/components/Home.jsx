import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { FiArrowUpRight, FiPause, FiPlay } from "react-icons/fi";
import { prefersReduced } from "../utils/motion";
import useHomeMotion from "../utils/useHomeMotion";
import Nav from "./ui/Nav";
import Footer from "./ui/Footer";
import Hero, { SlideControls } from "./Hero";
import Faq from "./Faq";
import PricingCard from "./PricingCard";
import ClubDialog from "./ClubDialog";
import { faqData, pricingData, testimonialsData } from "../data/homeData";
import { journal, programs } from "../data/club";

function Cards({ items, onSelect }) {
  return (
    <div className="tiles">
      {items.map(item => (
        <button className="tile" key={item.name} onClick={() => onSelect(item)}>
          <img src={`/club/${item.photo}.webp`} loading="lazy" decoding="async" alt="" />
          {item.duration && <small>{item.duration} min</small>}
          <span>{item.name}</span>
          <span className="circle"><FiArrowUpRight /></span>
        </button>
      ))}
    </div>
  );
}

function Stories() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(() => !prefersReduced());
  const [visible, setVisible] = useState(false);
  const slides = useRef(null);

  useLayoutEffect(() => {
    // Fade every quote on the same curve so their opacities sum to one.
    const fade = gsap.to(slides.current.children, {
      opacity: i => i === index ? 1 : 0,
      duration: prefersReduced() ? 0 : .48,
      ease: "power1.inOut",
    });
    // Preserve the current blend if another click interrupts the transition.
    return () => fade.kill();
  }, [index]);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.intersectionRatio >= 0.5);
    }, { threshold: 0.5 });
    observer.observe(slides.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !visible) return;
    const timer = setTimeout(() => setIndex((index + 1) % testimonialsData.length), 6000);
    return () => clearTimeout(timer);
  }, [index, playing, visible]);
  return (
    <section id="experiences" className="shell split stories block-space">
      <div>
        <h2 className="kicker">Member stories</h2>
        <SlideControls label="story" index={index} count={testimonialsData.length} onChange={next => { setIndex(next); setPlaying(false); }} playing={playing}>
          <button className="circle" aria-label={playing ? "Pause stories" : "Play stories"}
            onClick={() => setPlaying(!playing)}>
            {playing ? <FiPause /> : <FiPlay />}
          </button>
        </SlideControls>
      </div>
      <div ref={slides} className="story-slides" aria-live={playing ? "off" : "polite"}>
        {testimonialsData.map(({ quote, name, imgSrc }, i) => (
          <figure key={name} aria-hidden={index !== i}>
            <blockquote>“{quote}”</blockquote>
            <figcaption><img src={imgSrc} alt="" loading="lazy" decoding="async" />{name}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  const main = useRef(null);
  const closing = useRef(null);
  useHomeMotion(main, closing);
  const [view, setView] = useState(null);
  const openTour = () => setView({ type: "tour" });
  const openVisit = () => setView({ type: "visit" });
  const openDetail = item => setView({ type: "detail", item });

  return (
    <>
      <Nav />
      <main ref={main}>
        <Hero onTour={openTour} onVisit={openVisit} />
        <section id="programs" className="shell block-space">
          <p className="kicker">Training programs</p>
          <h2>Choose your track</h2>
          <Cards items={programs} onSelect={openDetail} />
        </section>
        <section id="trainers" className="club">
          <div className="shell block-space">
            <button className="club-image" onClick={openTour} aria-label="Play club tour">
              <img src="/club/club-overview.webp" loading="lazy" decoding="async" alt="Members training beside a sunlit turf lane lined with free weights and squat racks" />
              <span className="circle"><FiPlay fill="currentColor" /></span>
            </button>
            <div>
              <p className="kicker">Inside CoreX</p>
              <h2>Built for every level</h2>
              <p>Start with a coach who can walk you through your first lift or bring your own routine. You’ll have a full strength floor, open turf, a yoga studio and a recovery suite under one roof.</p>
              <button className="action dark" onClick={openTour}>Tour the club <FiArrowUpRight /></button>
            </div>
          </div>
        </section>
        <Stories />
        <section id="pricing" className="shell block-space divided">
          <p className="kicker">Membership</p>
          <h2>Find your plan</h2>
          <p>Month to month. Pause for up to three months whenever you need a break.</p>
          <div className="tiles">
            {pricingData.map(plan => (
              <PricingCard key={plan.id} {...plan} onSelect={() => setView({type: "visit", plan})} />
            ))}
          </div>
        </section>
        <section className="shell block-space divided journal">
          <p className="kicker">Training journal</p>
          <h2>Notes from the floor</h2>
          <Cards items={journal} onSelect={openDetail} />
        </section>
        <section id="faq" className="shell split block-space divided">
          <div>
            <p className="kicker">FAQ</p>
            <h2>Questions <br/>answered</h2>
          </div>
          <div>{faqData.map(item => <Faq key={item.id} {...item} />)}</div>
        </section>
      </main>
      <Footer closing={closing} onVisit={openVisit} />
      {view && <ClubDialog view={view} onClose={() => setView(null)}
        onVisit={program => setView({ type: "visit", program })} />}
    </>
  );
}
