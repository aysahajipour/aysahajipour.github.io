/** Decorative, endlessly moving strip of the tools used in real work. Every name is also in the skills section, so it is hidden from screen readers. */
const names = ["Next.js", "React", "TypeScript", "ASP.NET Core", "C#", "Python", "FastAPI", "Go", "Node.js", "PostgreSQL", "Redis", "Docker", "Linux", "vLLM", "RAG", "AI Agents", "Technical SEO"];

export default function TechMarquee() {
  return <div className="fx-marquee" aria-hidden="true" dir="ltr">
    <div className="fx-marquee-track">{[0, 1].map(copy => <div className="fx-marquee-set" key={copy}>{names.map(name => <span key={name}>{name}<i>{"</>"}</i></span>)}</div>)}</div>
  </div>;
}
