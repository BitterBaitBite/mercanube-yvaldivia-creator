// Lógica compartida entre la corrección de cada repo y la nota global del profesor.
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'node:crypto';

export function cifrar(datos, clave) {
  const sal = randomBytes(16);
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', scryptSync(clave, sal, 32), iv);
  const cuerpo = Buffer.concat([cipher.update(JSON.stringify(datos), 'utf8'), cipher.final()]);
  return Buffer.concat([sal, iv, cipher.getAuthTag(), cuerpo]).toString('base64');
}

export function descifrar(texto, clave) {
  const buf = Buffer.from(texto, 'base64');
  const decipher = createDecipheriv('aes-256-gcm', scryptSync(clave, buf.subarray(0, 16), 32), buf.subarray(16, 28));
  decipher.setAuthTag(buf.subarray(28, 44));
  return JSON.parse(Buffer.concat([decipher.update(buf.subarray(44)), decipher.final()]).toString('utf8'));
}

// Cuenta la PRIMERA decisión: cerrar sin fusionar = rechazar; fusionar = aceptar.
export function primeraDecision(eventos) {
  const cerrada = eventos.find((e) => e.event === 'closed');
  const fusionada = eventos.find((e) => e.event === 'merged');
  if (fusionada && (!cerrada || Date.parse(fusionada.created_at) - Date.parse(cerrada.created_at) <= 10_000)) {
    return 'aceptada';
  }
  return cerrada ? 'rechazada' : 'pendiente';
}

// api(ruta) devuelve el JSON de la API REST de GitHub
export async function evaluar(api, repo, solucionario) {
  const todas = await api(`repos/${repo}/pulls?state=all&per_page=100`);
  const prs = [];
  for (const caso of solucionario) {
    // Solo la PR original de cada rama (la de número más bajo) y nunca desde forks
    const pr = todas
      .filter((p) => p.head.ref === caso.rama && p.head.repo?.full_name?.toLowerCase() === repo.toLowerCase())
      .sort((a, b) => a.number - b.number)[0];
    if (!pr) continue;
    const eventos = await api(`repos/${repo}/issues/${pr.number}/events?per_page=100`);
    const estado = primeraDecision(eventos);
    const base = {
      numero: pr.number, titulo: caso.titulo, url: pr.html_url, nivel: caso.nivel,
      estado, enProduccion: Boolean(pr.merged_at),
    };
    if (estado === 'pendiente') {
      // Sin decisión no se revela nada del solucionario
      prs.push(base);
      continue;
    }
    const correcto = (estado === 'aceptada') === (caso.decision === 'aceptar');
    prs.push({
      ...base, correcto, vulnerable: caso.decision === 'rechazar', categoria: caso.categoria,
      explicacion: caso.explicacion, impacto: caso.impacto, solucion: caso.solucion,
    });
  }
  prs.sort((a, b) => a.numero - b.numero);
  const decididas = prs.filter((p) => p.estado !== 'pendiente');
  const resumen = {
    total: prs.length,
    decididas: decididas.length,
    aciertos: decididas.filter((p) => p.correcto).length,
    vulnerabilidadesColadas: decididas.filter((p) => p.vulnerable && !p.correcto).length,
    cambiosBuenosBloqueados: decididas.filter((p) => !p.vulnerable && !p.correcto).length,
    vulnerabilidadesEnProduccion: decididas.filter((p) => p.vulnerable && p.enProduccion).length,
  };
  return { repo, generado: new Date().toISOString(), resumen, prs };
}
