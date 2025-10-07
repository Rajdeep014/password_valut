"use client";
import React, { useEffect, useMemo, useState } from "react";
import PasswordGenerator from "@/components/PasswordGenerator";
import { b64decode, b64encode, decryptJson, deriveKeyFromPassword, encryptJson, randomBytes } from "@/utils/crypto";

type Item = {
  _id: string;
  ciphertextB64: string;
  ivB64: string;
  saltB64: string;
};

type Decrypted = {
  title: string;
  username: string;
  password: string;
  url?: string;
  notes?: string;
  tags?: string[];
};

export default function VaultPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [query, setQuery] = useState("");
  const [masterPassword, setMasterPassword] = useState("");
  const [selected, setSelected] = useState<Decrypted | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [error, setError] = useState<string|undefined>();
  const [previews, setPreviews] = useState<Record<string, Partial<Decrypted>>>({});
  const [activeTag, setActiveTag] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function fetchItems() {
    const res = await fetch("/api/vault");
    if (!res.ok) { setError("Unauthorized. Please login."); return; }
    const data = await res.json();
    setItems(data.items as Item[]);
  }

  useEffect(() => { fetchItems(); }, []);

  async function decrypt(item: Item): Promise<Decrypted> {
    if (!masterPassword) throw new Error("Enter master password to decrypt");
    const contentKey = await deriveKeyFromPassword(masterPassword, b64decode(item.saltB64));
    return await decryptJson<Decrypted>(b64decode(item.ciphertextB64), contentKey, b64decode(item.ivB64));
  }


  async function openItem(it: Item) {
    try {
      const dec = await decrypt(it);
      setSelected(dec);
      setSelectedId(it._id);
      setPreviews(prev => ({ ...prev, [it._id]: { title: dec.title, username: dec.username, url: dec.url } }));
    } catch (e: any) {
      setError(e.message || "Failed to decrypt");
    }
  }

  async function saveItem() {
    if (!selected) return;
    if (!selected.title?.trim()) { setError("Title is required"); return; }
    if (!selected.username?.trim()) { setError("Username is required"); return; }
    if (!masterPassword) { setError("Enter master password to encrypt before saving."); return; }
    setError(undefined);
    setSaving(true);
    try {
      const salt = randomBytes(16);
      const contentKey = await deriveKeyFromPassword(masterPassword, salt);
      const { iv, ciphertext } = await encryptJson(selected, contentKey);
      const payload = { ciphertextB64: b64encode(ciphertext), ivB64: b64encode(iv), saltB64: b64encode(salt) };
      let res: Response;
      if (selectedId) {
        res = await fetch("/api/vault", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: selectedId, ...payload }) });
      } else {
        res = await fetch("/api/vault", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      }
      if (!res.ok) {
        const data = await res.json().catch(()=>({}));
        setError(data?.error || "Save failed");
        return;
      }
      setSelected(null); setSelectedId(null);
      await fetchItems();
    } catch (e: any) {
      setError(e?.message || "Unexpected error while saving");
    } finally {
      setSaving(false);
    }
  }

  async function deleteItem(id: string) {
    const res = await fetch(`/api/vault?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (!res.ok) { setError("Delete failed"); return; }
    await fetchItems();
  }

  async function exportEncrypted() {
    const json = JSON.stringify({ version: 1, items });
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `vault-export-${new Date().toISOString()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function importEncrypted(file: File) {
    const text = await file.text();
    const data = JSON.parse(text);
    if (!Array.isArray(data.items)) { setError("Invalid import file"); return; }
    // naive merge: save each as new item
    for (const it of data.items) {
      if (it?.ciphertextB64 && it?.ivB64 && it?.saltB64) {
        await fetch("/api/vault", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ciphertextB64: it.ciphertextB64, ivB64: it.ivB64, saltB64: it.saltB64 }) });
      }
    }
    await fetchItems();
  }
  // Build previews by attempting decrypt when master password or items change
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!masterPassword) return;
      try {
        const map: Record<string, Partial<Decrypted>> = {};
        for (const it of items) {
          try {
            const contentKey = await deriveKeyFromPassword(masterPassword, b64decode(it.saltB64));
            const dec = await decryptJson<Decrypted>(b64decode(it.ciphertextB64), contentKey, b64decode(it.ivB64));
            map[it._id] = { title: dec.title, username: dec.username, url: dec.url };
          } catch {
            // ignore per-item decrypt errors
          }
        }
        if (!cancelled) setPreviews(map);
      } catch {
        // ignore
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [masterPassword, items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(it => {
      const p = previews[it._id];
      const hay = [p?.title, p?.username, p?.url, it._id].filter(Boolean).join(" ").toLowerCase();
      const matchText = hay.includes(q);
      const matchTag = !activeTag || (p as any)?.tags?.includes?.(activeTag);
      return matchText && matchTag;
    });
  }, [items, query, previews, activeTag]);

  async function copyField(value?: string) {
    if (!value) return;
    await navigator.clipboard.writeText(value);
    setTimeout(async () => {
      const cur = await navigator.clipboard.readText();
      if (cur === value) await navigator.clipboard.writeText("");
    }, 7000);
  }

  return (
    <div className="grid" style={{ gridTemplateColumns: "320px 1fr", gap: 16 }}>
      <div className="col">
        <div className="card col" style={{ gap: 8 }}>
          <label>Master password (client-only)</label>
          <input type="password" value={masterPassword} onChange={e=>{setMasterPassword(e.target.value); setDerivedKey(null);}} placeholder="Required to decrypt" />
          <button className="btn" onClick={fetchItems}>Refresh</button>
        </div>
        <div className="card col" style={{ gap: 8 }}>
          <div className="row" style={{ justifyContent: "space-between", gap: 8 }}>
            <input placeholder="Search title/username/url" value={query} onChange={e=>setQuery(e.target.value)} />
            <input placeholder="Filter by tag" value={activeTag} onChange={e=>setActiveTag(e.target.value.trim())} style={{ maxWidth: 160 }} />
            <button className="btn" onClick={()=>{ setSelected({ title: "", username: "", password: "", tags: [] }); setSelectedId(null); }}>New</button>
          </div>
          <div className="row" style={{ gap: 8, marginTop: 8 }}>
            <button className="btn secondary" onClick={exportEncrypted}>Export</button>
            <label className="btn secondary" style={{ cursor: "pointer" }}>
              Import
              <input type="file" accept="application/json" onChange={e=>{ const f=e.target.files?.[0]; if (f) importEncrypted(f); }} style={{ display: "none" }} />
            </label>
          </div>
          <div className="list">
            {filtered.length === 0 && <div className="card" style={{ color: "var(--muted)" }}>No items yet. Click "New" to add one.</div>}
            {filtered.map(it => (
              <div key={it._id} className={`item ${selectedId===it._id?"active":""}`} onClick={()=>openItem(it)}>
                <div className="row" style={{ justifyContent: "space-between" }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis" }}>{previews[it._id]?.title || "(encrypted)"}</div>
                    <div style={{ color: "#8297ad", fontSize: 12, overflow: "hidden", textOverflow: "ellipsis" }}>{previews[it._id]?.username || ""}</div>
                  </div>
                  <div className="row">
                    <button className="btn danger" onClick={e=>{ e.stopPropagation(); deleteItem(it._id); }}>Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <PasswordGenerator />
      </div>
      <div className="col">
        <div className="card col" style={{ gap: 8 }}>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <h3>{selectedId ? "Edit Item" : "New Item"}</h3>
            <form action="/api/auth/logout" method="post"><button className="btn secondary">Logout</button></form>
          </div>
          {error && <div style={{ color: "#ff8a8a" }}>{error}</div>}
          <label>Title</label>
          <input value={selected?.title || ""} onChange={e=>setSelected(prev=>({ ...(prev||{ title: "", username: "", password: "" }), title: e.target.value }))} />
          <label>Username</label>
          <input value={selected?.username || ""} onChange={e=>setSelected(prev=>({ ...(prev||{ title: "", username: "", password: "" }), username: e.target.value }))} />
          <label>Password</label>
          <div className="row" style={{ gap: 8 }}>
            <input type={showPassword?"text":"password"} value={selected?.password || ""} onChange={e=>setSelected(prev=>({ ...(prev||{ title: "", username: "", password: "" }), password: e.target.value }))} />
            <button className="btn secondary" onClick={e=>{ e.preventDefault(); setShowPassword(v=>!v); }}>{showPassword?"Hide":"Show"}</button>
            <button className="btn secondary" onClick={e=>{ e.preventDefault(); copyField(selected?.password); }}>Copy</button>
          </div>
          <label>URL</label>
          <input value={selected?.url || ""} onChange={e=>setSelected(prev=>({ ...(prev||{ title: "", username: "", password: "" }), url: e.target.value }))} />
          <label>Notes</label>
          <textarea value={selected?.notes || ""} onChange={e=>setSelected(prev=>({ ...(prev||{ title: "", username: "", password: "" }), notes: e.target.value }))} rows={5} />
          <label>Tags (comma separated)</label>
          <input value={(selected?.tags||[]).join(", ")} onChange={e=>{
            const parts = e.target.value.split(",").map(s=>s.trim()).filter(Boolean);
            setSelected(prev=>({ ...(prev||{ title: "", username: "", password: "" }), tags: parts }));
          }} />
          <div className="row" style={{ justifyContent: "flex-end", gap: 8 }}>
            <button className="btn secondary" onClick={()=>{ setSelected(null); setSelectedId(null); }}>Cancel</button>
            <button className="btn" disabled={saving} onClick={e=>{ e.preventDefault(); saveItem(); }}>{saving ? "Saving..." : "Save"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

