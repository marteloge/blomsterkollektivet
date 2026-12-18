# Blåtrykk

Legg mappen blaatrykk i public/. Bruk med-saks for den første tegningen eller uten-saks for løvemunn og matrem. Hver del er en transparent SVG med fylte konturer. Inline SVG arver color via currentColor. Med eksterne filer bruker du CSS-masker som under.

Legg dette i en beholder med position: relative og overflow: hidden, bak innholdet.

~~~tsx
<div className="blomster" aria-hidden="true">
  <span className="venstre" />
  <span className="topp" />
  <span className="hoyre" />
</div>
~~~

~~~css
.blomster {
  position: absolute;
  inset: 0;
  pointer-events: none;
  color: var(--blekk, #1546bd);
}
.blomster span {
  position: absolute;
  background: currentColor;
  -webkit-mask: var(--motiv) no-repeat center / contain;
  mask: var(--motiv) no-repeat center / contain;
}
.blomster .venstre {
  --motiv: url('/blaatrykk/med-saks/venstre.svg');
  left: 0; bottom: 0; width: 32%; aspect-ratio: 534/852;
}
.blomster .topp {
  --motiv: url('/blaatrykk/med-saks/topp.svg');
  left: 26%; top: 0; width: 27%; aspect-ratio: 449/184;
}
.blomster .hoyre {
  --motiv: url('/blaatrykk/med-saks/hoyre.svg');
  right: 0; bottom: 0; width: 38%; aspect-ratio: 632/844;
}
@media (max-width: 700px) {
  .blomster .topp { display: none; }
  .blomster .venstre { width: 41%; }
  .blomster .hoyre { width: 47%; }
}
~~~

Sett bakgrunnsfarge på selve beholderen. For den andre varianten bytter du med-saks til uten-saks og bruker aspect-ratio 535/852, 450/184 og 645/846. Tilpass plasseringen til din tekst og skjermstørrelse. Motivene er vektorisert fra PNG, slik at små detaljer kan avvike. Tegningene går ut i kanten på originalen.
