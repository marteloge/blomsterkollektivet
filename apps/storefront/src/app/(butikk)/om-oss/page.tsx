import { hentBonder } from "@lib/bk/api"
import { NETTSTED, sidedata } from "@lib/bk/nettsted"
import Brodsmuler from "@modules/bk/bibliotek/brodsmuler"
import { utsnitt } from "@modules/bk/felles/bondemerke"
import Bunn from "@modules/bk/felles/bunn"
import Hode from "@modules/bk/felles/hode"
import KommerKort from "@modules/bk/felles/kommer-kort"
import { Metadata } from "next"
import Link from "next/link"
import "styles/bibliotek.css"
import "styles/kommer.css"

// «Om oss»: hva Blomsterkollektivet er, hva som kommer, og bøndene som selger her. Ingen navngitte personer, bare bøndene slik de står i butikken.
export const metadata: Metadata = sidedata({
  tittel: "Om oss",
  beskrivelse: "Blomsterkollektivet er en felles nettbutikk der blomsterbønder selger selv, under sitt eget navn.",
  sti: "/om-oss",
  bilde: null,
})

export default async function OmOss() {
  const bonder = await hentBonder()

  return (
    <>
      <Hode />
      <main className="bredde om-oss">
        <Brodsmuler
          ledd={[
            { navn: NETTSTED, sti: "/" },
            { navn: "Om oss", sti: "/om-oss" },
          ]}
        />
        <h1>Om Blomsterkollektivet</h1>
        <p className="inn">En felles nettbutikk der blomsterbønder selger selv, under sitt eget navn. Du finner dem samlet her.</p>

        <section className="kommer">
          <h2>Dette kommer</h2>
          <p className="under">Blomsterbøndene selger selv, under sitt eget navn. Alt kommer i løpet av 2027.</p>
          <KommerKort />
        </section>

        {bonder.length > 0 && (
          <section className="del">
            <h2>Bøndene</h2>
            <ul className="bonder">
              {bonder.map((bonde) => (
                <li key={bonde.handle}>
                  <Link href={`/bonder/${bonde.handle}`}>
                    {bonde.bilde && (
                      <span className="portrett">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={bonde.bilde} alt="" style={utsnitt(bonde)} />
                      </span>
                    )}
                    <span>
                      <b>{bonde.merke}</b>
                      <span className="hvor">
                        {bonde.navn}, {bonde.sted}
                      </span>
                      {bonde.omtale && <p>{bonde.omtale}</p>}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="del">
          <h2>Driver du med blomster?</h2>
          <p>
            Blomsterkollektivet er laget for flere enn oss. Du selger under ditt eget navn, og kundene finner alt på ett
            sted.
          </p>
          {/* Hva bonden kan selge når, står her og ikke under kortene: det er henne det gjelder. */}
          <dl className="plan">
            <div>
              <dt>I 2027</dt>
              <dd>Salg av pluggplanter, snittblomster, selvplukk og kurs.</dd>
            </div>
            <div>
              <dt>Senere</dt>
              <dd>Egen nettside gjennom Blomsterkollektivet, og hjelp med betaling og frakt av snittblomster.</dd>
            </div>
          </dl>
          <Link className="knapp" href="/konto/bli-bonde">
            Søk om å bli bonde
          </Link>
        </section>

        <section className="del">
          <h2>Få beskjed når noe åpner</h2>
          <p>Nyhetsbrevet sier fra når et dropp åpner, og når det kommer noe nytt.</p>
          <Link className="knapp" href="/#nyhetsbrev">
            Meld deg på nyhetsbrevet
          </Link>
        </section>
      </main>
      <Bunn />
    </>
  )
}
