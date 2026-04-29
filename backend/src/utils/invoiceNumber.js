let counter = 1;

export const generateInvoiceNumber = () => {
  const year = new Date().getFullYear();
  const number = String(counter++).padStart(4, "0");
  return `INV-${year}-${number}`;
};