import { FiArrowUp, FiArrowUpRight } from "react-icons/fi";
import Logo from "./Logo";
import RevealHeading from "./RevealHeading";
import { links } from "./Nav";

export default function Footer({ onVisit, closing }) {
  return (
    <footer>
      <div className="shell">
        <div className="closing" ref={closing}>
          <RevealHeading breakAfter={3}>Your first session is on us</RevealHeading>
          <button className="action primary" onClick={onVisit}>Start for free <FiArrowUpRight /></button>
        </div>
        <div className="foot-links">
          <Logo />
          {links.slice(1).map(([id, label]) => <a key={id} href={"#" + id}>{label}</a>)}
          <a className="circle" aria-label="Back to top" href="#home"><FiArrowUp /></a>
        </div>
        <small>© 2026 CoreX Training Club. All rights reserved.</small>
      </div>
    </footer>
  );
}
