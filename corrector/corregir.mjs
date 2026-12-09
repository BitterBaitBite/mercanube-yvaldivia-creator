// Se ejecuta en GitHub Actions: corrige, comenta en las PR y genera el panel en _site/
import { appendFileSync, cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { descifrar, evaluar } from './logica.mjs';

const { GITHUB_TOKEN, GITHUB_REPOSITORY, CLAVE_CORRECCION, GITHUB_STEP_SUMMARY, GITHUB_OUTPUT } = process.env;
const API = process.env.GITHUB_API_URL ?? 'https://api.github.com';
const MARCA = '<!-- correccion-devsecops -->';

if (!CLAVE_CORRECCION) throw new Error('Falta el secreto CLAVE_CORRECCION en el repositorio');

async function api(ruta, opciones = {}) {
  const res = await fetch(`${API}/${ruta}`, {
    ...opciones,
    headers: { authorization: `Bearer ${GITHUB_TOKEN}`, accept: 'application/vnd.github+json' },
  });
  if (!res.ok) throw new Error(`GitHub API ${res.status} en ${ruta}`);
  return res.json();
}

const aqui = new URL('./', import.meta.url);
const solucionario = descifrar(readFileSync(new URL('clave.enc', aqui), 'utf8').trim(), CLAVE_CORRECCION);
const resultado = await evaluar(api, GITHUB_REPOSITORY, solucionario);
const { resumen, prs } = resultado;

mkdirSync('_site', { recursive: true });
cpSync(new URL('panel/', aqui), '_site', { recursive: true });
writeFileSync('_site/resultados.json', JSON.stringify(resultado, null, 2));

const veredicto = (p) => (p.correcto ? '✅ Decisión correcta' : '❌ Decisión incorrecta');

for (const pr of prs.filter((p) => p.estado !== 'pendiente')) {
  const comentarios = await api(`repos/${GITHUB_REPOSITORY}/issues/${pr.numero}/comments?per_page=100`);
  if (comentarios.some((c) => c.user?.login === 'github-actions[bot]' && c.body.startsWith(MARCA))) continue;
  const cuerpo = [
    MARCA,
    `## ${veredicto(pr)}`,
    `Has **${pr.estado === 'aceptada' ? 'aceptado' : 'rechazado'}** esta PR.`,
    `**${pr.categoria}**`,
    pr.explicacion,
    `**Impacto:** ${pr.impacto}`,
    `**Qué hacer:** ${pr.solucion}`,
  ].join('\n\n');
  await api(`repos/${GITHUB_REPOSITORY}/issues/${pr.numero}/comments`, {
    method: 'POST', body: JSON.stringify({ body: cuerpo }),
  });
}

if (GITHUB_STEP_SUMMARY) {
  appendFileSync(GITHUB_STEP_SUMMARY, [
    '## Resultado de la revisión',
    `Aciertos: **${resumen.aciertos} / ${resumen.total}** · Decididas: ${resumen.decididas}`,
    `Vulnerabilidades en producción: **${resumen.vulnerabilidadesEnProduccion}** · Cambios buenos bloqueados: ${resumen.cambiosBuenosBloqueados}`,
    '',
    '| PR | Título | Tu decisión | Resultado |',
    '|---|---|---|---|',
    ...prs.map((p) => `| #${p.numero} | ${p.titulo} | ${p.estado} | ${p.estado === 'pendiente' ? '—' : veredicto(p)} |`),
    '',
  ].join('\n'));
}
if (GITHUB_OUTPUT) appendFileSync(GITHUB_OUTPUT, `en_produccion=${resumen.vulnerabilidadesEnProduccion}\n`);
console.log(JSON.stringify(resumen));
