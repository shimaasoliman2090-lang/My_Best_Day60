import { Preferences } from '@capacitor/preferences';
import { LocalNotifications } from '@capacitor/local-notifications';
export type Cat = 'beauty'|'reading'|'learning'|'quran'|'health'|'joy';
export const CATS: Record<Cat,string> = { beauty:'الجمال والأناقة', reading:'القراءة', learning:'التعلّم', quran:'القرآن والروحانيات', health:'الصحة والتغذية', joy:'السعادة والإيجابية' };
export interface Habit { id:string; title:string; cat:Cat }
export interface Journal { a:string; b:string; c:string; d:string; e:string }
export interface Rem { label:string; on:boolean; time:string }
export interface State { start:string; habits:Habit[]; done:Record<string,string[]>; journal:Record<string,Journal>; rem:Record<string,Rem> }
const H=(id:string,title:string,cat:Cat):Habit=>({id,title,cat});
export const initial = (): State => ({ start: today(),
  habits:[H('1','العناية بالبشرة','beauty'),H('2','العناية بالشعر والمظهر','beauty'),H('3','قراءة ١٠ صفحات','reading'),H('4','تعلّم مهارة ٣٠ دقيقة','learning'),
    H('5','ورد القرآن','quran'),H('6','أذكار الصباح والمساء','quran'),H('7','شرب ٨ أكواب ماء','health'),H('8','نشاط بدني','health'),H('9','النوم مبكراً','health'),H('10','ابتسامة وامتنان','joy')],
  done:{}, journal:{}, rem:{ wake:{label:'الاستيقاظ',on:true,time:'06:00'}, quran:{label:'القرآن',on:true,time:'07:30'}, study:{label:'القراءة والتعلّم',on:true,time:'17:00'}, review:{label:'المراجعة اليومية',on:true,time:'21:00'}, bed:{label:'النوم',on:false,time:'23:00'} } });
export const today = () => new Date().toLocaleDateString('en-CA',{timeZone:'Africa/Cairo'});
export const addDays = (d:string,n:number) => { const x=new Date(d+'T00:00:00Z'); x.setUTCDate(x.getUTCDate()+n); return x.toISOString().slice(0,10); };
export const dayNum = (s:State) => Math.round((Date.parse(today())-Date.parse(s.start))/864e5)+1;
export const pct = (s:State,d:string,cat?:Cat) => { const hs=s.habits.filter(h=>!cat||h.cat===cat); if(!hs.length) return 0; const dn=s.done[d]||[]; return Math.round(hs.filter(h=>dn.includes(h.id)).length/hs.length*100); };
export const streak = (s:State) => { let n=0, d=today(); if(pct(s,d)<70) d=addDays(d,-1); while(d>=s.start && pct(s,d)>=70){ n++; d=addDays(d,-1);} return n; };
const KEY='mybest60';
export async function load(): Promise<State> { try { const { value } = await Preferences.get({key:KEY}); if(value) return { ...initial(), ...JSON.parse(value) }; } catch {} return initial(); }
export async function save(s:State){ await Preferences.set({key:KEY,value:JSON.stringify(s)}); }
export async function schedule(rem:Record<string,Rem>){
  try { const p=await LocalNotifications.requestPermissions(); if(p.display!=='granted') return;
    const pend=await LocalNotifications.getPending(); if(pend.notifications.length) await LocalNotifications.cancel(pend);
    const notifications=Object.entries(rem).filter(([,r])=>r.on).map(([k,r],i)=>{ const [h,m]=r.time.split(':').map(Number);
      return { id:i+1, title:'My Best 60', body:'تذكير: '+r.label, schedule:{ on:{hour:h,minute:m}, allowWhileIdle:true } }; });
    if(notifications.length) await LocalNotifications.schedule({notifications});
  } catch {}
}
