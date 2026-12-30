import{test}from'node:test';import assert from'node:assert/strict';import{searchProduct,filterProducts,checkStock}from'../src/catalog.js';
test('MacBook price',()=>assert.equal(searchProduct('macbook')[0].price,90000));
test('inclusive 60k',()=>assert.equal(filterProducts({category:'laptop',maxPrice:60000}).length,3));
test('ASUS fits',()=>assert.deepEqual(filterProducts({category:'laptop',maxPrice:60000,minRamGB:16}).filter(p=>p.stock>0).map(p=>p.name),['ASUS Vivobook']));
test('Dell unavailable',()=>assert.equal(checkStock('Dell Inspiron')[0].available,false));
test('accessories',()=>assert.equal(filterProducts({category:'accessories'}).length,2));
test('unknown product',()=>assert.deepEqual(searchProduct('unknown'),[]));
