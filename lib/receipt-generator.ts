import jsPDF from 'jspdf';
import { paystackUtils } from './paystack';

export interface ReceiptData {
  orderReference: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  customerAddress?: string;
  paymentDate: string;
  dueDate?: string;
  items: Array<{
    id: string;
    name: string;
    description?: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    type: 'course' | 'upsell' | 'bonus' | 'fee';
  }>;
  subtotal: number;
  taxes?: Array<{
    name: string;
    rate: number;
    amount: number;
  }>;
  fees?: Array<{
    name: string;
    amount: number;
  }>;
  discounts?: Array<{
    name: string;
    amount: number;
  }>;
  totalAmount: number;
  paymentMethod: string;
  transactionId: string;
  notes?: string;
  companyInfo: {
    name: string;
    address: string[];
    phone: string;
    email: string;
    website?: string;
    logo?: string;
  };
}

export class ReceiptGenerator {
  private pdf: jsPDF;
  private pageWidth: number;
  private pageHeight: number;
  private margin: number;
  private yPosition: number;

  constructor() {
    this.pdf = new jsPDF();
    this.pageWidth = this.pdf.internal.pageSize.getWidth();
    this.pageHeight = this.pdf.internal.pageSize.getHeight();
    this.margin = 20;
    this.yPosition = this.margin;
  }

  async generateReceipt(data: ReceiptData): Promise<Blob> {
    // Reset position
    this.yPosition = this.margin;

    // Add header
    this.addHeader(data.companyInfo);
    
    // Add receipt title
    this.addReceiptTitle(data.orderReference);
    
    // Add customer information
    this.addCustomerInfo(data);
    
    // Add order details
    this.addOrderDetails(data);
    
    // Add items table
    this.addItemsTable(data.items);
    
    // Add totals
    this.addTotals(data);
    
    // Add payment information
    this.addPaymentInfo(data);
    
    // Add footer
    this.addFooter(data);

    // Return PDF as blob
    return this.pdf.output('blob');
  }

  private addHeader(companyInfo: ReceiptData['companyInfo']) {
    // Company name
    this.pdf.setFontSize(20);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text(companyInfo.name, this.margin, this.yPosition);
    this.yPosition += 10;

    // Company details
    this.pdf.setFontSize(10);
    this.pdf.setFont('helvetica', 'normal');
    
    companyInfo.address.forEach(line => {
      this.pdf.text(line, this.margin, this.yPosition);
      this.yPosition += 5;
    });

    this.pdf.text(`Phone: ${companyInfo.phone}`, this.margin, this.yPosition);
    this.yPosition += 5;
    
    this.pdf.text(`Email: ${companyInfo.email}`, this.margin, this.yPosition);
    this.yPosition += 5;

    if (companyInfo.website) {
      this.pdf.text(`Website: ${companyInfo.website}`, this.margin, this.yPosition);
      this.yPosition += 5;
    }

    this.yPosition += 10;
  }

  private addReceiptTitle(reference: string) {
    // Receipt title
    this.pdf.setFontSize(16);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('RECEIPT', this.pageWidth / 2, this.yPosition, { align: 'center' });
    this.yPosition += 15;

    // Receipt number
    this.pdf.setFontSize(12);
    this.pdf.setFont('helvetica', 'normal');
    this.pdf.text(`Receipt #: ${reference}`, this.margin, this.yPosition);
    this.yPosition += 10;

    // Add horizontal line
    this.pdf.line(this.margin, this.yPosition, this.pageWidth - this.margin, this.yPosition);
    this.yPosition += 10;
  }

  private addCustomerInfo(data: ReceiptData) {
    this.pdf.setFontSize(12);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('Bill To:', this.margin, this.yPosition);
    this.yPosition += 8;

    this.pdf.setFont('helvetica', 'normal');
    this.pdf.text(data.customerName, this.margin, this.yPosition);
    this.yPosition += 6;
    
    this.pdf.text(data.customerEmail, this.margin, this.yPosition);
    this.yPosition += 6;

    if (data.customerPhone) {
      this.pdf.text(data.customerPhone, this.margin, this.yPosition);
      this.yPosition += 6;
    }

    if (data.customerAddress) {
      this.pdf.text(data.customerAddress, this.margin, this.yPosition);
      this.yPosition += 6;
    }

    this.yPosition += 5;
  }

  private addOrderDetails(data: ReceiptData) {
    const rightX = this.pageWidth - this.margin - 80;

    this.pdf.setFontSize(10);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('Receipt Date:', rightX, this.yPosition);
    this.pdf.setFont('helvetica', 'normal');
    this.pdf.text(new Date(data.paymentDate).toLocaleDateString('en-NG'), rightX + 30, this.yPosition);
    this.yPosition += 6;

    if (data.dueDate) {
      this.pdf.setFont('helvetica', 'bold');
      this.pdf.text('Due Date:', rightX, this.yPosition);
      this.pdf.setFont('helvetica', 'normal');
      this.pdf.text(new Date(data.dueDate).toLocaleDateString('en-NG'), rightX + 30, this.yPosition);
      this.yPosition += 6;
    }

    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('Payment Method:', rightX, this.yPosition);
    this.pdf.setFont('helvetica', 'normal');
    this.pdf.text(data.paymentMethod.toUpperCase(), rightX + 30, this.yPosition);
    this.yPosition += 6;

    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('Transaction ID:', rightX, this.yPosition);
    this.pdf.setFont('helvetica', 'normal');
    this.pdf.text(data.transactionId, rightX + 30, this.yPosition);
    this.yPosition += 10;
  }

  private addItemsTable(items: ReceiptData['items']) {
    // Table headers
    const tableY = this.yPosition;
    const headers = ['Description', 'Qty', 'Unit Price', 'Total'];
    const columnWidths = [100, 20, 30, 30];
    const columnX = [this.margin, this.margin + 100, this.margin + 120, this.margin + 150];

    this.pdf.setFontSize(10);
    this.pdf.setFont('helvetica', 'bold');

    // Draw header background
    this.pdf.setFillColor(240, 240, 240);
    this.pdf.rect(this.margin, tableY - 3, this.pageWidth - 2 * this.margin, 10, 'F');

    // Draw headers
    headers.forEach((header, index) => {
      this.pdf.text(header, columnX[index], tableY + 3);
    });

    this.yPosition = tableY + 12;

    // Draw items
    this.pdf.setFont('helvetica', 'normal');
    items.forEach((item, index) => {
      // Alternate row background
      if (index % 2 === 1) {
        this.pdf.setFillColor(250, 250, 250);
        this.pdf.rect(this.margin, this.yPosition - 3, this.pageWidth - 2 * this.margin, 8, 'F');
      }

      this.pdf.text(item.name, columnX[0], this.yPosition);
      this.pdf.text(item.quantity.toString(), columnX[1], this.yPosition);
      this.pdf.text(paystackUtils.formatAmount(item.unitPrice), columnX[2], this.yPosition);
      this.pdf.text(paystackUtils.formatAmount(item.totalPrice), columnX[3], this.yPosition);
      
      this.yPosition += 8;

      // Add description if available
      if (item.description) {
        this.pdf.setFontSize(8);
        this.pdf.setTextColor(100, 100, 100);
        this.pdf.text(item.description, columnX[0] + 5, this.yPosition);
        this.pdf.setFontSize(10);
        this.pdf.setTextColor(0, 0, 0);
        this.yPosition += 6;
      }
    });

    // Draw table border
    this.pdf.rect(this.margin, tableY - 3, this.pageWidth - 2 * this.margin, this.yPosition - tableY + 3);
    
    this.yPosition += 10;
  }

  private addTotals(data: ReceiptData) {
    const rightX = this.pageWidth - this.margin - 60;
    
    this.pdf.setFontSize(10);

    // Subtotal
    this.pdf.setFont('helvetica', 'normal');
    this.pdf.text('Subtotal:', rightX - 40, this.yPosition);
    this.pdf.text(paystackUtils.formatAmount(data.subtotal), rightX, this.yPosition);
    this.yPosition += 6;

    // Discounts
    if (data.discounts && data.discounts.length > 0) {
      data.discounts.forEach(discount => {
        this.pdf.setTextColor(0, 150, 0);
        this.pdf.text(`${discount.name}:`, rightX - 40, this.yPosition);
        this.pdf.text(`-${paystackUtils.formatAmount(discount.amount)}`, rightX, this.yPosition);
        this.yPosition += 6;
      });
      this.pdf.setTextColor(0, 0, 0);
    }

    // Fees
    if (data.fees && data.fees.length > 0) {
      data.fees.forEach(fee => {
        this.pdf.text(`${fee.name}:`, rightX - 40, this.yPosition);
        this.pdf.text(paystackUtils.formatAmount(fee.amount), rightX, this.yPosition);
        this.yPosition += 6;
      });
    }

    // Taxes
    if (data.taxes && data.taxes.length > 0) {
      data.taxes.forEach(tax => {
        this.pdf.text(`${tax.name} (${tax.rate}%):`, rightX - 40, this.yPosition);
        this.pdf.text(paystackUtils.formatAmount(tax.amount), rightX, this.yPosition);
        this.yPosition += 6;
      });
    }

    // Total line
    this.pdf.line(rightX - 45, this.yPosition, rightX + 15, this.yPosition);
    this.yPosition += 8;

    // Total amount
    this.pdf.setFontSize(12);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('Total:', rightX - 40, this.yPosition);
    this.pdf.text(paystackUtils.formatAmount(data.totalAmount), rightX, this.yPosition);
    this.yPosition += 15;
  }

  private addPaymentInfo(data: ReceiptData) {
    this.pdf.setFontSize(10);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('Payment Information:', this.margin, this.yPosition);
    this.yPosition += 8;

    this.pdf.setFont('helvetica', 'normal');
    this.pdf.text(`Payment Status: PAID`, this.margin, this.yPosition);
    this.yPosition += 6;

    this.pdf.text(`Payment Date: ${new Date(data.paymentDate).toLocaleDateString('en-NG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })}`, this.margin, this.yPosition);
    this.yPosition += 6;

    this.pdf.text(`Transaction Reference: ${data.orderReference}`, this.margin, this.yPosition);
    this.yPosition += 15;
  }

  private addFooter(data: ReceiptData) {
    // Notes
    if (data.notes) {
      this.pdf.setFontSize(10);
      this.pdf.setFont('helvetica', 'bold');
      this.pdf.text('Notes:', this.margin, this.yPosition);
      this.yPosition += 6;

      this.pdf.setFont('helvetica', 'normal');
      const notes = this.pdf.splitTextToSize(data.notes, this.pageWidth - 2 * this.margin);
      this.pdf.text(notes, this.margin, this.yPosition);
      this.yPosition += notes.length * 5 + 10;
    }

    // Thank you message
    this.pdf.setFontSize(12);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('Thank you for your business!', this.pageWidth / 2, this.yPosition, { align: 'center' });
    this.yPosition += 10;

    // Support information
    this.pdf.setFontSize(9);
    this.pdf.setFont('helvetica', 'normal');
    this.pdf.setTextColor(100, 100, 100);
    this.pdf.text('For support, please contact us at support@kennynwokoye.com or +234 803 123 4567', 
      this.pageWidth / 2, this.yPosition, { align: 'center' });
    this.yPosition += 8;

    // Generated timestamp
    this.pdf.text(`Generated on ${new Date().toLocaleDateString('en-NG', {
      year: 'numeric',
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })}`, this.pageWidth / 2, this.yPosition, { align: 'center' });
  }

  static async generateReceiptFromOrderData(orderData: any): Promise<Blob> {
    const generator = new ReceiptGenerator();

    // Transform order data to receipt format
    const receiptData: ReceiptData = {
      orderReference: orderData.reference,
      customerName: orderData.customer.name,
      customerEmail: orderData.customer.email,
      customerPhone: orderData.customer.phone,
      paymentDate: orderData.paidAt,
      items: orderData.items.map((item: any) => ({
        id: item.id,
        name: item.name,
        description: item.description,
        quantity: 1,
        unitPrice: item.price,
        totalPrice: item.price,
        type: item.type,
      })),
      subtotal: orderData.totalAmount,
      totalAmount: orderData.totalAmount,
      paymentMethod: orderData.paymentMethod,
      transactionId: orderData.transactionId,
      companyInfo: {
        name: 'Internet Business School',
        address: [
          'Kenny Nwokoye Business Solutions',
          'Lagos, Nigeria'
        ],
        phone: '+234 803 123 4567',
        email: 'support@kennynwokoye.com',
        website: 'https://kennynwokoye.com'
      },
      notes: 'Access to your course(s) has been granted. Check your email for login details.'
    };

    return generator.generateReceipt(receiptData);
  }

  static async downloadReceipt(orderData: any, filename?: string) {
    const blob = await this.generateReceiptFromOrderData(orderData);
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = filename || `receipt-${orderData.reference}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
  }
}