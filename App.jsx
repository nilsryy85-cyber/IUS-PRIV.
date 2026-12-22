import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Menu, X, Mail } from 'lucide-react'
import Scene from './Scene.jsx'
import { sections } from './content.js'

gsap.registerPlugin(ScrollTrigger)

export default function App() {
  const progress = useRef(0)
  const [ouvert, setOuvert] = useState(false)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const st = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => { progress.current = s.progress } })
    return () => st.kill()
  }, [])

  return (
    <>
      <div className="fixed inset-0" aria-hidden="true"><Scene progress={progress} /></div>
      <header className="fixed inset-x-0 top-0 z-20 flex justify-between p-4">
        <a href="#accueil" className="font-bold">IUS PRIV.</a>
        <button onClick={() => setOuvert(!ouvert)} aria-label="Menu" aria-expanded={ouvert}>{ouvert ? <X /> : <Menu />}</button>
      </header>
      {ouvert && (
        <nav className="fixed right-0 top-14 z-20 flex flex-col gap-3 bg-[#14224a] p-6">
          {sections.map((s) => <a key={s.id} href={'#' + s.id} onClick={() => setOuvert(false)}>{s.menu || s.titre}</a>)}
        </nav>
      )}
      <main className="relative z-10">
        {sections.map((s, i) => (
          <section key={s.id} id={s.id} className={`flex min-h-screen items-end p-6 md:items-center md:p-16 ${i % 2 ? 'justify-end' : ''}`}>
            <div className="max-w-md bg-[#0d142b]/80 p-6">
              {i === 0 ? <h1 className="text-6xl">{s.titre}</h1> : <h2 className="text-3xl">{s.titre}</h2>}
              {s.texte && <p className="mt-4 text-lg">{s.texte}</p>}
              {s.liste && <ul className="mt-4 list-disc space-y-2 pl-5">{s.liste.map((l) => <li key={l}>{l}</li>)}</ul>}
              {s.email && <p className="mt-4 flex gap-2"><Mail aria-hidden="true" />{s.email}</p>}
            </div>
          </section>
        ))}
      </main>
    </>
  )
}
