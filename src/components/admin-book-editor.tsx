import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Upload, Save, Layers, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { BookCover } from "@/components/book-cover";
import { useAdminMutation } from "@/components/admin-shared";
import { bibliographicSchema, coverValid, inventoryValid } from "@/lib/admin-rules";
import type { AdminBook } from "@/lib/admin-queries";
import { supabase } from "@/integrations/supabase/client";
import { formatId } from "@/lib/library";
import { toast } from "sonner";

export function AdminBookEditor({ book }: { book?: AdminBook }) {
  const navigate = useNavigate();
  const [inventory, setInventory] = useState(false);
  const [total, setTotal] = useState(book?.copias_totales ?? 1);
  const [cover, setCover] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [formError, setFormError] = useState("");
  const borrowed = book ? book.copias_totales - book.copias_disponibles : 0;
  const copies = useAdminMutation(async () => {
    if (!book || !inventoryValid(total, borrowed)) throw new Error(`El total debe ser un entero de al menos ${borrowed}.`);
    const { error } = await supabase.rpc("gestionar_ejemplares", { libro: book.libro_id, total });
    if (error) throw error;
  }, "Cantidad de ejemplares actualizada.", () => setInventory(false));
  const save = useAdminMutation(async (form: FormData) => {
    const value = (key: string) => String(form.get(key) ?? "").trim() || null;
    const parsed = bibliographicSchema.safeParse({ titulo: value("titulo"), autor: value("autor"), area_conocimiento: value("area_conocimiento"), editorial: value("editorial"), edicion: value("edicion"), anio: value("anio") ? Number(value("anio")) : null, idioma: value("idioma"), isbn: value("isbn"), descripcion: value("descripcion") });
    if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Revisa los datos");
    if (!book && !inventoryValid(total, 0)) throw new Error("La cantidad de ejemplares debe ser un entero no negativo");
    let coverPath: string | null = null;
    let savedCover: string | null = book?.portada_url ?? null;
    if (cover) {
      if (!coverValid(cover)) throw new Error("La portada debe ser JPG o PNG y no superar 5 MB");
      coverPath = `${crypto.randomUUID()}.${cover.type === "image/png" ? "png" : "jpg"}`;
      const { error } = await supabase.storage.from("portadas").upload(coverPath, cover, { contentType: cover.type });
      if (error) throw new Error("No pudimos subir la portada. Inténtalo de nuevo.");
      const { data } = supabase.storage.from("portadas").getPublicUrl(coverPath);
      savedCover = data.publicUrl;
    }
    const payload = { ...parsed.data, portada_url: savedCover };
    const result = book ? await supabase.from("libros").update(payload).eq("libro_id", book.libro_id).select("libro_id").single() : await supabase.from("libros").insert({ ...payload, copias_totales: total, copias_disponibles: total }).select("libro_id").single();
    if (result.error) {
      if (coverPath) await supabase.storage.from("portadas").remove([coverPath]);
      throw result.error;
    }
    return result.data;
  }, book ? "Ficha del libro actualizada." : "Libro registrado en el catálogo.", () => { void navigate({ to: "/administracion/catalogo" }); });
  function submit(e: FormEvent<HTMLFormElement>) { e.preventDefault(); setFormError(""); save.mutate(new FormData(e.currentTarget)); }
  const fields = [ ["titulo", "Título", true], ["autor", "Autor", true], ["editorial", "Editorial", false], ["edicion", "Edición", false], ["anio", "Año", false], ["area_conocimiento", "Área de conocimiento", true], ["idioma", "Idioma", false], ["isbn", "ISBN", false] ] as const;
  return <>
    <div className="book-top"><div className="crumbs"><Link to="/administracion/catalogo">Catálogo</Link><span>/</span><span>{book ? book.titulo : "Registrar libro"}</span>{book && <><span>/</span><span>Editar</span></>}</div><Button variant="link" asChild><Link to="/administracion/catalogo">Volver al catálogo</Link></Button></div>
    <h1 className="page-title">{book ? "Editar información del libro" : "Registrar libro"}</h1><p className="page-intro">{book ? "Actualiza la ficha del catálogo y la cantidad de sus ejemplares." : "Agrega una nueva lectura al catálogo de la biblioteca."}</p>
    <div className="book-layout admin-editor"><aside className="book-side">
      <BookCover url={preview ?? book?.portada_url ?? null} title={book?.titulo ?? "Nuevo libro"} size="lg" />
      <Button variant="outline" asChild className="cover-upload"><label htmlFor="cover-file"><Upload />{book ? "Cambiar portada" : "Subir portada"}</label></Button><input id="cover-file" type="file" className="sr-only" accept="image/jpeg,image/png" onChange={e => { const file = e.target.files?.[0]; if (!file) return; if (!coverValid(file)) { toast.error("La portada debe ser JPG o PNG y no superar 5 MB."); e.target.value = ""; return; } setCover(file); const reader = new FileReader(); reader.onload = () => { if (typeof reader.result === "string") setPreview(reader.result); }; reader.readAsDataURL(file); }} />
      <p className="muted-small">JPG o PNG · Hasta 5 MB</p><div className="inventory-summary"><span className="mini-label">EJEMPLARES {book && `· ${formatId(book.libro_id)}`}</span><p>{book?.copias_totales ?? total} en total · {book?.copias_disponibles ?? total} disponibles · {borrowed} en préstamo</p>{book ? <Button variant="link" onClick={() => { setTotal(book.copias_totales); setInventory(true); }}><Layers /> Gestionar ejemplares</Button> : <div className="field"><label htmlFor="new-total">Cantidad de ejemplares *</label><Input id="new-total" type="number" min={0} step={1} value={total} onChange={e => setTotal(Number(e.target.value))} required /></div>}</div>
    </aside><form onSubmit={submit} className="bibliographic-form"><h2>Datos bibliográficos</h2><div className="form-grid">{fields.map(([key, label, required]) => <div className={`field ${key === "titulo" || key === "autor" ? "wide" : ""}`} key={key}><label htmlFor={key}>{label}{required ? " *" : ""}</label><Input id={key} name={key} defaultValue={book?.[key] ?? ""} required={required} {...(key === "anio" ? { type: "number", min: 1, max: 9999, step: 1 } : {})} /></div>)}<div className="field wide"><label htmlFor="descripcion">Descripción</label><Textarea id="descripcion" name="descripcion" rows={6} defaultValue={book?.descripcion ?? ""} /></div></div>{formError && <p role="alert">{formError}</p>}<div className="dialog-actions"><Button variant="outline" asChild disabled={save.isPending}><Link to="/administracion/catalogo">Cancelar</Link></Button><Button type="submit" disabled={save.isPending}>{save.isPending ? <LoaderCircle className="animate-spin" /> : <Save />}{book ? "Guardar cambios" : "Registrar libro"}</Button></div><p className="muted-small">Los cambios se reflejarán en el catálogo.</p></form></div>
    <Dialog open={inventory} onOpenChange={setInventory}><DialogContent className="admin-dialog"><DialogTitle>Gestionar ejemplares</DialogTitle><DialogDescription>{book?.titulo} · {borrowed} ejemplares actualmente en préstamo.</DialogDescription><div className="field"><label htmlFor="total-copies">Ejemplares totales</label><Input id="total-copies" type="number" min={borrowed} step={1} value={total} onChange={e => setTotal(Number(e.target.value))} /></div><p className="muted-small">El total no puede ser menor que los ejemplares prestados.</p><div className="dialog-actions"><Button variant="outline" onClick={() => setInventory(false)} disabled={copies.isPending}>Cancelar</Button><Button disabled={copies.isPending || !inventoryValid(total, borrowed)} onClick={() => copies.mutate()}>Guardar cantidad</Button></div></DialogContent></Dialog>
  </>;
}