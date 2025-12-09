import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system";
import { Sale } from "../types/pos";
import { formatCurrency } from "./currency";

export interface ReceiptData {
  sale: Sale;
  appStoreName: string;
  currency: "USD" | "GHS";
  buyerName: string;
  buyerPhone?: string;
}

export const generateReceiptHTML = (data: ReceiptData): string => {
  const { sale, appStoreName, currency, buyerName, buyerPhone } = data;

  const currencySymbol = currency === "USD" ? "$" : "₵";
  const saleDate = new Date(sale.saleDate).toLocaleDateString();
  const saleTime = sale.saleTime || "N/A";

  // Calculate items
  let itemsHTML = "";
  if (sale.items && sale.items.length > 0) {
    sale.items.forEach((item) => {
      const itemTotal = item.price * item.quantity;
      itemsHTML += `
        <tr>
          <td style="padding: 8px 0; border-bottom: 1px solid #eee;">
            <strong>${item.name}</strong><br/>
            ${item.details?.storage || ""} ${item.details?.color || ""}<br/>
            ${item.details?.condition || ""} • Qty: ${item.quantity}
            ${item.details?.imei ? `<br/>IMEI: ${item.details.imei}` : ""}
            ${item.details?.imei2 ? `<br/>IMEI2: ${item.details.imei2}` : ""}
            ${item.details?.serialNumber ? `<br/>S/N: ${item.details.serialNumber}` : ""}
          </td>
          <td style="padding: 8px 0; text-align: right; border-bottom: 1px solid #eee;">
            ${formatCurrency(itemTotal, currency)}
          </td>
        </tr>
      `;
    });
  } else {
    // Legacy single item sale
    itemsHTML = `
      <tr>
        <td style="padding: 8px 0; border-bottom: 1px solid #eee;">
          <strong>${sale.deviceModel}</strong><br/>
          ${sale.storage || ""} ${sale.color || ""}<br/>
          ${sale.condition || ""} • Qty: 1
          ${sale.imei ? `<br/>IMEI: ${sale.imei}` : ""}
          ${sale.imei2 ? `<br/>IMEI2: ${sale.imei2}` : ""}
          ${sale.serialNumber ? `<br/>S/N: ${sale.serialNumber}` : ""}
        </td>
        <td style="padding: 8px 0; text-align: right; border-bottom: 1px solid #eee;">
          ${formatCurrency(sale.price, currency)}
        </td>
      </tr>
    `;
  }

  // Payment details
  let paymentHTML = "";
  if (sale.payments && sale.payments.length > 0) {
    sale.payments.forEach((payment) => {
      const methodName = payment.method === "cash" ? "Cash" : "Mobile Money";
      paymentHTML += `
        <tr>
          <td style="padding: 4px 0;">${methodName}</td>
          <td style="text-align: right;">${formatCurrency(payment.amount, currency)}</td>
        </tr>
      `;
    });
  }

  const totalAmount = sale.totalAmount || sale.price;
  const amountPaid = sale.amountPaid || totalAmount;
  const amountDue = sale.amountDue || 0;

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            padding: 40px 20px;
            max-width: 800px;
            margin: 0 auto;
            font-size: 14px;
            line-height: 1.6;
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 2px solid #000;
          }
          .store-name {
            font-size: 28px;
            font-weight: bold;
            margin-bottom: 5px;
          }
          .receipt-title {
            font-size: 18px;
            color: #666;
          }
          .section {
            margin-bottom: 25px;
          }
          .section-title {
            font-size: 14px;
            font-weight: bold;
            margin-bottom: 10px;
            text-transform: uppercase;
            color: #333;
          }
          .info-row {
            display: flex;
            justify-content: space-between;
            padding: 4px 0;
          }
          .info-label {
            color: #666;
          }
          .info-value {
            font-weight: 600;
          }
          table {
            width: 100%;
            border-collapse: collapse;
          }
          .total-row {
            font-weight: bold;
            font-size: 16px;
            padding: 12px 0;
            border-top: 2px solid #000;
            border-bottom: 2px solid #000;
          }
          .payment-status {
            text-align: center;
            padding: 15px;
            margin-top: 20px;
            background: ${sale.paymentStatus === "paid" ? "#dcfce7" : "#fef3c7"};
            border-radius: 8px;
            font-weight: bold;
            text-transform: uppercase;
            color: ${sale.paymentStatus === "paid" ? "#166534" : "#92400e"};
          }
          .notes {
            margin-top: 20px;
            padding: 15px;
            background: #f9fafb;
            border-radius: 8px;
            font-style: italic;
          }
          .footer {
            text-align: center;
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #ddd;
            color: #666;
            font-size: 12px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="store-name">${appStoreName}</div>
          <div class="receipt-title">SALES RECEIPT</div>
        </div>

        <div class="section">
          <div class="section-title">Receipt Information</div>
          <div class="info-row">
            <span class="info-label">Receipt No:</span>
            <span class="info-value">${sale.id.substring(0, 8).toUpperCase()}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Date:</span>
            <span class="info-value">${saleDate}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Time:</span>
            <span class="info-value">${saleTime}</span>
          </div>
          ${sale.cashierName ? `
          <div class="info-row">
            <span class="info-label">Cashier:</span>
            <span class="info-value">${sale.cashierName}</span>
          </div>
          ` : ""}
        </div>

        <div class="section">
          <div class="section-title">Customer Information</div>
          <div class="info-row">
            <span class="info-label">Name:</span>
            <span class="info-value">${buyerName}</span>
          </div>
          ${buyerPhone ? `
          <div class="info-row">
            <span class="info-label">Phone:</span>
            <span class="info-value">${buyerPhone}</span>
          </div>
          ` : ""}
        </div>

        <div class="section">
          <div class="section-title">Items</div>
          <table>
            ${itemsHTML}
          </table>
        </div>

        <table>
          <tr class="total-row">
            <td>TOTAL AMOUNT</td>
            <td style="text-align: right;">${formatCurrency(totalAmount, currency)}</td>
          </tr>
        </table>

        ${paymentHTML ? `
        <div class="section" style="margin-top: 20px;">
          <div class="section-title">Payment Details</div>
          <table>
            ${paymentHTML}
            <tr style="border-top: 1px solid #ddd; padding-top: 8px;">
              <td style="padding-top: 8px;"><strong>Amount Paid</strong></td>
              <td style="text-align: right; padding-top: 8px;"><strong>${formatCurrency(amountPaid, currency)}</strong></td>
            </tr>
            ${amountDue > 0 ? `
            <tr>
              <td style="color: #dc2626;"><strong>Amount Due</strong></td>
              <td style="text-align: right; color: #dc2626;"><strong>${formatCurrency(amountDue, currency)}</strong></td>
            </tr>
            ` : ""}
          </table>
        </div>
        ` : ""}

        <div class="payment-status">
          ${sale.paymentStatus === "paid" ? "PAID IN FULL" : sale.paymentStatus === "partial" ? "PARTIALLY PAID" : "UNPAID"}
        </div>

        ${sale.notes ? `
        <div class="notes">
          <strong>Notes:</strong><br/>
          ${sale.notes}
        </div>
        ` : ""}

        <div class="footer">
          <p>Thank you for your business!</p>
          <p style="margin-top: 10px;">Generated by ${appStoreName} POS System</p>
        </div>
      </body>
    </html>
  `;
};

export const printReceipt = async (data: ReceiptData): Promise<void> => {
  try {
    // Since expo-print is not available, we'll generate and share the receipt as HTML
    const html = generateReceiptHTML(data);
    const fileName = `receipt_${data.sale.id.substring(0, 8)}_${Date.now()}.html`;
    const fileUri = `${FileSystem.documentDirectory}${fileName}`;

    await FileSystem.writeAsStringAsync(fileUri, html, {
      encoding: FileSystem.EncodingType.UTF8,
    });

    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(fileUri, {
        mimeType: "text/html",
        dialogTitle: `Receipt - ${data.sale.id.substring(0, 8)}`,
      });
    } else {
      throw new Error("Sharing is not available on this device");
    }
  } catch (error) {
    throw new Error("Failed to print receipt");
  }
};

export const generatePDF = async (data: ReceiptData): Promise<string> => {
  try {
    // Generate HTML file as PDF alternative
    const html = generateReceiptHTML(data);
    const fileName = `receipt_${data.sale.id.substring(0, 8)}_${Date.now()}.html`;
    const fileUri = `${FileSystem.documentDirectory}${fileName}`;

    await FileSystem.writeAsStringAsync(fileUri, html, {
      encoding: FileSystem.EncodingType.UTF8,
    });

    return fileUri;
  } catch (error) {
    throw new Error("Failed to generate receipt file");
  }
};

export const shareReceipt = async (data: ReceiptData): Promise<void> => {
  try {
    const fileUri = await generatePDF(data);
    const canShare = await Sharing.isAvailableAsync();

    if (canShare) {
      await Sharing.shareAsync(fileUri, {
        mimeType: "text/html",
        dialogTitle: `Receipt - ${data.sale.id.substring(0, 8)}`,
      });
    } else {
      throw new Error("Sharing is not available on this device");
    }
  } catch (error) {
    throw new Error("Failed to share receipt");
  }
};
