import fs from "fs";
import path from "path";

export const generateInvoicePDF = (invoice) => {
  const filePath = `uploads/invoices/${invoice.number}.txt`;

  const content = `
  FACTURE ${invoice.number}
  
  Client: ${invoice.client.name}
  
  -----------------------------
  ${invoice.items.map(i => `${i.name} x${i.quantity} = ${i.price}`).join("\n")}
  
  -----------------------------
  Total HT: ${invoice.subtotal}
  TVA: ${invoice.tax}
  TOTAL: ${invoice.total}
  `;

  fs.writeFileSync(filePath, content);
  return filePath;
};