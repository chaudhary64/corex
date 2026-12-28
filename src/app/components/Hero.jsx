import { useEffect, useState } from "react";
import { FiArrowLeft, FiArrowRight, FiArrowUpRight, FiHeart, FiPlay } from "react-icons/fi";
import { prefersReduced } from "../utils/motion";
import { LuDumbbell, LuUsersRound, LuMaximize, LuMedal } from "react-icons/lu";

const athletes = [
  { alt: "Sprinter driving forward", bpm: 164 },
  { alt: "Boxer throwing a punch", bpm: 152 },
  { alt: "Athlete working the battle ropes", bpm: 158 },
];

const stats = [
  [LuUsersRound, "2,500", "+", "Active members"],
  [LuDumbbell, "40", "+", "Expert trainers"],
  [LuMaximize, "15,000", "", "Sq ft of space"],
  [LuMedal, "12", "+", "Years of coaching"],
];

export function SlideControls({ index, count, onChange, label, playing, children }) {
  return (
    <div className="controls">
      <button className="circle" aria-label={"Previous " + label}
        onClick={() => onChange((index + count - 1) % count)}><FiArrowLeft /></button>
      <button className="circle" aria-label={"Next " + label}
        onClick={() => onChange((index + 1) % count)}><FiArrowRight /></button>
      {children}
      <span className="counter" aria-live={playing ? "off" : "polite"}>
        {String(index + 1).padStart(2,"0")}
        <span className="track"><i style={{width: ((index + 1) / count) * 100 + "%"}} /></span>
        <span>{String(count).padStart(2,"0")}</span>
      </span>
    </div>
  );
}

function Pulse({ bpm }) {
  return (
    <div className="pulse" role="img" aria-label={`Sample heart rate of ${bpm} beats per minute`}>
      <svg className="leader" viewBox="0 0 104 80" fill="none" aria-hidden="true">
        <path d="M18 18h30l55 61" stroke="white" strokeOpacity=".8"/>
        <circle cx="18" cy="18" r="16" stroke="white" strokeOpacity=".6"/>
        <circle cx="18" cy="18" r="10" fill="#ff481a" opacity=".36"/>
        <circle cx="18" cy="18" r="5" fill="#ff481a" stroke="white" strokeWidth="1.5"/>
      </svg>
      <div className="pulse-label"><FiHeart fill="currentColor" /> Heart rate</div>
      <div className="pulse-reading"><strong>{bpm}</strong> BPM</div>
      <svg className="graph" viewBox="0 0 172 40" fill="none" aria-hidden="true">
        <path d="M1 22h13l4-5 5 5h6l4-12 5 26 6-33 5 19h8l4-5 5 5h14l4-8 5 16 5-27 5 33 5-16 5 2h10l5-5 4 5h7l4-12 5 23 6-30 5 19h16" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
      </svg>
    </div>
  );
}

export default function Hero({ onTour, onVisit }) {
  const [index, setIndex] = useState(0);
  const playing = !prefersReduced();
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => setIndex((index + 1) % athletes.length), 5000);
    return () => clearTimeout(timer);
  }, [index, playing]);

  const athlete = athletes[index];
  return (
    <>
      <section id="home" className="hero" aria-label="CoreX Training Club">
        <div className="shell hero-inner">
          <div className="hero-copy">
            <p className="kicker">Premium training club</p>
            <h1>Find your<br/>strength</h1>
            <p className="intro">Expert coaching, world-class equipment, and a community that pushes you further.</p>
            <div className="actions">
              <button className="action primary" onClick={onVisit}>Start for free <FiArrowUpRight /></button>
              <button className="tour-link" onClick={onTour}>
                <span className="circle"><FiPlay fill="currentColor" /></span>Club tour
              </button>
            </div>
          </div>
          <div className="photo">
            {athletes.map(({ alt }, i) => (
              <img key={alt} src={`/athlete-${i}.webp`} alt={alt} aria-hidden={index !== i}
                fetchPriority={i === 0 ? "high" : "low"} />
            ))}
            <Pulse key={athlete.bpm} bpm={athlete.bpm} />
          </div>
          <SlideControls index={index} count={athletes.length} onChange={setIndex} label="athlete"
            playing={playing} />
        </div>
      </section>
      <div className="stats">
        <dl className="shell">
          {stats.map(([Icon, number, suffix, label]) => (
            <div key={label}>
              <dt><Icon aria-hidden />{label}</dt>
              <dd>{number}<span>{suffix}</span></dd>
            </div>
          ))}
        </dl>
      </div>
    </>
  );
}
