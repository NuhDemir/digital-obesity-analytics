/**
 * Sunucu tarafı (Netlify Function) tek uç nokta: anonimleştirilmiş yanıtlar +
 * JASP kaynaklı hipotez katsayıları. Ad, e-posta ve yanıt saati sunucuda silinir.
 */
const ENDPOINT = "/.netlify/functions/dashboard-init";
export const EXPORT_URL = "/.netlify/functions/export-jasp";

export async function fetchDashboard({ fresh = false, signal } = {}) {
  const res = await fetch(`${ENDPOINT}${fresh ? "?fresh=1" : ""}`, { signal });
  const type = res.headers.get("content-type") || "";
  if (!res.ok) throw new Error(`Sunucu ${res.status} döndürdü.`);
  if (!type.includes("application/json")) throw new Error("Veri servisine ulaşılamadı (JSON yerine farklı içerik geldi).");
  const body = await res.json();
  if (!body.success) throw new Error(body.error || "Veri alınamadı.");
  return {
    rows: body.data?.responses?.data ?? [],
    hypotheses: body.data?.hypotheses ?? {},
    fetchedAt: body.meta?.dataFetchedAt ?? body.meta?.timestamp ?? new Date().toISOString(),
    source: body.meta?.dataSource ?? null,
  };
}
