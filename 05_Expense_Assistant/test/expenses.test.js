import{test}from'node:test';import assert from'node:assert/strict';import{totalExpenses,categoryExpenses,expenseBreakdown,budgetStatus}from'../src/expenses.js';
test('total',()=>assert.equal(totalExpenses(),13500));
test('food',()=>assert.equal(categoryExpenses('food').amount,2200));
test('shopping',()=>assert.equal(categoryExpenses(' SHOPPING ').amount,5500));
test('breakdown',()=>assert.deepEqual(expenseBreakdown(),{food:2200,travel:1800,shopping:5500,entertainment:2200,utilities:1800}));
test('remaining',()=>assert.equal(budgetStatus().remaining,6500));
test('overspend',()=>assert.equal(budgetStatus(8000).remainingAfterPurchase,-1500));
test('unknown category',()=>assert.equal(categoryExpenses('rent').found,false));
