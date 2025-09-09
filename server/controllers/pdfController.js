import PDFDocument from 'pdfkit';
import fs from 'fs';
import Booking from '../models/Booking.js';
import Transaction from '../models/Transaction.js';
import mongoose from 'mongoose';

export const generateLedgerPDF = async (req, res) => {
  const { agentId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(agentId)) {
    return res.status(400).json({ msg: 'Invalid agent ID' });
  }

  try {
    // Fetch bookings and transactions
    const bookings = await Booking.find({ agentId: new mongoose.Types.ObjectId(agentId) });
    const transactions = await Transaction.find({ agentId: new mongoose.Types.ObjectId(agentId) });

    // Combine bookings and transactions into ledger entries
    const entries = [];

    bookings.forEach(b => {
      entries.push({
        type: 'debit',
        docNo: b.docNo || 'N/A',
        description: b.description,
        amount: b.amount,
        date: new Date(b.date)
      });
    });

    transactions.forEach(t => {
      entries.push({
        type: t.type,
        docNo: t.docNo || 'N/A',
        description: t.description,
        amount: t.amount,
        date: new Date(t.date)
      });
    });

    // Sort by date
    entries.sort((a, b) => new Date(a.date) - new Date(b.date));

    // Calculate running balance
    let balance = 0;
    let totalDebit = 0;
    let totalCredit = 0;

    const ledger = entries.map(entry => {
      if (entry.type === 'debit') {
        balance += entry.amount;
        totalDebit += entry.amount;
      } else {
        balance -= entry.amount;
        totalCredit += entry.amount;
      }

      return { ...entry, balance };
    });

    // Create PDF
    const doc = new PDFDocument({ margin: 40, size: 'A4' });
    const filename = `Ledger_${agentId}.pdf`;
    const stream = fs.createWriteStream(`./pdf/${filename}`);
    doc.pipe(stream);

    // Header
    doc.fontSize(20).text('MAA SARYU TRAVELS', { align: 'center' });
    doc.moveDown();
    doc.fontSize(14).text(`Ledger Report for Agent ID: ${agentId}`, { align: 'left' });
    doc.moveDown(1.5);

    // Table Header
    const columnWidths = { date: 70, docNo: 70, description: 200, debit: 60, credit: 60, balance: 60 };
    const rowHeight = 20;
    let y = doc.y;

    doc.font('Helvetica-Bold').fontSize(12);
    doc.text('Date', 40, y);
    doc.text('Doc No', 40 + columnWidths.date, y);
    doc.text('Description', 40 + columnWidths.date + columnWidths.docNo, y);
    doc.text('Debit', 40 + columnWidths.date + columnWidths.docNo + columnWidths.description, y, { width: columnWidths.debit, align: 'right' });
    doc.text('Credit', 40 + columnWidths.date + columnWidths.docNo + columnWidths.description + columnWidths.debit, y, { width: columnWidths.credit, align: 'right' });
    doc.text('Balance', 40 + columnWidths.date + columnWidths.docNo + columnWidths.description + columnWidths.debit + columnWidths.credit, y, { width: columnWidths.balance, align: 'right' });
    y += rowHeight;
    doc.moveTo(40, y - 5).lineTo(550, y - 5).stroke();

    // Table rows
    doc.font('Helvetica').fontSize(10);
    ledger.forEach(entry => {
      const debit = entry.type === 'debit' ? entry.amount.toFixed(2) : '';
      const credit = entry.type === 'credit' ? entry.amount.toFixed(2) : '';

      doc.text(new Date(entry.date).toLocaleDateString('en-GB'), 40, y);
      doc.text(entry.docNo, 40 + columnWidths.date, y);
      doc.text(entry.description, 40 + columnWidths.date + columnWidths.docNo, y);
      doc.text(debit, 40 + columnWidths.date + columnWidths.docNo + columnWidths.description, y, { width: columnWidths.debit, align: 'right' });
      doc.text(credit, 40 + columnWidths.date + columnWidths.docNo + columnWidths.description + columnWidths.debit, y, { width: columnWidths.credit, align: 'right' });
      doc.text(entry.balance.toFixed(2), 40 + columnWidths.date + columnWidths.docNo + columnWidths.description + columnWidths.debit + columnWidths.credit, y, { width: columnWidths.balance, align: 'right' });

      y += rowHeight;

      // Add page if needed
      if (y > 750) {
        doc.addPage();
        y = 40;
      }
    });

    // Totals row
    y += 10;
    doc.font('Helvetica-Bold');
    doc.text('Totals', 40 + columnWidths.date + columnWidths.docNo, y);
    doc.text(totalDebit.toFixed(2), 40 + columnWidths.date + columnWidths.docNo + columnWidths.description, y, { width: columnWidths.debit, align: 'right' });
    doc.text(totalCredit.toFixed(2), 40 + columnWidths.date + columnWidths.docNo + columnWidths.description + columnWidths.debit, y, { width: columnWidths.credit, align: 'right' });
    doc.text(balance.toFixed(2), 40 + columnWidths.date + columnWidths.docNo + columnWidths.description + columnWidths.debit + columnWidths.credit, y, { width: columnWidths.balance, align: 'right' });

    // Finish PDF
    doc.end();

    stream.on('finish', () => {
      res.download(`./pdf/${filename}`);
    });

  } catch (err) {
    console.error('Error generating ledger PDF:', err);
    res.status(500).json({ msg: err.message });
  }
};
