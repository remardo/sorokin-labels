import test from 'node:test';
import assert from 'node:assert/strict';
import {parsePrice,eanCheckDigit,barcodeError,validateProduct,pagination} from '../src/core.js';
test('Russian money and invalid prices',()=>{assert.equal(parsePrice('1 250,50 ₽'),1250.5);assert.equal(parsePrice('0'),0);for(const n of ['', '-10','abc','1,2,3','Infinity','1.234'])assert.equal(parsePrice(n),null)});
test('EAN checksum and format',()=>{assert.equal(eanCheckDigit('460123456789'),'3');assert.equal(barcodeError('4601234567893','EAN13'),'');assert.ok(barcodeError('4601234567894','EAN13'));assert.ok(barcodeError('460123456789','EAN13'));assert.ok(barcodeError('товар','CODE128'));assert.equal(barcodeError('SKU-001','CODE128'),'')});
test('Product validation mode-specific',()=>{const p={name:'Чай',sku:'A',qty:'2',price:'12,50',barcode:''};assert.equal(validateProduct(p,'price','CODE128'),'');assert.ok(validateProduct(p,'barcode','CODE128'));assert.ok(validateProduct({...p,qty:'1.5'},'price','CODE128'));assert.ok(validateProduct({...p,name:' '},'price','CODE128'))});
test('A4 layout and safe limits',()=>{const p=pagination([{qty:30}],60,40);assert.equal(p.columns,3);assert.equal(p.rows,6);assert.equal(p.pages.length,2);assert.equal(p.pages[1].length,12);assert.throws(()=>pagination([{qty:1001}],60,40));assert.throws(()=>pagination([{qty:1}],200,40))});
