// Week 3 Assignment 01: demonstrate the broken shared-array approach before using a Map.
export function createSharedArrayDemo() {
 const messages = [];
 return {append: (conversationId, role, content) => messages.push({conversationId,role,content}), history: () => messages.map(({role,content})=>({role,content}))};
}
export function createMapMemory() {
 const histories=new Map();
 return {
  get(id){return (histories.get(id)||[]).map(m=>({...m}));},
  saveTurn(id,prompt,response){const old=histories.get(id)||[];histories.set(id,[...old,{role:'user',content:prompt},{role:'assistant',content:response}]);},
  clear(id){histories.delete(id);},
  ids(){return [...histories.keys()];}
 };
}
