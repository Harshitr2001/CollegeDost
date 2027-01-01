const escapeText = text => text.replace(/[\\()]/g, '\\$&');

const toContentStream = (title, lines) =>
  [
    'BT',
    '/F2 20 Tf 56 770 Td',
    `(${escapeText(title)}) Tj`,
    '/F1 12 Tf 0 -34 Td 20 TL',
    ...lines.map(line => `(${escapeText(line)}) Tj T*`),
    'ET',
  ].join('\n');

/** Builds a one-page A4 PDF, so the demo data needs no real documents. ASCII text only. */
export const createPdf = (title, lines) => {
  const stream = toContentStream(title, lines);
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = objects.map((object, index) => {
    const offset = pdf.length;
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
    return String(offset).padStart(10, '0');
  });

  const xref = pdf.length;
  const size = objects.length + 1;
  pdf += `xref\n0 ${size}\n0000000000 65535 f \n`;
  pdf += offsets.map(offset => `${offset} 00000 n \n`).join('');
  pdf += `trailer\n<< /Size ${size} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf, 'latin1');
};
