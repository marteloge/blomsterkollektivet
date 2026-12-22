"use client"

import { Bilde, OPPSETT, Topp } from "@lib/bk/bondeside-typer"
import { BILDETYPER } from "@modules/bk/bonde/last-opp-bilde"
import Link from "next/link"
import { useTranslations } from "next-intl"
import { ChangeEvent, useState } from "react"
import { Bildefelt, Bryter, Felt, useVerktoy } from "./felter"

// TOPPEN: oppsettet (bue, bredt bilde eller logo), tittelen og stedet under navnet, ingressen, bildene til oppsettet,
// stempelet med initialene og de runde snarveiene rett under. Navnet og lenkene kommer fra profilen.

type Props = {
  verdi: Topp
  sett: (verdi: Topp) => void
  merke: string
  album: string[]
}

type Bildested = "bilde" | "lapp"

// Et liggende bilde i toppen passer bedre i oppsettet Bredt bilde.
const liggende = (fil: string) => {
  const { promise, resolve } = Promise.withResolvers<boolean>()
  const bilde = new Image()
  bilde.onload = () => resolve(bilde.naturalWidth > bilde.naturalHeight * 1.25)
  bilde.onerror = () => resolve(false)
  bilde.src = fil
  return promise
}

export default function RedigerTopp({ verdi, sett, merke, album }: Props) {
  const t = useTranslations("admin.siden.topp")
  const { lastOpp } = useVerktoy()
  const [forslag, settForslag] = useState<{ fil: string; sted: Bildested; forrige: Bilde | null } | null>(null)
  const [lasterLogo, settLasterLogo] = useState(false)
  const titler = Object.values(t.raw("titler") as Record<string, string>)
  const by = verdi.sted.split(",").pop()?.trim() ?? ""

  const settBilde = (sted: Bildested) => async (bilde: Bilde | null) => {
    const forrige = verdi[sted]
    sett({ ...verdi, [sted]: bilde })
    if (bilde && bilde.fil !== forrige?.fil && verdi.oppsett !== "bredt" && (await liggende(bilde.fil))) {
      settForslag({ fil: bilde.fil, sted, forrige })
    }
  }

  const lastOppLogo = async (e: ChangeEvent<HTMLInputElement>) => {
    const fil = e.target.files?.[0]
    e.target.value = ""
    if (!fil) {
      return
    }
    settLasterLogo(true)
    const url = await lastOpp(fil)
    settLasterLogo(false)
    if (url) {
      sett({ ...verdi, logo: url })
    }
  }

  const initialer = (
    <Felt
      etikett={t("initialer")}
      verdi={verdi.initialer}
      sett={(initialer) => sett({ ...verdi, initialer })}
      maks={4}
      hjelp={verdi.oppsett === "logo" ? t("initialerLogo") : t("initialerHjelp")}
    />
  )

  const snarveier: [string, string][] = [
    ["dropp", t("snarvei.dropp")],
    ["skjer", t("snarvei.skjer")],
    ...album.map((navn): [string, string] => [`album:${navn}`, navn]),
    ["besok", t("snarvei.besok")],
    ["blomstene", t("snarvei.blomstene")],
  ]

  return (
    <>
      <div className="gruppe">
        <h3>{t("oppsett")}</h3>
        <div className="oppsett" role="radiogroup" aria-label={t("oppsettEtikett")}>
          {OPPSETT.map((oppsett) => (
            <label className="oppsettkort" key={oppsett}>
              <input
                type="radio"
                name="siden-oppsett"
                value={oppsett}
                checked={verdi.oppsett === oppsett}
                onChange={() => {
                  settForslag(null)
                  sett({ ...verdi, oppsett })
                }}
              />
              <span className={`mini mini-${oppsett}`} aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
                <i />
              </span>
              <b>{t(`oppsettene.${oppsett}.navn`)}</b>
              <small>{t(`oppsettene.${oppsett}.nar`)}</small>
            </label>
          ))}
        </div>
        {forslag ? (
          <div className="forslag" role="status">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={forslag.fil} alt="" />
            <div>
              <b>{t("forslag.bredt")}</b> {t("forslag.sporsmal")}
              <div className="knapperad">
                <button
                  type="button"
                  className="knapp"
                  onClick={() => {
                    // Det liggende bildet blir det brede bildet, og der det sto, kommer bildet som var der før.
                    sett({
                      ...verdi,
                      [forslag.sted]: forslag.forrige,
                      oppsett: "bredt",
                      bredt: { fil: forslag.fil, fokus: [50, 50] },
                    })
                    settForslag(null)
                  }}
                >
                  {t("forslag.ja")}
                </button>
                <button type="button" className="lenkeknapp" onClick={() => settForslag(null)}>
                  {t("forslag.nei")}
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <div className="gruppe">
        <h3>{t("navnOgTekst")}</h3>
        <Felt etikett={t("navn")} verdi={merke} hjelp={t("navnHjelp")} />
        <Felt
          etikett={t("tittel")}
          verdi={verdi.tittel}
          sett={(tittel) => sett({ ...verdi, tittel })}
          maks={40}
          plass={titler[0]}
        />
        <div className="brikker forslagsknapper" role="group" aria-label={t("tittelforslag")}>
          {titler.map((tittel) => (
            <button
              type="button"
              className="brikke"
              key={tittel}
              aria-pressed={verdi.tittel === tittel}
              onClick={() => sett({ ...verdi, tittel })}
            >
              {tittel}
            </button>
          ))}
        </div>
        <Felt
          etikett={t("sted")}
          verdi={verdi.sted}
          sett={(sted) => sett({ ...verdi, sted })}
          maks={80}
          plass={t("stedPlass")}
        />
        <p className="merknad">
          {t("sokelinje", {
            linje: [merke, verdi.tittel.trim().toLowerCase()].filter(Boolean).join(", ") + (by ? ` ${t("i")} ${by}` : ""),
          })}
        </p>
        <Felt
          etikett={t("ingress")}
          verdi={verdi.ingress}
          sett={(ingress) => sett({ ...verdi, ingress })}
          maks={220}
          rader={4}
          hjelp={t("ingressHjelp")}
        />
      </div>

      <div className="gruppe">
        <h3>{t("bildene")}</h3>
        {verdi.oppsett === "bue" ? (
          <>
            <Bildefelt etikett={t("portrett")} bilde={verdi.bilde} sett={settBilde("bilde")} form="bue" hjelp={t("portrettBue")} />
            <Bildefelt
              etikett={t("lapp")}
              bilde={verdi.lapp}
              sett={settBilde("lapp")}
              form="lapp"
              hjelp={t("lappHjelp")}
              kanFjerne
            />
          </>
        ) : null}
        {verdi.oppsett === "bredt" ? (
          <>
            <Bildefelt
              etikett={t("bredt")}
              bilde={verdi.bredt}
              sett={(bredt) => sett({ ...verdi, bredt })}
              form="bred"
              hjelp={t("bredtHjelp")}
            />
            <Bildefelt etikett={t("portrett")} bilde={verdi.bilde} sett={(bilde) => sett({ ...verdi, bilde })} form="rund" hjelp={t("portrettRund")} />
          </>
        ) : null}
        {verdi.oppsett === "logo" ? (
          <>
            <div className="felt">
              <span className="etikett">{t("logo")}</span>
              <div className="logofelt">
                <span className="logoprove">
                  {verdi.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={verdi.logo} alt={t("logoAlt")} />
                  ) : (
                    <b>{verdi.initialer}</b>
                  )}
                </span>
                <div>
                  <input
                    type="file"
                    id="siden-logofil"
                    className="filinn"
                    accept={BILDETYPER.join(",")}
                    aria-describedby="siden-logohjelp"
                    onChange={lastOppLogo}
                    disabled={lasterLogo}
                  />
                  <label htmlFor="siden-logofil" className="knapp kontur liten">
                    {lasterLogo ? t("laster") : verdi.logo ? t("byttLogo") : t("lastOppLogo")}
                  </label>
                  <p className="hjelp" id="siden-logohjelp">
                    {t("logoHjelp")}
                  </p>
                  {verdi.logo ? (
                    <button type="button" className="lenkeknapp dus" onClick={() => sett({ ...verdi, logo: null })}>
                      {t("fjernLogo")}
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
            {[0, 1, 2].map((i) => (
              <Bildefelt
                key={i}
                etikett={t("bilder3", { nummer: i + 1 })}
                bilde={verdi.bilder3[i] ?? null}
                sett={(bilde) => {
                  const bilder3 = [0, 1, 2].map((j) => (j === i ? bilde : (verdi.bilder3[j] ?? null)))
                  sett({ ...verdi, bilder3: bilder3.filter((b): b is Bilde => !!b) })
                }}
                form="firkant"
                kanFjerne
              />
            ))}
          </>
        ) : null}
        <div className="kort tilbudtopp">
          <b>
            {t("stempel")}
            <small>{t("stempelHjelp")}</small>
          </b>
          <Bryter pa={verdi.stempel} etikett={t("stempel")} onClick={() => sett({ ...verdi, stempel: !verdi.stempel })} />
        </div>
        {verdi.stempel || verdi.oppsett === "logo" ? initialer : null}
      </div>

      <div className="gruppe">
        <h3>{t("lenker")}</h3>
        <p className="hjelp">
          {t("lenkerHjelp")}{" "}
          <Link className="lenke" href="/admin/profil">
            {t("tilProfil")}
          </Link>
        </p>
      </div>

      <fieldset className="gruppe">
        <legend className="smatittel">{t("snarveier")}</legend>
        <p className="hjelp">{t("snarveierHjelp")}</p>
        <div className="kryssrutenett">
          {snarveier.map(([nokkel, navn]) => (
            <label className="kryss" key={nokkel}>
              <input
                type="checkbox"
                checked={verdi.snarveier[nokkel] !== false}
                onChange={(e) => sett({ ...verdi, snarveier: { ...verdi.snarveier, [nokkel]: e.target.checked } })}
              />
              {navn}
            </label>
          ))}
        </div>
      </fieldset>
    </>
  )
}
