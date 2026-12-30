import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { cafe } from "./quote.js";

// Demo assumption: wallet credits are tender, GST is included in the discounted total.
export function gst(o) {
  const gross = o.due + o.spent;
  const taxable = Math.round((gross * 100) / 105),
    tax = gross - taxable;
  const central = Math.floor(tax / 2);
  return { gross, taxable, central, state: tax - central };
}
const amount = (n) => (n / 100).toFixed(2);
export async function receipt(o) {
  const doc = await PDFDocument.create(),
    font = await doc.embedFont(StandardFonts.Helvetica),
    bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const pine = rgb(0.13, 0.32, 0.26),
    ink = rgb(0.18, 0.22, 0.22);
  doc.setTitle("Eat To Fit Cafe | " + o.id);
  let page, y;
  function label(
    text,
    x,
    top,
    size = 10,
    face = font,
    right = false,
    color = ink,
  ) {
    const str = String(text)
      .replaceAll("₹", "INR ")
      .replace(/[^\x20-\x7e\xa0-\xff]/g, " ");
    page.drawText(str, {
      x: right ? x - face.widthOfTextAtSize(str, size) : x,
      y: 842 - top,
      size,
      font: face,
      color,
    });
  }
  function band(top, height) {
    page.drawRectangle({
      x: 34,
      y: 842 - top - height,
      width: 527,
      height,
      color: rgb(0.91, 0.95, 0.91),
    });
  }
  function start() {
    page = doc.addPage([595, 842]);
    label("Eat To Fit Cafe", 38, 54, 25, bold, false, pine);
    label("ORDER RECEIPT", 555, 51, 15, bold, true, pine);
    label(cafe.name, 38, 78, 10);
    label(o.date + "  /  " + o.id, 38, 110, 11, bold);
    label(o.service + "  /  " + o.method, 555, 110, 10, font, true);
    label(
      "DEMO ONLY   /   No charge   /   Not a tax invoice",
      38,
      806,
      10,
      bold,
    );
    label("Page " + doc.getPageCount(), 555, 806, 10, font, true);
    y = 137;
  }
  start();
  const { gross, taxable, central, state } = gst(o);
  const rows = o.rows || o.lines.map((line) => ({ name: line }));
  for (const [i, row] of rows.entries()) {
    if (y > 740) start();
    if (y === 137) {
      band(y, 28);
      label("Item", 44, y + 18, 10, bold);
      if (o.rows) {
        label("Qty", 340, y + 18, 10, bold, true);
        label("Unit (INR)", 438, y + 18, 10, bold, true);
        label("Total (INR)", 550, y + 18, 10, bold, true);
      }
      y += 49;
    }
    label(i + 1 + ".  " + row.name, 44, y);
    if (o.rows) {
      label(row.qty, 340, y, 10, font, true);
      label(amount(row.unit), 438, y, 10, font, true);
      label(amount(row.unit * row.qty), 550, y, 10, font, true);
    }
    y += 22;
  }
  if (y > 514) start();
  y += 10;
  for (const [name, n] of [
    ["Food subtotal", gross + o.discount - o.fee],
    ["First-order discount", -o.discount],
    ["Delivery", o.fee],
    ["Total including GST", gross],
    ["Wallet applied", -o.spent],
    ["Test payment (INR)", o.due],
  ]) {
    const last = name.startsWith("Test");
    if (last) band(y - 16, 25);
    label(name, 312, y, 11, last ? bold : font);
    label(amount(n), 550, y, 11, bold, true);
    y += 23;
  }
  y += 19;
  label(
    "Included GST  /  Illustrative Delhi sale",
    44,
    y,
    11,
    bold,
    false,
    pine,
  );
  label(
    "Taxable value " +
      amount(taxable) +
      "     CGST 2.5%   " +
      amount(central) +
      "     SGST 2.5%   " +
      amount(state) +
      "     GST total   " +
      amount(central + state),
    44,
    y + 22,
  );
  label(
    "All amounts in INR. Item prices include any Friday markdown. Wallet earned: " +
      amount(o.earned),
    44,
    y + 46,
    9,
  );
  return doc.save();
}
