"use client";
import React, { useEffect, useMemo, useState } from "react";

type Props = { onCopy?: (password: string) => void };

const LOOK_ALIKES = new Set(["0","O","o","1","l","I"]);

export default function PasswordGenerator({ onCopy }: Props) {
  const [length, setLength] = useState<number>(16);
  const [useLower, setUseLower] = useState(true);
  const [useUpper, setUseUpper] = useState(true);
  const [useNumbers, setUseNumbers] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [excludeLookAlikes, setExcludeLookAlikes] = useState(true);
  const [value, setValue] = useState("");
  const [copied, setCopied] = useState(false);

  const charset = useMemo(() => {
    let chars = "";
    if (useLower) chars += "abcdefghijklmnopqrstuvwxyz";
    if (useUpper) chars += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    if (useNumbers) chars += "0123456789";
    if (useSymbols) chars += "!@#$%^&*()-_=+[]{};:,.<>?/";
    if (excludeLookAlikes) chars = [...chars].filter(c => !LOOK_ALIKES.has(c)).join("");
    return chars;
  }, [useLower, useUpper, useNumbers, useSymbols, excludeLookAlikes]);

  function generate() {
    const chars = charset;
    if (!chars) return setValue("");
    const out: string[] = [];
    const random = new Uint32Array(length);
    crypto.getRandomValues(random);
    for (let i = 0; i < length; i++) {
      const idx = random[i] % chars.length;
      out.push(chars[idx]);
    }
    setValue(out.join(""));
    setCopied(false);
  }

  useEffect(() => { generate(); }, [charset, length]);

  async function copy() {
    if (!value) return;
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(async () => {
      const cur = await navigator.clipboard.readText();
      if (cur === value) await navigator.clipboard.writeText("");
      setCopied(false);
    }, 12000);
    onCopy?.(value);
  }

  return (
    <div className="card col">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <input readOnly value={value} />
        <button className="btn" onClick={copy}>{copied ? "Copied" : "Copy"}</button>
      </div>
      <div className="row" style={{ alignItems: "center" }}>
        <label>Length: {length}</label>
        <input type="range" min={8} max={64} value={length} onChange={e => setLength(parseInt(e.target.value))} />
      </div>
      <div className="grid">
        <label><input type="checkbox" checked={useLower} onChange={e=>setUseLower(e.target.checked)} /> Lowercase</label>
        <label><input type="checkbox" checked={useUpper} onChange={e=>setUseUpper(e.target.checked)} /> Uppercase</label>
        <label><input type="checkbox" checked={useNumbers} onChange={e=>setUseNumbers(e.target.checked)} /> Numbers</label>
        <label><input type="checkbox" checked={useSymbols} onChange={e=>setUseSymbols(e.target.checked)} /> Symbols</label>
        <label><input type="checkbox" checked={excludeLookAlikes} onChange={e=>setExcludeLookAlikes(e.target.checked)} /> Exclude look-alikes</label>
      </div>
      <div>
        <button className="btn secondary" onClick={generate}>Regenerate</button>
      </div>
    </div>
  );
}

