// backend/src/utils/pdfGenerator.js
// Génère un vrai PDF de facture à la volée (aucun fichier stocké,
// donc 100% compatible avec le système de fichiers éphémère de Vercel).
import PDFDocument from "pdfkit";

export const streamInvoicePDF = (invoice, settings, res) => {
  const doc = new PDFDocument({ margin: 50, size: "A4" });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="${invoice.number}.pdf"`
  );

  doc.pipe(res);

  const currency = settings?.currencySymbol || "FCFA";
  const fmt = (n) =>
    `${Number(n || 0).toLocaleString("fr-FR")} ${currency}`;

  // En-tête
  doc
    .fontSize(20)
    .fillColor("#1e293b")
    .text(settings?.companyName || "ERP Pro", { continued: false });
  doc
    .fontSize(9)
    .fillColor("#64748b")
    .text(settings?.companyAddress || "")
    .text(settings?.companyEmail || "")
    .text(settings?.companyPhone || "");

  doc.moveDown(1.5);
  doc
    .fontSize(16)
    .fillColor("#111827")
    .text(`FACTURE ${invoice.number}`, { align: "right" });
  doc
    .fontSize(9)
    .fillColor("#64748b")
    .text(`Émise le ${new Date(invoice.createdAt).toLocaleDateString("fr-FR")}`, {
      align: "right",
    })
    .text(`Statut : ${invoice.status.toUpperCase()}`, { align: "right" });

  doc.moveDown(1.5);
  doc.fontSize(11).fillColor("#111827").text("Facturé à :");
  doc
    .fontSize(10)
    .fillColor("#374151")
    .text(invoice.clientName)
    .text(invoice.clientEmail || "");

  doc.moveDown(1.5);

  // Tableau des lignes
  const items = Array.isArray(invoice.items) ? invoice.items : [];
  const tableTop = doc.y;
  const col = { name: 50, qty: 300, price: 380, total: 470 };

  doc.fontSize(10).fillColor("#ffffff");
  doc.rect(50, tableTop, 495, 22).fill("#1e293b");
  doc
    .fillColor("#ffffff")
    .text("Description", col.name + 5, tableTop + 6)
    .text("Qté", col.qty, tableTop + 6)
    .text("Prix unitaire", col.price, tableTop + 6)
    .text("Total", col.total, tableTop + 6);

  let y = tableTop + 22;
  items.forEach((item, idx) => {
    const rowH = 20;
    if (idx % 2 === 0) {
      doc.rect(50, y, 495, rowH).fill("#f8fafc");
    }
    const lineTotal = (item.quantity || 0) * (item.price || 0);
    doc
      .fillColor("#111827")
      .fontSize(9)
      .text(String(item.name || ""), col.name + 5, y + 5, { width: 240 })
      .text(String(item.quantity || 0), col.qty, y + 5)
      .text(fmt(item.price), col.price, y + 5)
      .text(fmt(lineTotal), col.total, y + 5);
    y += rowH;
  });

  y += 10;
  doc.moveTo(300, y).lineTo(545, y).strokeColor("#e2e8f0").stroke();
  y += 8;

  const totalsLine = (label, value, bold = false) => {
    doc
      .fontSize(bold ? 11 : 10)
      .fillColor(bold ? "#111827" : "#374151")
      .text(label, 350, y)
      .text(value, col.total, y);
    y += 18;
  };

  totalsLine("Sous-total HT", fmt(invoice.subtotal));
  totalsLine(`Taxe (${settings?.taxName || "TVA"})`, fmt(invoice.tax));
  totalsLine("TOTAL TTC", fmt(invoice.total), true);

  if (invoice.notes) {
    doc.moveDown(2);
    doc.fontSize(9).fillColor("#64748b").text(`Notes : ${invoice.notes}`);
  }

  doc.moveDown(3);
  doc
    .fontSize(8)
    .fillColor("#94a3b8")
    .text("Document généré automatiquement par ERP Pro.", { align: "center" });

  doc.end();
};
