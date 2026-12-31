export function parsePrice(value) {
  const clean = String(value ?? '').replace(/[\s\u00a0₽]/g, '').replace(/руб\.?/gi, '').replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null;
  const n = Number(clean); return Number.isFinite(n) && n <= 999999999 ? n : null;
}
export function eanCheckDigit(code) {
  if (!/^\d{12}$/.test(code)) throw new Error('Нужны первые 12 цифр EAN-13');
  return String((10 - [...code].reduce((s,c,i) => s + Number(c) * (i % 2 ? 3 : 1), 0) % 10) % 10);
}
export function barcodeError(code, format) {
  if (!code) return 'Введите штрихкод';
  if (format === 'EAN13') return !/^\d{13}$/.test(code) ? 'EAN-13: ровно 13 цифр' : eanCheckDigit(code.slice(0,12)) !== code[12] ? 'Неверная контрольная цифра EAN-13' : '';
  return !/^[\x20-\x7e]{1,40}$/.test(code) ? 'CODE128: 1–40 латинских букв, цифр или знаков ASCII' : '';
}
export function validateProduct(product, mode, format) {
  if (!product.name.trim()) return 'Укажите название';
  if (product.name.length > 120) return 'Название: не больше 120 символов';
  if (product.sku.length > 40) return 'Артикул: не больше 40 символов';
  if (!Number.isInteger(Number(product.qty)) || Number(product.qty) < 1 || Number(product.qty) > 500) return 'Количество: целое число от 1 до 500';
  if (mode === 'price' && parsePrice(product.price) === null) return 'Укажите корректную цену, например 1 250,50';
  if (mode === 'barcode') return barcodeError(product.barcode.trim(), format);
  return '';
}
export function pagination(products, width, height, gap = 2) {
  const columns = Math.floor((190 + gap) / (width + gap));
  const rows = Math.floor((277 + gap) / (height + gap));
  if (columns < 1 || rows < 1) throw new Error('Размер этикетки больше листа А4');
  const count = products.reduce((sum,p) => sum + Number(p.qty),0);
  if (count > 1000) throw new Error('За один раз можно напечатать до 1 000 этикеток. Разделите список на несколько частей.');
  const items = products.flatMap(p => Array.from({length:Number(p.qty)}, () => p));
  return {columns, rows, count, pages:Array.from({length:Math.ceil(count/(columns*rows))}, (_,i) => items.slice(i*columns*rows,(i+1)*columns*rows))};
}
