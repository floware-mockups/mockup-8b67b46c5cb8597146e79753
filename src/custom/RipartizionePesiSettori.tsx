// @ts-nocheck
import { customTicker, customTimers } from "../customGuard.ts";
const __mk = customTicker("RipartizionePesiSettori");
const { setTimeout, setInterval, clearTimeout, clearInterval } = customTimers("RipartizionePesiSettori");
import { useEffect, useState } from "react";
import { Button, Card, TextInput, Badge, useTable, usePrototype, type SectionProps } from "../floware";

const settori = ["Amministrativo", "Tecnico", "Finanziario", "Polizia Locale"];

function numero(testo: string) {__mk();
  return Number(testo.replaceAll("%", "").replace(",", ".").trim());
}

export default function RipartizionePesiSettori({ pageId }: SectionProps) {__mk();
  const obiettivi = useTable("obiettivi");
  const valutazioni = useTable("valutazioni");
  const { notify } = usePrototype();
  const [bozze, setBozze] = useState<Record<string, string>>({});
  const visibile = pageId === "obiettivi" || pageId === "valutazioni";
  const io = obiettivi ? obiettivi.column("Obiettivo") : -1;
  const is = obiettivi ? obiettivi.column("Settore") : -1;
  const ip = obiettivi ? obiettivi.column("Peso") : -1;
  const vo = valutazioni ? valutazioni.column("Obiettivo") : -1;
  const vs = valutazioni ? valutazioni.column("Settore") : -1;
  const vp = valutazioni ? valutazioni.column("Peso") : -1;

  useEffect(() => {__mk();
    if (!visibile || !obiettivi || !valutazioni || io < 0 || is < 0 || ip < 0 || vo < 0 || vs < 0 || vp < 0) return;
    valutazioni.rows.forEach((riga, indice) => {__mk();
      const collegate = obiettivi.rows.filter((r) => (__mk(), r[io] === riga[vo] && r[is] === riga[vs]));
      const origine = collegate[0];
      if (collegate.length === 1 && origine && riga[vp] !== origine[ip]) {
        valutazioni.setCell(indice, vp, origine[ip]);
      }
    });
  }, [visibile, obiettivi, valutazioni, io, is, ip, vo, vs, vp]);

  if (!visibile) return null;
  if (!obiettivi || io < 0 || is < 0 || ip < 0) return <p>Servono le colonne Obiettivo, Settore e Peso nella pagina Obiettivi.</p>;

  const riepilogo = settori.map((settore) => {__mk();
    const righe = obiettivi.rows.map((r, indice) => ((__mk(), { r, indice }))).filter((x) => (__mk(), x.r[is] === settore));
    const totale = righe.reduce((somma, x) => {__mk();
      const peso = numero(x.r[ip]);
      return somma + (Number.isFinite(peso) ? peso : 0);
    }, 0);
    return { settore, righe, totale };
  });
  const totale = Math.round(riepilogo.reduce((somma, x) => (__mk(), somma + x.totale), 0) * 100) / 100;
  const anomali = obiettivi.rows.filter((r) => (__mk(), !settori.includes(r[is]) || r[ip].trim() === "" || !Number.isFinite(numero(r[ip])) || numero(r[ip]) < 0 || numero(r[ip]) > 100)).length;
  const formato = new Intl.NumberFormat("it-IT", { maximumFractionDigits: 2 });
  const stato = totale === 100 ? "Ripartizione completa" : totale < 100 ? "Mancano " + formato.format(100 - totale) + " punti percentuali" : "Superamento di " + formato.format(totale - 100) + " punti percentuali";

  const applica = (settore: string, testo: string) => {__mk();
    const valore = numero(testo);
    const gruppo = riepilogo.find((x) => (__mk(), x.settore === settore));
    if (!gruppo || !gruppo.righe.length || testo.trim() === "" || !Number.isFinite(valore) || valore < 0 || valore > 100) {
      notify("Indica un peso tra 0 e 100 per un settore con obiettivi.");
      return;
    }
    const pesi = gruppo.righe.map((x) => (__mk(), Math.max(0, Number.isFinite(numero(x.r[ip])) ? numero(x.r[ip]) : 0)));
    const somma = pesi.reduce((a, b) => (__mk(), a + b), 0);
    const centesimi = Math.round(valore * 100);
    let assegnati = 0;
    gruppo.righe.forEach((x, i) => {__mk();
      const quota = i === gruppo.righe.length - 1 ? centesimi - assegnati : Math.floor(centesimi * (somma > 0 ? pesi[i] / somma : 1 / gruppo.righe.length));
      assegnati += quota;
      obiettivi.setCell(x.indice, ip, String(quota / 100).replace(".", ",") + "%");
    });
    const nuove = { ...bozze };
    delete nuove[settore];
    setBozze(nuove);
    notify("Pesi ripartiti per il settore " + settore + ".");
  };

  return <Card title="Ripartizione dei pesi per settore">
    <div className="grid gap-4">
      <p className="text-sm text-(--mk-muted)">I pesi di riferimento sono quelli della pagina Obiettivi. Il totale richiesto è 100% tra i quattro settori. Applicando un totale di settore, i suoi obiettivi mantengono le proporzioni attuali; se i pesi sono tutti zero, la ripartizione è uniforme. Le modifiche restano in memoria.</p>
      <div><Badge tone={totale === 100 && anomali === 0 ? "primary" : "danger"}>Totale: {formato.format(totale)}% — {stato}</Badge></div>
      {anomali > 0 && <p className="text-sm text-(--mk-danger)">{anomali} obiettivi con settore non previsto o peso non valido: controllali nella pagina Obiettivi.</p>}
      <div className="grid gap-3 md:grid-cols-2">
        {riepilogo.map((gruppo) => {__mk();
          const settore = gruppo.settore;
          const testo = bozze[settore] ?? String(Math.round(gruppo.totale * 100) / 100);
          return <div key={settore} className="grid gap-2 rounded-lg border border-(--mk-border) p-3">
            <h3 className="font-semibold">{settore}</h3>
            <p className="text-sm">{gruppo.righe.length} obiettivi · Peso assegnato: {formato.format(gruppo.totale)}%</p>
            <TextInput label="Nuovo peso del settore (%)" value={testo} onChange={(valore) => {__mk(); const nuove = { ...bozze }; nuove[settore] = valore; setBozze(nuove); }} />
            <Button disabled={!gruppo.righe.length} onClick={() => (__mk(), applica(settore, testo))}>Applica e ripartisci</Button>
          </div>;
        })}
      </div>
      <p className="text-sm text-(--mk-muted)">Le Valutazioni ereditano il peso tramite Obiettivo e Settore. Per modificare il singolo peso usa la pagina Obiettivi; qui puoi modificare il totale del settore da entrambe le pagine.</p>
    </div>
  </Card>;
}
