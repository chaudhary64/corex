import { Fragment } from "react";

export default function RevealHeading({ children, breakAfter }) {
  return (
    <h2 aria-label={children}>
      {children.split(" ").map((word, index) => (
        <Fragment key={index}>
          {index > 0 && " "}
          {index === breakAfter && <br />}
          <span className="word-mask"><span>{word}</span></span>
        </Fragment>
      ))}
    </h2>
  );
}
