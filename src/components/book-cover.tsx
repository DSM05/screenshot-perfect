export function BookCover({ url, title, size = "md" }: { url: string | null; title: string; size?: "sm" | "md" | "lg" }) {
  return (
    <div className={`book-cover ${size}`}>
      {url ? <img src={url} alt={`Portada de ${title}`} loading="lazy" /> : <span>Sin portada</span>}
    </div>
  );
}
