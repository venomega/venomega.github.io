// ═══ CV — generar PDF dinámicamente desde CONFIG (formato ATS) ═══

function buildCVFromConfig(cfg) {
  const header = [
    `${cfg.firstname || ''} ${cfg.lastname || ''}`.trim() || 'Nombre Apellido',
    cfg.tagline || 'Desarrollador Full-Stack',
    `${cfg.email || ''} | ${cfg.telegram || ''} | ${cfg.github || ''}`,
    cfg.location || '',
  ];

  const sections = [];

  // RESUMEN PROFESIONAL
  const resumen = [];
  if (cfg.aboutIntro) resumen.push(cfg.aboutIntro.replace(/^"|"$/g, '').trim());
  if (cfg.aboutBody) resumen.push(cfg.aboutBody);
  sections.push({ title: 'RESUMEN PROFESIONAL', lines: resumen });

  // HABILIDADES TÉCNICAS
  const habilidades = [];
  (cfg.skillCategories || []).forEach(cat => {
    habilidades.push(`${cat.name}:`);
    (cat.skills || []).forEach(s => {
      habilidades.push(`  - ${s.name} (${s.level})`);
    });
  });
  sections.push({ title: 'HABILIDADES TÉCNICAS', lines: habilidades });

  // PROYECTOS DESTACADOS
  const proyectos = [];
  (cfg.projects || []).forEach(p => {
    proyectos.push(`${p.title} — ${p.type}`);
    if (p.desc) proyectos.push(`  ${p.desc}`);
    if (p.stack && p.stack.length) proyectos.push(`  Stack: ${p.stack.join(', ')}`);
    if (p.demo) proyectos.push(`  Demo: ${p.demo}`);
    if (p.repo) proyectos.push(`  Repo: ${p.repo}`);
    proyectos.push('');
  });
  sections.push({ title: 'PROYECTOS DESTACADOS', lines: proyectos });

  // IDIOMAS
  const idiomasDetail = (cfg.aboutDetails || []).find(d => d.label === 'Idiomas');
  const idiomas = idiomasDetail ? [idiomasDetail.value] : [];
  sections.push({ title: 'IDIOMAS', lines: idiomas });

  // DISPONIBILIDAD
  const disponibilidad = [];
  (cfg.aboutDetails || []).forEach(d => {
    if (d.label === 'Idiomas') return;
    disponibilidad.push(`${d.label}: ${d.value}`);
  });
  sections.push({ title: 'DISPONIBILIDAD', lines: disponibilidad });

  return { header, sections };
}

function ensureSpace(doc, y, pageH, margin) {
  if (y > pageH - margin) {
    doc.addPage();
    return margin;
  }
  return y;
}

function drawCV(doc, cv) {
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 20;
  const maxWidth = pageW - margin * 2;
  let y = margin;

  const h = cv.header;
  if (h.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    y = ensureSpace(doc, y, pageH, margin);
    doc.text(h[0], margin, y);
    y += 8;
    if (h.length > 1) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      y = ensureSpace(doc, y, pageH, margin);
      doc.text(h[1], margin, y);
      y += 6;
    }
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    for (let i = 2; i < h.length; i++) {
      const wrapped = doc.splitTextToSize(h[i], maxWidth);
      for (const l of wrapped) {
        y = ensureSpace(doc, y, pageH, margin);
        doc.text(l, margin, y);
        y += 5;
      }
      y += 2;
    }
  }

  for (const sec of cv.sections) {
    y = ensureSpace(doc, y, pageH, margin);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text(sec.title, margin, y);
    y += 6;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    for (const line of sec.lines) {
      const wrapped = doc.splitTextToSize(line, maxWidth);
      for (const l of wrapped) {
        y = ensureSpace(doc, y, pageH, margin);
        doc.text(l, margin, y);
        y += 5;
      }
    }
    y += 4;
  }
}

function downloadCV() {
  const jsPDF = (window.jspdf && window.jspdf.jsPDF) ? window.jspdf.jsPDF : null;
  if (!jsPDF) {
    alert('jsPDF no está disponible.');
    return;
  }
  const cfg = typeof CONFIG !== 'undefined' ? CONFIG : {};
  const cv = buildCVFromConfig(cfg);
  const doc = new jsPDF();
  drawCV(doc, cv);
  const blob = doc.output('blob');
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const name = `${cfg.firstname || 'CV'}_${cfg.lastname || ''}`.trim().replace(/\s+/g, '_') || 'CV';
  a.download = `${name}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

const btn = document.getElementById('btn-download-cv');
if (btn) {
  btn.addEventListener('click', downloadCV);
}
