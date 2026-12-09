// Todo se pinta con textContent: los datos nunca se interpretan como HTML
const el = (tag, clase, texto) => {
  const nodo = document.createElement(tag);
  if (clase) nodo.className = clase;
  if (texto !== undefined) nodo.textContent = texto;
  return nodo;
};

// Convierte `fragmentos` en <code> sin usar innerHTML
const conCodigo = (tag, clase, texto) => {
  const nodo = el(tag, clase);
  String(texto).split('`').forEach((parte, i) => nodo.append(i % 2 ? el('code', '', parte) : parte));
  return nodo;
};

function tarjeta(pr) {
  const decidida = pr.estado !== 'pendiente';
  const clase = !decidida ? 'pendiente' : pr.correcto ? 'bien' : 'mal';
  const caja = el('article', `pr ${clase}`);
  const titulo = el('h3');
  const enlace = el('a', '', `#${pr.numero} ${pr.titulo}`);
  enlace.href = pr.url;
  titulo.append(enlace);
  const nivel = pr.nivel === 'avanzado' ? 'Avanzado' : 'Iniciación';
  const estado = !decidida ? 'Pendiente de revisar'
    : `${pr.correcto ? '✅ Correcto' : '❌ Incorrecto'} · la has ${pr.estado === 'aceptada' ? 'aceptado' : 'rechazado'}`;
  caja.append(titulo, el('p', 'meta', `${nivel} · ${estado}`));
  if (decidida) {
    caja.append(el('p', 'categoria', pr.categoria), conCodigo('p', '', pr.explicacion));
    const detalle = el('details');
    detalle.open = !pr.correcto;
    detalle.append(el('summary', '', 'Impacto y solución'), conCodigo('p', '', pr.impacto), conCodigo('p', '', pr.solucion));
    caja.append(detalle);
  }
  return caja;
}

function pintar({ repo, generado, resumen, prs }) {
  document.getElementById('repo').textContent = `${repo} · actualizado ${new Date(generado).toLocaleString('es-ES')}`;

  const estado = document.getElementById('estado');
  const n = resumen.vulnerabilidadesEnProduccion;
  const banner = el('div', n ? 'banner peligro' : 'banner ok');
  if (n) {
    banner.append(el('h2', '', `🚨 Producción comprometida: ${n} ${n === 1 ? 'vulnerabilidad desplegada' : 'vulnerabilidades desplegadas'}`));
    const lista = el('ul');
    prs.filter((p) => p.vulnerable && p.enProduccion)
      .forEach((p) => lista.append(conCodigo('li', '', `#${p.numero} ${p.categoria}. ${p.impacto}`)));
    banner.append(lista);
  } else {
    banner.append(el('h2', '', resumen.decididas ? '🛡️ Producción a salvo, de momento' : 'Todavía no has revisado ninguna PR'));
  }
  if (resumen.total && resumen.decididas === resumen.total) {
    banner.append(el('p', '', `Revisión terminada: ${resumen.aciertos} de ${resumen.total} aciertos.`));
  }
  estado.replaceChildren(banner);

  document.getElementById('cifras').replaceChildren(...[
    ['Revisadas', `${resumen.decididas}/${resumen.total}`],
    ['Aciertos', `${resumen.aciertos}`],
    ['Vulnerabilidades coladas', `${resumen.vulnerabilidadesColadas}`],
    ['Cambios buenos bloqueados', `${resumen.cambiosBuenosBloqueados}`],
  ].map(([nombre, valor]) => {
    const caja = el('div', 'cifra');
    caja.append(el('strong', '', valor), el('span', '', nombre));
    return caja;
  }));

  document.getElementById('lista').replaceChildren(...prs.map(tarjeta));
}

fetch('resultados.json', { cache: 'no-store' })
  .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
  .then(pintar)
  .catch(() => {
    document.getElementById('estado').replaceChildren(el('p', '', 'Todavía no hay resultados. Espera a que termine el workflow y recarga.'));
  });
