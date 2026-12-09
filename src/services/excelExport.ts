import * as XLSX from 'xlsx';
import type {
  BusinessInquiryRecord,
  CustomerQueryRecord,
} from './inquiryStore';

function formatTimestamp(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function getDateStamp(): string {
  return new Date().toISOString().slice(0, 10);
}

function buildCustomerSheet(records: CustomerQueryRecord[]): XLSX.WorkSheet {
  const rows =
    records.length > 0
      ? records.map((item) => ({
          'Reference Code': item.referenceCode,
          'Submitted On': formatTimestamp(item.createdAt),
          Status: item.status,
          'Client Type': item.clientType,
          'Full Name': item.fullName,
          'Phone / WhatsApp': item.phone,
          'Email Address': item.email,
          'City / Location': item.location,
          'Related Topic / Vertical': item.topic,
          'Question Subject': item.subject,
          'Question / Doubt Details': item.message,
        }))
      : [
          {
            'Reference Code': '',
            'Submitted On': '',
            Status: '',
            'Client Type': '',
            'Full Name': '',
            'Phone / WhatsApp': '',
            'Email Address': '',
            'City / Location': '',
            'Related Topic / Vertical': '',
            'Question Subject': '',
            'Question / Doubt Details': '',
          },
        ];

  const sheet = XLSX.utils.json_to_sheet(rows);
  sheet['!cols'] = [
    { wch: 18 },
    { wch: 22 },
    { wch: 12 },
    { wch: 22 },
    { wch: 22 },
    { wch: 18 },
    { wch: 26 },
    { wch: 20 },
    { wch: 24 },
    { wch: 28 },
    { wch: 48 },
  ];
  return sheet;
}

function buildBusinessSheet(records: BusinessInquiryRecord[]): XLSX.WorkSheet {
  const rows =
    records.length > 0
      ? records.map((item) => ({
          'Reference Code': item.referenceCode,
          'Submitted On': formatTimestamp(item.createdAt),
          Status: item.status,
          'Partnership / Business Role': item.partnerType,
          'Full Name': item.fullName,
          'Phone / WhatsApp': item.phone,
          'Email Address': item.email,
          'State / Region': item.region,
          'District / Taluk / City': item.location,
          'Verticals of Interest': item.selectedVerticals.join(', '),
          'Business Idea / Background Notes': item.notes,
        }))
      : [
          {
            'Reference Code': '',
            'Submitted On': '',
            Status: '',
            'Partnership / Business Role': '',
            'Full Name': '',
            'Phone / WhatsApp': '',
            'Email Address': '',
            'State / Region': '',
            'District / Taluk / City': '',
            'Verticals of Interest': '',
            'Business Idea / Background Notes': '',
          },
        ];

  const sheet = XLSX.utils.json_to_sheet(rows);
  sheet['!cols'] = [
    { wch: 18 },
    { wch: 22 },
    { wch: 12 },
    { wch: 30 },
    { wch: 22 },
    { wch: 18 },
    { wch: 26 },
    { wch: 18 },
    { wch: 24 },
    { wch: 36 },
    { wch: 48 },
  ];
  return sheet;
}

export function exportCustomerQueriesExcel(records: CustomerQueryRecord[]): void {
  const workbook = XLSX.utils.book_new();
  const sheet = buildCustomerSheet(records);
  XLSX.utils.book_append_sheet(workbook, sheet, 'Customer Queries');
  XLSX.writeFile(workbook, `Agilavetri_Customer_Queries_${getDateStamp()}.xlsx`);
}

export function exportBusinessInquiriesExcel(records: BusinessInquiryRecord[]): void {
  const workbook = XLSX.utils.book_new();
  const sheet = buildBusinessSheet(records);
  XLSX.utils.book_append_sheet(workbook, sheet, 'Business Inquiries');
  XLSX.writeFile(workbook, `Agilavetri_Business_Inquiries_${getDateStamp()}.xlsx`);
}

export function exportCombinedSeparateSheetsExcel(
  customerRecords: CustomerQueryRecord[],
  businessRecords: BusinessInquiryRecord[]
): void {
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, buildCustomerSheet(customerRecords), 'Customer Queries');
  XLSX.utils.book_append_sheet(workbook, buildBusinessSheet(businessRecords), 'Business Inquiries');
  XLSX.writeFile(workbook, `Agilavetri_All_Queries_Separate_Sheets_${getDateStamp()}.xlsx`);
}
