import { useEffect, useMemo, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../supabase";
import type { EntryDraft, SoftwareEntry } from "../types";
import { SOURCE_TYPES } from "../types";

async function openSource(url: string) {
  try {
    const { openUrl } = await import("@tauri-apps/plugin-opener");
    await openUrl(url);
  } catch {
    window.open(url, "_blank");
  }
}

const emptyDraft: EntryDraft = {
  title: "",
  platform: "",
  version: null,
  source_url: "",
  source_type: "link",
  install_notes: null,
  tags: [],
};

export default function Library({ session }: { session: Session }) {
  const [entries, setEntries] = useState<SoftwareEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [platformFilter, setPlatformFilter] = useState("");
  const [editing, setEditing] = useState<SoftwareEntry | "new" | null>(null);
  const [menu, setMenu] = useState<{
    x: number;
    y: number;
    entry: SoftwareEntry;
  } | null>(null);

  async function load() {
    const { data, error } = await supabase
      .from("software_entries")
      .select("*")
      .order("title");
    if (error) setError(error.message);
    else setEntries(data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  const platforms = useMemo(
    () =>
      Array.from(
        new Set(entries.map((e) => e.platform).filter((p) => p !== "")),
      ).sort(),
    [entries],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter(
      (e) =>
        (platformFilter === "" || e.platform === platformFilter) &&
        (q === "" ||
          e.title.toLowerCase().includes(q) ||
          e.tags.some((t) => t.toLowerCase().includes(q)) ||
          (e.version ?? "").toLowerCase().includes(q)),
    );
  }, [entries, query, platformFilter]);

  async function save(draft: EntryDraft, id?: string) {
    const { error } = id
      ? await supabase.from("software_entries").update(draft).eq("id", id)
      : await supabase
          .from("software_entries")
          .insert({ ...draft, user_id: session.user.id });
    if (error) {
      setError(error.message);
      return false;
    }
    await load();
    return true;
  }

  async function remove(id: string) {
    if (!confirm("Eliminare questa voce dalla libreria?")) return;
    const { error } = await supabase
      .from("software_entries")
      .delete()
      .eq("id", id);
    if (error) setError(error.message);
    else await load();
  }

  async function logout() {
    await supabase.auth.signOut();
  }

  if (loading) return <div className="center">Caricamento libreria…</div>;

  return (
    <div className="library">
      <header>
        <h1>RetroVault</h1>
        <span className="user">{session.user.email}</span>
        <button className="link" onClick={logout}>
          Esci
        </button>
      </header>

      <div className="toolbar">
        <input
          className="search"
          placeholder="Cerca per nome, tag o versione…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          value={platformFilter}
          onChange={(e) => setPlatformFilter(e.target.value)}
        >
          <option value="">Tutti i sistemi</option>
          {platforms.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <button className="primary" onClick={() => setEditing("new")}>
          + Aggiungi
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {editing !== null && (
        <EntryForm
          entry={editing === "new" ? null : editing}
          onCancel={() => setEditing(null)}
          onSave={async (draft) => {
            const ok = await save(draft, editing === "new" ? undefined : editing.id);
            if (ok) setEditing(null);
          }}
        />
      )}

      <ul className="grid">
        {filtered.map((e) => (
          <li
            key={e.id}
            className="card entry"
            title="Clic destro per modificare o eliminare"
            onContextMenu={(ev) => {
              ev.preventDefault();
              setMenu({ x: ev.clientX, y: ev.clientY, entry: e });
            }}
          >
            <div className="entry-head">
              <h2>{e.title}</h2>
              <span className="platform">{e.platform}</span>
            </div>
            {e.version && <p className="version">v{e.version}</p>}
            <div className="tags">
              {e.tags.map((t) => (
                <span key={t} className="tag">
                  {t}
                </span>
              ))}
            </div>
            {e.install_notes && <p className="notes">{e.install_notes}</p>}
            <div className="actions">
              <button className="primary" onClick={() => openSource(e.source_url)}>
                Apri sorgente
              </button>
              <button onClick={() => setEditing(e)}>Modifica</button>
            </div>
            <p className="source-type">{e.source_type}</p>
          </li>
        ))}
        {filtered.length === 0 && (
          <li className="empty">
            Nessuna voce. Aggiungi il primo software alla tua libreria!
          </li>
        )}
      </ul>

      {menu && (
        <>
          <div
            className="ctx-backdrop"
            onClick={() => setMenu(null)}
            onContextMenu={(ev) => {
              ev.preventDefault();
              setMenu(null);
            }}
          />
          <div className="ctx-menu" style={{ top: menu.y, left: menu.x }}>
            <button
              onClick={() => {
                const entry = menu.entry;
                setMenu(null);
                setEditing(entry);
              }}
            >
              Modifica
            </button>
            <button
              className="danger"
              onClick={() => {
                const entry = menu.entry;
                setMenu(null);
                remove(entry.id);
              }}
            >
              Elimina
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function EntryForm({
  entry,
  onSave,
  onCancel,
}: {
  entry: SoftwareEntry | null;
  onSave: (draft: EntryDraft) => void;
  onCancel: () => void;
}) {
  const [draft, setDraft] = useState<EntryDraft>(
    entry
      ? {
          title: entry.title,
          platform: entry.platform,
          version: entry.version,
          source_url: entry.source_url,
          source_type: entry.source_type,
          install_notes: entry.install_notes,
          tags: entry.tags,
        }
      : emptyDraft,
  );
  const [tagsText, setTagsText] = useState(entry?.tags.join(", ") ?? "");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    onSave({
      ...draft,
      version: draft.version?.trim() || null,
      install_notes: draft.install_notes?.trim() || null,
      tags: tagsText
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter((t) => t !== ""),
    });
  }

  function set<K extends keyof EntryDraft>(key: K, value: EntryDraft[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
  }

  return (
    <form className="card entry-form" onSubmit={submit}>
      <h2>{entry ? "Modifica voce" : "Nuova voce"}</h2>
      <input
        placeholder="Titolo (es. Turrican II)"
        value={draft.title}
        onChange={(e) => set("title", e.target.value)}
        required
      />
      <div className="row">
        <input
          placeholder="Sistema (es. Amiga, C64, DOS…)"
          value={draft.platform}
          onChange={(e) => set("platform", e.target.value)}
          required
        />
        <input
          placeholder="Versione (opzionale)"
          value={draft.version ?? ""}
          onChange={(e) => set("version", e.target.value)}
        />
      </div>
      <div className="row">
        <input
          placeholder="URL sorgente"
          type="url"
          value={draft.source_url}
          onChange={(e) => set("source_url", e.target.value)}
          required
        />
        <select
          value={draft.source_type}
          onChange={(e) => set("source_type", e.target.value)}
        >
          {SOURCE_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>
      <input
        placeholder="Tag separati da virgola (es. platform, shoot'em up)"
        value={tagsText}
        onChange={(e) => setTagsText(e.target.value)}
      />
      <textarea
        placeholder="Note di installazione (dove scompattare, quale emulatore usare…)"
        value={draft.install_notes ?? ""}
        onChange={(e) => set("install_notes", e.target.value)}
        rows={3}
      />
      <div className="row">
        <button type="submit" className="primary">
          Salva
        </button>
        <button type="button" onClick={onCancel}>
          Annulla
        </button>
      </div>
    </form>
  );
}
