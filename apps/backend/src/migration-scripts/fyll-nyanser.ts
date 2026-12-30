// Sortene som fantes før nyansene kom (Marte 2026-12-30), får nyanser ut fra fargeteksten. «medusa db:migrate»
// kjører dette én gang, også på tjeneren når Medusa starter, etter at migreringen har lagt til kolonnen.
// Selve arbeidet og regelen står i src/scripts/fyll-nyanser.ts, som også kan kjøres for hånd.
export { default } from "../scripts/fyll-nyanser"
