import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  ArrowDown, ArrowDownRight, ArrowRight, ArrowUpRight, CalendarDays,
  Check, ChevronDown, Clock3, FileText, Globe2, Mail, MapPin, Menu, PenTool,
  Share2, Sparkles, X, Scale, Send, Copy, Layers3
} from 'lucide-react'
import Scene from './Scene.jsx'
import { sections } from './content.js'

gsap.registerPlugin(ScrollTrigger)

const domainItems = [
  { number: '01', title: 'Stratégie éditoriale', detail: 'Structurer les prises de parole et donner une direction claire aux contenus.', icon: PenTool },
  { number: '02', title: 'Création de contenus', detail: 'Concevoir des contenus adaptés aux sujets, aux publics et aux objectifs.', icon: FileText },
  { number: '03', title: 'Communication digitale et réseaux sociaux', detail: 'Organiser une présence cohérente et régulière sur les plateformes numériques et sociales.', icon: Share2 },
  { number: '04', title: 'Couverture médiatique des événements', detail: 'Mettre en lumière les événements et les temps forts des acteurs du droit.', icon: CalendarDays },
]

const reveal = '[data-reveal]'
const cleanText = (value = '') => value.startsWith('[') ? '' : value.replace(/\s*\[[^\]]*\]/g, '').trim()

function Eyebrow({ children, number }) {
  return <p className="eyebrow"><span>{number}</span>{children}</p>
}

function SectionIntro({ number, eyebrow, title, text }) {
  return <div className="section-intro">
    <Eyebrow number={number}>{eyebrow}</Eyebrow>
    <h2 data-reveal>{title}</h2>
    {text && <p data-reveal>{text}</p>}
  </div>
}

export default function App() {
  const progress = useRef({ current: 0 })
  const transitionRef = useRef(null)
  const heroRef = useRef(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [tourStarted, setTourStarted] = useState(false)
  const [selectedServices, setSelectedServices] = useState(['Stratégie éditoriale', 'Création de contenus'])
  const [frequency, setFrequency] = useState('À définir ensemble')
  const [duration, setDuration] = useState('À définir ensemble')
  const [summaryVisible, setSummaryVisible] = useState(false)
  const [copied, setCopied] = useState(false)
  const [activeSection, setActiveSection] = useState(0)

  const summary = useMemo(() => [
    'PROJET DE PARTENARIAT — IUS PRIV.',
    '',
    'Services souhaités : ' + (selectedServices.length ? selectedServices.join(', ') : 'À définir'),
    'Rythme : ' + frequency,
    'Durée : ' + duration,
    '',
    'Ces éléments constituent une première base de discussion, sans engagement.'
  ].join('\n'), [selectedServices, frequency, duration])

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const triggers = []
    const animations = []

    const progressTrigger = ScrollTrigger.create({
      start: 0, end: 'max',
      onUpdate: self => { progress.current.current = self.progress; document.documentElement.style.setProperty('--scroll-progress', self.progress) },
    })
    triggers.push(progressTrigger)

    sections.forEach((section, index) => {
      const node = document.getElementById(section.id)
      if (!node) return
      const activeTrigger = ScrollTrigger.create({
        trigger: node, start: 'top center', end: 'bottom center',
        onEnter: () => setActiveSection(index),
        onEnterBack: () => setActiveSection(index),
      })
      triggers.push(activeTrigger)
      if (!reduce) {
        const items = node.querySelectorAll(reveal)
        if (items.length) {
          const tween = gsap.fromTo(items,
            { y: 48, autoAlpha: 0, filter: 'blur(5px)' },
            { y: 0, autoAlpha: 1, filter: 'blur(0px)', duration: 1,
              stagger: 0.11, ease: 'power3.out',
              scrollTrigger: { trigger: node, start: 'top 72%', once: true } }
          )
          animations.push(tween)
          if (tween.scrollTrigger) triggers.push(tween.scrollTrigger)
        }
      }
    })

    if (!reduce) {
      gsap.to('.hero-ambient', {
        yPercent: 18, ease: 'none',
        scrollTrigger: { trigger: '#accueil', start: 'top top', end: 'bottom top', scrub: true }
      })
      const heroParallax = ScrollTrigger.getAll().find(t => t.vars.trigger === '#accueil')
      if (heroParallax) triggers.push(heroParallax)
    }

    return () => {
      animations.forEach(a => a.kill())
      triggers.forEach(t => t.kill())
      gsap.killTweensOf('.hero-ambient')
    }
  }, [])

  const startTour = () => {
    if (tourStarted) return
    setTourStarted(true)
    const target = document.getElementById('qui')
    const curtain = transitionRef.current
    if (!target || !curtain) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      target.scrollIntoView()
      return
    }
    gsap.timeline({
      onComplete: () => {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
        gsap.to(curtain, { autoAlpha: 0, duration: .8, delay: .4,
          onComplete: () => gsap.set(curtain, { clearProps: 'all' }) })
      }
    })
      .set(curtain, { autoAlpha: 1, clipPath: 'circle(0% at 50% 50%)' })
      .to(curtain, { clipPath: 'circle(150% at 50% 50%)', duration: 1, ease: 'power3.inOut' })
      .to(heroRef.current, { y: -35, autoAlpha: 0, scale: .96, duration: .65 }, 0)
  }

  const toggleService = name => {
    setSelectedServices(current => current.includes(name)
      ? current.filter(item => item !== name) : [...current, name])
    setSummaryVisible(false)
  }

  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(summary)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(false)
    }
  }

  const goTo = id => {
    setMenuOpen(false)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  const [hero, about, domains, vision, why, offer, customize, partners, contact] = sections

  return <>
    <div className="scene-backdrop" aria-hidden="true"><Scene progress={progress.current} /></div>
    <div className="ambient-grain" aria-hidden="true" />
    <div className="reading-progress" style={{ transform: 'scaleX(var(--scroll-progress, 0))' }} aria-hidden="true" />
    <div ref={transitionRef} className="visit-transition" aria-hidden="true"><span>LE VOYAGE COMMENCE</span></div>

    <header className="site-header">
      <a href="#accueil" className="brand-mark" onClick={() => setMenuOpen(false)}>
        <span className="brand-symbol">I<span>.</span>P</span>
        <span className="brand-name">IUS PRIV.<small>LE MÉDIA JURIDIQUE</small></span>
      </a>
      <button className="menu-toggle" onClick={() => setMenuOpen(v => !v)} aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menuOpen}>
        {menuOpen ? <X /> : <Menu />}<span>{menuOpen ? 'FERMER' : 'MENU'}</span>
      </button>
    </header>

    <div className={`menu-overlay ${menuOpen ? 'is-open' : ''}`} aria-hidden={!menuOpen}>
      <nav className="menu-content">
        {sections.map((s, i) => <button key={s.id} onClick={() => goTo(s.id)}>
          <span>0{i + 1}</span>{s.menu || s.titre}<ArrowUpRight size={18} />
        </button>)}
      </nav>
      <p className="menu-foot">IUS PRIV. — LE DROIT, AUTREMENT VISIBLE.</p>
    </div>

    <main>
      <section id="accueil" className="hero-section">
        <div className="hero-ambient" aria-hidden="true">
          <div className="hero-halo" /><div className="hero-orbit orbit-a" /><div className="hero-orbit orbit-b" />
        </div>
        <div ref={heroRef} className="hero-content">
          <Eyebrow number="01 / 09">LE DROIT · LA COMMUNICATION · L’INFLUENCE</Eyebrow>
          <h1>{hero.titre.replace(/\.$/, '')}<span className="hero-period">.</span></h1>
          <p className="hero-lead">{cleanText(hero.texte)}</p>
          <button className="primary-action" onClick={startTour}>
            <span>Commencer la visite</span><ArrowDownRight size={19} />
          </button>
        </div>
        <div className="hero-side-note">UNE NOUVELLE PERSPECTIVE<br />SUR LA COMMUNICATION JURIDIQUE</div>
        <div className="hero-bottom"><span>FAITES DÉFILER POUR EXPLORER</span><div className="scroll-line"><i /></div><span>01 — 09</span></div>
      </section>

      <section id="qui" className="about-section content-section">
        <div className="about-layout">
          <div className="about-visual" data-reveal>
            <div className="about-glow" /><div className="about-orbit about-orbit-one" /><div className="about-orbit about-orbit-two" />
            <div className="about-monogram">I<span>.</span>P</div>
            <div className="about-visual-caption">DROIT · MÉDIAS · STRATÉGIE</div><div className="about-index">02 / 09</div>
          </div>
          <div className="about-copy">
            <Eyebrow number="02 / 09">À PROPOS DE NOUS</Eyebrow>
            <h2 data-reveal>{about.titre}</h2>
            <p className="large-copy" data-reveal>{cleanText(about.texte)}</p>
            <div className="gold-rule" data-reveal />
            <p className="signature" data-reveal>IUS PRIV. <span>—</span> Le média juridique.</p>
          </div>
        </div>
      </section>

      <section id="domaines" className="domains-section content-section">
        <SectionIntro number="03 / 09" eyebrow="NOS EXPERTISES" title={domains.titre} text="Des leviers complémentaires pour construire une communication claire, cohérente et visible." />
        <div className="domain-grid">
          {domainItems.map(item => {
            const Icon = item.icon
            return <article className="domain-card" key={item.number} data-reveal>
              <div className="card-topline"><span>{item.number}</span><Icon size={24} strokeWidth={1.3} /></div>
              <h3>{item.title}</h3><p>{item.detail}</p>
              <div className="card-bottom"><span>EXPLORER LE DOMAINE</span><ArrowUpRight size={18} /></div>
            </article>
          })}
        </div>
        <p className="disclaimer-note" data-reveal>Domaines de travail présentés à titre indicatif, à confirmer selon le périmètre réel de l’offre.</p>
      </section>

      <section id="vision" className="vision-section content-section">
        <div className="vision-backdrop" aria-hidden="true"><span>VISION</span></div>
        <div className="vision-content">
          <Eyebrow number="04 / 09">CAP & PERSPECTIVES</Eyebrow>
          <h2 data-reveal>{vision.titre}</h2>
          <p className="vision-statement" data-reveal>{cleanText(vision.texte)}</p>
          <div className="vision-pillars">
            <div data-reveal><span>01</span><Globe2 /><h3>Rendre visible</h3><p>Donner davantage de lisibilité aux activités et aux prises de parole.</p></div>
            <div data-reveal><span>02</span><Layers3 /><h3>Créer du lien</h3><p>Faire dialoguer les expertises juridiques et les publics qu’elles concernent.</p></div>
            <div data-reveal><span>03</span><Sparkles /><h3>Faire évoluer</h3><p>Construire une démarche de communication appelée à se préciser avec chaque partenaire.</p></div>
          </div>
          <p className="disclaimer-note">Axes éditoriaux proposés — les ambitions opérationnelles restent à préciser.</p>
        </div>
      </section>

      <section id="pourquoi" className="why-section content-section">
        <SectionIntro number="05 / 09" eyebrow="L’INTÉRÊT DU PARTENARIAT" title={why.titre} text="Une collaboration se construit autour de vos priorités, de vos contraintes et de vos objectifs." />
        <div className="why-list">
          {(why.liste || []).map((item, i) => <article className="why-row" key={item} data-reveal>
            <span className="why-number">0{i + 1}</span><h3>{item}</h3><ArrowUpRight size={22} />
          </article>)}
        </div>
        <div className="why-bottomline" data-reveal><Scale /><span>UNE COLLABORATION PENSÉE AUTOUR DES ENJEUX DU DROIT</span></div>
      </section>

      <section id="offre" className="offer-section content-section">
        <SectionIntro number="06 / 09" eyebrow="NOTRE MÉTHODE" title={offer.titre} text="Un cadre de travail lisible, construit avec vous et ajusté à vos besoins." />
        <div className="offer-steps">
          {(offer.liste || []).map((item, i) => <article className="offer-step" key={item} data-reveal>
            <div className="step-marker"><span>0{i + 1}</span><i /></div>
            <div><h3>{item}</h3><p>{['Comprendre votre structure, vos attentes et vos priorités.','Définir ensemble un périmètre de collaboration adapté.','Lancer les actions retenues après accord sur leur contenu.','Faire le point et ajuster la collaboration si nécessaire.'][i] || 'Une étape définie avec vous.'}</p></div>
          </article>)}
        </div>
        <div className="offer-note" data-reveal><Clock3 /><p>Le contenu, le calendrier et les conditions du partenariat sont définis après échange.</p></div>
      </section>

      <section id="personnaliser" className="customize-section content-section">
        <div className="customize-heading">
          <Eyebrow number="07 / 09">CONSTRUISONS ENSEMBLE</Eyebrow>
          <h2 data-reveal>{customize.titre}</h2>
          <p data-reveal>{cleanText(customize.texte)}</p>
        </div>
        <div className="builder-panel" data-reveal>
          <div className="builder-header"><span>CONFIGURATEUR DE PARTENARIAT</span><span>ÉTAPE 01 — 03</span></div>
          <div className="builder-block">
            <p className="builder-label">01 — LES SERVICES QUI VOUS INTÉRESSENT</p>
            <div className="service-options">
              {domainItems.map(item => <button key={item.number} className={`service-option ${selectedServices.includes(item.title) ? 'selected' : ''}`} onClick={() => toggleService(item.title)} aria-pressed={selectedServices.includes(item.title)}>
                <span className="service-check">{selectedServices.includes(item.title) && <Check size={15} />}</span><span>{item.title}</span>
              </button>)}
            </div>
          </div>
          <div className="builder-block builder-selects">
            <label><span className="builder-label">02 — RYTHME SOUHAITÉ</span><span className="select-wrap"><select value={frequency} onChange={e => {setFrequency(e.target.value);setSummaryVisible(false)}}>
              <option>À définir ensemble</option><option>Ponctuel</option><option>Mensuel</option><option>Hebdomadaire</option><option>Selon les événements</option>
            </select><ChevronDown size={16} /></span></label>
            <label><span className="builder-label">03 — DURÉE ENVISAGÉE</span><span className="select-wrap"><select value={duration} onChange={e => {setDuration(e.target.value);setSummaryVisible(false)}}>
              <option>À définir ensemble</option><option>Une action ponctuelle</option><option>3 mois</option><option>6 mois</option><option>12 mois</option>
            </select><ChevronDown size={16} /></span></label>
          </div>
          <button className="builder-submit" onClick={() => setSummaryVisible(v => !v)}>
            <span>{summaryVisible ? 'Masquer le récapitulatif' : 'Voir mon récapitulatif'}</span><ArrowRight size={18} />
          </button>
          {summaryVisible && <div className="summary-panel">
            <div><span className="builder-label">VOTRE PREMIÈRE BASE DE DISCUSSION</span><p>{summary}</p></div>
            <button className="copy-summary" onClick={copySummary}><Copy size={16} />{copied ? 'Copié' : 'Copier le récapitulatif'}</button>
          </div>}
          <p className="builder-footnote">Cette configuration est indicative. Elle ne constitue ni un devis, ni un engagement contractuel.</p>
        </div>
      </section>

      <section id="partenaires" className="partners-section content-section">
        <div className="partners-inner">
          <Eyebrow number="08 / 09">ÉCOSYSTÈME & COLLABORATIONS</Eyebrow>
          <h2 data-reveal>{partners.titre}</h2>
          <div className="partners-empty" data-reveal><div className="partner-emblem"><Globe2 /></div><p>Les références et logos des partenaires seront présentés ici après confirmation et accord de publication.</p><span>ESPACE RÉSERVÉ AUX COLLABORATIONS VALIDÉES</span></div>
        </div>
      </section>

      <section id="contact" className="contact-section content-section">
        <div className="contact-orbit" aria-hidden="true" />
        <div className="contact-content">
          <Eyebrow number="09 / 09">PRENONS CONTACT</Eyebrow>
          <h2 data-reveal>{contact.titre}<span>.</span></h2>
          <p data-reveal>{cleanText(contact.texte)}</p>
          <div className="contact-card" data-reveal>
            <Mail /><div><span>ÉCRIVEZ-NOUS</span><strong><a href={`mailto:${contact.email}`}>{contact.email}</a></strong></div>
          </div>
          <div className="contact-card" data-reveal>
            <MapPin /><div><span>NOUS SITUER</span><strong>{contact.localisation}</strong></div>
          </div>
          <button className="primary-action contact-back" onClick={() => goTo('accueil')}>Revenir au début <ArrowUpRight size={18} /></button>
        </div>
        <footer className="site-footer"><a href="#accueil" className="footer-brand">IUS PRIV<span>.</span></a><span>LE MÉDIA JURIDIQUE</span><span>© {new Date().getFullYear()} IUS PRIV.</span></footer>
      </section>
    </main>

    <div className="section-indicator" aria-label={`Section ${activeSection + 1} sur 9`}>
      <span>0{activeSection + 1}</span><i /><span>09</span>
    </div>
  </>
}
