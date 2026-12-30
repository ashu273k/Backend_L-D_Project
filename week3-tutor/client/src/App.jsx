import React,{useState}from'react';
const newChat=()=>({id:crypto.randomUUID(),title:'New Chat',messages:[]});
export default function App(){
 const [chats,setChats]=useState(()=>[newChat()]);
 const [activeId,setActiveId]=useState(()=>null);
 const [draft,setDraft]=useState('');
 const [pending,setPending]=useState(false);
 const [error,setError]=useState('');
 const active=chats.find(c=>c.id===(activeId||chats[0]?.id));
 const select=(id)=>{if(pending)return;setActiveId(id);setDraft('');setError('');};
 const add=()=>{if(pending)return;const chat=newChat();setChats(old=>[chat,...old]);select(chat.id);};
 const send=async e=>{
  e.preventDefault();const prompt=draft.trim();if(!prompt||!active||pending)return;
  const id=active.id;setPending(true);setError('');setDraft('');
  try {
   const response=await fetch('/api/tutor/chat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({conversationId:id,prompt})});
   const data=await response.json();
   if(!response.ok||!data.response||data.conversationId!==id)throw Error(data.error||'Unexpected server response');
   setChats(old=>old.map(c=>c.id===id?{...c,title:c.messages.length?c.title:prompt.slice(0,50),messages:[...c.messages,{role:'user',content:prompt},{role:'assistant',content:data.response}]}:c));
  }catch(e){setError(e.message);setDraft(prompt);}finally{setPending(false);}
 };
 return <main><aside><h2>Conversations</h2><button disabled={pending} onClick={add}>+ New Chat</button>{chats.map(c=><button className={active?.id===c.id?'selected':''} disabled={pending} key={c.id} onClick={()=>select(c.id)}>{c.title}</button>)}</aside><section><header><h1>AI Coding Tutor</h1><small>Week 3: isolated chats. This UI is stored only in React memory.</small></header><div className="messages">{active?.messages.map((m,i)=><article className={m.role} key={i}><strong>{m.role}</strong><p>{m.content}</p></article>)}{pending&&<p>Generating response…</p>}</div>{error&&<p role="alert" className="error">{error}</p>}<form onSubmit={send}><input aria-label="Your question" value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Ask about JavaScript, React, or DSA…" disabled={pending}/><button disabled={pending||!draft.trim()}>Send</button></form></section></main>;
}
