import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowDownRight, ArrowUpRight, CalendarDays, FileText, Menu, PenTool, Share2, X, Mail } from 'lucide-react'
import Scene from './Scene.jsx'
import { sections } from './content.js'

gsap.registerPlugin(ScrollTrigger)

const domainItems = [
  { number: '01', title: 'Stratégie éditoriale', detail: 'Structurer les prises de parole et donner une direction claire aux contenus.', icon: PenTool },
  { number: '02', title: 'Création de contenus', detail: 'Concevoir des contenus adaptés aux sujets, aux publics et aux objectifs.', icon: FileText },
  { number: '03', title: 'Réseaux sociaux', detail: 'Organiser une présence cohérente et régulière sur les plateformes sociales.', icon: Share2 },
  { number: '04', title: 'Visibilité des événements', detail: 'Mettre en lumière les événements et les temps forts des acteurs du droit.', icon: CalendarDays },
]

export default function App() {
  const progress = useRef(0)
  const heroRef = useRef(null)
  const aboutRef = useRef(null)
  const domainsRef = useRef(null)
  const transitionRef = useRef(null)
  const [ouvert, setOuvert] = useState(false)
  const [visiteCommencee, setVisiteCommencee] = useState(false)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const progressTrigger = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (s) => { progress.current = s.progress },
    })

    const createReveal = (container, selector, options = {}) => {
      const items = container.current?.querySelectorAll(selector)
      if (!items?.length) return null
      return gsap.fromTo(items,
        { y: options.y ?? 55, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: options.duration ?? 1,
          stagger: options.stagger ?? 0.16,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: container.current,
            start: options.start ?? 'top 72%',
            once: true,
          },
        },
      )
    }

    const aboutAnimation = createReveal(aboutRef, '[data-about-reveal]')
    const domainsAnimation = createReveal(domainsRef, '[data-domain-reveal]', {
      y: 65, duration: 0.9, stagger: 0.13, start: 'top 68%',
    })

    return () => {
      progressTrigger.kill()
      for (const animation of [aboutAnimation, domainsAnimation]) {
        animation?.scrollTrigger?.kill()
        animation?.kill()
      }
    }
  }, [])

  const lancerVisite = () => {
    if (visiteCommencee) return
    setVisiteCommencee(true)

    const destination = document.getElementById(sections[1]?.id)
    const transition = transitionRef.current

    if (!destination || !transition) return

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      destination.scrollIntoView({ behavior: 'auto' })
      return
    }

    gsap.timeline({
      onComplete: () => {
        destination.scrollIntoView({ behavior: 'smooth', block: 'start' })
        gsap.to(transition, {
          autoAlpha: 0,
          duration: 0.8,
          delay: 0.35,
          ease: 'power2.out',
          onComplete: () => gsap.set(transition, { clearProps: 'all' }),
        })
      },
    })
      .set(transition, { autoAlpha: 1, clipPath: 'circle(0% at 50% 50%)' })
      .to(transition, {
        clipPath: 'circle(150% at 50% 50%)',
        duration: 0.95,
        ease: 'power3.inOut',
      })
      .to(heroRef.current, {
        y: -28,
        scale: 0.96,
        autoAlpha: 0,
        duration: 0.7,
        ease: 'power2.inOut',
      }, 0)
  }

  return (
    <>
      <div className="fixed inset-0" aria-hidden="true"><Scene progress={progress} /></div>

      <div ref={transitionRef} className="visit-transition" aria-hidden="true">
        <span>LE VOYAGE COMMENCE</span>
      </div>

      <header className="fixed inset-x-0 top-0 z-20 flex justify-between p-4">
        <a href="#accueil" className="font-bold tracking-[0.2em]">IUS PRIV.</a>
        <button onClick={() => setOuvert(!ouvert)} aria-label="Menu" aria-expanded={ouvert}>
          {ouvert ? <X /> : <Menu />}
        </button>
      </header>

      {ouvert && (
        <nav className="fixed right-0 top-14 z-20 flex flex-col gap-3 bg-[#14224a] p-6">
          {sections.map((s) => (
            <a key={s.id} href={'#' + s.id} onClick={() => setOuvert(false)}>
              {s.menu || s.titre}
            </a>
          ))}
        </nav>
      )}

      <main className="relative z-10">
        {sections.map((s, i) => (
          <section
            key={s.id}
            id={s.id}
            ref={i === 1 ? aboutRef : i === 2 ? domainsRef : null}
            className={`flex min-h-screen items-end p-6 md:items-center md:p-16 ${i % 2 ? 'justify-end' : ''} ${i === 1 ? 'about-section' : ''} ${i === 2 ? 'domains-section' : ''}`}
          >
            {i === 1 ? (
              <div className="about-layout">
                <div className="about-visual" aria-hidden="true">
                  <div className="about-orbit about-orbit-one" />
                  <div className="about-orbit about-orbit-two" />
                  <div className="about-monogram">I<span>.</span>P</div>
                  <div className="about-visual-caption">DROIT · MÉDIAS · STRATÉGIE</div>
                  <div className="about-index">01 / 09</div>
                </div>
                <div className="about-copy">
                  <p className="about-eyebrow" data-about-reveal>À PROPOS DE NOUS</p>
                  <h2 data-about-reveal>{s.titre}</h2>
                  {s.texte && <p className="about-description" data-about-reveal>{s.texte}</p>}
                  <div className="about-rule" data-about-reveal />
                  <p className="about-signature" data-about-reveal>IUS PRIV. <span>—</span> Une voix au service du droit.</p>
                </div>
              </div>
            ) : i === 2 ? (
              <div className="domains-layout">
                <div className="domains-heading">
                  <p className="domains-eyebrow" data-domain-reveal>NOS EXPERTISES</p>
                  <h2 data-domain-reveal>{s.titre}</h2>
                  <p className="domains-intro" data-domain-reveal>
                    Des leviers complémentaires pour construire une communication claire, cohérente et visible.
                  </p>
                </div>
                <div className="domains-grid">
                  {domainItems.map((item) => {
                    const Icon = item.icon
                    return (
                      <article className="domain-card" key={item.number} data-domain-reveal>
                        <div className="domain-card-top">
                          <span className="domain-number">{item.number}</span>
                          <Icon size={25} strokeWidth={1.35} aria-hidden="true" />
                        </div>
                        <h3>{item.title}</h3>
                        <p>{item.detail}</p>
                        <span className="domain-card-line" />
                        <ArrowUpRight className="domain-card-arrow" size={20} aria-hidden="true" />
                      </article>
                    )
                  })}
                </div>
                <div className="domains-footer" data-domain-reveal>
                  <span>UNE APPROCHE TRANSVERSALE</span>
                  <span>03 — 09</span>
                </div>
              </div>
            ) : (
              <div
                ref={i === 0 ? heroRef : null}
                className={i === 0 ? 'hero-panel max-w-xl' : 'max-w-md bg-[#0d142b]/80 p-6'}
              >
                {i === 0 ? (
                  <>
                    <p className="hero-kicker">LE DROIT • LA COMMUNICATION • L’INFLUENCE</p>
                    <h1 className="hero-title">{s.titre}</h1>
                    {s.texte && <p className="hero-description">{s.texte}</p>}
                    {!visiteCommencee && (
                      <button className="start-tour" onClick={lancerVisite}>
                        <span>Commencer la visite</span>
                        <ArrowDownRight size={20} aria-hidden="true" />
                      </button>
                    )}
                  </>
                ) : (
                  <>
                    <h2 className="text-3xl">{s.titre}</h2>
                    {s.texte && <p className="mt-4 text-lg">{s.texte}</p>}
                    {s.liste && (
                      <ul className="mt-4 list-disc space-y-2 pl-5">
                        {s.liste.map((l) => <li key={l}>{l}</li>)}
                      </ul>
                    )}
                    {s.email && <p className="mt-4 flex gap-2"><Mail aria-hidden="true" />{s.email}</p>}
                  </>
                )}
              </div>
            )}
          </section>
        ))}
      </main>
    </>
  )
}
