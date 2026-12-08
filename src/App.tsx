import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase, supabaseConfigured } from "./supabase";
import Auth from "./components/Auth";
import Library from "./components/Library";

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabaseConfigured) {
      setLoading(false);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });
    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return <div className="center">Caricamento…</div>;
  }

  if (!supabaseConfigured) {
    return (
      <div className="center setup">
        <h1>RetroVault</h1>
        <p>
          Configura Supabase per attivare account e sincronizzazione. Crea un
          file <code>.env</code> con:
        </p>
        <pre>{`VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=la-tua-chiave-anon`}</pre>
        <p>
          Poi esegui lo schema SQL trovato in <code>supabase/schema.sql</code>{" "}
          nell'editor SQL del tuo progetto Supabase.
        </p>
      </div>
    );
  }

  if (!session) {
    return <Auth />;
  }

  return <Library session={session} />;
}
