"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

// TOPPEN PÅ BONDENS SIDER: logoen med merket «Bondens sider», lenkene til sidene for bonden, og veien ut.
// Lenken til siden man står på, er merket, så hun ser hvor hun er.

// «under» er sidene som hører til lenken uten å ligge under adressen dens. Oversikten over droppene er /bonde,
// og søknaden og oppsettet ligger på /bonde/dropp.
const LENKER = [
  { href: "/bonde", navn: "Dropp", under: "/bonde/dropp" },
  { href: "/bonde/sorter", navn: "Sorter", under: "/bonde/sorter" },
  { href: "/bonde/profil", navn: "Profil", under: "/bonde/profil" },
]

export default function Bondehode() {
  const sti = usePathname()
  return (
    <header className="bondehode">
      <div className="bredde bondehode-inn">
        <Link className="bondehode-logo" href="/bonde">
          Blomsterkollektivet
          <span className="bondehode-merke">Bondens sider</span>
        </Link>
        <nav className="bondehode-sider" aria-label="Bondens sider">
          {LENKER.map((lenke) => (
            <Link
              key={lenke.href}
              href={lenke.href}
              aria-current={sti === lenke.href || sti.startsWith(lenke.under) ? "page" : undefined}
            >
              {lenke.navn}
            </Link>
          ))}
        </nav>
        <nav className="bondehode-ut" aria-label="Ut av bondens sider">
          <Link href="/">Til butikken</Link>
          <Link href="/konto">Min side</Link>
        </nav>
      </div>
    </header>
  )
}
