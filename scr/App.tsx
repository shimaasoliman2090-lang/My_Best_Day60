import { useEffect, useState } from 'react';
import { CATS, Cat, State, load, save, schedule, today, addDays, dayNum, pct, streak, initial } from './store';
const QUOTES=['خطوة صغيرة كل يوم تصنع تغييراً كبيراً.','أنتِ أقوى مما تظنين.','الاستمرار أجمل من الكمال.','ابدئي بما تستطيعين، وستزيد قدرتك.','كوني لطيفة مع نفسك وأنتِ تتقدمين.'];
type Tab='home'|'habits'|'journal'|'stats'|'settings';
const Ring=({p}:{p:number})=>{const r=52,c=2*Math.PI*r;return <svg width="130" height="130" viewBox="0 0 130 130"><circle cx="65" cy="65" r={r} className="ring-bg"/><circle cx="65" cy="65" r={r} className="ring" strokeDasharray={c} strokeDashoffset={c*(1-p/100)} transform="rotate(-90 65 65)"/><text x="65" y="72" textAnchor="middle" className="ring-t">{p}%</text></svg>;};
export default function App(){
  const [s,setS]=useState<State|null>(null); const [tab,setTab]=useState<Tab>('home'); const [date,setDate]=useState(today());
  const [nh,setNh]=useState(''); const [nc,setNc]=useState<Cat>('beauty'); const [bk,setBk]=useState(''); const [msg,setMsg]=useState('');
  useEffect(()=>{load().then(x=>{setS(x);schedule(x.rem);});},[]);
  if(!s) return <div className="load">…</div>;
  const upd=(f:(x:State)=>State)=>{const n=f(s);setS(n);save(n);};
  const dn=dayNum(s), shown=Math.min(Math.max(dn,1),60);
  const total=Math.round(Array.from({length:60},(_,i)=>pct(s,addDays(s.start,i))).reduce((a,b)=>a+b,0)/60);
  const toggle=(id:string)=>upd(x=>{const cur=x.done[date]||[];return {...x,done:{...x.done,[date]:cur.includes(id)?cur.filter(i=>i!==id):[...cur,id]}};});
  const j=s.journal[date]||{a:'',b:'',c:'',d:'',e:''};
  const days=Array.from({length:Math.min(Math.max(dn,1),60)},(_,i)=>addDays(s.start,i));
  const Habits=()=><div>{s.habits.map(h=><label key={h.id} className={'habit'+((s.done[date]||[]).includes(h.id)?' on':'')}><input type="checkbox" checked={(s.done[date]||[]).includes(h.id)} onChange={()=>toggle(h.id)}/><span>{h.title}<small>{CATS[h.cat]}</small></span></label>)}</div>;
  return <div className="app"><main>
    {tab==='home'&&<>
      <h1>أهلاً بكِ 🌸</h1>
      <div className="card center"><Ring p={pct(s,today())}/><h2>اليوم {shown} من 60</h2><p>الإنجاز الكلي {total}% · سلسلة النجاح {streak(s)} 🔥</p>
        {dn>60&&<p className="cele">🎉 مبروك! أتممتِ رحلة الـ 60 يوماً 🎉</p>}{dn<1&&<p>تبدأ رحلتك في {s.start}</p>}</div>
      <div className="card quote">“{QUOTES[(shown-1)%QUOTES.length]}”</div>
      <h3>عادات اليوم ({(s.done[today()]||[]).length}/{s.habits.length})</h3>{date!==today()&&setDate(today())as never}<Habits/>
      <h3>الأقسام</h3><div className="grid">{(Object.keys(CATS) as Cat[]).map(c=><button key={c} className="card cat" onClick={()=>setTab('stats')}>{CATS[c]}<b>{pct(s,today(),c)}%</b></button>)}</div></>}
    {tab==='habits'&&<>
      <h1>العادات</h1><input type="date" value={date} min={s.start} max={today()} onChange={e=>setDate(e.target.value)}/>
      <p>إنجاز اليوم: {pct(s,date)}%</p><Habits/>
      <h3>العادات الفائتة</h3>{days.filter(d=>d<today()&&pct(s,d)<100).slice(-5).map(d=><div key={d} className="miss" onClick={()=>setDate(d)}>{d} — {pct(s,d)}%</div>)}
      <h3>إضافة عادة</h3><div className="row"><input placeholder="عنوان العادة" value={nh} onChange={e=>setNh(e.target.value)}/>
      <select value={nc} onChange={e=>setNc(e.target.value as Cat)}>{(Object.keys(CATS) as Cat[]).map(c=><option key={c} value={c}>{CATS[c]}</option>)}</select>
      <button onClick={()=>{if(!nh.trim())return;upd(x=>({...x,habits:[...x.habits,{id:String(Date.now()),title:nh.trim(),cat:nc}]}));setNh('');}}>إضافة</button></div>
      <h3>تعديل / حذف</h3>{s.habits.map(h=><div className="row" key={h.id}><input value={h.title} onChange={e=>upd(x=>({...x,habits:x.habits.map(k=>k.id===h.id?{...k,title:e.target.value}:k)}))}/><button className="ghost" onClick={()=>confirm('حذف هذه العادة؟')&&upd(x=>({...x,habits:x.habits.filter(k=>k.id!==h.id)}))}>حذف</button></div>)}</>}
    {tab==='journal'&&<>
      <h1>اليوميات</h1><input type="date" value={date} min={s.start} max={today()} onChange={e=>setDate(e.target.value)}/>
      {([['a','ماذا أنجزتُ اليوم؟'],['b','ما الذي أسعدني؟'],['c','ماذا تعلمتُ؟'],['d','ماذا أحسّن غداً؟'],['e','ملاحظات شخصية']] as const).map(([k,q])=><div key={k}><h3>{q}</h3><textarea rows={3} value={j[k]} onChange={e=>upd(x=>({...x,journal:{...x.journal,[date]:{...j,[k]:e.target.value}}}))}/></div>)}</>}
    {tab==='stats'&&<>
      <h1>الإحصائيات</h1><h3>الإنجاز اليومي (آخر 14 يوماً)</h3>
      <svg viewBox="0 0 280 100" className="chart">{days.slice(-14).map((d,i)=><rect key={d} x={i*20+2} y={100-pct(s,d)} width="14" height={pct(s,d)} rx="4"/>)}</svg>
      <h3>أداء الأسبوع الأخير</h3><p>{Math.round(days.slice(-7).reduce((a,d)=>a+pct(s,d),0)/Math.max(1,days.slice(-7).length))}%</p>
      <h3>أداء الأقسام</h3>{(Object.keys(CATS) as Cat[]).map(c=>{const v=Math.round(days.reduce((a,d)=>a+pct(s,d,c),0)/Math.max(1,days.length));return <div key={c}>{CATS[c]} {v}%<div className="bar"><i style={{width:v+'%'}}/></div></div>;})}
      <h3>تقدّم الـ 60 يوماً</h3><div className="dots">{Array.from({length:60},(_,i)=>{const d=addDays(s.start,i),p=pct(s,d);return <i key={d} style={{opacity:d>today()?.15:.25+p/133}}/>;})}</div>
      <h3>السلاسل</h3>{s.habits.map(h=>{let n=0,d=today();if(!(s.done[d]||[]).includes(h.id))d=addDays(d,-1);while(d>=s.start&&(s.done[d]||[]).includes(h.id)){n++;d=addDays(d,-1);}return <div key={h.id}>{h.title}: {n} يوم</div>;})}</>}
    {tab==='settings'&&<>
      <h1>الإعدادات</h1><h3>تاريخ بدء الرحلة</h3><input type="date" value={s.start} onChange={e=>e.target.value&&upd(x=>({...x,start:e.target.value}))}/>
      <h3>التذكيرات</h3>{Object.entries(s.rem).map(([k,r])=><div className="row" key={k}><label><input type="checkbox" checked={r.on} onChange={e=>{const rem={...s.rem,[k]:{...r,on:e.target.checked}};upd(x=>({...x,rem}));schedule(rem);}}/> {r.label}</label>
        <input type="time" value={r.time} onChange={e=>{const rem={...s.rem,[k]:{...r,time:e.target.value}};upd(x=>({...x,rem}));schedule(rem);}}/></div>)}
      <h3>النسخ الاحتياطي</h3><textarea rows={4} placeholder="الصقي نسخة JSON هنا للاستيراد" value={bk} onChange={e=>setBk(e.target.value)}/>
      <div className="row"><button onClick={()=>{const t=JSON.stringify(s);setBk(t);navigator.clipboard?.writeText(t).catch(()=>{});setMsg('تم التصدير: النص في الصندوق (ونُسخ إن أمكن). احفظيه في مكان آمن.');}}>تصدير</button>
      <button onClick={()=>{try{const o=JSON.parse(bk);if(!o.habits||!o.done)throw 0;if(!confirm('سيستبدل هذا بياناتك الحالية. متأكدة؟'))return;const n={...initial(),...o};setS(n);save(n);schedule(n.rem);setMsg('تم الاستيراد ✅');}catch{setMsg('ملف غير صالح — لم يتغير شيء.');}}}>استيراد</button></div>{msg&&<p>{msg}</p>}</>}
  </main>
  <nav>{([['home','الرئيسية'],['habits','العادات'],['journal','اليوميات'],['stats','إحصائيات'],['settings','إعدادات']] as [Tab,string][]).map(([t,l])=><button key={t} className={tab===t?'a':''} onClick={()=>setTab(t)}>{l}</button>)}</nav></div>;
}
