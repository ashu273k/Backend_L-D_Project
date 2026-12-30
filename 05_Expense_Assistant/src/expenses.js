export const expenses=[{id:1,category:'food',amount:450},{id:2,category:'travel',amount:1200},{id:3,category:'shopping',amount:2500},{id:4,category:'food',amount:800},{id:5,category:'entertainment',amount:1500},{id:6,category:'travel',amount:600},{id:7,category:'food',amount:950},{id:8,category:'shopping',amount:3000},{id:9,category:'utilities',amount:1800},{id:10,category:'entertainment',amount:700}];
export const monthlyBudget=20000;
export const totalExpenses=()=>expenses.reduce((total,e)=>total+e.amount,0);
export const categoryExpenses=category=>{const name=category.trim().toLowerCase();const matching=expenses.filter(e=>e.category===name);return {category:name,found:matching.length>0,amount:matching.reduce((s,e)=>s+e.amount,0),currency:'INR'}};
export const expenseBreakdown=()=>Object.fromEntries([...new Set(expenses.map(e=>e.category))].map(category=>[category,categoryExpenses(category).amount]));
export const budgetStatus=(proposedAmount=0)=>({budget:monthlyBudget,spent:totalExpenses(),remaining:monthlyBudget-totalExpenses(),proposedAmount,remainingAfterPurchase:monthlyBudget-totalExpenses()-proposedAmount,currency:'INR'});
