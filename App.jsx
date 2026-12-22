import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowDownRight, Menu, X, Mail } from 'lucide-react'
import Scene from './Scene.jsx'
import { sections } from './content.js'

gsap.registerPlugin(ScrollTrigger)

export default function App() {
  const progress = useRef(0)
  const heroRef = useRef(null)
  const aboutRef = useRef(null)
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

    const aboutItems = aboutRef.current?.querySelectorAll('[data-about-reveal]')
    const aboutAnimation = aboutItems?.length
      ? gsap.fromTo(aboutItems,
          { y: 55, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 1,
            stagger: 0.16,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: aboutRef.current,
              start: 'top 72%',
              once: true,
            },
          },
        )
      : null

    return () => {
      progressTrigger.kill()
      aboutAnimation?.scrollTrigger?.kill()
      aboutAnimation?.kill()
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
            ref={i === 1 ? aboutRef : null}
            className={`flex min-h-screen items-end p-6 md:items-center md:p-16 ${i % 2 ? 'justify-end' : ''} ${i === 1 ? 'about-section' : ''}`}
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
