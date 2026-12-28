import { FiCheck } from "react-icons/fi";

const PricingCard = ({
  name,
  price,
  cadence,
  blurb,
  features,
  cta,
  featured,
  onSelect,
}) => {
  return (
    <div
      className={`relative flex flex-col rounded-2xl border p-7 lg:p-8 transition-colors duration-500 ${
        featured
          ? "bg-ink text-paper border-ink"
          : "bg-white border-hairline hover:border-accent/80"
      }`}
    >
      {featured && (
        <span className="absolute top-0 right-6 -translate-y-1/2 bg-accent text-ink eyebrow px-3 py-1.5">
          Most Popular
        </span>
      )}

      <span className={`eyebrow ${featured ? "text-paper/50" : "text-smoke"}`}>
        {name}
      </span>

      <p className="display text-6xl lg:text-7xl mt-3 leading-[0.9]">
        ${price}
        <span
          className={`font-mono text-xs tracking-[0.22em] ml-2 ${
            featured ? "text-paper/50" : "text-smoke"
          }`}
        >
          {cadence}
        </span>
      </p>

      <p
        className={`mt-4 text-sm leading-relaxed ${
          featured ? "text-paper/60" : "text-ink/70"
        }`}
      >
        {blurb}
      </p>

      <ul
        className={`mt-7 mb-8 flex flex-col gap-3.5 border-t pt-7 ${
          featured ? "border-paper/20" : "border-hairline"
        }`}
      >
        {features.map((feature) => (
          <li key={feature} className="flex items-start gap-3">
            <FiCheck
              size={15}
              className={`mt-0.5 shrink-0 ${featured ? "text-accent" : "text-ink"}`}
            />
            <span
              className={`text-sm leading-relaxed ${
                featured ? "text-paper/80" : "text-ink/70"
              }`}
            >
              {feature}
            </span>
          </li>
        ))}
      </ul>

      {/* mt-auto keeps every button on the same line when the feature lists differ. */}
      <button
        onClick={onSelect}
        className={`mt-auto w-full px-8 py-4 text-xs font-bold uppercase tracking-[0.2em] transition-colors duration-300 cursor-pointer ${
          featured
            ? "bg-accent text-ink hover:bg-paper"
            : "border border-ink hover:bg-ink hover:text-white"
        }`}
      >
        {cta}
      </button>
    </div>
  );
};

export default PricingCard;
