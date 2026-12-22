import { defineRouteConfig } from "@medusajs/admin-sdk";
import {
  Button,
  Container,
  Heading,
  StatusBadge,
  Table,
  Text,
  Textarea,
  toast,
  usePrompt,
} from "@medusajs/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ReactNode, useState } from "react";
import { Link } from "react-router-dom";

// DROPP: her behandler administrator søknadene om dropp. Bonden søker og setter opp droppet i butikken,
// administrator godkjenner søknaden og legger ut droppet når bonden har sendt det til godkjenning.

type Soknadsstatus =
  | "soknad"
  | "avvist"
  | "utkast"
  | "til_godkjenning"
  | "lagt_ut"
  | "rettes"
  | "trukket";

type Handling =
  | "godkjenn"
  | "avvis"
  | "legg_ut"
  | "send_tilbake"
  | "be_om_retting";

// Det bonden skrev i søknaden. «forrige» er søknaden slik den var før hun rettet den.
type Soknadsfelt = {
  navn: string;
  sendes: string;
  sorter: { art: string; sort: string; antall?: number }[];
  prising: string | null;
  sending: string | null;
  pakking: string | null;
  innhold: string;
};

type Utkast = {
  navn: string;
  ingress: string;
  sendes: string;
  frist: string | null;
  enhet: number;
  frakt: number;
  tagger: string[];
  levering: string[];
  toppbilde: { url: string; speilet: boolean } | null;
  rabattrinn: { fra: number; prosent: number }[];
  varer: {
    art: string;
    sort: string;
    pris: number;
    antall: number;
    med_i_rabatt: boolean;
  }[];
  pakker: {
    navn: string;
    tekst: string;
    pris: number;
    innhold: { art: string; sort: string; antall: number }[];
  }[];
};

type AdminSoknad = {
  id: string;
  navn: string;
  innhold: string;
  sendes: string;
  // Sortene fra søknaden, og nøklene (art/sort) til dem som ikke er godkjent i plantebiblioteket ennå.
  sorter: { art: string; sort: string; antall: number }[];
  // Planen bonden skrev i søknaden. Tomt i søknader fra før feltene kom.
  prising: string | null;
  sending: string | null;
  pakking: string | null;
  venter: string[];
  status: Soknadsstatus;
  merknad: string | null;
  rettet_at: string | null;
  forrige: Soknadsfelt | null;
  utkast: Utkast | null;
  nokkel: string;
  dropp: string | null;
  created_at: string;
  updated_at: string;
  bonde: { id: string; handle: string; merke: string } | null;
  forhandsvisning: string | null;
  sortnavn: Record<string, string>;
};

const STATUS: Record<
  Soknadsstatus,
  { tekst: string; farge: "orange" | "green" | "red" | "grey" | "blue" }
> = {
  soknad: { tekst: "Søknad", farge: "orange" },
  avvist: { tekst: "Ikke godkjent", farge: "red" },
  utkast: { tekst: "Utkast hos bonden", farge: "grey" },
  til_godkjenning: { tekst: "Venter på godkjenning", farge: "blue" },
  lagt_ut: { tekst: "Lagt ut", farge: "green" },
  rettes: { tekst: "Bonden retter søknaden", farge: "grey" },
  trukket: { tekst: "Trukket av bonden", farge: "grey" },
};

// Handlingene som trenger en beskjed til bonden før de sendes.
const MED_BESKJED: Partial<Record<Handling, string>> = {
  avvis: "Hvorfor søknaden ikke blir godkjent",
  send_tilbake: "Hva bonden bør endre",
  be_om_retting: "Hva bonden skal rette i søknaden",
};

const FELTNAVN: Record<Exclude<keyof Soknadsfelt, "sorter">, string> = {
  navn: "Navn",
  sendes: "Sendes",
  prising: "Pris",
  sending: "Sending",
  pakking: "Pakking",
  innhold: "Mer fra bonden",
};

// Hva bonden endret da hun rettet søknaden: feltene som er annerledes, med det som sto der før.
function Endringer({ soknad }: { soknad: AdminSoknad }) {
  const forrige = soknad.forrige;
  if (!forrige) {
    return null;
  }
  const sortnavn = (sort: { art: string; sort: string }) =>
    soknad.sortnavn[`${sort.art}/${sort.sort}`] ?? `${sort.art}/${sort.sort}`;
  const somTekst = (sorter: { art: string; sort: string; antall?: number }[]) =>
    sorter
      .map((sort) =>
        sort.antall ? `${sortnavn(sort)} (${sort.antall})` : sortnavn(sort),
      )
      .join(", ") || "Ingen";
  const felt = (Object.keys(FELTNAVN) as (keyof typeof FELTNAVN)[]).filter(
    (navn) => (forrige[navn] ?? "") !== (soknad[navn] ?? ""),
  );
  const sorterFor = somTekst(forrige.sorter ?? []);
  const sorterNa = somTekst(soknad.sorter);

  return (
    <div className="flex flex-col gap-y-2 rounded-md border border-dashed p-3">
      <Text size="small" weight="plus">
        Endret av bonden
      </Text>
      {felt.length === 0 && sorterFor === sorterNa && (
        <Text size="small" className="text-ui-fg-subtle">
          Hun sendte søknaden på nytt uten å endre noe.
        </Text>
      )}
      {felt.map((navn) => (
        <Felt key={navn} navn={FELTNAVN[navn]}>
          Før: {forrige[navn] || "Tomt"}
        </Felt>
      ))}
      {sorterFor !== sorterNa && <Felt navn="Sortene">Før: {sorterFor}</Felt>}
    </div>
  );
}

const kr = (belop: number) => `${belop} kr`;

const dato = (verdi: string) => new Date(verdi).toLocaleDateString("nb-NO");

// Admin og API-et ligger på samme adresse, og nettleseren sender med innloggingen.
async function kall<T>(
  sti: string,
  metode = "GET",
  innhold?: unknown,
): Promise<T> {
  const svar = await fetch(sti, {
    method: metode,
    credentials: "include",
    headers: innhold ? { "content-type": "application/json" } : undefined,
    body: innhold ? JSON.stringify(innhold) : undefined,
  });
  const data = await svar.json().catch(() => ({}));
  if (!svar.ok) {
    throw new Error(data.message ?? `Noe gikk galt (${svar.status})`);
  }
  return data;
}

function Felt({ navn, children }: { navn: string; children: ReactNode }) {
  return (
    <div>
      <Text size="small" weight="plus">
        {navn}
      </Text>
      <Text size="small" className="text-ui-fg-subtle">
        {children}
      </Text>
    </div>
  );
}

function Oppsummering({
  soknad,
  utkast,
}: {
  soknad: AdminSoknad;
  utkast: Utkast;
}) {
  const sortnavn = (art: string, sort: string) =>
    soknad.sortnavn[`${art}/${sort}`] ?? `${art}/${sort}`;

  return (
    <div className="flex flex-col gap-y-4 border-t pt-4">
      <div className="flex items-start gap-x-4">
        {utkast.toppbilde && (
          <img
            src={utkast.toppbilde.url}
            alt=""
            className="h-24 w-24 rounded object-cover"
            style={
              utkast.toppbilde.speilet ? { transform: "scaleX(-1)" } : undefined
            }
          />
        )}
        <div>
          <Heading level="h3">{utkast.navn || "Uten navn"}</Heading>
          {utkast.ingress && <Text size="small">{utkast.ingress}</Text>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        <Felt navn="Sendes">{utkast.sendes || "Ikke satt"}</Felt>
        <Felt navn="Frist">{utkast.frist ? dato(utkast.frist) : "Ingen"}</Felt>
        <Felt navn="Salgsenhet">
          {utkast.enhet} {utkast.enhet === 1 ? "plugg" : "plugger"} av samme
          sort
        </Felt>
        <Felt navn="Frakt">{kr(utkast.frakt)} per bestilling</Felt>
        <Felt navn="Merkelapper">
          {utkast.tagger.length ? utkast.tagger.join(", ") : "Ingen"}
        </Felt>
        <Felt navn="Levering">
          {utkast.levering.length ? utkast.levering.join(", ") : "Ikke satt"}
        </Felt>
      </div>

      <div className="flex flex-col gap-y-2">
        <Text size="small" weight="plus">
          Sorter
        </Text>
        {utkast.varer.length === 0 ? (
          <Text size="small" className="text-ui-fg-subtle">
            Ingen sorter.
          </Text>
        ) : (
          <Table>
            <Table.Header>
              <Table.Row>
                <Table.HeaderCell>Sort</Table.HeaderCell>
                <Table.HeaderCell>Pris per plugg</Table.HeaderCell>
                <Table.HeaderCell>Antall</Table.HeaderCell>
                <Table.HeaderCell>Med i rabatten</Table.HeaderCell>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {utkast.varer.map((vare) => (
                <Table.Row key={`${vare.art}/${vare.sort}`}>
                  <Table.Cell>{sortnavn(vare.art, vare.sort)}</Table.Cell>
                  <Table.Cell>{kr(vare.pris)}</Table.Cell>
                  <Table.Cell>{vare.antall}</Table.Cell>
                  <Table.Cell>{vare.med_i_rabatt ? "Ja" : "Nei"}</Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        )}
      </div>

      <Felt navn="Rabatt">
        {utkast.rabattrinn.length
          ? utkast.rabattrinn
              .map((trinn) => `${trinn.prosent} % fra ${trinn.fra} plugger`)
              .join(", ")
          : "Ingen"}
      </Felt>

      <div className="flex flex-col gap-y-2">
        <Text size="small" weight="plus">
          Pakker
        </Text>
        {utkast.pakker.length === 0 && (
          <Text size="small" className="text-ui-fg-subtle">
            Ingen pakker.
          </Text>
        )}
        {utkast.pakker.map((pakke) => (
          <div key={pakke.navn}>
            <Text size="small">
              {pakke.navn} · {kr(pakke.pris)}
            </Text>
            {pakke.tekst && (
              <Text size="small" className="text-ui-fg-subtle">
                {pakke.tekst}
              </Text>
            )}
            <Text size="small" className="text-ui-fg-subtle">
              {pakke.innhold
                .map((del) => `${del.antall} ${sortnavn(del.art, del.sort)}`)
                .join(", ")}
            </Text>
          </div>
        ))}
      </div>

      {soknad.forhandsvisning && (
        <a
          href={soknad.forhandsvisning}
          target="_blank"
          rel="noreferrer"
          className="text-ui-fg-interactive txt-compact-small"
        >
          Åpne forhåndsvisningen
        </a>
      )}
    </div>
  );
}

function Soknadskort({ soknad }: { soknad: AdminSoknad }) {
  const klient = useQueryClient();
  const sporOm = usePrompt();
  // Handlingen som venter på en beskjed til bonden, og beskjeden.
  const [beskjedFor, setBeskjedFor] = useState<Handling | null>(null);
  const [merknad, setMerknad] = useState("");

  const endring = useMutation({
    mutationFn: (innhold: { handling: Handling; merknad?: string }) =>
      kall(`/admin/droppsoknader/${soknad.id}`, "POST", innhold),
    onSuccess: () => {
      setBeskjedFor(null);
      setMerknad("");
      return klient.invalidateQueries({ queryKey: ["droppsoknader"] });
    },
    onError: (feil: Error) => toast.error(feil.message),
  });

  const leggUt = async () => {
    // Å legge ut lager produkter og lager, og kan ikke angres herfra.
    const ja = await sporOm({
      title: "Legge ut droppet?",
      description:
        "Produktene og lageret lages nå. Det kan ikke angres herfra.",
      confirmText: "Legg ut droppet",
      cancelText: "Avbryt",
    });
    if (ja) {
      endring.mutate({ handling: "legg_ut" });
    }
  };

  const sendBeskjed = () => {
    if (!beskjedFor) {
      return;
    }
    const tekst = merknad.trim();
    endring.mutate({ handling: beskjedFor, merknad: tekst || undefined });
  };

  const status = STATUS[soknad.status];

  return (
    <Container className="flex flex-col gap-y-4">
      <div className="flex items-start justify-between gap-x-4">
        <div>
          <Heading level="h2">{soknad.navn}</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            {soknad.bonde?.merke ?? "Ukjent bonde"} · søkt{" "}
            {dato(soknad.created_at)} · endret {dato(soknad.updated_at)}
          </Text>
        </div>
        <StatusBadge color={status.farge}>{status.tekst}</StatusBadge>
      </div>

      {/* Når utkastet finnes, er det sortene der som gjelder. De står i tabellen under. */}
      {!soknad.utkast && soknad.sorter.length > 0 && (
        <Felt navn="Sortene i søknaden">
          {soknad.sorter
            .map((sort) => {
              const navn = soknad.sortnavn[`${sort.art}/${sort.sort}`] ?? `${sort.art}/${sort.sort}`;
              return sort.antall > 0 ? `${navn} (${sort.antall} plugger)` : navn;
            })
            .join(", ")}
        </Felt>
      )}
      <Felt navn="Sendes">{soknad.sendes}</Felt>
      {soknad.prising && <Felt navn="Pris">{soknad.prising}</Felt>}
      {soknad.sending && <Felt navn="Sending">{soknad.sending}</Felt>}
      {soknad.pakking && <Felt navn="Pakking">{soknad.pakking}</Felt>}
      {soknad.innhold && <Felt navn="Mer fra bonden">{soknad.innhold}</Felt>}
      {soknad.venter.length > 0 && (
        <Felt navn="Venter på godkjenning i plantebiblioteket">
          {soknad.venter.map((nokkel) => soknad.sortnavn[nokkel] ?? nokkel).join(", ")}. Droppet kan ikke legges ut
          før sortene er godkjent på siden{" "}
          <Link to="/plantebibliotek" className="text-ui-fg-interactive">
            Plantebibliotek
          </Link>
          .
        </Felt>
      )}
      {soknad.status === "soknad" && soknad.rettet_at ? (
        <>
          <Felt navn={`Rettet ${dato(soknad.rettet_at)}, etter beskjeden din`}>
            {soknad.merknad ?? ""}
          </Felt>
          <Endringer soknad={soknad} />
        </>
      ) : (
        soknad.merknad && (
          <Felt navn="Beskjed til bonden">{soknad.merknad}</Felt>
        )
      )}

      {soknad.status === "lagt_ut" && soknad.dropp && (
        <Felt navn="Adresse">/dropp/{soknad.dropp}</Felt>
      )}

      {soknad.status === "til_godkjenning" && soknad.utkast && (
        <Oppsummering soknad={soknad} utkast={soknad.utkast} />
      )}

      {beskjedFor ? (
        <div className="flex flex-col gap-y-2">
          <Textarea
            value={merknad}
            onChange={(e) => setMerknad(e.target.value)}
            placeholder={MED_BESKJED[beskjedFor]}
            aria-label="Beskjed til bonden"
          />
          <div className="flex gap-x-2">
            <Button
              size="small"
              disabled={endring.isPending}
              onClick={sendBeskjed}
            >
              Send
            </Button>
            <Button
              size="small"
              variant="secondary"
              disabled={endring.isPending}
              onClick={() => {
                setBeskjedFor(null);
                setMerknad("");
              }}
            >
              Avbryt
            </Button>
          </div>
        </div>
      ) : (
        <>
          {soknad.status === "soknad" && (
            <div className="flex gap-x-2">
              <Button
                size="small"
                disabled={endring.isPending}
                onClick={() => endring.mutate({ handling: "godkjenn" })}
              >
                Godkjenn søknaden
              </Button>
              <Button
                size="small"
                variant="secondary"
                disabled={endring.isPending}
                onClick={() => setBeskjedFor("be_om_retting")}
              >
                Be om endringer
              </Button>
              <Button
                size="small"
                variant="secondary"
                disabled={endring.isPending}
                onClick={() => setBeskjedFor("avvis")}
              >
                Avvis
              </Button>
            </div>
          )}
          {soknad.status === "til_godkjenning" && (
            <div className="flex gap-x-2">
              <Button
                size="small"
                disabled={endring.isPending}
                onClick={leggUt}
              >
                Legg ut droppet
              </Button>
              <Button
                size="small"
                variant="secondary"
                disabled={endring.isPending}
                onClick={() => setBeskjedFor("send_tilbake")}
              >
                Send tilbake til bonden
              </Button>
            </div>
          )}
        </>
      )}
    </Container>
  );
}

const Dropp = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ["droppsoknader"],
    queryFn: () => kall<{ soknader: AdminSoknad[] }>("/admin/droppsoknader"),
  });

  return (
    <div className="flex flex-col gap-y-3">
      <Container>
        <Heading>Dropp</Heading>
        <Text size="small" className="text-ui-fg-subtle">
          Søknadene og droppene som venter på deg, står først.
        </Text>
      </Container>
      {isLoading && <Text>Henter …</Text>}
      {error && <Text className="text-ui-fg-error">{error.message}</Text>}
      {data?.soknader.length === 0 && (
        <Text>Ingen har søkt om dropp ennå.</Text>
      )}
      {data?.soknader.map((soknad) => (
        <Soknadskort key={soknad.id} soknad={soknad} />
      ))}
    </div>
  );
};

export const config = defineRouteConfig({ label: "Dropp" });

export default Dropp;
