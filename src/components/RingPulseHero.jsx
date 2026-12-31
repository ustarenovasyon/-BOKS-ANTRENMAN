/** Local-only decorative hero artwork. No remote image or font requests. */
export default function RingPulseHero({ compact = false, eyebrow = 'RINGPULSE TRAINING', title = 'GÜCÜNÜ RİNGE TAŞI', description = 'Boks tekniği. Kuvvet. Disiplin.' }) {
  return (
    <section className={`ringpulse-hero ${compact ? 'ringpulse-hero-compact' : ''}`} aria-label="RingPulse boks antrenmanı">
      <img src={`${(import.meta as ImportMeta & { env: { BASE_URL: string } }).env.BASE_URL}images/ringpulse-boxing-arena.svg`} alt="Mavi ışıklarla aydınlatılmış boks ringinde antrenman yapan boksör illüstrasyonu" />
      <div className="ringpulse-hero-shade" />
      <div className="ringpulse-hero-copy">
        <span>{eyebrow}</span>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
    </section>
  );
}
