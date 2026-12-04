// @ts-nocheck
import { customTicker, customTimers } from "../customGuard.ts";
const __mk = customTicker("RipartizionePesiSettori");
const { setTimeout, setInterval, clearTimeout, clearInterval } = customTimers("RipartizionePesiSettori");
import { useEffect, useState } from "react";
import { Button, Card, TextInput, Badge, useTable, usePrototype, type SectionProps } from "../floware";

function numero(t: string) {__mk(); const s = t.replaceAll("%", "").replace(",", ".").trim(); return s === "" ? Number.NaN : Number(s); }
function testo(n: number) {__mk(); return String(n).replace(".", ","); }

export default function RipartizionePesiSettori({ pageId }: SectionProps) {__mk();
 const o = useTable("obiettivi"), m = useTable("monitoraggi"), v = useTable("valutazioni"), p = useTable("pesi-settori");
 const { notify } = usePrototype();
 const [bozze, setBozze] = useState<Record<string,string>>({});
 const [anno, setAnno] = useState("2025");
 const visibile = ["obiettivi", "monitoraggi", "valutazioni"].includes(pageId);
 const on = o ? o.column("Obiettivo") : -1, os = o ? o.column("Settore") : -1, ow = o ? o.column("Peso") : -1;
 const vn = v ? v.column("Obiettivo") : -1, vs = v ? v.column("Settore") : -1, vw = v ? v.column("Peso") : -1;
 useEffect(() => {__mk();
  if (!visibile || !o || !v || [on,os,ow,vn,vs,vw].some(i => (__mk(), i < 0))) return;
  v.rows.forEach((r,i) => {__mk();
   const origini = o.rows.filter(x => (__mk(), x[on] === r[vn] && x[os] === r[vs]));
   const origine = origini[0];
   if (origini.length === 1 && origine && origine[ow] !== r[vw]) v.setCell(i,vw,origine[ow]);
  });
 }, [visibile,o,v,on,os,ow,vn,vs,vw]);
 if (!visibile) return null;
 if (!o || !m || !v || !p || [on,os,ow].some(i => (__mk(), i < 0))) return <p>Dati dei pesi non disponibili.</p>;
 const ps = p.column("Settore"), pw = p.column("Peso complessivo");
 const fonte = pageId === "valutazioni" ? v : m;
 const rn = fonte.column("Obiettivo"), rs = fonte.column("Settore"), rr = fonte.column(pageId === "valutazioni" ? "Risultato" : "Avanzamento"), ra = fonte.column(pageId === "valutazioni" ? "Anno" : "Data");
 if ([ps,pw,rn,rs,rr,ra].some(i => (__mk(), i < 0))) return <p>Mancano colonne necessarie al riepilogo.</p>;
 const formato = new Intl.NumberFormat("it-IT", {maximumFractionDigits:2});
 const scrivi = (chiave: string, valore: string) => {__mk(); const nuove = {...bozze}; nuove[chiave] = valore; setBozze(nuove); };
 const settori = [...new Set(o.rows.map(r => (__mk(), r[os])))];
 return <Card title="Ripartizione dei pesi per settore"><div className="grid gap-4">
 <p>Ogni settore vale autonomamente 100%. Nessun punteggio viene sommato o confrontato con altri settori. Il peso complessivo è un monte di unità interno, non un peso tra settori.</p>
 <TextInput label="Anno dei risultati" value={anno} onChange={setAnno} />
 <p className="text-sm text-(--mk-muted)">{pageId === "valutazioni" ? "Fonte: Risultato delle Valutazioni." : "Fonte: Avanzamento dei Monitoraggi, anche nel riepilogo Obiettivi."} Usa percentuali da 0 a 100. Risultati mancanti o collegamenti multipli bloccano il punteggio, salvo obiettivi con peso zero.</p>
 {settori.map(settore => {__mk();
  const righe = o.rows.map((r,i) => ((__mk(), {r,i}))).filter(x => (__mk(), x.r[os] === settore));
  const configurazioni = p.rows.map((r,i) => ((__mk(), {r,i}))).filter(x => (__mk(), x.r[ps] === settore));
  const conf = configurazioni[0];
  const budget = conf ? numero(conf.r[pw]) : Number.NaN;
  const totale = righe.reduce((s,x) => (__mk(), s + numero(x.r[ow])),0);
  let mancanti = 0;
  let punti = 0;
  const quote = righe.map(x => {__mk();
   const peso = numero(x.r[ow]);
   const risultati = fonte.rows.filter(r => (__mk(), r[rn] === x.r[on] && r[rs] === settore && (pageId === "valutazioni" ? r[ra] === anno : r[ra].endsWith("/" + anno) || r[ra].startsWith(anno + "-"))));
   const risultato = risultati[0];
   const valore = risultato ? numero(risultato[rr]) : Number.NaN;
   const valido = risultati.length === 1 && Number.isFinite(valore) && valore >= 0 && valore <= 100;
   if (peso > 0 && !valido) mancanti += 1;
   if (valido) punti += peso * valore;
   return { ...x, peso, valido, valore };
  });
  const normalizzato = quote.every(x => (__mk(), Number.isFinite(x.peso) && x.peso >= 0)) && Math.abs(totale - 100) < 0.001;
  const bk = "settore:" + settore;
  return <div key={settore} className="grid gap-3 rounded-lg border border-(--mk-border) p-3">
   <h3 className="font-semibold">{settore}</h3>
   <Badge tone={normalizzato && mancanti === 0 ? "primary" : "danger"}>{normalizzato && mancanti === 0 ? "Punteggio: " + formato.format(punti / 100) + "% su 100%" : "Punteggio non calcolabile"}</Badge>
   <p>Pesi: {formato.format(totale)}% su 100% · Risultati mancanti: {mancanti}</p>
   <TextInput label="Peso complessivo interno (unità)" value={bozze[bk] ?? (Number.isFinite(budget) ? testo(budget) : "")} onChange={s => (__mk(), scrivi(bk,s))} />
   {quote.map(x => {__mk(); const k = String(x.i); return <div key={x.i} className="grid gap-1 border-b border-(--mk-divider) pb-2">
    <TextInput label={x.r[on] + " — peso relativo"} value={bozze[k] ?? testo(x.peso)} onChange={s => (__mk(), scrivi(k,s))} />
    <p className="text-sm">Quota: {formato.format(x.peso)}% · Unità: {Number.isFinite(budget) ? formato.format(budget*x.peso/100) : "non definite"} · Risultato: {x.valido ? formato.format(x.valore)+"%" : "non disponibile"}</p>
   </div>; })}
   <Button onClick={() => {__mk();
    const b = numero(bozze[bk] ?? testo(budget));
    const pesi = quote.map(x => {__mk(); const k = String(x.i); return numero(bozze[k] ?? testo(x.peso)); });
    const somma = pesi.reduce((a,b) => (__mk(), a+b),0);
    if (!conf || configurazioni.length !== 1 || !Number.isFinite(b) || b <= 0 || !pesi.every(n => (__mk(), Number.isFinite(n) && n >= 0)) || somma <= 0) { notify("Indica un monte positivo e pesi non negativi con somma positiva; verifica la configurazione del settore."); return; }
    let assegnati = 0;
    quote.forEach((x,i) => {__mk(); const quota = i === quote.length-1 ? 10000-assegnati : Math.floor(pesi[i]/somma*10000); assegnati += quota; o.setCell(x.i,ow,testo(quota/100)+"%"); });
    p.setCell(conf.i,pw,testo(b)); setBozze({}); notify("Pesi normalizzati e condivisi tra le pagine.");
   }}>Salva e normalizza al 100%</Button>
  </div>;
 })}
 <p className="text-sm text-(--mk-muted)">Punteggio = somma di risultato × peso normalizzato / 100. Obiettivi conserva i pesi di riferimento; Valutazioni li eredita e Monitoraggi li usa tramite Obiettivo + Settore. Le modifiche restano in memoria.</p>
 </div></Card>;
}
