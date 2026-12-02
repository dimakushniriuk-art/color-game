import { useEffect, useState } from 'react';
import { go } from '../App';
import { uploadStudioPicture } from '../lib/data';
import { supabase } from '../lib/supabase';
import type { StudioPicture } from '../lib/types';

/** "Upload" (Studio list) and "Upload to catalogue" (Studio editor) land here: package → catalogue → Edit page. */
export function StudioUpload({ id }: { id: string }) {
  const [step, setStep] = useState('Preparing…');
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    (async () => {
      const { data, error: e } = await supabase.from('studio_pictures').select('*').eq('id', id).single();
      if (e) throw e;
      const artId = await uploadStudioPicture(data as StudioPicture, (m) => alive && setStep(m));
      if (alive) go(`catalogue/${artId}/edit`);
    })().catch((e) => alive && setError(e.message ?? String(e)));
    return () => { alive = false; };
  }, [id]);
  return (
    <main className="content">
      <div className="title-row"><h1 className="title">Upload to catalogue</h1></div>
      {error ? <><p className="field-error">{error}</p><a className="btn light" href="#/studio">Back to Studio</a></> : <p className="muted"><span className="spinner" /> {step}</p>}
    </main>
  );
}
