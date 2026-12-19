// Strukturerte data (schema.org) for søkemotorer og svarmotorer, skrevet i HTML-en fra serveren.
// Brukes i plantebiblioteket og på forsiden.
// Tekstene kommer fra databasen. «<» skrives som \u003c, så en tekst med «</script>» ikke kan avslutte skriptet.
export default function StrukturertData({ data }: { data: Record<string, unknown> }) {
  const json = JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c")
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}
