// @ts-nocheck
import { customTicker, customTimers } from "../customGuard.ts";
const __mk = customTicker("ControlloRimozioneObiettivi");
const { setTimeout, setInterval, clearTimeout, clearInterval } = customTimers("ControlloRimozioneObiettivi");
import { Button, Dialog, useTable, type ConfirmProps } from "../floware";

export default function ControlloRimozioneObiettivi({ action, confirm, cancel }: ConfirmProps) {__mk();
  const t = useTable("obiettivi");
  const n = t ? t.column("Obiettivo") : -1;
  const s = t ? t.column("Settore") : -1;
  const c = t ? t.column("Categoria") : -1;
  const r = t ? t.rows[action.rowIndex] : null;
  const pronto = !!t && !!r && n >= 0 && s >= 0 && c >= 0;
  const settore = pronto && r ? r[s] : "";
  const restanti = t && pronto ? new Set(t.rows.filter((x, i) => (__mk(), i !== action.rowIndex && x[s] === settore && x[c] === "Settore" && x[n].trim() !== "")).map((x) => (__mk(), x[n]))).size : 0;
  const bloccata = !pronto || (!!r && r[c] === "Settore" && restanti < 3);
  return <Dialog title="Rimozione dell’obiettivo" onClose={cancel} footer={<><Button variant="secondary" onClick={cancel}>Annulla</Button><Button variant="danger" disabled={bloccata} onClick={confirm}>Conferma rimozione</Button></>}>
    {bloccata ? <p>Rimozione bloccata: occorrono almeno tre obiettivi distinti di categoria Settore per il settore interessato. Verifica anche la disponibilità delle colonne necessarie.</p> : <p>Confermi la rimozione? Le fasi, i monitoraggi e le valutazioni collegati non vengono eliminati automaticamente: verifica i collegamenti prima di procedere.</p>}
  </Dialog>;
}
