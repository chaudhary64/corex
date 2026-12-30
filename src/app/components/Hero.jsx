import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { FiArrowLeft, FiArrowRight, FiArrowUpRight, FiHeart, FiPause, FiPlay } from "react-icons/fi";
import { prefersReduced } from "../utils/motion";
import useSlideSwipe from "../utils/useSlideSwipe";
import useAutoplay from "../utils/useAutoplay";
import useSlideProgress from "../utils/useSlideProgress";
import { LuDumbbell, LuUsersRound, LuMaximize, LuMedal } from "react-icons/lu";

const athletes = [
  { alt: "Sprinter driving forward", bpm: 164, neck: [608, 510] },
  { alt: "Boxer throwing a punch", bpm: 152, neck: [700, 510] },
  { alt: "Athlete working the battle ropes", bpm: 158, neck: [745, 441] },
];

const stats = [
  [LuUsersRound, "2,500", "+", "Active members"],
  [LuDumbbell, "40", "+", "Expert trainers"],
  [LuMaximize, "15,000", "", "Sq ft of space"],
  [LuMedal, "12", "+", "Years of coaching"],
];

export function SlideControls({ index, count, onChange, label, playing, announce = !playing, progressRef, children }) {
  return (
    <div className="controls">
      <button className="circle" aria-label={"Previous " + label}
        onClick={() => onChange((index + count - 1) % count)}><FiArrowLeft /></button>
      <button className="circle" aria-label={"Next " + label}
        onClick={() => onChange((index + 1) % count)}><FiArrowRight /></button>
      {children}
      <span className="counter" aria-live={announce ? "polite" : "off"}>
        {String(index + 1).padStart(2,"0")}
        <span className="track">
          <i ref={progressRef} style={progressRef ? undefined : { transform: `scaleX(${(index + 1) / count})` }} />
        </span>
        <span>{String(count).padStart(2,"0")}</span>
      </span>
    </div>
  );
}

const dissolve = { duration: .95, ease: "sine.inOut" };

function Pulse({ bpm, neck, transition }) {
  const card = useRef(null);

  useLayoutEffect(() => {
    const panel = card.current;
    const photo = panel.parentElement;
    const image = photo.querySelector('img[aria-hidden="false"]');

    const line = panel.querySelector(".leader path");
    const marker = panel.querySelector(".leader g");
    let movement;
    let target;
    function positionPointer(animate = false) {
      const frame = photo.getBoundingClientRect();
      const box = panel.getBoundingClientRect();
      // Neck coordinates use the 1536 × 1024 source, cropped from the top left.
      const scale = Math.max(image.offsetWidth / 1536, image.offsetHeight / 1024);
      const x = frame.left + neck[0] * scale - box.left;
      const y = frame.top + image.offsetTop + neck[1] * scale - box.top;
      const end = box.width * .18;
      const d = `M${x} ${y} H${x + (end - x) * .35} L${end} 0`;
      // ResizeObserver also fires on registration. Keep the current tween alive.
      if (target === d) return;
      target = d;
      movement?.kill();
      const transform = `translate(${x} ${y}) scale(${Math.min(1, box.width / 185)})`;
      if (animate && line.hasAttribute("d") && !prefersReduced()) {
        movement = gsap.timeline({ defaults: transition.current })
          .to(line, { attr: { d } }, 0)
          .to(marker, { attr: { transform } }, 0);
      } else {
        line.setAttribute("d", d);
        marker.setAttribute("transform", transform);
      }
    }

    positionPointer(true);
    const resize = () => positionPointer();
    const observer = new ResizeObserver(resize);
    observer.observe(image);
    observer.observe(panel);
    window.addEventListener("resize", resize);
    return () => {
      observer.disconnect();
      movement?.kill();
      window.removeEventListener("resize", resize);
    };
  }, [neck, transition]);

  return (
    <div ref={card} className="pulse" role="img" aria-label={`Sample heart rate of ${bpm} beats per minute`}>
        <svg className="leader" fill="none" aria-hidden="true">
          <path stroke="white" strokeOpacity=".8"/>
          <g>
            <circle r="16" stroke="white" strokeOpacity=".6"/>
            <circle r="10" fill="#ff481a" opacity=".36"/>
            <circle r="5" fill="#ff481a" stroke="white" strokeWidth="1.5"/>
          </g>
        </svg>
      <div className="pulse-label"><FiHeart fill="currentColor" /> Heart rate</div>
      <div className="pulse-reading"><strong>{bpm}</strong> BPM</div>
      <svg className="graph" viewBox="0 0 172 40" fill="none" aria-hidden="true">
        <path d="M1 22h13l4-5 5 5h6l4-12 5 26 6-33 5 19h8l4-5 5 5h14l4-8 5 16 5-27 5 33 5-16 5 2h10l5-5 4 5h7l4-12 5 23 6-30 5 19h16" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
      </svg>
    </div>
  );
}

export default function Hero({ onTour, onVisit, suspended }) {
  const [index, setIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useAutoplay();
  const hero = useRef(null);
  const transition = useRef(dissolve);
  const changeSlide = next => {
    transition.current = { duration: .25, ease: "power2.out" };
    setIndex(next);
    setAutoPlay(false);
  };
  const swipe = useSlideSwipe(index, athletes.length, changeSlide);
  useLayoutEffect(() => {
    const portraits = hero.current.querySelectorAll(".photo img");
    // Keep the current blend when another click interrupts the dissolve.
    const fade = gsap.to(portraits, {
      opacity: i => i === index ? 1 : 0,
      ...transition.current,
      duration: prefersReduced() ? 0 : transition.current.duration,
    });
    return () => fade.kill();
  }, [index]);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(hero.current);
    return () => observer.disconnect();
  }, []);
  const playing = autoPlay && visible && !suspended;
  const progress = useSlideProgress(index, setIndex, athletes.length, playing, 5);

  const athlete = athletes[index];
  return (
    <>
      <section ref={hero} id="home" className="hero" aria-label="CoreX Training Club">
        <div className="shell hero-inner">
          <div className="hero-copy">
            <p className="kicker">Premium training club</p>
            <h1 aria-label="Find your strength">
              <span><span>Find your</span></span>
              <span><span>strength</span></span>
            </h1>
            <p className="intro">Expert coaching, world-class equipment, and a community that pushes you further.</p>
            <div className="actions">
              <button className="action primary" onClick={onVisit}>Start for free <FiArrowUpRight /></button>
              <button className="tour-link" onClick={onTour}>
                <span className="circle"><FiPlay fill="currentColor" /></span>Club tour
              </button>
            </div>
          </div>
          <div className="photo" {...swipe}>
            {athletes.map(({ alt }, i) => (
              <img key={alt} src={`/athlete-${i}.webp`} alt={alt} aria-hidden={index !== i}
                fetchPriority={i === 0 ? "high" : "low"} />
            ))}
            <Pulse transition={transition} bpm={athlete.bpm} neck={athlete.neck} />
          </div>
          <SlideControls index={index} count={athletes.length} progressRef={progress}
            onChange={changeSlide} label="athlete"
            playing={playing} announce={!autoPlay}>
            <button className="circle" aria-label={autoPlay ? "Pause athletes" : "Play athletes"}
              onClick={() => {
                transition.current = dissolve;
                setAutoPlay(!autoPlay);
              }}>
              {autoPlay ? <FiPause /> : <FiPlay />}
            </button>
          </SlideControls>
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
