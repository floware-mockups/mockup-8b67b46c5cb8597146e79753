// @ts-nocheck
import { customTicker, customTimers } from "../customGuard.ts";
const __mk = customTicker("RiepilogoFasiObiettivi");
const { setTimeout, setInterval, clearTimeout, clearInterval } = customTimers("RiepilogoFasiObiettivi");
import { useState } from "react";
import { Button, Card, Badge, Select, TextInput, Field, useTable, usePrototype, type SectionProps } from "../floware";

const settori = ["Amministrativo", "Tecnico", "Finanziario", "Polizia Locale"];
function numero(t: string) {__mk(); return t.trim() === "" ? NaN : Number(t.replace(",", ".")); }

export default function RiepilogoFasiObiettivi({ pageId }: SectionProps) {__mk();
  const o = useTable("obiettivi");
  const f = useTable("fasi");
  const m = useTable("monitoraggi");
  const v = useTable("valutazioni");
  const { navigate, openDetail, notify } = usePrototype();
  const [scelta, setScelta] = useState("");
  const [anno, setAnno] = useState("2025");
  if (!["obiettivi", "monitoraggi", "valutazioni"].includes(pageId)) return null;
  if (!o || !f || !m || !v) return <p>Dati collegati non disponibili.</p>;
  const on = o.column("Obiettivo"), os = o.column("Settore"), oc = o.column("Categoria");
  const fn = f.column("Obiettivo"), fs = f.column("Settore"), ff = f.column("Fase"), fa = f.column("Anno"), fp = f.column("Sottopunteggio (%)"), fw = f.column("Peso fase");
  const mn = m.column("Obiettivo"), ms = m.column("Settore"), md = m.column("Data"), ma = m.column("Avanzamento");
  const vn = v.column("Obiettivo"), vs = v.column("Settore"), va = v.column("Anno");
  if ([on, os, oc, fn, fs, ff, fa, fp, fw, mn, ms, md, ma, vn, vs, va].some((i) => (__mk(), i < 0))) return <p>Mancano colonne necessarie ai collegamenti.</p>;
  const opzioni = o.rows.map((r) => (__mk(), r[on] + " · " + r[os]));
  const selezione = opzioni.includes(scelta) ? scelta : (opzioni[0] ?? "");
  const indice = opzioni.indexOf(selezione);
  const riga = o.rows[indice];
  if (!riga) return <p>Nessun obiettivo disponibile.</p>;
  const nome = riga[on], settore = riga[os];
  const fasi = f.rows.map((r, i) => ((__mk(), { r, i }))).filter((x) => (__mk(), x.r[fn] === nome && x.r[fs] === settore && x.r[fa] === anno));
  const valide = fasi.length > 0 && fasi.every((x) => (__mk(), Number.isFinite(numero(x.r[fp])) && numero(x.r[fp]) >= 0 && numero(x.r[fp]) <= 100 && Number.isFinite(numero(x.r[fw])) && numero(x.r[fw]) > 0));
  const peso = fasi.reduce((s, x) => (__mk(), s + numero(x.r[fw])), 0);
  const totale = valide ? Math.round(fasi.reduce((s, x) => (__mk(), s + numero(x.r[fp]) * numero(x.r[fw])), 0) / peso * 100) / 100 : 0;
  const univoco = o.rows.filter((r) => (__mk(), r[on] === nome && r[os] === settore)).length === 1;
  const orfane = f.rows.filter((r) => (__mk(), !o.rows.some((x) => (__mk(), x[on] === r[fn] && x[os] === r[fs])))).length;
  const annuali = v.rows.map((r, i) => ((__mk(), { r, i }))).filter((x) => (__mk(), x.r[vn] === nome && x.r[vs] === settore && x.r[va] === anno));
  const monitoraggi = m.rows.map((r, i) => ((__mk(), { r, i }))).filter((x) => (__mk(), x.r[mn] === nome && x.r[ms] === settore && (x.r[md].endsWith("/" + anno) || x.r[md].startsWith(anno + "-"))));
  const formato = new Intl.NumberFormat("it-IT", { maximumFractionDigits: 2 });
  return <Card title="Obiettivi di settore e fasi annuali">
    <div className="grid gap-3">
      <p className="text-sm text-(--mk-muted)">Solo la categoria Settore concorre al minimo di tre obiettivi distinti. Le altre categorie restano aggiuntive e separate.</p>
      <div className="flex flex-wrap gap-2">{settori.map((s) => {__mk();
        const n = new Set(o.rows.filter((r) => (__mk(), r[os] === s && r[oc] === "Settore" && r[on].trim() !== "")).map((r) => (__mk(), r[on]))).size;
        return <Badge key={s} tone={n >= 3 ? "primary" : "danger"}>{s}: {n}/3 minimi</Badge>;
      })}</div>
      {orfane > 0 && <p className="text-(--mk-danger)">{orfane} fasi senza obiettivo collegato: correggere Obiettivo e Settore.</p>}
      <Select label="Obiettivo e settore" value={selezione} options={opzioni} onChange={setScelta} />
      <TextInput label="Anno di monitoraggio e valutazione" value={anno} onChange={setAnno} />
      <p>Categoria: {riga[oc]} · Collegamento: Obiettivo + Settore; le fasi sono filtrate anche per anno.</p>
      {!univoco && <p className="text-(--mk-danger)">Collegamento ambiguo: esistono obiettivi duplicati. Aggiornamento bloccato.</p>}
      {fasi.map((x) => (__mk(), <Field key={x.i} label={x.r[ff]}>{x.r[fp]}% · Peso relativo: {x.r[fw]}</Field>))}
      {valide ? <Badge tone="primary">Avanzamento: {formato.format(totale)}%</Badge> : <p className="text-(--mk-danger)">Aggiungere fasi o correggere sottopunteggi e pesi per calcolare l’avanzamento.</p>}
      <p className="text-sm text-(--mk-muted)">Media ponderata = somma di sottopunteggio × peso fase / somma dei pesi. I pesi delle fasi non modificano il peso annuale dell’obiettivo. Configura le fasi nella pagina dedicata; i dati restano in memoria.</p>
      <Button variant="secondary" onClick={() => (__mk(), navigate("fasi"))}>Configura le fasi</Button>
      <Button disabled={!valide || !univoco || monitoraggi.length === 0} onClick={() => {__mk();
        const testo = String(totale).replace(".", ",") + "%";
        for (const x of monitoraggi) {__mk();m.setCell(x.i, ma, testo);}
        notify("Avanzamento aggiornato nei monitoraggi dell’anno selezionato.");
      }}>Aggiorna i monitoraggi dell’anno</Button>
      <p className="text-sm text-(--mk-muted)">Il calcolo rappresenta la situazione corrente delle fasi dell’anno, non una fotografia storica. Le valutazioni mostrano qui gli stessi sottopunteggi, senza sostituire il risultato descrittivo o assegnare automaticamente l’esito.</p>
      {annuali.map((x) => (__mk(), <Button key={x.i} variant="link" onClick={() => (__mk(), openDetail("valutazioni", x.i))}>Apri valutazione {anno}</Button>))}
      {annuali.length === 0 && <p>Nessuna valutazione collegata per questo anno.</p>}
    </div>
  </Card>;
}
