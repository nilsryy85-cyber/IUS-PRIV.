import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowDown, ArrowDownRight, ArrowRight, ArrowUpRight, Check, ChevronDown, Copy, Mail, MapPin, Menu, X, Sparkles, Layers3, Camera, Scale, Globe2, Play, MoveUpRight } from 'lucide-react'
import { sections } from './content.js'

gsap.registerPlugin(ScrollTrigger)

const images = {
  hero: 'https://images.unsplash.com/photo-1505664194779-8beaceb93744?auto=format&fit=crop&w=2400&q=88',
  about: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1800&q=85',
  editorial: 'https://images.unsplash.com/photo-1455390582262-044c9575b181?auto=format&fit=crop&w=1600&q=85',
  creation: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1600&q=85',
  digital: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1600&q=85',
  event: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=1600&q=85',
  vision: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=2000&q=85',
  why: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=2000&q=85',
  offer: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=2000&q=85',
  contact: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=2000&q=85'
}

const domains = [
  { title:'Stratégie éditoriale', detail:'Définir une ligne, structurer les messages et construire une parole identifiable.', image:images.editorial, icon:Camera },
  { title:'Création de contenus', detail:'Donner forme aux idées à travers des contenus éditoriaux et visuels exigeants.', image:images.creation, icon:Layers3 },
  { title:'Communication digitale et réseaux sociaux', detail:'Déployer une présence numérique cohérente, pensée pour ses publics.', image:images.digital, icon:Globe2 },
  { title:'Couverture médiatique des événements', detail:'Faire rayonner les rencontres, initiatives et temps forts du monde juridique.', image:images.event, icon:Sparkles }
]
const clean = (s='') => s.startsWith('[') ? '' : s.replace(/\s*\[[^\]]*\]/g,'').trim()
function Kicker({ n, children }) { return <div className="kicker"><span>{n}</span><i />{children}</div> }
function Photo({ src, alt='', className='' }) { return <div className={'photo-frame '+className}><img src={src} alt={alt} loading={className.includes('hero-image') ? 'eager' : 'lazy'} fetchPriority={className.includes('hero-image') ? 'high' : 'auto'} /><span className="photo-shade" /></div> }

export default function App() {
  const [hero, about, domainSection, vision, why, offer, customize, partners, contact] = sections
  const [menuOpen,setMenuOpen] = useState(false)
  const [tourStarted,setTourStarted] = useState(false)
  const [services,setServices] = useState([domains[0].title,domains[1].title])
  const [frequency,setFrequency] = useState('À définir ensemble')
  const [duration,setDuration] = useState('À définir ensemble')
  const [summaryVisible,setSummaryVisible] = useState(false)
  const [copied,setCopied] = useState(false)
  const [active,setActive] = useState(0)
  const curtain=useRef(null)
  const summary=useMemo(()=>['PROJET DE PARTENARIAT — IUS PRIV.','','Services : '+(services.join(', ')||'À définir'),'Rythme : '+frequency,'Durée : '+duration,'','Première base de discussion, sans engagement.'].join('\n'),[services,frequency,duration])

  useEffect(()=>{
    const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const ctx=gsap.context(()=>{
      gsap.utils.toArray('.cinema-section').forEach((section,index)=>{
        ScrollTrigger.create({trigger:section,start:'top center',end:'bottom center',onEnter:()=>setActive(index),onEnterBack:()=>setActive(index)})
        const image=section.querySelector('.photo-frame img')
        if(image && !reduce) gsap.fromTo(image,{scale:1.14,yPercent:-4,opacity:.62},{scale:1,yPercent:4,opacity:1,ease:'none',scrollTrigger:{trigger:section,start:'top bottom',end:'bottom top',scrub:1}})
        if(!reduce) gsap.fromTo(section.querySelectorAll('[data-reveal]'),{y:45,autoAlpha:0},{y:0,autoAlpha:1,duration:1,stagger:.1,ease:'power3.out',scrollTrigger:{trigger:section,start:'top 72%',once:true}})
      })
      if(!reduce) gsap.to('.hero-image img',{scale:1.08,ease:'none',scrollTrigger:{trigger:'#accueil',start:'top top',end:'bottom top',scrub:1}})
      ScrollTrigger.create({start:0,end:'max',onUpdate:s=>document.documentElement.style.setProperty('--progress',s.progress)})
    })
    return ()=>ctx.revert()
  },[])

  const startTour=()=>{
    if(tourStarted)return
    setTourStarted(true)
    const next=document.getElementById('qui')
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){next?.scrollIntoView();return}
    gsap.timeline({onComplete:()=>next?.scrollIntoView({behavior:'smooth'})})
      .set(curtain.current,{autoAlpha:1,clipPath:'circle(0% at 50% 50%)'})
      .to(curtain.current,{clipPath:'circle(150% at 50% 50%)',duration:1.1,ease:'power3.inOut'})
      .to(curtain.current,{autoAlpha:0,duration:.5,delay:.1})
  }
  const goTo=id=>{setMenuOpen(false);document.getElementById(id)?.scrollIntoView({behavior:'smooth'})}
  const toggle=name=>{setServices(s=>s.includes(name)?s.filter(x=>x!==name):[...s,name]);setSummaryVisible(false)}
  const copy=async()=>{try{await navigator.clipboard.writeText(summary);setCopied(true);setTimeout(()=>setCopied(false),1800)}catch{setCopied(false)}}

  return <div className="site-shell">
    <div className="progress-line" />
    <div ref={curtain} className="transition-curtain"><span>IUS PRIV. <b>—</b> LE MÉDIA DU DROIT</span></div>
    <header className="topbar">
      <a className="wordmark" href="#accueil"><span>IUS<span className="gold">.</span>PRIV</span><small>LE MÉDIA DU DROIT</small></a>
      <div className="topbar-right"><span className="topbar-index">YAOUNDÉ · CAMEROUN</span><button className="menu-button" onClick={()=>setMenuOpen(v=>!v)} aria-label="Ouvrir le menu">{menuOpen?<X/>:<Menu/>}<span>{menuOpen?'FERMER':'EXPLORER'}</span></button></div>
    </header>
    <div className={'menu-screen '+(menuOpen?'open':'')} aria-hidden={!menuOpen}>
      <div className="menu-screen-inner"><Kicker n="NAVIGATION">PARCOURIR LE SITE</Kicker>{sections.map((s,i)=><button key={s.id} onClick={()=>goTo(s.id)}><span>0{i+1}</span>{s.menu||s.titre}<ArrowUpRight/></button>)}</div>
      <span className="menu-signature">IUS PRIV. — LE MÉDIA DU DROIT</span>
    </div>

    <main>
      <section id="accueil" className="cinema-section hero">
        <Photo src={images.hero} alt="Architecture monumentale et colonnes d'un palais de justice" className="hero-image"/>
        <div className="hero-vignette"/>
        <div className="hero-copy">
          <Kicker n="01 / 09">DROIT · MÉDIAS · NOUVELLES PERSPECTIVES</Kicker>
          <h1><span>Le droit</span><em>en mouvement.</em></h1>
          <p>{clean(hero.texte)}. La communication au service des acteurs du droit.</p>
          <button className="gold-button" onClick={startTour}><span>Commencer la visite</span><ArrowDownRight/></button>
        </div>
        <div className="hero-caption"><span>UNE AUTRE FAÇON DE FAIRE CONNAÎTRE LE DROIT</span><span>01 — 09</span></div>
        <div className="hero-scroll"><span>SCROLL TO DISCOVER</span><i/></div>
      </section>

      <section id="qui" className="cinema-section about">
        <Photo src={images.about} alt="Bibliothèque juridique aux rayonnages monumentaux" className="about-photo"/>
        <div className="about-overlay"/>
        <div className="about-copy content-width">
          <Kicker n="02 / 09">QUI SOMMES-NOUS ?</Kicker>
          <h2 data-reveal>Le droit mérite<br/><em>d'être vu.</em></h2>
          <p data-reveal>{clean(about.texte)}</p>
          <div className="signature-line" data-reveal><span>IUS PRIV.</span><i/> <small>LE MÉDIA DU DROIT</small></div>
        </div>
        <span className="vertical-caption">CULTURE · SAVOIR · TRANSMISSION</span>
      </section>

      <section id="domaines" className="cinema-section domains">
        <div className="content-width">
          <div className="section-heading"><div><Kicker n="03 / 09">NOS DOMAINES D'INTERVENTION</Kicker><h2 data-reveal>Des idées.<br/><em>Des formes. De l'impact.</em></h2></div><p data-reveal>Quatre champs d'action complémentaires pour faire émerger les voix, les idées et les initiatives du monde juridique.</p></div>
          <div className="domain-cinema-grid">{domains.map((d,i)=>{const Icon=d.icon;return <article className="domain-cinema-card" key={d.title} data-reveal><Photo src={d.image} alt={d.title}/><div className="domain-card-content"><div className="domain-card-meta"><span>0{i+1}</span><Icon/></div><h3>{d.title}</h3><p>{d.detail}</p><span className="card-underline">EXPLORER <ArrowUpRight/></span></div></article>})}</div>
        </div>
      </section>

      <section id="vision" className="cinema-section vision">
        <Photo src={images.vision} alt="Ciel nocturne profond au-dessus d'un paysage" className="vision-photo"/>
        <div className="vision-overlay"/>
        <div className="content-width vision-inner"><Kicker n="04 / 09">NOTRE VISION & NOS AMBITIONS</Kicker><h2 data-reveal>Faire émerger<br/>la <em>visibilité.</em></h2><p className="vision-lead" data-reveal>{clean(vision.texte)}</p>
          <div className="vision-triad">{[['01','Rendre visible','Donner de l’écho au travail et aux initiatives des structures juridiques.'],['02','Créer du lien','Faire dialoguer les expertises, les institutions et leurs publics.'],['03','Faire évoluer','Explorer de nouveaux formats et de nouvelles manières de communiquer.']].map(([n,t,d])=><div key={n} data-reveal><span>{n}</span><h3>{t}</h3><p>{d}</p></div>)}</div>
        </div>
      </section>

      <section id="pourquoi" className="cinema-section why">
        <Photo src={images.why} alt="Paysage vaste et lumineux, horizon ouvert" className="why-photo"/>
        <div className="why-overlay"/>
        <div className="content-width why-inner"><Kicker n="05 / 09">POURQUOI DEVENIR PARTENAIRE ?</Kicker><h2 data-reveal>Une autre<br/>manière de <em>penser.</em></h2><p className="why-intro" data-reveal>Une collaboration fondée sur trois forces complémentaires.</p>
          <div className="why-points">{(why.liste||[]).map((item,i)=><div key={item} data-reveal><span>0{i+1}</span><h3>{item}</h3><ArrowUpRight/></div>)}</div>
        </div>
      </section>

      <section id="offre" className="cinema-section offer">
        <Photo src={images.offer} alt="Espace de travail contemporain et lumineux" className="offer-photo"/>
        <div className="offer-overlay"/>
        <div className="content-width offer-inner"><Kicker n="06 / 09">NOTRE OFFRE DE PARTENARIAT</Kicker><h2 data-reveal>Du premier échange<br/>à la <em>réalisation.</em></h2><div className="offer-timeline">{(offer.liste||[]).map((item,i)=><article key={item} data-reveal><span>0{i+1}</span><div><h3>{item}</h3><p>{['Échanger sur votre structure, vos besoins et vos priorités.','Construire un périmètre de collaboration adapté.','Produire les contenus et actions après votre validation.','Faire le point ensemble et ajuster si nécessaire.'][i]}</p></div></article>)}</div><p className="offer-foot">Le contenu, le calendrier et les conditions sont définis après échange.</p></div>
      </section>

      <section id="personnaliser" className="cinema-section customize">
        <div className="customize-backdrop"><Photo src={images.digital} alt="Création numérique et outils de communication"/></div>
        <div className="content-width customize-layout"><div className="customize-intro"><Kicker n="07 / 09">CONSTRUISONS ENSEMBLE</Kicker><h2 data-reveal>Votre projet.<br/><em>Votre formule.</em></h2><p data-reveal>{clean(customize.texte)} Personnalisez une première base de discussion.</p></div>
          <div className="configurator" data-reveal><div className="config-head"><span>CONFIGURATEUR DE PARTENARIAT</span><span>07 / 09</span></div><div className="config-section"><label>01 — SERVICES SOUHAITÉS</label><div className="service-list">{domains.map(d=><button key={d.title} className={services.includes(d.title)?'chosen':''} onClick={()=>toggle(d.title)}><i>{services.includes(d.title)&&<Check/>}</i>{d.title}</button>)}</div></div><div className="config-selects"><label>02 — RYTHME<select value={frequency} onChange={e=>{setFrequency(e.target.value);setSummaryVisible(false)}}>{['À définir ensemble','Ponctuel','Mensuel','Hebdomadaire','Selon les événements'].map(x=><option key={x}>{x}</option>)}</select><ChevronDown/></label><label>03 — DURÉE<select value={duration} onChange={e=>{setDuration(e.target.value);setSummaryVisible(false)}}>{['À définir ensemble','Une action ponctuelle','3 mois','6 mois','12 mois'].map(x=><option key={x}>{x}</option>)}</select><ChevronDown/></label></div><button className="config-submit" onClick={()=>setSummaryVisible(v=>!v)}>{summaryVisible?'Masquer le récapitulatif':'Composer mon récapitulatif'}<ArrowRight/></button>{summaryVisible&&<div className="config-summary"><p>{summary}</p><button onClick={copy}><Copy/>{copied?'Copié':'Copier'}</button></div>}<small>Configuration indicative, sans devis ni engagement contractuel.</small></div>
        </div>
      </section>

      <section id="partenaires" className="cinema-section partners">
        <div className="content-width partners-inner"><Kicker n="08 / 09">ÉCOSYSTÈME & COLLABORATIONS</Kicker><h2 data-reveal>Les rencontres<br/>qui <em>comptent.</em></h2><div className="partners-placeholder" data-reveal><span>08</span><p>Cette rubrique sera complétée ultérieurement.</p><small>PARTENAIRES & COLLABORATIONS</small></div></div>
      </section>

      <section id="contact" className="cinema-section contact">
        <Photo src={images.contact} alt="Horizon nocturne et lumière douce" className="contact-photo"/><div className="contact-overlay"/>
        <div className="content-width contact-inner"><Kicker n="09 / 09">OUVRONS LE DIALOGUE</Kicker><h2 data-reveal>Une idée<br/>à <em>partager ?</em></h2><p data-reveal>Faisons connaissance et imaginons la suite.</p><a className="contact-mail" href={'mailto:'+contact.email}><Mail/><span><small>ÉCRIVEZ-NOUS</small>{contact.email}</span><ArrowUpRight/></a><div className="contact-location"><MapPin/> {contact.localisation}</div></div>
        <footer className="footer"><a href="#accueil">IUS PRIV<span>.</span></a><span>LE MÉDIA DU DROIT</span><span>© {new Date().getFullYear()} IUS PRIV.</span></footer>
      </section>
    </main>
    <div className="section-counter"><span>0{active+1}</span><i/><span>09</span></div>
  </div>
}
