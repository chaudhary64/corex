import { memo, useEffect, useLayoutEffect, useRef, useState } from "react";
import { FiArrowUpRight, FiDownload, FiPause, FiPlay, FiX } from "react-icons/fi";
import { programs, spaces, trials } from "../data/club";
import useSlideSwipe from "../utils/useSlideSwipe";
import useAutoplay from "../utils/useAutoplay";
import { SlideControls } from "./Hero";

function Tour() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useAutoplay();
  const changeSlide = next => { setIndex(next); setPlaying(false); };
  const swipe = useSlideSwipe(index, spaces.length, changeSlide);


  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => setIndex((index + 1) % spaces.length), 4800);
    return () => clearTimeout(timer);
  }, [index, playing]);

  return (
    <div className="tour">
      <div className="tour-photos" {...swipe}>
        {spaces.map((space, i) => (
          <img key={space.photo} src={`/club/${space.photo}.webp`} alt={space.name} aria-hidden={i !== index} />
        ))}
      </div>
      <div className="dialog-body">
        <p className="kicker">Club tour</p>
        <div className="tour-copy" aria-live={playing ? "off" : "polite"}>
          {spaces.map((space, i) => (
            <div key={space.photo} aria-hidden={i !== index}>
              <h2 id={i === index ? "dialog-title" : undefined}>{space.name}</h2>
              <p>{space.detail}</p>
            </div>
          ))}
        </div>
        <div className="tour-controls">
          <SlideControls label="space" index={index} count={spaces.length} playing={playing} announce={false}
            onChange={changeSlide} />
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

function DialogTools({ children, onClose }) {
  return (
    <div className="dialog-tools">
      {children && <p className="kicker">{children}</p>}
      <button className="close circle" aria-label="Close" onClick={onClose}><FiX /></button>
    </div>
  );
}

function Visit({ plan, program, onClose }) {
  const options = trials[plan?.name] ?? programs;
  const [training, setTraining] = useState(program ?? options[0]);
  const [track, setTrack] = useState("Adults");
  const summary = [
    "CoreX — Free first session", plan && "Interested in " + plan.name + " ($" + plan.price + "/month)",
    track + " · " + training.name + " · " + training.duration + " min",
    ...training.blocks, "Bring a water bottle, towel and training shoes.",
    "Show this plan at reception to arrange your free session. This is not a reservation.",
  ].filter(Boolean).join("\n");

  return (
    <VisitSteps
      onClose={onClose}
      program={program}
      plan={plan}
      form={<>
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
      </>}
      summary={<>
        <p role="status">{track} · {training.name} · {training.duration} min</p>
        <ul>{training.blocks.map(block => <li key={block}>{block}</li>)}</ul>
        <p>Bring training shoes, a towel and water. Show your plan at reception to arrange your free session. No spot has been reserved.</p>
        <a className="action dark" download="CoreX-first-visit.txt"
          href={"data:text/plain;charset=utf-8," + encodeURIComponent(summary)}>Download plan <FiDownload /></a>
      </>}
    />
  );
}

// Keep the chart mounted while switching steps, without reconciling each SVG bar.
const ProgramContent = memo(function ProgramContent({ program }) {
  return (
    <>
      <p>{program.description}</p>
      <SessionChart program={program} />
      <ul>{program.blocks.map(block => <li key={block}>{block}</li>)}</ul>
    </>
  );
});

// Step changes reuse the same form and summary elements, including native selects.
function VisitSteps({ program, plan, onClose, form, summary }) {
  const [{ step, animate }, setStep] = useState({ step: program ? "detail" : "form", animate: false });
  const panels = useRef(null);

  function advance(event, next) {
    // Reset the outgoing scroll area while layout is still current. Reopening it
    // then starts at the heading, including the first frame of the fade.
    event.currentTarget.parentElement.scrollTop = 0;
    setStep({ step: next, animate: event.detail > 0 });
  }

  useLayoutEffect(() => {
    const dialog = panels.current.closest("dialog");
    if (!dialog.open) return;
    const focusStep = () => {
      const title = panels.current.querySelector("#dialog-title");
      dialog.scrollTop = 0;
      title.focus({ preventScroll: true });
    };
    // Pointer changes can focus after layout. Keep keyboard navigation synchronous.
    if (!animate) return focusStep();
    const frame = requestAnimationFrame(focusStep);
    return () => cancelAnimationFrame(frame);
  }, [step, animate]);

  return (
    <>
      <DialogTools onClose={onClose}>
        {step === "detail" ? program.duration + " min · All levels" :
          plan ? plan.name + " · $" + plan.price + " / month" : "First session free"}
      </DialogTools>
      <div className="visit-steps" ref={panels} data-step={step}>
        {program && (
          <div className="dialog-body visit-detail" inert={step !== "detail"}>
            <h2 id={step === "detail" ? "dialog-title" : undefined}>{program.name}</h2>
            <ProgramContent program={program} />
            <button className="action primary" onClick={event => advance(event, "form")}>Try this session <FiArrowUpRight /></button>
          </div>
        )}
        <div className="dialog-body visit-form" inert={step !== "form"} data-entry={animate && step === "form" ? "form" : undefined}>
          <h2 id={step === "form" ? "dialog-title" : undefined} tabIndex={-1}>Plan your first visit</h2>
          {form}
          <button className="action primary" onClick={event => advance(event, "summary")}>Create visit plan <FiArrowUpRight /></button>
        </div>
        <div className="dialog-body visit-summary" inert={step !== "summary"} data-entry={animate && step === "summary" ? "summary" : undefined}>
          <h2 id={step === "summary" ? "dialog-title" : undefined} tabIndex={-1}>Your visit plan</h2>
          {summary}
          <button className="edit" onClick={event => advance(event, "form")}>Edit plan</button>
        </div>
      </div>
    </>
  );
}

export default function ClubDialog({ view, onClose }) {
  const dialog = useRef(null);
  const { type, item, plan } = view;

  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);

  return (
    <dialog data-lenis-prevent aria-labelledby="dialog-title" ref={dialog} onCancel={onClose}
      onClick={event => { if (event.target === dialog.current) onClose(); }}>
      <div>
        {type !== "visit" && !item?.blocks && (
          <DialogTools onClose={onClose}>{item && "Training journal"}</DialogTools>
        )}
        {type === "tour" && <Tour />}
        {(type === "visit" || item?.blocks) && <Visit plan={plan} program={item} onClose={onClose} />}
        {item?.paragraphs && (
          <div className="dialog-body">
            <h2 id="dialog-title">{item.name}</h2>
            {item.paragraphs.map(text => <p key={text}>{text}</p>)}
          </div>
        )}
      </div>
    </dialog>
  );
}
