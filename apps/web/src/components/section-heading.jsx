export function SectionHeading({ eyebrow, title, description, light = false }) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center">
      {eyebrow ? (
        <p className={`mb-3 text-xs uppercase tracking-[0.45em] ${light ? 'text-gold-light' : 'text-maroon'}`}>
          {eyebrow}
        </p>
      ) : null}
      <h2 className={`section-title text-3xl md:text-5xl ${light ? 'text-gold-light' : 'text-maroon'}`}>{title}</h2>
      <p className={`ornament mt-3 text-sm ${light ? 'text-gold-light/80' : ''}`}>⸻ ❖ ⸻</p>
      {description ? (
        <p className={`mt-4 text-sm leading-7 md:text-base ${light ? 'text-[#f0d098]' : 'text-text-dark/75'}`}>
          {description}
        </p>
      ) : null}
    </div>
  );
}
