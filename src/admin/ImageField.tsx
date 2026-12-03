import { useState } from 'react';
import { uploadImage } from './upload';
import { shrinkImage } from './kit';

export default function ImageField({ value, onChange, folder, max = 1600 }: { value: string | null; onChange: (v: string | null) => void; folder: string; max?: number }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  return (
    <div className="flex flex-wrap items-center gap-4">
      {value ? <img src={value} alt="" className="h-20 w-28 rounded-xl object-cover" /> : <div className="flex h-20 w-28 items-center justify-center rounded-xl bg-sage text-xs text-moss">No image</div>}
      <label className="cursor-pointer rounded-full border border-night/20 px-4 py-2 text-sm font-semibold hover:border-night/50">
        {busy ? 'Uploading…' : 'Upload'}
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp,image/avif,image/svg+xml"
          className="hidden"
          disabled={busy}
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            setBusy(true);
            setErr('');
            try {
              onChange(await uploadImage(await shrinkImage(f, max), folder));
            } catch (x) {
              setErr(x instanceof Error ? x.message : 'Upload failed');
            } finally {
              setBusy(false);
              e.target.value = '';
            }
          }}
        />
      </label>
      {value && <button type="button" onClick={() => onChange(null)} className="text-sm text-moss underline">Remove</button>}
      {err && <p className="w-full text-sm text-red-700">{err}</p>}
    </div>
  );
}
