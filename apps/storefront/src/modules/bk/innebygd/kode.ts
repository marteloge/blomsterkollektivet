import { HOYDEMELDING } from "./adresser"

// KODEN bonden limer inn på sin egen nettside: rammen og et lite skript som gir rammen høyden widgeten melder
// (Hoydemaler). Skriptet godtar bare meldinger fra vår adresse, og bare for rammen meldingen kom fra. Står flere
// widgeter på samme side, finner hver sin egen ramme.

// Tekst i et HTML-attributt. Merket er bondens eget og kan ha « & » og anførselstegn.
const attributt = (tekst: string) =>
  tekst.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

export const lagKode = ({ url, tittel, hoyde }: { url: string; tittel: string; hoyde: number }) => {
  const opphav = new URL(url).origin
  return [
    `<iframe src="${attributt(url)}" title="${attributt(tittel)}" data-bk-innebygd loading="lazy" style="display:block;width:100%;max-width:760px;height:${hoyde}px;border:0"></iframe>`,
    `<script>addEventListener("message",function(e){if(e.origin!==${JSON.stringify(opphav)}||!e.data||e.data.type!==${JSON.stringify(HOYDEMELDING)})return;document.querySelectorAll("iframe[data-bk-innebygd]").forEach(function(f){if(f.contentWindow===e.source)f.style.height=e.data.hoyde+"px"})})</script>`,
  ].join("\n")
}
