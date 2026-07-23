export const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));

export const DEFAULT_MACHINE_ID = '13000008';
export const DEFAULT_BATCH_ID = '1';
export const DEFAULT_VAT_PERCENT = 10;

export const EMPTY_SALE = {
  receiptcount: '0',
  gto: '0.00',
  vat: '0.00',
  discount: '0.00',
  servicecharge: '0.00',
  noofpax: '0',
  cash: '0.00',
  atm: '0.00',
  visa: '0.00',
  mastercard: '0.00',
  amex: '0.00',
  voucher: '0.00',
  othersamount: '0.00',
};
