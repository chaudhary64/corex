import { useEffect, useRef, useState } from "react";
import { FiArrowUpRight, FiDownload, FiPause, FiPlay, FiX } from "react-icons/fi";
import { programs, spaces, trials } from "../data/club";
import { prefersReduced } from "../utils/motion";
import { SlideControls } from "./Hero";

function Tour() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(() => !prefersReduced());


  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => setIndex((index + 1) % spaces.length), 4800);
    return () => clearTimeout(timer);
  }, [index, playing]);

  return (
    <div className="tour">
      <div className="tour-photos">
        {spaces.map((space, i) => (
          <img key={space.photo} src={`/club/${space.photo}.webp`} alt={space.name} aria-hidden={i !== index} />
        ))}
      </div>
      <div className="dialog-body">
        <p className="kicker">Club tour</p>
        <div className="tour-copy">
          {spaces.map((space, i) => (
            <div key={space.photo} aria-hidden={i !== index}>
              <h2 id={i === index ? "dialog-title" : undefined}>{space.name}</h2>
              <p>{space.detail}</p>
            </div>
          ))}
        </div>
        <div className="tour-controls">
          <SlideControls label="space" index={index} count={spaces.length}
            onChange={next => { setIndex(next); setPlaying(false); }} />
          <button className="circle" onClick={() => setPlaying(!playing)}
            aria-label={playing ? "Pause tour" : "Play tour"}>{playing ? <FiPause /> : <FiPlay />}</button>
        </div>
      </div>
    </div>
  );
}

function SessionChart({ program }) {
  return (
    <figure className="session-chart">
      <figcaption>Sample intensity <span>{program.duration} min</span></figcaption>
      <svg viewBox="0 0 298 55" role="img" aria-label={"Illustrative effort over a " + program.name + " session"}>
        {program.intensity.map((value, i) => (
          <rect key={i} x={i * 12} y={55 - value * 5} width="10" height={value * 5}
            rx="2" fill="currentColor" opacity={.35 + value / 15} />
        ))}
      </svg>
    </figure>
  );
}

function Visit({ plan, program }) {
  const options = trials[plan?.name] ?? programs;
  const [training, setTraining] = useState(program ?? options[0]);
  const [track, setTrack] = useState("Adults");
  const [ready, setReady] = useState(false);
  const summary = [
    "CoreX — Free first session", plan && "Interested in " + plan.name + " ($" + plan.price + "/month)",
    track + " · " + training.name + " · " + training.duration + " min",
    ...training.blocks, "Bring a water bottle, towel and training shoes.",
    "Show this plan at reception to arrange your free session. This is not a reservation.",
  ].filter(Boolean).join("\n");

  return (
    <div className="dialog-body">
      <p className="kicker">{plan ? plan.name + " · $" + plan.price + " / month" : "First session free"}</p>
      <h2 id="dialog-title">{ready ? "Your visit plan" : "Plan your first visit"}</h2>
      {ready ? (
        <>
          <p role="status">{track} · {training.name} · {training.duration} min</p>
          <ul>{training.blocks.map(block => <li key={block}>{block}</li>)}</ul>
          <p>Bring training shoes, a towel and water. Show your plan at reception to arrange your free session. No spot has been reserved.</p>
          <a className="action dark" download="CoreX-first-visit.txt"
            href={"data:text/plain;charset=utf-8," + encodeURIComponent(summary)}>Download plan <FiDownload /></a>
          <button className="edit" onClick={() => setReady(false)}>Edit plan</button>
        </>
      ) : (
        <>
          <p>Try a session before joining. Choose a program and bring your plan to reception to arrange a time.</p>
          <label>Program
            <select disabled={options.length === 1} value={training.name}
              onChange={event => setTraining(options.find(p => p.name === event.target.value))}>
              {options.map(p => <option key={p.name} value={p.name}>{p.name} · {p.duration} min</option>)}
            </select>
          </label>
          <label>Training track
            <select value={track} onChange={event => setTrack(event.target.value)}>
              {["Adults", "Men", "Women", "Kids"].map(name => <option key={name}>{name}</option>)}
            </select>
          </label>
          <button className="action primary" onClick={() => setReady(true)}>Create visit plan <FiArrowUpRight /></button>
        </>
      )}
    </div>
  );
}

export default function ClubDialog({ view, onClose, onVisit }) {
  const dialog = useRef(null);
  const { type, item } = view;

  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);

  return (
    <dialog data-lenis-prevent aria-labelledby="dialog-title" ref={dialog} onCancel={onClose}
      onClick={event => { if (event.target === dialog.current) onClose(); }}>
      <div key={type}>
        <button className="close circle" aria-label="Close" onClick={onClose}><FiX /></button>
        {type === "tour" && <Tour />}
        {type === "visit" && <Visit {...view} />}
        {item && (
          <div className="dialog-body">
            <p className="kicker">{item.duration ? item.duration + " min · All levels" : "Training journal"}</p>
            <h2 id="dialog-title">{item.name}</h2>
            {item.paragraphs?.map(text => <p key={text}>{text}</p>)}
            {item.blocks && (
              <>
                <p>{item.description}</p>
                <SessionChart program={item} />
                <ul>{item.blocks.map(block => <li key={block}>{block}</li>)}</ul>
                <button className="action primary" onClick={() => onVisit(item)}>Try this session <FiArrowUpRight /></button>
              </>
            )}
          </div>
        )}
      </div>
    </dialog>
  );
}
