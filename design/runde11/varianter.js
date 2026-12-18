// Runde 11, 2026-12-16: tre forslag til logo, skrift, farger og innhold på samme landingsside.
// Fargene og skriftene står i stil.css under [data-v]. Her står det som er tekst og bilder.
// Bildene er plassholdere: arkivbilder fra Unsplash og pluggbilder laget i ChatGPT. Se design/assets/KILDER.md.
const VARIANTER = {
  a: {
    navn: "A",
    logo: "Blomsterkollektivet",
    logoStablet: "Blomster<br>kollektivet",
    skrift: "Instrument Serif og Manrope",
    h1: "Planter og blomster fra blomsterbønder",
    bilde: "bukett-hand.jpg",
    alt: "En hånd som holder en bukett sommerblomster",
  },
  b: {
    navn: "B",
    logo: "blomsterkollektivet",
    logoStablet: "blomster<br>kollektivet",
    skrift: "Host Grotesk",
    h1: "Én butikk for planter fra mange blomsterbønder",
  },
  c: {
    navn: "C",
    logo: "Blomster<br>kollektivet",
    logoStablet: "Blomster<br>kollektivet",
    skrift: "Hedvig Letters Serif og Hedvig Letters Sans",
    h1: "Pluggplanter og blomster, rett fra bonden",
    bilde: "scabiosa-eng.jpg",
    alt: "Skabiosa i blomst i et bed",
  },
};
const FONTLENKE = "https://fonts.googleapis.com/css2?family=Hedvig+Letters+Sans&family=Hedvig+Letters+Serif:opsz@12..24&family=Host+Grotesk:wght@300..800&family=Instrument+Serif:ital@0;1&family=Manrope:wght@400;500;600;700&display=swap";
