// Logo SkillMatch Campus: dua lingkaran sama besar yang saling melewati titik pusat (vesica piscis),
// irisan diisi warna aksen. Warna mengikuti token tema, jadi otomatis menyesuaikan mode gelap.
// Geometri: r = 10, stroke 2.4, pusat di (11.2, 11.2) dan (21.2, 11.2); ujung irisan di y = 11.2 ± 8.66.
export default function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32.4 22.4" className={className} aria-hidden="true">
      <path d="M16.2 2.54A10 10 0 0 1 16.2 19.86A10 10 0 0 1 16.2 2.54Z" className="fill-accent" />
      <g fill="none" strokeWidth="2.4" className="stroke-primary">
        <circle cx="11.2" cy="11.2" r="10" />
        <circle cx="21.2" cy="11.2" r="10" />
      </g>
    </svg>
  )
}
