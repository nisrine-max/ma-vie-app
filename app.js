// État, sauvegarde, actions
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const clone=o=>JSON.parse(JSON.stringify(o)),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const eur=n=>Math.round(n||0).toLocaleString('fr-FR')+'\u00a0€',fd=(s,o={day:'numeric',month:'long'})=>s?pd(s).toLocaleDateString('fr-FR',o):'';
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1),dd=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
const U={v:'jour',day:NOW,wk:0,cm:0,axe:'',coach:0,chat:[],dump:null,busy:false,subj:0,part:'',tab:'',mo:0,vd:'',sd:'',cw:0,dc:Math.floor(Date.now()/864e5)%24,dr:null,fc:0,fl:false};
try{U.dumpTxt=sessionStorage.getItem('dump')||''}catch{U.dumpTxt=''}
let S=clone(SEED),col=null,assets=null,sample=null,dls=null,tts=null,mode='attente';
// retire les exemples
function strip(v){if(Array.isArray(v))return v.filter(i=>!(i&&i.x)).map(strip);if(v&&typeof v=='object'){const o={};for(const k in v){if(v[k]&&v[k].x)continue;o[k]=strip(v[k])}if(o.y){for(const k of['p','but','a'])if(k in o)o[k]=0;delete o.y}return o}return v}
const queue={},sent={};
function save(k){clearTimeout(queue[k]?.t);queue[k]={t:setTimeout(()=>flush(k),350)}}
async function flush(k){const q=queue[k];if(!q||q.run)return;if(mode=='attente')return;
 const js=JSON.stringify(S[k]);clearTimeout(q.t);
 if(!col){delete queue[k];try{localStorage.setItem('vie:'+k,js)}catch{}return}
 q.run=1;sent[k]=js;
 try{await col.doc(k).set({v:JSON.parse(js)})}catch(e){toast('Pas encore enregistré, je réessaie');queue[k]={t:setTimeout(()=>flush(k),5000)};return}
 if(JSON.stringify(S[k])!==js){queue[k]={};flush(k)}else delete queue[k]}
addEventListener('visibilitychange',()=>{if(document.hidden)Object.keys(queue).forEach(flush)});
function put(k,v){S[k]=v;save(k);render()}
// chemins du type "budget.dep"
const get=p=>p.split('.').reduce((o,k)=>o?.[k],S);
function mut(p,fn){const[k,...r]=p.split('.'),root=clone(S[k]);if(r.length){const o=r.slice(0,-1).reduce((a,b)=>a[b],root),l=r.at(-1);o[l]=fn(o[l])??o[l];S[k]=root}else S[k]=fn(root)??root;save(k);render()}
const item=(p,id,fn)=>mut(p,l=>{const i=l.find(i=>i.id==id);if(i)fn(i)});
const dow=d=>(pd(d).getDay()+6)%7,mond=d=>add(d,-dow(d));
const coursW=d=>{const m=mond(d),e=add(m,6);return S.cours.some(c=>c.d>=m&&c.d<=e)};
const on=(t,d)=>!!t.day&&(t.day==d&&!(t.rep=='l'&&(coursW(d)||dow(d)>4))||!!t.rep&&t.day<d&&(t.rep=='j'||t.rep=='s'&&dow(t.day)==dow(d)||t.rep=='l'&&dow(d)<5&&!coursW(d)));
const isD=(t,d)=>t.rep?!!t.dd?.[d]:!!t.d;
const spOf=d=>{const n=d?dd(S.sport.start,d):-1;const w=Math.floor(n/7);return!(n>=0&&n<NJ)?null:{w,i:n%7,p:spPh(w),k:SPL[spPh(w)][n%7]}};
const log=d=>S['log-'+d.slice(0,7)]?.[d]||{};
function up(d,fn){const k='log-'+d.slice(0,7),m=clone(S[k]||{}),o=m[d]||{};fn(o);delete o.x;m[d]=o;put(k,m)}
// cycle
const cyc=()=>{const s=[...new Set(S.cycle.days.map(i=>i.d))].sort(),set=new Set(s),st=s.filter(d=>!set.has(add(d,-1))),gaps=st.slice(1).map((d,i)=>dd(st[i],d)).filter(n=>n>17&&n<46);
 const len=gaps.length?Math.round(gaps.reduce((a,b)=>a+b)/gaps.length):28,solo=s.length==st.length,dur=st.length&&!solo?Math.max(1,Math.round(s.length/st.length)):5;
 const past=st.filter(d=>d<=NOW).at(-1);return{set,len,dur,solo,last:past,next:past?add(past,len):null,ex:S.cycle.days.some(i=>i.x)}};
const inPer=d=>{const i=S.cycle.days.find(i=>i.d==d);return i&&!i.x};
function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>t.hidden=true,2600)}
function petals(el){if(!el||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const r=el.getBoundingClientRect();
 for(let i=0;i<12;i++){const p=document.createElement('i');p.className='pet';p.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;background:${['#a8344f','#f0a9b6','#c4bf7d','#6d1d32'][i%4]}`;document.body.append(p);
 const x=(Math.random()-.5)*220;p.animate([{transform:'none',opacity:1},{transform:`translate(${x*.7}px,${-60-Math.random()*70}px) rotate(${x}deg)`,opacity:1,offset:.35},{transform:`translate(${x}px,${130+Math.random()*90}px) rotate(${x*3}deg)`,opacity:0}],{duration:1300+Math.random()*600,easing:'ease-out'}).onfinish=()=>p.remove()}}
// fiches d'édition : [champ, libellé, type, options]
const HOR=['Avant 30 ans','Un jour','Pour toujours'];
const SC={
tasks:['Tâche',()=>[['t','Quoi ?'],['day','Jour (vide = à placer)','date'],['h','Début','time'],['e','Fin','time'],['cat','Rubrique','sel',CATS.map(c=>[c,c])],['rep','Répéter','sel',REPS]]],
habits:['Habitude',()=>[['n','Nom']]],
goals:['Objectif',()=>[['t','Mon objectif'],['axe','Domaine','sel',AXES.map(c=>[c,c])],['w','Pour quand ?','month']]],
suppl:['Complément',()=>[['n','Nom'],['po','Pour quoi ?'],['h','Heure','time'],['et','Où j’en suis','sel',[['','Je le prends'],['1','À commencer plus tard']]]]],
rdv:['Rendez-vous santé',()=>[['n','Avec qui, pour quoi ?'],['d','Date','date'],['h','Heure','time']]],
signal:['À signaler',()=>[['n','Ce que j’ai remarqué','area'],['d','Date','date']]],
'poids.l':['Pesée',()=>[['kg','Poids en kg','num'],['d','Date','date']]],
laser:['Zone laser',()=>[['n','Zone'],['f','Séances faites','num'],['tot','Séances prévues','num'],['nx','Prochaine séance','date']]],
rout:['Routine',()=>[['n','Nom']]],
projets:['Projet',()=>[['n','Nom'],['s','En une phrase'],['note','Où j’en suis','area'],['w','Échéance','month']]],
'budget.rev':['Revenu',()=>[['n','D’où ça vient ?'],['m','Montant par mois','num'],['j','Jour où ça tombe (1 à 31)','num'],['deb','Premier mois (vide = déjà en cours)','month'],['fin','Dernier mois (vide = sans fin)','month'],['inc','C’est sûr ?','sel',[['','Oui'],['1','À confirmer']]]]],
comptes:['Mon solde',()=>[['s','Solde, achats en cours compris (avec un - devant si tu es à découvert)'],['n','Nom du compte']]],
't4.ech':['Versement',()=>[['n','Versement'],['m','Montant','num'],['d','Date prévue','date'],['ok','Versé le (vide = pas encore)','date'],['tx','Référence du virement, remarque']]],
't4.av':['Avance',()=>[['n','Quoi ?'],['m','Montant','num']]],
'budget.fix':['Charge fixe',()=>[['n','Nom'],['m','Montant par mois','num'],['j','Jour du prélèvement (1 à 31)','num'],['pq','À quoi ça sert ?']]],
'budget.env':['Enveloppe',()=>[['n','Nom'],['p','Plafond par mois','num']]],
'budget.dep':['Dépense',()=>[['n','Quoi ?'],['m','Montant','num'],['env','Enveloppe','sel',S.budget.env.map(e=>[e.id,e.n])],['cx','Contexte','sel',CTX.map(x=>[x,x])],['av','Avec qui ?'],['pq','Pourquoi ?'],['d','Quand ?','date']]],
cours:['Cours',()=>[['n','Matière'],['d','Date','date'],['h','Début','time'],['e','Fin','time'],['s','Salle'],['p','Prof'],['k','Séance (ex. 2/5)']]],
devoirs:['À rendre ou à préparer',()=>[['n','Quoi ?'],['d','Pour le','date'],['tx','Notes','area']]],
vie:['Objectif de vie',()=>[['t','Dans ma vie de rêve…'],['hor','Quand ?','sel',HOR.map(h=>[h,h])]]],
pargent:['Projet d’argent',()=>[['n','Nom'],['s','En une phrase'],['but','Montant total','num'],['a','Déjà payé ou réuni','num'],['w','Échéance','month']]],
pensees:['Pensée',()=>[['tx','Ce que j’ai dans la tête','area'],['d','Date','date']]],
vocab:['Mot ou expression',()=>[['n','En anglais'],['tx','En français']]],
epar:['Épargne',()=>[['n','Pour quoi ?'],['but','Objectif','num'],['a','Déjà de côté','num']]],
livres:['Livre',()=>[['n','Titre'],['a','Auteur'],['et','Où j’en suis','sel',[['','À lire'],['1','En cours'],['2','Terminé']]],['p','Nombre de pages','num'],['lu','Pages lues','num'],['tx','Ce que j’en pense','area']]],
carnet:['Page de carnet',()=>[['n','Sujet'],['tx','Ce que j’ai appris','area']]],
poemes:['Poème',()=>[['n','Titre'],['tx','Texte','area']]],
voyages:['Voyage',()=>[['n','Destination'],['s','En une phrase'],['w','Départ','date'],['b','Budget prévu','num']]],
vision:['Image',()=>[['c','Légende']]],photos:['Photo',()=>[['c','Légende'],['d','Date','date']]]};
const A={
go(v){U.v=v;U.part='';U.tab='';if($('#menu').open)$('#menu').close();history.replaceState(null,'','#'+v);render(1);scrollTo(0,0)},
menu(){$('#menu').innerHTML=`<div class="top"><h2>Toutes les rubriques</h2><button class="btn g sm" data-a="shut|menu">Fermer</button></div><div class="g">${VIEWS.map(door).join('')}</div><p style="margin-top:18px;display:flex;flex-wrap:wrap;gap:10px"><button class="btn g sm" onclick="sauver()">Sauvegarder mes données</button><button class="btn g sm" onclick="importer()">Importer</button><button class="btn g sm" onclick="sortir()">Me déconnecter</button></p>`;$('#menu').showModal()},
shut(id){$('#'+id).close()},
set(k,v){U[k]=isNaN(v)||v===''?v:+v;render()},
day(n){U.day=n==='0'?NOW:add(U.day,+n);render()},
tick(p,id,_,el){const i=get(p).find(i=>i.id==id);if(!i.d)petals(el);item(p,id,i=>i.d=i.d?0:1)},
step(p,id,n,el){const i=get(p).find(i=>i.id==id);if(!i.steps[n].d)petals(el);item(p,id,i=>i.steps[n].d^=1)},
stepx(p,id,n){item(p,id,i=>i.steps.splice(n,1))},
ed(p,id,pre){const[title,f]=SC[p],it=id?clone(get(p).find(i=>i.id==id)):{d:NOW,...(pre?JSON.parse(decodeURIComponent(pre)):{})};if(!id&&p=='tasks')it.d=0;
 const F=f().map(([k,l,t='text',o])=>{const v=it[k]??'',a=`id="f-${k}" name="${k}"`;return`<label for="f-${k}">${l}${t=='sel'?`<select ${a}>${o.map(([x,y])=>`<option value="${esc(x)}"${x==v?' selected':''}>${esc(y)}</option>`).join('')}</select>`:t=='area'?`<textarea ${a} rows="7">${esc(v)}</textarea>`:`<input ${a} value="${esc(v)}" ${t=='num'?'type="number" inputmode="decimal" step="any" min="0"':`type="${t}"`}>`}</label>`}).join('');
 $('#dlg').innerHTML=`<form data-f="ed|${p}|${id||''}"><h2>${title}</h2>${F}<div class="top"><button type="button" class="btn g" data-a="${id&&p!='comptes'?`del|${p}|${id}`:'shut|dlg'}">${id&&p!='comptes'?'Supprimer':'Annuler'}</button>${id&&p!='comptes'?'<button type="button" class="btn g" data-a="shut|dlg">Annuler</button>':''}<button class="btn">Enregistrer</button></div></form>`;$('#dlg').showModal()},
del(p,id){const old=clone(S[p.split('.')[0]]);if($('#dlg').open)$('#dlg').close();mut(p,l=>l.filter(i=>i.id!=id));A.un=()=>put(p.split('.')[0],old);toast('Supprimé');const b=document.createElement('button');b.textContent=' Annuler';b.style.cssText='text-decoration:underline;margin-left:10px;min-height:30px';b.onclick=()=>{A.un();$('#toast').hidden=true};$('#toast').append(b);clearTimeout(toast.t);toast.t=setTimeout(()=>$('#toast').hidden=true,6000)},
tk(id,d,_,el){const i=S.tasks.find(i=>i.id==id);if(!isD(i,d))petals(el);item('tasks',id,i=>{if(i.rep){i.dd={...i.dd};i.dd[d]=i.dd[d]?0:1}else i.d=i.d?0:1})},
tab(v){U.tab=v;render()},
jump(d){U.day=d;A.go('jour')},
vday(d){U.vd=d;render()},
quick(i){const q=QUICK[i];A.ed('tasks','',encodeURIComponent(JSON.stringify({t:q[0],cat:q[1],day:U.vd||NOW})))},
spx(d,n,_,el){if(!log(d).sp?.[n])petals(el);up(d,o=>{o.sp={...o.sp};o.sp[n]=o.sp[n]?0:1})},
spday(d){U.sd=d;render()},
cwk(d){U.cw=d;render()},
dv(id,_,__,el){petals(el);item('devoirs',id,i=>i.f=i.f?0:1)},
feu(){mut('sport',o=>{o.feu=o.feu?0:1})},
think(){const t=$('#dump')?.value.trim();if(!t)return toast('Écris d’abord quelque chose');U.dumpTxt='';try{sessionStorage.removeItem('dump')}catch{}mut('pensees',l=>{l.push({id:uid(),tx:t,d:NOW})});toast('Pensée gardée')},
lire(p,id){const i=get(p).find(i=>i.id==id);$('#dlg').innerHTML=`<article class="poem">${i.n?`<h2>${esc(i.n)}</h2>`:`<small>${fd(i.d)}</small>`}<p>${esc(i.tx||'Le texte n’est pas encore là. Touche Modifier pour le coller.')}</p></article><div class="top"><button class="btn g" data-a="shut|dlg">Fermer</button><button class="btn" data-a="mod|${p}|${id}">Modifier</button></div>`;$('#dlg').showModal()},
mod(p,id){$('#dlg').close();A.ed(p,id)},
pay(id,n){item('pargent',id,i=>{i.a=(+i.a||0)+ +n})},
en(n){up(NOW,o=>o.en=Math.max(0,(o.en||0)+ +n))},
async say(slow){const t=SENT[U.dc],rate=slow?.72:1;U.heard=1;if(tts){try{await tts.speak(t,{language:'en',rate})}catch(e){if(!['stopped'].includes(e?.code))toast(e?.code=='rate_limited'?'Trop d’écoutes d’un coup, réessaie dans un moment':'Le son n’est pas disponible pour l’instant')}return}
 if(!window.speechSynthesis)return toast('Le son n’est pas disponible ici');speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=slow?.65:.95;speechSynthesis.speak(u)},
dnext(){U.dc=(U.dc+1)%SENT.length;U.dr=null;render();$('#dict')?.focus({preventScroll:true})},
flip(){U.fl=!U.fl;render()},
card(k){const l=S.vocab,i=l[U.fc%l.length];if(+k)item('vocab',i.id,i=>i.k=(i.k||0)+1);U.fc++;U.fl=false;render()},
hab(id,d,_,el){d=d||U.day;if(!log(d).hab?.[id])petals(el);up(d,o=>{o.hab={...o.hab};o.hab[id]=o.hab[id]?0:1})},
pr(i,_,__,el){if(!log(U.day).pr?.[i])petals(el);up(U.day,o=>{o.pr={...o.pr};o.pr[i]=o.pr[i]?0:1})},
sup(id,_,__,el){if(!log(U.day).su?.[id])petals(el);up(U.day,o=>{o.su={...o.su};o.su[id]=o.su[id]?0:1})},
eau(n){up(U.day,o=>o.eau=Math.max(0,(o.eau||0)+ +n))},
so(n){up(U.day,o=>o.so=Math.min(14,Math.max(0,(o.so??7)+ +n)))},
hu(n){up(U.day,o=>o.hu=o.hu==n?null:+n)},
sy(n){up(U.day,o=>{o.sy=o.sy||[];o.sy=o.sy.includes(n)?o.sy.filter(x=>x!=n):[...o.sy,n]})},
rou(id,n,_,el){up(U.day,o=>{o.ro={...o.ro};const k=id+n;if(!o.ro[k])petals(el);o.ro[k]=o.ro[k]?0:1})},
cy(d){mut('cycle',c=>{c.days=c.days.filter(i=>!i.x);const h=c.days.some(i=>i.d==d);c.days=h?c.days.filter(i=>i.d!=d):[...c.days,{d}]})},
wh(i,n){mut('wheel',w=>{w[i]=Math.min(10,Math.max(1,+n))})},
sou(i,_,__,el){const s=((S.sou[i]||0)+1)%3;if(s==2)petals(el);mut('sou',o=>{o[i]=s})},
the(i,_,__,el){if(!S.themes[i])petals(el);mut('themes',o=>{o[i]=o[i]?0:1})},
dh(_,__,___,el){const n=((log(U.day).dh||0)+1);if(n%99==0)petals(el);up(U.day,o=>o.dh=n)},
dh0(){up(U.day,o=>o.dh=0)},
ratt(n){put('ratt',Math.max(0,S.ratt+ +n))},
las(id,_,__,el){petals(el);item('laser',id,i=>{i.f=Math.min(i.tot||99,(+i.f||0)+1)})},
lu(id){item('livres',id,i=>{i.lu=Math.min(i.p||1e5,(+i.lu||0)+S.pj);delete i.x})},
ver(id,n){item('epar',id,i=>{i.a=(+i.a||0)+ +n;delete i.y})},
subj(){U.subj=Math.floor(Math.random()*TOPICS.length);render()},
write(){A.ed('carnet','',encodeURIComponent(JSON.stringify({n:TOPICS[U.subj]})))},
clear(){$('#dlg').innerHTML=`<h2>Vider les exemples ?</h2><p style="margin:12px 0 18px">J’enlève les faux chiffres : dépenses, épargne, sommeil, cycle, compléments et suggestions de lecture. Ce que tu as noté toi-même reste.</p><div class="top"><button class="btn g" data-a="shut|dlg">Les garder</button><button class="btn" data-a="clear2">Vider</button></div>`;$('#dlg').showModal()},
clear2(){$('#dlg').close();for(const k in S){const n=strip(S[k]);if(JSON.stringify(n)!=JSON.stringify(S[k])){S[k]=n;save(k)}}put('demo',false);toast('C’est à toi maintenant')},
photo(where,id){if(!assets)return toast('Ouvre le planner connectée à ton compte pour ajouter des photos');U.up=[where,id];$('#file').value='';$('#file').multiple=['vision','photos'].includes(where);$('#file').click()},
async trier(){const t=$('#dump')?.value.trim();if(!t)return toast('Écris d’abord ce que tu as en tête');if(!sample)return toast('Le tri par Claude n’est pas disponible ici');U.dumpTxt=t;U.busy=true;U.dump=null;render();
 try{const r=await sample.json(`Tu ranges les pensées en vrac de l'utilisatrice d'un life planner français. Aujourd'hui : ${NOW} (${fd(NOW,{weekday:'long'})}). Réponds uniquement en JSON : {"items":[{"type":"tache"|"objectif"|"note","t":"texte court à l'infinitif","day":"AAAA-MM-JJ ou vide si aucune date","h":"HH:MM ou vide","cat":"une valeur parmi ${CATS.join(', ')}","axe":"une valeur parmi ${AXES.join(', ')}"}]}. N'invente rien, ne regroupe pas des choses distinctes. Une envie à long terme est un objectif. Une émotion ou une réflexion est une note.\nTexte :\n${t.slice(0,8000)}`);
 U.dump=(Array.isArray(r?.items)?r.items:[]).slice(0,60).map(i=>({type:['tache','objectif','note'].includes(i.type)?i.type:'note',t:String(i.t||'').slice(0,300),day:/^\d{4}-\d\d-\d\d$/.test(i.day)?i.day:'',h:/^\d\d:\d\d$/.test(i.h)?i.h:'',cat:CATS.includes(i.cat)?i.cat:'Perso',axe:AXES.includes(i.axe)?i.axe:'Projets',ok:1}));if(!U.dump.length)toast('Rien à ranger dans ce texte')}
 catch(e){toast(e?.code=='rate_limited'?'Limite atteinte, réessaie un peu plus tard':'Le tri n’a pas marché, ton texte est toujours là')}U.busy=false;render()},
pick(i){U.dump[i].ok^=1;render()},
keep(_,__,___,el){const l=U.dump.filter(i=>i.ok);const T=l.filter(i=>i.type=='tache').map(i=>({id:uid(),t:i.t,day:i.day,h:i.h,cat:i.cat,d:0})),G=l.filter(i=>i.type=='objectif').map(i=>({id:uid(),t:i.t,axe:i.axe,w:'',steps:[]})),N=l.filter(i=>i.type=='note').map(i=>i.t);petals(el);
 U.dump=null;U.dumpTxt='';try{sessionStorage.removeItem('dump')}catch{}
 if(T.length){S.tasks=[...S.tasks,...T];save('tasks')}if(G.length){S.goals=[...S.goals,...G];save('goals')}if(N.length)up(NOW,o=>o.note=[o.note,...N].filter(Boolean).join('\n'));render();toast(`${l.length} ${l.length>1?'éléments rangés':'élément rangé'}`)},
coach(i){if(U.busy)return;U.coach=+i;U.chat=[];render()},
sugg(i){F.ask({q:COACH[U.coach][3][i]})}};
const F={
ed(v,p,id){const n={};for(const[k,,t]of SC[p][1]())n[k]=t=='num'?(+String(v[k]).replace(',','.')||0):v[k].trim();if(!(n.n??n.t??n.c??n.tx??(n.kg||'')))return toast('Il manque le nom');if(p=='comptes'){n.s=+String(v.s).replace(/[\s\u00a0\u202f€]/g,'').replace(/[−–]/,'-').replace(',','.');if(isNaN(n.s)||!String(v.s).trim())return toast('Écris un montant, par exemple 120,50');n.d=NOW;n.t=Date.now()}if(p=='budget.dep'&&!id)n.at=Date.now();
 $('#dlg').close();mut(p,l=>{if(id){const i=l.find(i=>i.id==id);Object.assign(i,n);delete i.x;delete i.y}else l.push({id:uid(),...(['goals','projets','voyages','rout','pargent'].includes(p)?{steps:[]}:{}),...(p=='projets'?{img:'prairie'}:{}),...(p=='tasks'?{d:0}:{}),...n})})},
task(v,day,cat){if(v.t.trim())mut('tasks',l=>{l.push({id:uid(),t:v.t.trim(),day:day||'',h:'',cat:cat||'Perso',d:0})})},
step(v,p,id){if(v.t.trim())item(p,id,i=>i.steps.push({t:v.t.trim(),d:0}))},
dict(v){const nz=s=>s.toLowerCase().replace(/[’`´]/g,"'").replace(/[^a-z0-9' ]/g,' ').split(/\s+/).filter(Boolean),a=nz(SENT[U.dc]),b=nz(v.t);if(!b.length)return toast('Écris ce que tu as entendu, même un seul mot');
 const L=[...Array(a.length+1)].map(()=>Array(b.length+1).fill(0));for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)L[i][j]=a[i]==b[j]?1+L[i+1][j+1]:Math.max(L[i+1][j],L[i][j+1]);const ok=[];let i=0,j=0;while(i<a.length&&j<b.length)if(a[i]==b[j]){ok.push(i);i++;j++}else if(L[i+1][j]>=L[i][j+1])i++;else j++;
 U.dr={w:SENT[U.dc].split(' '),ok,you:v.t};up(NOW,o=>o.di=(o.di||0)+1);if(ok.length==a.length)petals($('#dictr'))},
async ask(v){const q=v.q.trim();if(!q||U.busy)return;if(!sample)return toast('Les coachs ne sont pas disponibles ici');const c=COACH[U.coach];U.chat.push({role:'user',content:q},{role:'assistant',content:'…'});U.busy=true;render();const me=U.chat.at(-1);
 const sys=`Tu es le coach « ${c[0]} » dans le life planner de l’utilisatrice. Réponds en français, tutoiement, chaleureux et concret, 120 mots maximum, texte simple sans markdown. ${c[2]} Ne fais jamais semblant de savoir ce qui n'est pas dans ses données. Date : ${NOW}.\nSes données${S.demo?' (celles marquées x ou y sont des exemples fictifs, ignore-les)':''} : ${JSON.stringify(c[4]()).slice(0,9000)}`;
 try{const m=U.chat.slice(0,-1).map(({role,content})=>({role,content}));m[0]={role:'user',content:sys+'\n\nSa question : '+m[0].content};
 const r=await sample(m,{cache:false,onText:({text})=>{me.content=text;const e=$('#last');if(e)e.textContent=text}});me.content=r.text}
 catch(e){U.chat.splice(-2);toast(e?.code=='rate_limited'?'Limite atteinte, réessaie plus tard':'Pas de réponse, réessaie')}U.busy=false;render()}};
const C={
note(v,k){up(U.day,o=>o[k]=v)},root(v,k){put(k,v)},prog(v){if(v)mut('sport',o=>{o.start=v})},chg(v,k){mut('sport',o=>{o.ch={...o.ch,[k]:v}})},
ryt(v,k){mut('rythme',o=>{o[k]=+v})},pj(v){put('pj',Math.max(1,+v||1))},but(v){mut('poids',o=>{o.but=+String(v).replace(',','.')||0})},day(v){if(v){U.day=v;render()}},move(v,id){item('tasks',id,i=>i.day=v)}};
const args=(s,el)=>{const[n,...a]=s.split('|');return[n,...a,...Array(Math.max(0,3-a.length)).fill(undefined),el]};
addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;const[n,...a]=args(el.dataset.a,el);A[n](...a)});
addEventListener('submit',e=>{e.preventDefault();const f=e.target,[n,...a]=args(f.dataset.f||'',f);if(!F[n])return;const id=f.querySelector('input')?.id,v=Object.fromEntries(new FormData(f));F[n](v,...a);if(n!='ed'){const i=document.getElementById(id);if(i){i.value='';i.focus({preventScroll:true})}}});
addEventListener('change',e=>{const c=e.target.dataset?.c;if(c){const[n,...a]=args(c,e.target);C[n](e.target.value,...a)}});
addEventListener('input',e=>{if(e.target.id=='dump'){U.dumpTxt=e.target.value;try{sessionStorage.setItem('dump',U.dumpTxt)}catch{}}});
$('#menu').addEventListener('click',e=>{if(e.target.id=='menu')e.target.close()});
$('#file').addEventListener('change',async e=>{const[w,id]=U.up||[];for(const f of [...e.target.files]){toast('J’ajoute ta photo…');
 try{const u=URL.createObjectURL(f),im=new Image();im.src=u;await im.decode();const k=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
 const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.86)),r=await assets.upload(b);
 if(w=='cover')mut('covers',o=>{o[id]=r.id});else if(['projets','recettes'].includes(w))item(w,id,i=>i.as=r.id);else mut(w,l=>{l.push({id:uid(),as:r.id,c:w=='photos'?fd(NOW):'À légender',d:NOW})});toast('Photo ajoutée')}
 catch(err){toast('Cette photo n’a pas pu être ajoutée. Essaie en JPEG ou PNG')}}});
