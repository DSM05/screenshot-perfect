import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export function BookCover({ url, title, size = "md" }: { url: string | null; title: string; size?: "sm" | "md" | "lg" }) {
  const [image, setImage] = useState<{ url: string | null; src: string | null; failed: boolean }>({ url: null, src: null, failed: false });
  const storagePath = url?.split("/storage/v1/object/public/portadas/")[1]?.split("?")[0];
  useEffect(() => {
    let cancelled = false;
    if (!storagePath) { setImage({ url, src: url, failed: false }); return; }
    void supabase.storage.from("portadas").createSignedUrl(decodeURIComponent(storagePath), 3600).then(({ data, error }) => {
      if (!cancelled) setImage({ url, src: error ? null : data?.signedUrl ?? null, failed: !!error });
    });
    return () => { cancelled = true; };
  }, [url, storagePath]);
  const src = image.url === url && !image.failed ? image.src : null;
  return (
    <div className={`book-cover ${size}`}>
      {src ? <img src={src} alt={`Portada de ${title}`} loading="lazy" onError={() => setImage({ url, src: null, failed: true })} /> : <span>Sin portada</span>}
    </div>
  );
}
