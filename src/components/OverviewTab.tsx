import { AMENITY_DISCLAIMER, KEY_FIGURES, OVERVIEW_BLOCKS } from '../data/overview'

export function OverviewTab() {
  return (
    <div className="overview">
      <section className="hero-panel">
        <p className="eyebrow">West Lake Edition · Hanoi</p>
        <h2 className="display">Starlake The Prime</h2>
        <p className="lead">
          K8CT1 is a four-tower residence set on the edge of West Lake, where Korean-standard
          construction meets a landscape designed around an endless loop of nature and city life.
        </p>
        <dl className="figures">
          {KEY_FIGURES.map((f) => (
            <div key={f.label} className="figure">
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="block-grid">
        {OVERVIEW_BLOCKS.map((block) => (
          <article key={block.id} className="card" aria-labelledby={block.id}>
            <h3 id={block.id}>{block.title}</h3>
            <p className="card-intro">{block.intro}</p>
            <ul className="bullets">
              {block.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <p className="disclaimer">{AMENITY_DISCLAIMER}</p>
    </div>
  )
}
