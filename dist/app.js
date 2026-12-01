'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const schools = ['Collège Saint-Luc','Institut Saint-Marc','Complexe scolaire Sainte-Claire'];
const years = ['2025–2026','2026–2027'];
const initial = {
 students:[{id:'EC-1001',name:'Aline Kasongo',school:schools[1],grade:'3e secondaire'},{id:'EC-1002',name:'Daniel Ilunga',school:schools[2],grade:'3e secondaire'},{id:'EC-1003',name:'Mireille Kalala',school:schools[0],grade:'4e secondaire'},{id:'EC-1004',name:'Émile Mukendi',school:schools[0],grade:'3e secondaire'}],
 records:[{id:'EC-1001',school:schools[1],year:years[0],grade:'3e secondaire',decision:'Promu',number:'BL-25041',status:'Publié',code:'DEMO-A41'},{id:'EC-1002',school:schools[2],year:years[0],grade:'3e secondaire',decision:'Non promu',number:'BL-25042',status:'Publié',code:'DEMO-D42'},{id:'EC-1003',school:schools[0],year:years[0],grade:'4e secondaire',decision:'Promu',number:'BL-25067',status:'Publié',code:'DEMO-M67'},{id:'EC-1004',school:schools[0],year:years[1],grade:'3e secondaire',decision:'En attente',number:'',status:'Brouillon'}],
 flags:[],events:[{action:'Palmarès 2025–2026 publié',actor:'Inspection / PROVED',time:'30 nov. 2026, 10:20'},{action:'Bulletin BL-25067 enregistré',actor:schools[0],time:'30 nov. 2026, 09:45'},{action:'Palmarès historique importé',actor:schools[1],time:'28 nov. 2026, 14:15'}],imports:[]
};
const key='ecchat-demo-v1';
let db;
try { db=JSON.parse(localStorage.getItem(key)) || structuredClone(initial); } catch { db=structuredClone(initial); }
let role='school', page='home', verify=null, extraction='', scan='', currentFile=null, search='', familyResult=null, pendingResult='';
let toastTimer;
const navs={home:['space_dashboard','Tableau de bord'],verify:['fact_check','Vérifier un bulletin'],students:['groups','Registre des élèves'],imports:['upload_file','Importer un palmarès'],issue:['description','Bulletins'],publish:['campaign','Proclamation'],audit:['history','Journal d’activité'],family:['school','Consulter un résultat']};
const rolePages={school:['home','verify','students','imports','issue','publish'],admin:['home','verify','students','publish','audit'],family:['family']};
const actor=()=>role==='admin'?'Inspection / PROVED':schools[0];
const student=id=>db.students.find(s=>s.id===id);
const normalize=s=>String(s).normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim();
const options=(items,selected)=>items.map(x=>'<option'+(x===selected?' selected':'')+'>'+esc(x)+'</option>').join('');
const icon=name=>'<span class="icon" aria-hidden="true">'+name+'</span>';
const tag=(s,t='')=>'<span class="tag '+t+'">'+esc(s)+'</span>';
const button=(label,action,cls='secondary')=>'<button type="button" class="'+cls+'" data-act="'+action+'">'+label+'</button>';
const heading=(title,description)=>'<h1>'+title+'</h1><p class="sub">'+description+'</p>';
const events=(rows)=>'<ul class="events">'+rows.map(e=>'<li><strong>'+esc(e.action)+'</strong><small>'+esc(e.actor)+' · '+esc(e.time)+'</small></li>').join('')+'</ul>';
const table=(heads,rows)=>'<div class="table-wrap"><table><thead><tr>'+heads.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
function notify(message){clearTimeout(toastTimer);$('#toast').textContent=message;toastTimer=setTimeout(()=>$('#toast').textContent='',4300);}
function save(action){
 if(action)db.events.unshift({action,actor:actor(),time:new Intl.DateTimeFormat('fr-CD',{dateStyle:'medium',timeStyle:'short',timeZone:'Africa/Kinshasa'}).format(new Date())});
 try {localStorage.setItem(key,JSON.stringify(db));} catch {notify('Stockage du navigateur plein. Modifications conservées pour cette session.');return false;}
 return true;
}
function commit(action,message){if(save(action))notify(message);}
function go(next){if(rolePages[role].includes(next)){page=next;render();window.scrollTo(0,0);}}
function modal(html){$('#dialog-body').innerHTML=html;$('#dialog').showModal();}
function home(){
 const admin=role==='admin';
 const stats=[
  ['domain','Écoles dans le réseau',schools.length],
  ['groups','Élèves inscrits',db.students.length],
  ['description','Bulletins enregistrés',db.records.filter(r=>r.number).length],
  ['flag','Signalements ouverts',db.flags.filter(f=>!f.closed).length]
 ];
 const examples=[
  ['verified','good','Aline Kasongo','BL-25041 · Institut Saint-Marc','Bulletin conforme','sample:ok'],
  ['flag','warn','Daniel Ilunga','BL-25042 · Complexe scolaire Sainte-Claire','Bulletin contesté','sample:bad']
 ];
 return `<section class="hero">
  <div class="hero-copy">
   <span class="hero-year">${icon('calendar_month')} Année scolaire 2026–2027</span>
   <h1>ECCHAT Antifraud System</h1>
   <p>Les écoles catholiques de la RDC peuvent vérifier les bulletins, tenir les dossiers scolaires et publier les résultats depuis une même plateforme.</p>
   ${button(icon('fact_check')+' Vérifier un bulletin','nav:verify','primary')}
  </div>
 </section>
 <div class="tiles">${stats.map(([symbol,label,count])=>`<div class="tile">
  <span class="metric-icon">${icon(symbol)}</span><div><strong>${count}</strong><span>${label}</span></div>
 </div>`).join('')}</div>
 <div class="grid dashboard-grid">
  <section class="card">
   <div class="section-head"><h2>Vérification des bulletins</h2><p class="muted">Deux dossiers fictifs pour essayer la vérification.</p></div>
   ${examples.map(([symbol,tone,name,reference,label,action])=>`<div class="sample">
    <div class="sample-identity"><span class="sample-icon ${tone}">${icon(symbol)}</span><div><strong>${name}</strong><small>${reference}</small></div></div>
    ${button(label,action,'secondary')}
   </div>`).join('')}
  </section>
  <section class="card">
   <div class="section-head"><h2>Activité récente</h2></div>
   ${events(db.events.slice(0,3))}
   ${admin?button('Ouvrir le journal','nav:audit'):''}
  </section>
 </div>`;
}
function verifyView(){
 return heading('Vérifier un bulletin','Consultez les dossiers officiels du réseau en lecture seule.')+'<div class="grid"><section class="card"><form class="form" id="verification"><div class="fields"><label>N° de bulletin<input name="number" required placeholder="BL-25042" value="'+esc(verify?.number)+'"></label><label>ID élève (si disponible)<input name="id" placeholder="EC-1002" value="'+esc(verify?.id)+'"></label><label>Décision sur le bulletin<select name="claim">'+options(['Choisir…','Promu','Non promu'],verify?.claim)+'</select></label></div><div class="row"><button class="primary">Vérifier le bulletin</button>'+button('Essayer BL-25042','sample:bad')+'</div></form></section><section class="card" aria-live="polite">'+verificationResult()+'</section></div>';
}
function verificationResult(){
 if(!verify)return '<div class="empty-result"><span class="metric-icon">'+icon('fact_check')+'</span><h2>Résultat de la vérification</h2><p class="muted">Saisissez les références du bulletin pour retrouver le dossier de l’établissement émetteur.</p></div>';
 const r=db.records.find(r=>normalize(r.number)===normalize(verify.number)&&r.status==='Publié');
 if(!r)return '<h2>Bulletin introuvable</h2><p>Vérifiez le numéro ou contactez l’établissement émetteur pour confirmer le dossier.</p>';
 const mismatch=(verify.id&&normalize(verify.id)!==normalize(r.id))||(verify.claim!=='Choisir…'&&r.decision!==verify.claim);
 const found=db.flags.some(f=>f.number===r.number&&!f.closed);
 return '<div class="verification-banner '+(mismatch?'bad':verify.claim==='Choisir…'?'':'good')+'"><span class="result-icon">'+icon(mismatch?'flag':'fact_check')+'</span><div><h2>'+esc(student(r.id)?.name)+'</h2>'+tag(mismatch?'Écart détecté':verify.claim==='Choisir…'?'Dossier retrouvé':'Conforme',mismatch?'bad':verify.claim==='Choisir…'?'':'good')+'</div></div><dl><dt>Établissement émetteur</dt><dd>'+esc(r.school)+'</dd><dt>Bulletin et élève</dt><dd>'+esc(r.number)+' · '+esc(r.id)+'</dd><dt>Année et classe</dt><dd>'+esc(r.year)+' · '+esc(r.grade)+'</dd><dt>Décision officielle</dt><dd><strong>'+esc(r.decision)+'</strong></dd><dt>Décision présentée</dt><dd>'+esc(verify.claim==='Choisir…'?'Non renseignée':verify.claim)+'</dd>'+(verify.id&&normalize(verify.id)!==normalize(r.id)?'<dt>ID présenté</dt><dd>'+esc(verify.id)+'</dd>':'')+'</dl><div class="row">'+(mismatch&&!found?button('Signaler à l’Inspection','report','primary'):'')+(found?tag('Signalement ouvert','warn'):'')+button('Consulter le bulletin','doc:'+r.number)+'</div>';
}
function studentsView(){
 const rows=db.students.filter(s=>normalize([s.id,s.name,s.school].join(' ')).includes(normalize(search)));
 return heading('Registre des élèves','Retrouvez un élève avant de lui attribuer un identifiant ou de l’inscrire dans votre école.')+'<div class="stack"><section class="card"><form id="search" class="row"><label>Nom, identifiant ou école<input name="query" value="'+esc(search)+'" placeholder="Ex. Daniel Ilunga"></label><button class="primary">Rechercher</button>'+button('Afficher tous','clear-search')+'</form>'+table(['Élève','Identifiant','École actuelle','Classe','Dossier'],rows.map(s=>[esc(s.name),tag(s.id),esc(s.school),esc(s.grade),button('Consulter','student:'+s.id)]))+(rows.length?'':'<p>Aucun élève trouvé.</p>')+'</section>'+(role==='school'?'<section class="card"><h2>Nouvelle inscription</h2><form class="form" id="enroll"><div class="fields"><label>Nom complet<input name="name" required maxlength="100"></label><label>Classe<input name="grade" required placeholder="3e secondaire" maxlength="50"></label></div><div class="row"><button class="primary">Attribuer un ID élève</button></div></form></section>':'')+'</div>';
}
function importsView(){
 return heading('Importer un palmarès','Importez une image du palmarès et relisez le texte détecté avant de créer les dossiers scolaires.')+'<div class="grid"><section class="card stack"><h2>Numérisation du document</h2><label>Scan du palmarès (PNG ou JPEG)<input id="scan-file" type="file" accept="image/png,image/jpeg"></label><div class="row">'+button('Charger le scan de démonstration','example-scan')+button('Extraire le texte','ocr','primary')+'</div><div id="scan-preview">'+(scan?'<img class="ocr-image" src="'+esc(scan)+'" alt="Scan du palmarès">':'')+'</div><p id="ocr-status" role="status" class="muted"></p></section><section class="card"><h2>Vérifier et importer</h2><form class="form" id="import"><label>Année scolaire<select name="year">'+options(years)+'</select></label><label>Texte à valider<textarea rows="6" name="text" required placeholder="Nom | Classe | Décision">'+esc(extraction)+'</textarea></label><p class="muted">Une ligne par élève, au format Nom | Classe | Décision. Décisions acceptées : Promu, Non promu, En attente.</p><div class="row"><button class="primary">Enregistrer les brouillons</button></div></form></section></div>'+(db.imports.length?'<section class="card" style="margin-top:16px"><h2>Imports enregistrés</h2>'+table(['Année','Fichier','Dossiers','Original'],db.imports.map((item,i)=>[esc(item.year),esc(item.name),item.count,item.scan?button('Consulter','import-doc:'+i):'—']))+'</section>':'');
}
function issueView(){
 const local=db.records.filter(r=>r.school===schools[0]&&r.number);
 return heading('Bulletins scolaires','Enregistrez le bulletin et associez son numéro à l’identifiant de l’élève.')+'<div class="grid"><section class="card"><h2>Enregistrer un bulletin</h2><form class="form" id="issue"><label>Élève<select name="id">'+db.students.filter(s=>s.school===schools[0]).map(s=>'<option value="'+esc(s.id)+'">'+esc(s.name+' · '+s.id)+'</option>').join('')+'</select></label><div class="fields"><label>Année<select name="year">'+options(years,years[1])+'</select></label><label>Numéro du bulletin<input name="number" required maxlength="48" placeholder="BL-26001"></label><label>Décision officielle<select name="decision">'+options(['Promu','Non promu'])+'</select></label><label>Bulletin (PDF, PNG ou JPEG)<input name="file" type="file" accept="application/pdf,image/png,image/jpeg" required></label></div><div class="row"><button class="primary">Enregistrer le bulletin</button>'+button('Utiliser le bulletin de démonstration','example-bulletin')+'</div></form></section><section class="card"><h2>Bulletins de votre école</h2>'+table(['Numéro','Élève','État',''],local.map(r=>[esc(r.number),esc(student(r.id)?.name),tag(r.status),button('Consulter','doc:'+r.number)]))+'</section></div>';
}
function publishView(){
 const rows=db.records.filter(r=>role==='admin'||r.school===schools[0]);
 return heading('Proclamation en ligne','L’école soumet ses résultats. L’Inspection ou la PROVED les contrôle et autorise leur publication.')+'<section class="card"><h2>Résultats scolaires</h2>'+table(['Élève','École','Année','Décision','État','Action'],rows.map(r=>{
 const i=db.records.indexOf(r);
 const act=r.status==='Brouillon'&&r.decision!=='En attente'&&role==='school'?button('Soumettre','submit:'+i):r.status==='Soumis'&&role==='admin'?button('Publier','publish:'+i,'primary'):r.status==='Publié'&&r.code?button('Voir le code','code:'+i):'—';
 return [esc(student(r.id)?.name),esc(r.school),esc(r.year),esc(r.decision),tag(r.status,r.status==='Publié'?'good':r.status==='Soumis'?'warn':''),act];
 }))+'</section>';
}
function auditView(){
 return heading('Journal d’activité','Suivez les soumissions, publications et signalements des établissements.')+'<div class="grid"><section class="card"><h2>Signalements</h2>'+(db.flags.length?table(['Bulletin','Motif','État','Action'],db.flags.map((f,i)=>[esc(f.number),esc(f.reason),tag(f.closed?'Clôturé':'Ouvert',f.closed?'good':'warn'),f.closed?'—':button('Clôturer','close:'+i)])):'<p class="muted">Aucun signalement enregistré.</p>')+'</section><section class="card"><h2>Historique</h2>'+events(db.events)+'</section></div>';
}
function familyView(){
 return heading('Consulter un résultat','Utilisez votre identifiant élève et le code communiqué par votre établissement.')+'<div class="grid"><section class="card"><form class="form" id="family"><label>Identifiant élève<input name="id" placeholder="EC-1001" required></label><label>Code de consultation<input name="code" placeholder="DEMO-A41" required></label><div class="row"><button class="primary">Consulter mon résultat</button>'+button('Essayer un résultat de démonstration','sample:family')+'</div></form></section><section class="card" aria-live="polite"><h2>Résultat scolaire</h2>'+(familyResult?'<strong>'+esc(student(familyResult.id)?.name)+'</strong><p>'+esc(familyResult.school)+' · '+esc(familyResult.year)+'</p>'+tag(familyResult.decision,familyResult.decision==='Promu'?'good':'warn'):pendingResult?'<p>'+esc(pendingResult)+'</p>':'<p class="muted">Le résultat apparaît après vérification du code.</p>')+'</section></div>';
}
const views={home,verify:verifyView,students:studentsView,imports:importsView,issue:issueView,publish:publishView,audit:auditView,family:familyView};
function render(){
 $('#nav').innerHTML=rolePages[role].map(p=>'<button data-act="nav:'+p+'" '+(page===p?'class="active" aria-current="page"':'')+'>'+icon(navs[p][0])+''+navs[p][1]+'</button>').join('');
 $('#crumb').textContent=navs[page][1];$('#view').innerHTML=views[page]();
}
function nextId(){return 'EC-'+(Math.max(1000,...db.students.map(s=>Number(s.id.slice(3))))+1);}
function readFile(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);});}
function validFile(file,types){return file?.size>0&&file.size<=1.5*1024*1024&&types.includes(file.type);}
function showDoc(r){
 const name=student(r.id)?.name;
 const attachment=r.file?.startsWith('data:image/')?'<img alt="Bulletin importé" src="'+esc(r.file)+'">':r.file?.startsWith('data:application/pdf;')?'<a download="'+esc(r.number)+'.pdf" href="'+esc(r.file)+'">Télécharger le bulletin PDF</a>':'';
 modal('<h2>Bulletin '+esc(r.number)+'</h2><p>'+esc(r.school)+' · '+esc(r.year)+'</p>'+table(['Élève','Identifiant','Classe','Décision'],[[esc(name),esc(r.id),esc(r.grade),esc(r.decision)]])+attachment+(r.school===schools[0]&&role==='school'?'<div class="row" style="margin-top:12px">'+button('Imprimer le récapitulatif','print')+'</div>':''));
}
async function loadBulletinExample(){
 const form=$('#issue');
 try{
  const response=await fetch('bulletin-demo.png');
  if(!response.ok)throw new Error('Fichier indisponible');
  const blob=await response.blob();
  if(!form.isConnected)return;
  const transfer=new DataTransfer();
  transfer.items.add(new File([blob],'bulletin-demo.png',{type:'image/png'}));
  form.elements.file.files=transfer.files;
  form.elements.id.value='EC-1004';
  form.elements.year.value=years[1];
  form.elements.number.value='BL-26001';
  form.elements.decision.value='Promu';
 }catch{notify('Impossible de charger le bulletin de démonstration.');}
}
let ocrLoader;
async function recognize(){
 if(!scan){notify('Chargez une image du palmarès.');return;}
 const status=$('#ocr-status'), source=scan, field=$('#import textarea');
 const trigger=$('[data-act="ocr"]'); trigger.disabled=true;
 status.textContent='Reconnaissance du texte en cours…';
 try{
  if(!window.Tesseract){
   ocrLoader ||= new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
    script.onload=resolve;script.onerror=()=>reject(new Error('OCR indisponible'));document.head.append(script);
   }).catch(error=>{ocrLoader=null;throw error;});
   await ocrLoader;
  }
  const out=await window.Tesseract.recognize(source,'fra');
  if(source!==scan||!field.isConnected)return;
  extraction=out.data.text.trim();field.value=extraction;
  status.textContent=extraction?'Texte extrait. Vérifiez chaque ligne avant de l’enregistrer.':'Aucun texte détecté. Vous pouvez le saisir manuellement.';
 }catch{
  status.textContent='Reconnaissance indisponible. Saisissez le texte à partir du scan.';
 }finally{trigger.disabled=false;}
}
function verifyNumber(number,id,claim){
 verify={number,id,claim};
 const found=db.records.find(r=>normalize(r.number)===normalize(number)&&r.status==='Publié');
 if(found)save('Consultation du bulletin '+found.number);
 go('verify');
}
function resultFor(id,code){
 familyResult=db.records.find(r=>r.status==='Publié'&&normalize(r.id)===normalize(id)&&r.code&&normalize(r.code)===normalize(code));
 pendingResult=familyResult?'':'Aucun résultat publié pour cet identifiant et ce code.';
 render();
}
$('#role').addEventListener('change',e=>{
 role=e.target.value;verify=null;familyResult=null;pendingResult='';search='';go(rolePages[role][0]);
});
document.addEventListener('change',async e=>{
 if(e.target.id!=='scan-file')return;
 const file=e.target.files[0];
 if(!validFile(file,['image/png','image/jpeg'])){if(file)notify('Choisissez une image PNG ou JPEG de 1,5 Mo maximum.');e.target.value='';return;}
 try{
  const data=await readFile(file);
  if(!e.target.isConnected)return;
  scan=data;currentFile=file.name;$('#scan-preview').innerHTML='<img class="ocr-image" alt="Scan du palmarès" src="'+esc(scan)+'">';$('#ocr-status').textContent='';
 }catch{notify('Impossible de lire le fichier.');}
});
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-act]');if(!target)return;
 const [action,...parts]=target.dataset.act.split(':');const value=parts.join(':');
 const record=db.records[Number(value)];
 switch(action){
  case 'nav':go(value);break;
  case 'sample':
   if(value==='family'){resultFor('EC-1001','DEMO-A41');$('#family [name=id]').value='EC-1001';$('#family [name=code]').value='DEMO-A41';}
   else if(value==='ok')verifyNumber('BL-25041','EC-1001','Promu');
   else verifyNumber('BL-25042','EC-1002','Promu');
   break;
  case 'report':{
   const r=db.records.find(row=>normalize(row.number)===normalize(verify?.number)&&row.status==='Publié');
   if(!r||db.flags.some(f=>f.number===r.number&&!f.closed))break;
   const reason=[verify.id&&normalize(verify.id)!==normalize(r.id)?'ID présenté '+verify.id+' / officiel '+r.id:'',verify.claim!=='Choisir…'&&verify.claim!==r.decision?'Décision présentée '+verify.claim+' / officielle '+r.decision:''].filter(Boolean).join(' · ');
   if(!reason)break;
   db.flags.push({number:r.number,reason,closed:false});commit('Écart signalé sur '+r.number,'Signalement transmis à l’Inspection.');render();break;
  }
  case 'close':
   if(role==='admin'&&db.flags[value]&&!db.flags[value].closed){db.flags[value].closed=true;commit('Signalement clôturé pour '+db.flags[value].number,'Signalement clôturé.');render();}break;
  case 'doc':{
   const r=db.records.find(r=>r.number===value&&(r.status==='Publié'||(role==='school'&&r.school===schools[0])));
   if(r&&role!=='family')showDoc(r);
   break;
  }
  case 'print':window.print();break;
  case 'student':{
   const s=student(value);if(!s||role==='family')break;
   save('Consultation du dossier '+s.id);
   const rows=db.records.filter(r=>r.id===s.id&&(r.status==='Publié'||role==='admin'||r.school===schools[0]));
   modal('<h2>'+esc(s.name)+'</h2><p>'+esc(s.id)+' · '+esc(s.school)+'</p>'+table(['Année','École','Classe','Décision'],rows.map(r=>[esc(r.year),esc(r.school),esc(r.grade),esc(r.decision)]))+(role==='school'&&s.school!==schools[0]?'<form id="transfer" class="form" style="margin-top:12px"><input type="hidden" name="id" value="'+esc(s.id)+'"><label>Classe dans votre école<input name="grade" required maxlength="50"></label><div><button class="primary">Inscrire avec le même ID</button></div></form>':''));
   break;
  }
  case 'clear-search':search='';render();break;
  case 'example-scan':
   scan='palmares-demo.png';currentFile='palmares-demo.png';extraction='';render();break;
  case 'example-bulletin':void loadBulletinExample();break;
  case 'ocr':void recognize();break;
  case 'import-doc':{
   const item=db.imports[value];
   if(role==='school'&&item?.scan)modal('<h2>Original du palmarès</h2><img src="'+esc(item.scan)+'" alt="Original numérisé">');
   break;
  }
  case 'submit':
   if(role==='school'&&record?.school===schools[0]&&record.status==='Brouillon'&&record.decision!=='En attente'){record.status='Soumis';commit('Résultat soumis pour '+record.id,'Résultat transmis à l’Inspection.');render();}break;
  case 'publish':
   if(role==='admin'&&record?.status==='Soumis'){record.status='Publié';record.code='EC-'+crypto.getRandomValues(new Uint32Array(1))[0].toString(36).toUpperCase();commit('Résultat publié pour '+record.id,'Résultat publié.');render();}break;
  case 'code':
   if(role!=='family'&&record?.code&&(role==='admin'||record.school===schools[0]))modal('<h2>Code de consultation</h2><p>Communiquez ce code à l’élève ou à son parent.</p><p><strong>'+esc(record.id)+' · '+esc(record.code)+'</strong></p>');break;
 }
});
document.addEventListener('submit',async e=>{
 const form=e.target;
 if(!['verification','search','enroll','transfer','issue','import','family'].includes(form.id))return;
 e.preventDefault();
 const f=new FormData(form);const val=k=>String(f.get(k)??'').trim();
 switch(form.id){
  case 'verification':verifyNumber(val('number'),val('id'),val('claim'));break;
  case 'search':search=val('query');render();break;
  case 'family':resultFor(val('id'),val('code'));$('#family [name=id]').value=val('id');$('#family [name=code]').value=val('code');break;
  case 'enroll':{
   if(role!=='school'||!val('name')||!val('grade'))return;
   if(db.students.some(s=>normalize(s.name)===normalize(val('name')))){search=val('name');render();notify('Un élève porte déjà ce nom. Vérifiez le dossier existant.');return;}
   const id=nextId();db.students.push({id,name:val('name'),school:schools[0],grade:val('grade')});
   db.records.push({id,school:schools[0],year:years[1],grade:val('grade'),decision:'En attente',number:'',status:'Brouillon'});
   search=id;commit('ID élève attribué '+id,'Identifiant attribué : '+id);render();break;
  }
  case 'transfer':{
   const s=student(val('id'));
   if(role!=='school'||!s||s.school===schools[0]||!val('grade'))return;
   if(db.records.some(r=>r.id===s.id&&r.school===schools[0]&&r.year===years[1])){notify('Une inscription existe déjà pour cette année.');return;}
   s.school=schools[0];s.grade=val('grade');
   db.records.push({id:s.id,school:schools[0],year:years[1],grade:s.grade,decision:'En attente',number:'',status:'Brouillon'});
   $('#dialog').close();commit('Transfert enregistré pour '+s.id,'Élève inscrit avec son identifiant existant.');render();break;
  }
  case 'issue':{
   const s=student(val('id')), file=f.get('file'), number=val('number').toUpperCase(), year=val('year');
   if(role!=='school'||s?.school!==schools[0]||!number||!years.includes(year))return;
   if(!validFile(file,['application/pdf','image/png','image/jpeg'])){notify('Choisissez un PDF, PNG ou JPEG de 1,5 Mo maximum.');return;}
   const submit=form.querySelector('button[type=submit],button:not([type])');submit.disabled=true;
   try{
    const attachment=await readFile(file);
    if(role!=='school'||!form.isConnected)return;
    const old=db.records.find(r=>r.id===s.id&&r.school===schools[0]&&r.year===year);
    if(db.records.some(r=>normalize(r.number)===normalize(number)&&r!==old)){notify('Ce numéro de bulletin est déjà utilisé.');return;}
    if(old&&old.status!=='Brouillon'){notify('Ce résultat a déjà été soumis ou publié.');return;}
    const values={id:s.id,school:schools[0],year,grade:old?.grade||s.grade,decision:val('decision'),number,status:'Brouillon',file:attachment};
    if(old)Object.assign(old,values);else db.records.push(values);
    commit('Bulletin '+number+' enregistré','Bulletin enregistré. Ouvrez Proclamation pour le soumettre.');render();
   }catch{notify('Impossible de lire le bulletin.');}finally{submit.disabled=false;}
   break;
  }
  case 'import':{
   if(role!=='school'||!years.includes(val('year'))||!val('text'))return;
   const entries=val('text').split(/\r?\n/).filter(line=>line.trim()).map(line=>line.split('|').map(value=>value.trim()));
   const choices=['Promu','Non promu','En attente'];
   if(entries.some(row=>row.length!==3||!row[0]||!row[1]||!choices.some(c=>normalize(c)===normalize(row[2])))){notify('Vérifiez le format des lignes et les décisions.');return;}
   let count=0;
   for(const [name,grade,d] of entries){
    let s=db.students.find(s=>s.school===schools[0]&&normalize(s.name)===normalize(name));
    if(!s&&db.students.some(s=>normalize(s.name)===normalize(name)))continue;
    if(!s){s={id:nextId(),name,school:schools[0],grade};db.students.push(s);}
    if(db.records.some(r=>r.id===s.id&&r.school===schools[0]&&r.year===val('year')))continue;
    db.records.push({id:s.id,school:schools[0],year:val('year'),grade,decision:choices.find(c=>normalize(c)===normalize(d)),number:'',status:'Brouillon'});count++;
   }
   if(!count){notify('Aucun nouveau dossier. Vérifiez les dossiers existants ou les homonymes.');return;}
   db.imports.push({year:val('year'),name:currentFile||'Saisie manuelle',count,scan});
   commit('Palmarès '+val('year')+' importé',count+' dossier(s) importé(s). '+(entries.length-count)+' ligne(s) ignorée(s).');extraction='';scan='';currentFile=null;render();break;
  }
 }
});
render();
