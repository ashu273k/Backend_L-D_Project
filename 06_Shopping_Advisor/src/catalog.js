export const products=[
{id:1,name:'Lenovo IdeaPad',category:'laptop',price:45000,stock:8,ram:'8GB'},
{id:2,name:'ASUS Vivobook',category:'laptop',price:55000,stock:5,ram:'16GB'},
{id:3,name:'MacBook Air',category:'laptop',price:90000,stock:3,ram:'16GB'},
{id:4,name:'Dell Inspiron',category:'laptop',price:60000,stock:0,ram:'16GB'},
{id:5,name:'Logitech Mouse',category:'accessories',price:1500,stock:20},
{id:6,name:'Mechanical Keyboard',category:'accessories',price:3500,stock:12}
];
export function searchProduct(productName){const query=productName.trim().toLowerCase();return products.filter(p=>p.name.toLowerCase().includes(query));}
export function filterProducts({category,maxPrice,minRamGB}){
return products.filter(p=>p.category===category.trim().toLowerCase()&&(maxPrice===undefined||p.price<=maxPrice)&&(minRamGB===undefined||parseInt(p.ram||'0',10)>=minRamGB));
}
export function checkStock(productName){return searchProduct(productName).map(({name,stock,price})=>({name,stock,price,available:stock>0}));}
