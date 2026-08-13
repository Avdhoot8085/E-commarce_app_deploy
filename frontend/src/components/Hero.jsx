import './Hero.css'

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-inner">
        <p className="hero-eyebrow">Runs of 500, or fewer</p>
        <h1 className="hero-title">
          Every record here
          <br />
          was pressed <em>on purpose.</em>
        </h1>
        <p className="hero-copy">
          No represses, no reissue bin. Once a run sells out, it&rsquo;s gone &mdash; the
          stock counter on each sleeve is real.
        </p>
      </div>
      <div className="hero-disc" aria-hidden="true">
        <span className="hero-disc-ring r1" />
        <span className="hero-disc-ring r2" />
        <span className="hero-disc-ring r3" />
        <span className="hero-disc-ring r4" />
        <span className="hero-disc-label">331⁄3</span>
      </div>
    </section>
  )
}
