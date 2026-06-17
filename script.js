/* ============================================================
   NavegaSalud MX — lógica compartida + por página
   Requiere data.js cargado antes (HOSPITALS, MUNICIPIOS, etc.)
   ============================================================ */

/* ---------- Marca / compás (SVG en línea) ---------- */
const COMPASS_SVG = `
<svg class="logo" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="45" fill="none" stroke="#1c3f6e" stroke-width="6"/>
  <polygon points="50,16 57,52 50,47 43,52" fill="#2f9e74"/>
  <polygon points="50,84 43,48 50,53 57,48" fill="#7d93af"/>
  <polygon points="16,50 52,43 47,50 52,57" fill="#7d93af"/>
  <polygon points="84,50 48,57 53,50 48,43" fill="#7d93af"/>
  <circle cx="50" cy="50" r="8" fill="#fff" stroke="#1c3f6e" stroke-width="3"/>
  <circle cx="50" cy="50" r="3.4" fill="#2f9e74"/>
</svg>`;

function brandLockup(light) {
  return `<a class="brand ${light ? 'brand-light' : ''}" href="index.html">
    ${COMPASS_SVG}
    <span><span class="word">Navega<span class="salud">Salud</span> <span class="mx">MX</span></span>
    <span class="tagline">Navegando el sistema de salud</span></span>
  </a>`;
}

const NAV_ITEMS = [
  { key: "inicio",     label: "Inicio",                href: "index.html" },
  { key: "paciente",   label: "Soy Paciente",          href: "paciente.html" },
  { key: "medico",     label: "Soy Médico",            href: "medico.html" },
  { key: "directorio", label: "Directorio de Hospitales", href: "directorio.html" },
  { key: "probono",    label: "Casos Pro Bono",        href: "probono.html" },
  { key: "guias",      label: "Guías de Referencia",   href: "guias.html" },
  { key: "acerca",     label: "Acerca de / Alianzas",  href: "acerca.html" }
];

/* ---------- Header + footer compartidos ---------- */
function buildChrome() {
  const page = document.body.dataset.page || "inicio";
  const links = NAV_ITEMS.map(i =>
    `<a href="${i.href}" class="${i.key === page ? 'active' : ''}">${i.label}</a>`).join("");

  const header = `
  <div class="utilbar">
    <div class="container">
      <span class="left">Una iniciativa de Fundación Tec · Recurso informativo de salud</span>
      <span class="right">
        <a href="acerca.html">Acerca de</a>
        <button type="button" onclick="toggleContrast()">Alto contraste</button>
        <span>Español</span>
      </span>
    </div>
  </div>
  <header class="nav">
    <div class="container nav-inner">
      ${brandLockup(false)}
      <button class="nav-toggle" aria-label="Abrir menú" onclick="toggleNav()">&#9776;</button>
      <nav class="nav-links" id="navLinks">${links}</nav>
    </div>
  </header>
  <div class="disclaimer-banner">
    <div class="container">
      <b>Aviso:</b> NavegaSalud MX es un recurso informativo independiente. No es un sitio oficial del Gobierno de México
      y no sustituye los servicios de las instituciones públicas de salud. Cobertura actual: hospitales públicos generales de Nuevo León.
    </div>
  </div>`;

  const footer = `
  <footer>
    <div class="container">
      <div class="foot-grid">
        <div>
          ${brandLockup(true)}
          <p class="disclaimer">Directorio informativo de hospitales públicos. La información de cada unidad es declarada por la propia institución mediante formulario oficial.</p>
        </div>
        <div>
          <h5>NavegaSalud MX</h5>
          <a href="acerca.html">Acerca de</a>
          <a href="acerca.html">Alianzas</a>
          <a href="acerca.html">Cobertura y fases</a>
        </div>
        <div>
          <h5>Recursos</h5>
          <a href="directorio.html">Directorio de Hospitales</a>
          <a href="guias.html">Guías de Referencia</a>
          <a href="probono.html">Casos Pro Bono</a>
        </div>
        <div>
          <h5>Unidades de salud</h5>
          <a href="${FORM_URL}" target="_blank" rel="noopener">Actualizar mi unidad</a>
          <a href="acerca.html">Contacto</a>
          <a href="acerca.html">Privacidad y términos</a>
        </div>
      </div>
      <div class="foot-bottom">
        <span>© 2026 NavegaSalud MX — Prototipo · Datos preliminares de Nuevo León</span>
        <span>Hecho para el sistema de salud de México</span>
      </div>
    </div>
  </footer>`;

  const h = document.getElementById("site-header");
  const f = document.getElementById("site-footer");
  if (h) h.innerHTML = header;
  if (f) f.innerHTML = footer;
}

function toggleNav() { const n = document.getElementById("navLinks"); if (n) n.classList.toggle("open"); }
function toggleContrast() { document.body.classList.toggle("hc"); }

/* ---------- Píldora de institución ---------- */
function instPill(inst) {
  const c = (INST_META[inst] || {}).color || "#666";
  return `<span class="inst-pill" style="background:${c}">${inst}</span>`;
}

/* ============================================================
   DIRECTORIO
   ============================================================ */
const dirState = { q: "", inst: "", nivel: "", muni: "" };

function renderDirectory() {
  const listEl = document.getElementById("directorio-list");
  if (!listEl) return;

  // build filter controls once
  const fbar = document.getElementById("directorio-filters");
  if (fbar && !fbar.dataset.built) {
    const instChips = ["", ...FORM_INSTITUCIONES.filter(i => HOSPITALS.some(h => h.institucion === i))]
      .map(i => `<button class="chip-filter ${i === "" ? "active" : ""}" data-f="inst" data-v="${i}">${i || "Todas"}</button>`).join("");
    const nivelChips = ["", "2do nivel", "Alta especialidad", "Materno-infantil", "Psiquiátrico", "3er nivel"]
      .map(n => `<button class="chip-filter ${n === "" ? "active" : ""}" data-f="nivel" data-v="${n}">${n || "Todos"}</button>`).join("");
    const muniOpts = `<option value="">Todos los municipios</option>` +
      MUNICIPIOS.map(m => `<option value="${m}">${m}</option>`).join("");
    fbar.innerHTML = `
      <div class="search-bar">
        <input type="text" id="dir-q" placeholder="Buscar por hospital, municipio, institución o especialidad…" />
        <select id="dir-muni" class="dir-select">${muniOpts}</select>
      </div>
      <div class="filter-row"><span class="flabel">Institución</span>${instChips}</div>
      <div class="filter-row"><span class="flabel">Nivel</span>${nivelChips}</div>`;
    fbar.dataset.built = "1";

    document.getElementById("dir-q").addEventListener("input", e => { dirState.q = e.target.value.toLowerCase(); renderDirectory(); });
    document.getElementById("dir-muni").addEventListener("change", e => { dirState.muni = e.target.value; renderDirectory(); });
    fbar.querySelectorAll(".chip-filter").forEach(c => c.addEventListener("click", () => {
      const f = c.dataset.f;
      dirState[f] = c.dataset.v;
      fbar.querySelectorAll(`.chip-filter[data-f="${f}"]`).forEach(x => x.classList.remove("active"));
      c.classList.add("active");
      renderDirectory();
    }));
  }

  const results = HOSPITALS.filter(h => {
    if (dirState.inst && h.institucion !== dirState.inst) return false;
    if (dirState.nivel && h.nivel !== dirState.nivel) return false;
    if (dirState.muni && h.municipio !== dirState.muni) return false;
    if (dirState.q) {
      const blob = `${h.nombre} ${h.institucion} ${h.municipio} ${h.enfoque} ${h.nivel}`.toLowerCase();
      if (!blob.includes(dirState.q)) return false;
    }
    return true;
  });

  const countEl = document.getElementById("dir-count");
  if (countEl) countEl.textContent = `${results.length} de ${HOSPITALS.length} unidades`;

  updateMap(results);

  if (!results.length) {
    listEl.innerHTML = `<div class="empty" style="height:200px">No hay unidades que coincidan con los filtros.</div>`;
    return;
  }

  listEl.innerHTML = results.map(h => {
    const meta = INST_META[h.institucion] || {};
    return `
    <article class="dir-card">
      <div class="dir-card-main">
        <div class="dir-card-head">
          ${instPill(h.institucion)}
          <span class="lvl-tag">${h.nivel}</span>
          <span class="status-tag">Verificación pendiente</span>
        </div>
        <h3>${h.nombre}</h3>
        <p class="dir-meta">${h.municipio}, Nuevo León · Enfoque: ${h.enfoque}</p>
        <p class="dir-sub">Población típica: ${meta.pop || "—"} · Costo: ${meta.costo || "—"}</p>
      </div>
      <div class="dir-card-side">
        <button class="btn btn-primary btn-sm" onclick="openDetail(${h.id})">Ver detalles</button>
      </div>
    </article>`;
  }).join("");
}

/* ---------- Mapa (Leaflet, nivel municipio) ---------- */
let MAP = null, MAP_LAYER = null;
function initMap() {
  const el = document.getElementById("hospital-map");
  if (!el || typeof L === "undefined") return;
  MAP = L.map(el, { scrollWheelZoom: false }).setView([25.4, -100.0], 7);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap", maxZoom: 18
  }).addTo(MAP);
  MAP_LAYER = L.layerGroup().addTo(MAP);
}
function updateMap(results) {
  if (!MAP || !MAP_LAYER) return;
  MAP_LAYER.clearLayers();
  const groups = {};
  results.forEach(h => { (groups[h.municipio] = groups[h.municipio] || []).push(h); });
  const bounds = [];
  Object.keys(groups).forEach(muni => {
    const c = MUNI_COORDS[muni]; if (!c) return;
    const list = groups[muni];
    const icon = L.divIcon({ className: "map-pin-wrap", html: `<span class="map-pin">${list.length}</span>`, iconSize: [32, 32], iconAnchor: [16, 16] });
    const popup = `<div class="map-pop"><b>${muni}, N.L.</b><div class="map-pop-n">${list.length} unidad(es) en el directorio</div><ul>` +
      list.map(h => `<li><a href="#" onclick="openDetail(${h.id});return false;">${h.nombre}</a><div class="map-pop-meta">${h.institucion} · ${h.nivel}</div></li>`).join("") +
      `</ul></div>`;
    L.marker(c, { icon }).addTo(MAP_LAYER).bindPopup(popup, { maxWidth: 300 });
    bounds.push(c);
  });
  if (bounds.length) MAP.fitBounds(bounds, { padding: [45, 45], maxZoom: 11 });
}

const PENDING = `<span class="pending">Pendiente de confirmación por la unidad</span>`;

function openDetail(id) {
  const h = HOSPITALS.find(x => x.id === id);
  if (!h) return;
  const meta = INST_META[h.institucion] || {};
  const modal = document.getElementById("detail-modal");
  const body = document.getElementById("detail-body");
  body.innerHTML = `
    <div class="detail-head">
      <div>${instPill(h.institucion)} <span class="lvl-tag">${h.nivel}</span></div>
      <h2>${h.nombre}</h2>
      <p class="dir-meta">${h.municipio}, Nuevo León</p>
    </div>
    <div class="detail-note">
      Esta unidad aún no ha completado el <b>Formulario de Información Pública del Hospital</b>.
      Los campos operativos se mostrarán aquí en cuanto la unidad responda.
      <a href="${FORM_URL}" target="_blank" rel="noopener">Actualizar la información de esta unidad →</a>
    </div>
    <div class="detail-grid">
      <div class="detail-block"><h4>Contacto</h4>
        <dl><dt>Teléfono</dt><dd>${PENDING}</dd><dt>Página web</dt><dd>${PENDING}</dd></dl></div>
      <div class="detail-block"><h4>Acceso y población</h4>
        <dl><dt>Población atendida</dt><dd>${meta.pop || "—"} <span class="tip">(típico por institución)</span></dd>
        <dt>Costo</dt><dd>${meta.costo || "—"} <span class="tip">(típico)</span></dd>
        <dt>Documentos necesarios</dt><dd>${PENDING}</dd>
        <dt>Cómo agendar</dt><dd>${PENDING}</dd></dl></div>
      <div class="detail-block"><h4>Horarios</h4>
        <dl><dt>Consulta externa (Lun–Vie)</dt><dd>${PENDING}</dd>
        <dt>Consulta externa (Sábado)</dt><dd>${PENDING}</dd>
        <dt>Urgencias de adultos</dt><dd>${PENDING}</dd>
        <dt>Urgencias pediátricas</dt><dd>${PENDING}</dd></dl></div>
      <div class="detail-block"><h4>Especialidades</h4>
        <dl><dt>Enfoque principal</dt><dd>${h.enfoque}</dd>
        <dt>Especialidades en consulta</dt><dd>${PENDING}</dd>
        <dt>Especialidades en hospitalización</dt><dd>${PENDING}</dd></dl></div>
      <div class="detail-block"><h4>Servicios e infraestructura</h4>
        <dl><dt>Servicios</dt><dd>${PENDING}</dd>
        <dt>Estudios de imagen</dt><dd>${PENDING}</dd>
        <dt>Farmacia</dt><dd>${PENDING}</dd>
        <dt>Estacionamiento</dt><dd>${PENDING}</dd></dl></div>
      <div class="detail-block"><h4>Actualización</h4>
        <dl><dt>Última actualización</dt><dd>${PENDING}</dd>
        <dt>Estado del registro</dt><dd><span class="status-tag">Verificación pendiente</span></dd></dl></div>
    </div>`;
  modal.classList.add("open");
  document.body.style.overflow = "hidden";
}
function closeDetail() {
  const modal = document.getElementById("detail-modal");
  if (modal) modal.classList.remove("open");
  document.body.style.overflow = "";
}

/* ============================================================
   DECISIÓN: ¿Dónde puedo enviar a este paciente?  (usa hospitales reales NL)
   ============================================================ */
const NEED_MAP = {
  "Cardiología / dolor torácico":            { ids: [1, 16, 20, 22], step: "Referencia urgente con electrocardiograma y nota médica. En urgencia inmediata, traslado directo." },
  "Embarazo / parto de alto riesgo":         { ids: [3, 28, 22],     step: "Referencia con carnet perinatal y laboratorios. Materno-infantil de 2do/3er nivel." },
  "Salud mental / crisis":                   { ids: [5, 27, 22],     step: "Referencia a unidad psiquiátrica. En riesgo vital, urgencias del hospital general más cercano." },
  "Adicciones":                              { ids: [34, 27],        step: "Derivación a unidad especializada en adicciones; valorar comorbilidad psiquiátrica." },
  "Traumatismo / fractura":                  { ids: [4, 18, 19, 22], step: "Urgencia: unidad de traumatología u hospital con quirófano. Estabilizar antes de trasladar." },
  "Oncología / sospecha de cáncer":          { ids: [2, 16, 20, 22], step: "Referencia urgente a unidad de especialidades con oncología; adjuntar estudios." },
  "Atención pediátrica":                     { ids: [28, 22, 6],     step: "Referencia a hospital con pediatría / materno-infantil." },
  "Consulta o atención general":             { ids: [6, 7, 15, 31, 33, 22], step: "Atención de 2do nivel; referencia desde primer nivel según la institución." }
};

function initDecisionTool() {
  const sel = document.getElementById("dx");
  if (!sel) return;
  sel.innerHTML = `<option value="">Selecciona el tipo de necesidad…</option>` +
    Object.keys(NEED_MAP).map(k => `<option>${k}</option>`).join("");
}

function runDerivar() {
  const dx = document.getElementById("dx").value;
  const urg = document.getElementById("urg").value;
  const cov = document.getElementById("cov").value;
  const box = document.getElementById("derivarResults");
  if (!dx) {
    box.innerHTML = `<div class="empty">Selecciona el tipo de necesidad para generar opciones.</div>`;
    return;
  }
  const need = NEED_MAP[dx];
  let units = need.ids.map(id => HOSPITALS.find(h => h.id === id)).filter(Boolean);
  // priorizar unidades de la misma cobertura del paciente
  units = units.sort((a, b) => (b.institucion === cov) - (a.institucion === cov));

  let html = `<div class="res-summary">Opciones para <b>${dx}</b> · ${urg} · cobertura ${cov} · Nuevo León</div>`;
  units.forEach((h, i) => {
    const meta = INST_META[h.institucion] || {};
    const match = h.institucion === cov
      ? `<span class="match-yes">Coincide con la cobertura del paciente</span>`
      : `<span class="match-alt">Alternativa (otra institución; urgencias abiertas a todos)</span>`;
    html += `
      <div class="result-card">
        <div class="rank"><span class="num">${i + 1}</span><h4>${h.nombre}</h4>${instPill(h.institucion)}</div>
        <div class="det">${h.nivel} · ${h.municipio}, N.L. · Enfoque: ${h.enfoque}<br>${match}</div>
        <div class="steps"><b>Pasos de referencia:</b> ${need.step}</div>
      </div>`;
  });
  html += `<p class="source-note">Lista basada en el directorio preliminar de hospitales públicos de N.L. Los tiempos de espera y la disponibilidad por especialidad se mostrarán cuando cada unidad complete el formulario.</p>`;
  box.innerHTML = html;
}

/* ============================================================
   PACIENTE — onboarding (selección visual)
   ============================================================ */
function initPatient() {
  const cov = document.getElementById("coverage");
  if (cov) cov.querySelectorAll(".cov-opt").forEach(el => el.addEventListener("click", () => {
    cov.querySelectorAll(".cov-opt").forEach(x => x.classList.remove("active"));
    el.classList.add("active");
  }));
  document.querySelectorAll("#needs .need-btn").forEach(b =>
    b.addEventListener("click", () => b.classList.toggle("active")));
}

/* ============================================================
   GUÍAS DE REFERENCIA
   ============================================================ */
const GUIDES = {
  IMSS: { steps: [
    { n: "Primer contacto", t: "Unidad de Medicina Familiar (UMF)", p: "El paciente acude a su UMF asignada con NSS y credencial.", time: "Mismo día" },
    { n: "Referencia", t: "Formato 4-30-8", p: "El médico familiar refiere al hospital de 2do nivel (HGZ).", time: "1–2 semanas" },
    { n: "Atención", t: "HGZ / UMAE", p: "Valoración por especialista; programación de estudios o cirugía.", time: "Variable" },
    { n: "Contra-referencia", t: "Regreso a la UMF", p: "El especialista contra-refiere con indicaciones de seguimiento.", time: "Al alta" } ],
    meta: [ { b: "Documentos", s: "NSS, identificación oficial, formato 4-30-8, estudios previos." },
      { b: "Cómo escalar", s: "Referencia a UMAE (HES 25, HC 34, HTO 21, HGO 23) para alta especialidad." },
      { b: "Cuándo ir a urgencias", s: "Dolor torácico, dificultad respiratoria, sangrado activo, déficit neurológico súbito." } ] },
  ISSSTE: { steps: [
    { n: "Primer contacto", t: "Clínica de Medicina Familiar", p: "El derechohabiente acude con número ISSSTE y credencial.", time: "Mismo día" },
    { n: "Referencia", t: "Hoja de referencia", p: "Refiere a Clínica Hospital Constitución o al Hospital Regional.", time: "1–3 semanas" },
    { n: "Atención", t: "HR / HAE Monterrey", p: "Valoración especializada; programación de procedimientos.", time: "Variable" },
    { n: "Contra-referencia", t: "Seguimiento en clínica", p: "Retorno a primer nivel con plan de control.", time: "Al alta" } ],
    meta: [ { b: "Documentos", s: "Número ISSSTE, identificación, hoja de referencia, expediente." },
      { b: "Cómo escalar", s: "Referencia al Hospital Regional / Alta Especialidad de Monterrey." },
      { b: "Cuándo ir a urgencias", s: "Eventos cardiovasculares, trauma mayor, descompensación aguda." } ] },
  SSA: { steps: [
    { n: "Primer contacto", t: "Centro de Salud", p: "Atención abierta a población sin seguridad social; no requiere afiliación previa.", time: "Mismo día" },
    { n: "Referencia", t: "Formato de referencia SSA", p: "Refiere a hospital general (p. ej. Hospital Metropolitano, Tierra y Libertad).", time: "Días a semanas" },
    { n: "Atención", t: "Hospital General / especializado", p: "Valoración; programas de gastos catastróficos para alto costo.", time: "Variable" },
    { n: "Contra-referencia", t: "Regreso al Centro de Salud", p: "Seguimiento comunitario y de programas sociales.", time: "Al alta" } ],
    meta: [ { b: "Documentos", s: "CURP, identificación, comprobante de domicilio (si se solicita)." },
      { b: "Cómo escalar", s: "Referencia a Hospital Universitario (UANL) o uso del Portal Pro Bono." },
      { b: "Cuándo ir a urgencias", s: "Cualquier emergencia: la atención de urgencias es universal." } ] },
  PEMEX: { steps: [
    { n: "Primer contacto", t: "Consultorio / Clínica PEMEX", p: "Trabajador o familiar derechohabiente acude a su unidad.", time: "Mismo día" },
    { n: "Referencia", t: "Referencia interna", p: "Derivación al Hospital General Cadereyta o a la red PEMEX.", time: "1–2 semanas" },
    { n: "Atención", t: "Hospital PEMEX", p: "Atención especializada dentro de la red.", time: "Variable" },
    { n: "Contra-referencia", t: "Seguimiento en clínica", p: "Retorno a unidad de adscripción.", time: "Al alta" } ],
    meta: [ { b: "Documentos", s: "Ficha PEMEX, identificación, referencia interna." },
      { b: "Cómo escalar", s: "Convenios con institutos para servicios no disponibles." },
      { b: "Cuándo ir a urgencias", s: "Urgencias en hospital PEMEX o unidad pública más cercana." } ] },
  SEDENA: { steps: [
    { n: "Primer contacto", t: "Enfermería militar", p: "Personal y derechohabientes acuden a su unidad sanitaria.", time: "Mismo día" },
    { n: "Referencia", t: "Referencia sanitaria militar", p: "Derivación al Hospital Militar Regional de Especialidades de Monterrey.", time: "1–2 semanas" },
    { n: "Atención", t: "Hospital Militar Regional", p: "Atención de especialidad y alta especialidad.", time: "Variable" },
    { n: "Contra-referencia", t: "Seguimiento en unidad", p: "Retorno a la unidad de adscripción con indicaciones.", time: "Al alta" } ],
    meta: [ { b: "Documentos", s: "Cartilla / credencial militar, identificación, referencia." },
      { b: "Cómo escalar", s: "Derivación a alta especialidad o convenios externos." },
      { b: "Cuándo ir a urgencias", s: "Emergencias en hospital militar o unidad pública más cercana." } ] }
};

function renderGuide(key) {
  const g = GUIDES[key]; if (!g) return;
  document.getElementById("flowSteps").innerHTML = g.steps.map(s => `
    <div class="flow-step"><div class="step-n">${s.n}</div><h4>${s.t}</h4><p>${s.p}</p>
    <span class="time">Tiempo típico: ${s.time}</span></div>`).join("");
  document.getElementById("flowMeta").innerHTML = g.meta.map(m => `
    <div class="chip"><b>${m.b}</b><span>${m.s}</span></div>`).join("");
}

function initGuides() {
  const tabs = document.getElementById("guideTabs");
  if (!tabs) return;
  tabs.querySelectorAll(".tab").forEach(t => t.addEventListener("click", () => {
    tabs.querySelectorAll(".tab").forEach(x => x.classList.remove("active"));
    t.classList.add("active");
    renderGuide(t.dataset.g);
  }));
  renderGuide("IMSS");
}

/* ---------- arranque ---------- */
buildChrome();
initMap();
renderDirectory();
initDecisionTool();
initPatient();
initGuides();
