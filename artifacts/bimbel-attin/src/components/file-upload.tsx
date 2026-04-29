import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Upload, X } from "lucide-react";
import { uploadFile } from "@/lib/upload";

interface Props {
  value: string;
  onChange: (url: string) => void;
  accept?: string;
  label?: string;
  preview?: "image" | "none";
}

export function FileUpload({ value, onChange, accept = "image/*", label = "Pilih dari galeri", preview = "image" }: Props) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const pick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setErr(null);
    try {
      const r = await uploadFile(file);
      onChange(r.url);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Gagal upload");
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <input ref={ref} type="file" accept={accept} onChange={pick} className="hidden" />
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" onClick={() => ref.current?.click()} disabled={busy}>
          {busy ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Upload className="w-4 h-4 mr-1" />}
          {label}
        </Button>
        {value && (
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange("")}>
            <X className="w-4 h-4 mr-1" /> Hapus
          </Button>
        )}
      </div>
      {err && <p className="text-xs text-destructive">{err}</p>}
      {preview === "image" && value && (
        <div className="rounded-md overflow-hidden border w-32 h-32 bg-muted">
          <img src={value} alt="preview" className="w-full h-full object-cover" />
        </div>
      )}
      {preview !== "image" && value && (
        <p className="text-xs text-muted-foreground break-all">{value}</p>
      )}
    </div>
  );
}
