const AUDIT_KEY = 'sf_audit';
const MAX_LOGS = 200;

export function getAuditLogs() {
  try {
    const raw = localStorage.getItem(AUDIT_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function recordAudit({ aktor, aksi, objek = '-', ringkasan = '' }) {
  const logs = getAuditLogs();
  const entry = {
    id: `LOG-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    waktu: new Date().toISOString(),
    aktor: aktor || 'Sistem',
    aksi,
    objek,
    ringkasan,
  };
  const next = [entry, ...logs].slice(0, MAX_LOGS);
  try {
    localStorage.setItem(AUDIT_KEY, JSON.stringify(next));
  } catch {
    // Abaikan jika storage penuh
  }
  return entry;
}
