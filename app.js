(() => {
"use strict";
const STORE="palabras.v2", VERSION=2, DATA_URLS=[
"https://vocabularybuilding.org/data/spanish-1-words.csv",
"https://vocabularybuilding.org/data/spanish-2-words.csv",
"https://vocabularybuilding.org/data/spanish-3-words.csv"
];
const $=id=>document.getElementById(id), form=$("wordForm"), entriesEl=$("entries");
let entries=[], editing=null, shown=60, query="";
const status=m=>$("status").textContent=m;
const uid=()=>crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2);
function persist(){localStorage.setItem(STORE,JSON.stringify({version:VERSION,entries}));}
function parseCSV(text){
 const rows=[];let row=[],cell="",quoted=false;
 for(let i=0;i<text.length;i++){const c=text[i],n=text[i+1];
  if(c==='"'&&quoted&&n==='"'){cell+='"';i++;}
  else if(c==='"')quoted=!quoted;
  else if(c===','&&!quoted){row.push(cell);cell="";}
  else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&n==='\n')i++;row.push(cell);if(row.some(x=>x.trim()))rows.push(row);row=[];cell="";}
  else cell+=c;
 }row.push(cell);if(row.some(x=>x.trim()))rows.push(row);return rows;
}
function norm(s){return String(s||"").toLowerCase().replace(/[^a-z]/g,"");}
function parseBand(csv,bandStart){
 const rows=parseCSV(csv);if(!rows.length)return [];
 let header=rows[0].map(norm), hasHeader=header.some(x=>["spanish","word","es","headword"].includes(x));
 let wi=hasHeader?header.findIndex(x=>["spanish","word","es","headword"].includes(x)):0;
 let ei=hasHeader?header.findIndex(x=>["english","meaning","translation","definition","en"].includes(x)):2;
 let pi=hasHeader?header.findIndex(x=>["partofspeech","pos","part"].includes(x)):1;
 if(wi<0)wi=0;if(ei<0)ei=rows[0].length-1;
 return rows.slice(hasHeader?1:0).map((r,i)=>{
  const word=(r[wi]||"").trim(), meaning=(r[ei]||"").trim(), pos=pi>=0?(r[pi]||"").trim():"";
  if(!word||!meaning||norm(word)==="spanish")return null;
  return {id:"freq-"+bandStart+"-"+i,spanish:word,english:meaning,note:pos?`Part of speech: ${pos}`:"",source:"frequency",rankBand:bandStart===1?"1–1,000":bandStart===1001?"1,001–2,500":"2,501–5,000"};
 }).filter(Boolean);
}
async function loadSeed(){
 const saved=localStorage.getItem(STORE);
 if(saved){try{const d=JSON.parse(saved);if(d.version===VERSION&&Array.isArray(d.entries)){entries=d.entries;render();return;}}catch{}}
 $("count").textContent="Loading vocabulary…";status("Loading the built-in Spanish vocabulary. Please stay online for the first load.");
 try{
  const bands=await Promise.all(DATA_URLS.map(async (url,i)=>{
   const res=await fetch(url,{cache:"no-cache"});if(!res.ok)throw new Error("Vocabulary file could not be downloaded.");
   return parseBand(await res.text(),[1,1001,2501][i]);
  }));
  entries=bands.flat().sort((a,b)=>(a.rank||0)-(b.rank||0));
  if(!entries.length)throw new Error("No vocabulary entries were returned.");
  persist();render();status(`Loaded ${entries.length.toLocaleString()} translated words from the top 5,000 frequency ranks.`);
 }catch(err){
  entries=[];render();status("The vocabulary could not load automatically. Please open the app while online and reload. "+err.message);
 }
}
function render(){
 const filtered=entries.filter(x=>!query||x.spanish.toLocaleLowerCase().includes(query)||x.english.toLocaleLowerCase().includes(query)||x.note.toLocaleLowerCase().includes(query));
 $("count").textContent=`${filtered.length.toLocaleString()} ${filtered.length===1?"word":"words"}${query?" found":""}`;
 entriesEl.replaceChildren();
 if(!filtered.length){const e=document.createElement("div");e.className="empty";e.textContent=query?"No matching words. Try another search.":"Your vocabulary list is empty. Connect to the internet and reload to load the built-in list.";entriesEl.append(e);$("more").classList.add("hidden");return;}
 filtered.slice(0,shown).forEach(item=>{
  const card=document.createElement("article");card.className="entry";
  const w=document.createElement("div");w.className="word";w.textContent=item.spanish;
  const t=document.createElement("div");t.className="translation";t.textContent=item.english;
  card.append(w,t);
  if(item.note){const n=document.createElement("div");n.className="meta";n.textContent=item.note;card.append(n);}
  if(item.source==="frequency"){const m=document.createElement("div");m.className="meta";m.textContent=`Frequency band · ${item.rankBand||"Top 5,000"}`;card.append(m);}
  const actions=document.createElement("div");actions.className="actions";
  const edit=document.createElement("button");edit.type="button";edit.className="secondary";edit.textContent="Edit";edit.addEventListener("click",()=>beginEdit(item.id));
  const del=document.createElement("button");del.type="button";del.className="danger";del.textContent="Delete";del.addEventListener("click",()=>remove(item.id));
  actions.append(edit,del);card.append(actions);entriesEl.append(card);
 });
 $("more").classList.toggle("hidden",filtered.length<=shown);
}
function beginEdit(id){const x=entries.find(x=>x.id===id);if(!x)return;editing=id;$("spanish").value=x.spanish;$("english").value=x.english;$("note").value=x.note||"";$("saveButton").textContent="Save changes";$("cancelEdit").classList.remove("hidden");$("formTitle").textContent="Edit word";window.scrollTo({top:0,behavior:"smooth"});}
function reset(){editing=null;form.reset();$("saveButton").textContent="＋ Add word";$("cancelEdit").classList.add("hidden");$("formTitle").textContent="Add a word";}
function remove(id){const x=entries.find(x=>x.id===id);if(!x||!confirm(`Delete “${x.spanish}”?`))return;entries=entries.filter(x=>x.id!==id);persist();render();if(editing===id)reset();status("Word deleted.");}
form.addEventListener("submit",e=>{e.preventDefault();const s=$("spanish").value.trim(),en=$("english").value.trim(),n=$("note").value.trim();if(!s||!en)return;
 if(editing){const x=entries.find(x=>x.id===editing);if(x)Object.assign(x,{spanish:s,english:en,note:n,edited:true});status("Changes saved.");}
 else{entries.push({id:uid(),spanish:s,english:en,note:n,source:"personal"});status("Word added.");}
 persist();reset();render();});
$("cancelEdit").addEventListener("click",()=>{reset();status("Editing cancelled.");});
$("search").addEventListener("input",e=>{query=e.target.value.trim().toLocaleLowerCase();shown=60;render();});
$("more").addEventListener("click",()=>{shown+=60;render();});
function download(name,data,type){const u=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement("a");a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1200);}
$("exportJson").addEventListener("click",()=>{download("palabras-backup.json",JSON.stringify({version:VERSION,entries},null,2),"application/json");status("JSON backup exported.");});
const csvCell=v=>`"${String(v??"").replace(/"/g,'""')}"`;
$("exportCsv").addEventListener("click",()=>{const rows=[["Spanish","English","Note","Frequency band"],...entries.map(x=>[x.spanish,x.english,x.note,x.rankBand||"Personal"])];download("palabras-vocabulary.csv","\uFEFF"+rows.map(r=>r.map(csvCell).join(",")).join("\r\n"),"text/csv;charset=utf-8");status("CSV exported.");});
$("importButton").addEventListener("click",()=>$("importFile").click());
$("importFile").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;try{const d=JSON.parse(await f.text());if(d.version!==VERSION||!Array.isArray(d.entries)||!d.entries.every(x=>typeof x.spanish==="string"&&typeof x.english==="string"))throw Error("Not a Palabras v2 backup.");if(!confirm(`Import ${d.entries.length} entries? This replaces the current list.`))return;entries=d.entries;persist();render();reset();status("Backup imported.");}catch(err){alert("Could not import: "+err.message);}finally{e.target.value="";}});
loadSeed();
if("serviceWorker"in navigator)addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
})();