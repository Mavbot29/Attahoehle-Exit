"use strict";
(() => {
const D=window.ATTA, $=id=>document.getElementById(id);
const K="atta-research-v1", TEST=K+"-test", PREF=K+"-prefs", SESSION=K+"-active-test";
const DEFAULT_PIN="6842";
let storageOK=true, root=$("app"), state, prefs, view="task", admin=false, unlocked=false, toastTimer, recognition=null, listening=false, audioCtx=null;
let testMode=false;try{testMode=sessionStorage.getItem(SESSION)==="1"}catch{}
const esc=v=>String(v??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
const now=()=>Date.now();
function load(key,fallback){try{const v=localStorage.getItem(key);return v?JSON.parse(v):fallback}catch{storageOK=false;return fallback}}
function write(key,v){try{localStorage.setItem(key,JSON.stringify(v))}catch{storageOK=false}}
function fresh(minutes=120){return {version:1,stage:3,duration:minutes,created:now(),stepStart:now(),deadline:null,timerStarted:null,timerStopped:null,rescue:null,choice:null,ended:null,pending:null,messages:[],logs:[],hints:{},drafts:{},positions:[1,1,1,1,1,1],sequence:[],feedback:"",unread:0,prepared:false,finalChoice:null,finalAlerts:0,lastFinalAlert:null,attempts:{},started:false}}
prefs={minutes:120,sound:false,pin:DEFAULT_PIN,...load(PREF,{})};
state=load(testMode?TEST:K,null)||fresh(prefs.minutes);
if(state.version!==1||!Number.isInteger(state.stage)||state.stage<3||state.stage>15)state=fresh(prefs.minutes);
function save(){write(testMode?TEST:K,state)}
function prefSave(){write(PREF,prefs)}
function switchTest(value){testMode=value;try{sessionStorage.setItem(SESSION,value?"1":"0")}catch{}state=load(value?TEST:K,null)||fresh(prefs.minutes);view="task";save();render()}
function clock(ms){let n=Math.max(0,Math.ceil(ms/1000));const h=Math.floor(n/3600),m=Math.floor(n%3600/60),s=n%60;return [h,m,s].map(x=>String(x).padStart(2,"0")).join(":")}
function duration(ms){return clock(ms)}
function remaining(t=now()){return state.deadline===null?null:Math.max(0,state.deadline-(state.timerStopped??t))}
function msg(sender,text,media=null){state.messages.push({sender,text,media,time:now(),id:state.messages.length+"-"+now()});if(sender!=="Ermittler"){state.unread++;if(state.started&&view!=="messages")beep()}}
function beep(){
 if(!prefs.sound)return;
 try{const ctx=audioCtx;if(!ctx||ctx.state!=="running")return;const o=ctx.createOscillator(),g=ctx.createGain();o.type="sine";o.frequency.setValueAtTime(740,ctx.currentTime);o.frequency.setValueAtTime(940,ctx.currentTime+.12);g.gain.setValueAtTime(.035,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.25);o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+.26)}catch{}
}
function ensureAudio(){if(!prefs.sound)return;try{const C=window.AudioContext||window.webkitAudioContext;if(C){audioCtx ||=new C();audioCtx.resume().catch(()=>{})}}catch{}}
function toast(text){const t=$("toast");t.textContent=text;t.className="toast";clearTimeout(toastTimer);toastTimer=setTimeout(()=>{t.textContent="";t.className=""},2600)}
function draft(stage=state.stage){return state.drafts[stage] ||= {}}
function logAttempt(stage,success,data){const key=String(stage);state.attempts[key]=(state.attempts[key]||0)+1;state.logs.push({type:"attempt",stage,at:now(),success:!!success});}
function logCompletion(stage){state.logs.push({type:"complete",stage,at:now(),ms:Math.max(0,now()-state.stepStart),attempts:state.attempts[String(stage)]||0,hints:stage===3?[1,2,3].reduce((a,i)=>a+(state.hints[i]||0),0):state.hints[stage]||0});}
function showHint(n){let count=state.hints[n]||0;if(count>=2)return;state.hints[n]=count+1;state.logs.push({type:"hint",stage:n,level:count+1,at:now()});save();render()}
function setStage(s){state.stage=s;state.stepStart=now();state.feedback="";state.pending=null;state.unread=0;state.logs.push({type:"stage",stage:s,at:now()})}
function startTimer(){if(state.deadline!==null)return;state.started=true;state.timerStarted=now();state.deadline=state.timerStarted+state.duration*60000;}
function notifyStage(s){
 const sys="ATTA RESEARCH", team="Rettungsteam";
 switch(s){
  case 4:
   msg(sys,"Externer Forschungszugang bestätigt. Neue Statusmeldung aus Westhoffs Forschungsstation: Verbindung unterbrochen. Der Forscher hat den vorgesehenen Rückkehrzeitpunkt verpasst; eine Notfallmeldung wurde an das Rettungsteam übermittelt.");
   msg(team,"Wir übernehmen die Suche vor Ort. Westhoffs letzter bekannter Aufenthaltsort liegt im untersuchten Abschnitt. Wir benötigen eure Erkenntnisse zum Zugang. Öffnet jetzt Umschlag II. Das Rettungsfenster läuft.");
   break;
  case 5:msg(sys,"Die Unterlagen des geheimen Ganges sind identifiziert. Prüft die fotografischen Abzüge und die zugehörigen Notizen in euren Akten.");break;
  case 6:msg(sys,"Die erhaltene Wachswalzenaufnahme ist verfügbar. Sie wurde aus Westhoffs Forschungsarchiv rekonstruiert. Spielt die Aufnahme ab und prüft die Angaben mit der Skizze.");break;
  case 7:msg(team,"Wir stehen bereit. Für die Ausrüstung brauchen wir eine vollständige Anmarschroute, eine Einschätzung der Abstiegsstrecke und die sichere Wegführung durch die untere Ebene. Übermittelt uns alle drei Angaben zusammen.");break;
  case 8:msg(team,"Wir sind im rekonstruierten Abschnitt angekommen. An mehreren Stellen sind Spuren menschlicher Bearbeitung erkennbar. Untersucht die historischen Unterlagen zur Gemeinschaft, die hier tätig war.");msg(sys,"Öffnet jetzt Umschlag III.");break;
  case 9:msg(sys,"Die historischen Akten enthalten einen Briefwechsel und ein Beschlussverzeichnis. Sucht den Beschluss, der zu diesem Schriftwechsel gehört.");break;
  case 10:msg(team,"Wir haben einen größeren, offenbar künstlich angelegten Raum erreicht. Hier befinden sich sechs steinerne Vorrichtungen, die wir zur besseren Verständigung mit A bis F gekennzeichnet haben. Auch Teile von Westhoffs Forschungsausrüstung wurden vorgefunden. Von Westhoff selbst fehlt bislang jede Spur.\n\nIn der hinteren Wand befindet sich eine massive Steinplatte, hinter der wir einen weiteren Durchgang vermuten. Ein Öffnungsmechanismus ist nicht erkennbar. Die Platte lässt sich von Hand nicht bewegen.\n\nFür eine gewaltsame Öffnung fehlt uns die notwendige Ausrüstung. Zudem können wir nicht abschätzen, welche Auswirkungen ein solcher Eingriff auf die Stabilität der Kammer hätte. Prüft Westhoffs Unterlagen und die historischen Aufzeichnungen. Wir warten auf eure Anweisungen.","vorraum");break;
  case 11:msg(sys,"Öffnet jetzt Umschlag IV. Der Innenumschlag IV-B bleibt vorerst verschlossen.");msg(team,"Die sechs Vorrichtungen wurden entsprechend eurer Angaben zugeordnet. Bei näherer Untersuchung haben wir festgestellt, dass sich die Metallscheiben in jeweils vier Positionen einstellen lassen. Westhoffs Messgeräte registrieren bei einer Verstellung Veränderungen an mehreren Messstellen. Einen konkreten Zusammenhang konnten wir bislang nicht feststellen.\n\nWir haben sämtliche Scheiben in ihre erste Raststellung gebracht und die aktuellen Messwerte übermittelt. Bevor wir weitere Veränderungen vornehmen, benötigen wir eure Einschätzung.");break;
  case 12:msg(sys,"Öffnet jetzt Innenumschlag IV-B.");msg(team,"Seit der Stabilisierung der Vorrichtungen ist im Bereich der Steinplatte ein schmaler Spalt entstanden. Bei genauerer Untersuchung haben wir seitlich in der Felswand einen bislang verdeckten Mechanismus entdeckt. Er besteht aus sechs beweglichen Druckelementen, die mit unterschiedlichen Zeichen versehen sind. Wir können nicht feststellen, in welcher Reihenfolge diese betätigt werden müssen. Wir übermitteln euch eine Nahaufnahme.","notverriegelung");break;
  case 13:
   if(state.rescue==="alive"){msg(team,"Die Kammer ist geöffnet. Wir haben Westhoff gefunden. Er ist bewusstlos, weist aber Lebenszeichen auf. Eine Kommunikation mit ihm ist derzeit nicht möglich. Wir leiten unverzüglich seine Evakuierung ein. Ein Teil des Teams verbleibt vor Ort, um die Kammer zu sichern.", "kammer")}
   else {msg(team,"Die Kammer ist geöffnet. Wir haben Westhoff gefunden. Leider können wir keine Lebenszeichen mehr feststellen. Für ihn kommt jede Hilfe zu spät. Wir können zum jetzigen Zeitpunkt keine Aussage über die Todesursache treffen. Das Team sichert die Kammer.", "kammer")}
   msg(sys,"Rettungseinsatz abgeschlossen. Der Rettungstimer ist gestoppt. Öffnet jetzt Umschlag V. Der Innenumschlag V-B bleibt vorerst verschlossen.");
   msg(team,"In der Mitte der Kammer befindet sich eine weitere steinerne Vorrichtung. Sie ähnelt den sechs Vorrichtungen im Vorraum, weist jedoch weder eine bewegliche Scheibe noch ein erkennbares Zeichen auf.\n\nDie Messwerte verändern sich erneut. Das zuvor hergestellte Gleichgewicht scheint nicht von Dauer zu sein. Neben Westhoff haben wir historische Schriftstücke und weitere persönliche Aufzeichnungen gefunden. Möglicherweise enthalten diese eine Erklärung für die Funktion der Vorrichtung.");
   state.lastFinalAlert=now();break;
  case 14:msg(sys,"Öffnet jetzt Innenumschlag V-B. In den Berichten steht, dass auch das siebte Siegel bei einer Erneuerung erneut bekräftigt werden muss. Bei einer Auflösung muss der freie Wille den Verschluss bewusst aufgeben. Beide Verfahren beruhen auf einer vorbereiteten, kontrollierten Veränderung der sechs äußeren Siegel. Bloßes Vorlesen löst nichts aus.");
   msg(team,"Wir registrieren erneut Veränderungen an Westhoffs Messgeräten. Die Messwerte entfernen sich vom zuvor hergestellten Gleichgewicht, obwohl sämtliche Vorrichtungen unverändert geblieben sind. Wir können nicht abschätzen, wie lange dieser Zustand noch anhält. Eine dauerhafte Sicherung der Kammer ist unter diesen Umständen nicht möglich. Wir benötigen eine Entscheidung über das weitere Vorgehen.");
   msg(team,"Wir haben die Audioverbindung zur zentralen Vorrichtung vorbereitet. Besprecht beide Möglichkeiten. Wir werden die äußeren Vorrichtungen erst nach eurer bewusst übermittelten Willenserklärung in den zugehörigen Endzustand bringen. Die Entscheidung liegt bei euch.");
   break;
 }
}
function messageForSubmission(stage,d){
 switch(stage){
 case 4:return "Archivsuche: "+d.date;
 case 5:return "Ermittelter Messpunkt: "+d.point;
 case 6:return "Ermittelter Höhenunterschied: "+d.depth+" m";
 case 7:return "Einsatzauftrag: "+[0,1,2,3].map(i=>d["r"+i]).join(" → ")+" · "+d.depth+" m · "+[0,1,2,3,4].map(i=>d["u"+i]).join(" → ");
 case 8:return "Historische Zuordnung: "+d.order+" · "+d.year;
 case 9:return "Beschlussakte: "+d.act;
 case 10:return D.seals.map((s,i)=>s.name+" "+d["s"+i]).join(" · ");
 case 11:return "Raststellungen übermittelt: "+D.seals.map((s,i)=>s.station+" "+["I","II","III","IV"][d.positions[i]-1]).join(" · ");
 case 12:return "Druckfolge übermittelt ("+d.sequence.length+" Zeichen).";
 case 13:return "Erkenntnis: "+d.will;
 case 14:return "Willenserklärung zur "+(d.choice==="seal"?"Erneuerung":"Auflösung")+" übermittelt.";
 default:return "";
 }
}
function completeEnding(choice){state.choice=choice;state.ended=now();state.stage=15;state.pending=null;state.feedback="";state.logs.push({type:"ending",rescue:state.rescue,choice,at:now()});msg("Rettungsteam",choice==="seal"?"Die Erklärung wurde angenommen. Die vorbereitete Sequenz ist abgeschlossen. Sämtliche Messstellen melden einen stabilen Verschluss. Wir beenden die Sicherung der Kammer.":"Die Erklärung wurde angenommen. Die vorbereitete Sequenz ist abgeschlossen. Die Resonanz ist tief abgesunken; der Verschluss ist kontrolliert aufgehoben. Wir beenden die Sicherung der Kammer.");msg("ATTA RESEARCH","Die Ermittlungsakte wurde abgeschlossen. Die freigegebenen Forschungsakten und der Einsatzbericht stehen nun zur Verfügung.");view="task";}
function finishPending(){
 if(!state.pending||state.pending.due>now())return false;
 const a=state.pending;state.pending=null;
 if(a.kind==="bad"){const sender= a.stage<=6?"ATTA RESEARCH":"Rettungsteam";msg(sender,a.response);state.feedback=a.response;if(a.stage===12)state.sequence=[];if(a.stage===14)state.feedback=a.response;save();return true}
 const stage=a.stage;
 if(stage===14){completeEnding(a.choice);save();return true}
 if(stage===3){setStage(4);notifyStage(4);}
 else {
 if(stage===8)msg("Rettungsteam",D.steps[stage].success,"emblem");
 else if(stage!==3)msg(stage<=6||stage===9||stage===13?"ATTA RESEARCH":"Rettungsteam",D.steps[stage].success);
 setStage(stage+1);notifyStage(stage+1);
 }
 save();view="task";return true;
}
function submit(){
 ensureAudio();
 if(state.pending||state.stage===15)return;
 const stage=state.stage,d={...draft(stage)};
 if(stage===11)d.positions=[...state.positions];
 if(stage===12){if(state.sequence.length!==6){toast("Wählt sechs Druckelemente aus.");return}d.sequence=[...state.sequence]}
 if(stage===14){d.choice=state.finalChoice;if(!state.prepared||!d.choice||!d.phrase?.trim()){toast("Wählt eure Erklärung und übermittelt den Wortlaut.");return}}
 if(stage===3&&(!d.password?.trim()||!d.reference?.trim())){toast("Bitte füllt beide Felder aus.");return}
 if(D.steps[stage]?.fields?.some(f=>!String(d[f.id]||"").trim())){toast("Bitte füllt alle Angaben aus.");return}
 if(stage===7&&["r0","r1","r2","r3","depth","u0","u1","u2","u3","u4"].some(k=>!String(d[k]||"").trim())){toast("Bitte füllt die vollständige Route aus.");return}
 if(stage===10&&D.seals.some((_,i)=>!d["s"+i])){toast("Bitte ordnet alle sechs Stationen zu.");return}
 const good=D.validate(stage,d);
 logAttempt(stage,good,d);
 state.feedback="";
 if(stage!==3)msg("Ermittler",messageForSubmission(stage,d));
 if(!good){
  if(stage===3){state.feedback="Zugang verweigert. Forschungskennung und Messpunktreferenz bilden gemeinsam den Zugang. Prüft eure Unterlagen.";save();render();return}
  let response=D.steps[stage].fail;
  if(stage===11){const distance=D.resonance(d.positions).reduce((a,v)=>a+Math.abs(v-100),0);if(distance<=38)response=D.steps[stage].almost}
  state.pending={kind:"bad",stage,due:now()+(testMode?180:1300),response};save();render();return;
 }
 logCompletion(stage);
 if(stage===3)startTimer();
 // Rescue timestamp is the accepted solution, not the subsequent message delay.
 if(stage===12){state.timerStopped=now();state.rescue=state.deadline!==null&&state.timerStopped<state.deadline?"alive":"dead";}
 state.pending={kind:"good",stage,choice:d.choice,due:now()+(testMode?180:stage===12?2400:stage===14?2600:1300)};
 save();render();
}
function updateClock(){
 const t=$("timer-value"),sub=$("timer-label");
 if(t&&state.deadline!==null){const rem=remaining();t.textContent=clock(rem);t.parentElement.classList.toggle("expired",rem<=0);if(sub)sub.textContent=state.timerStopped?"Rettung beendet":rem<=0?"Rettungsfenster abgelaufen":"Rettungsfenster"}
 if(state.stage>=13&&state.stage<=14&&!state.ended){
  const n=$("live-drift");if(n){const k=Math.floor((now()-(state.timerStopped||now()))/5000);n.textContent=String(105+(k%7)*2+(k%3))+" RE"}
 }
}
function tick(){
 const oldStage=state.stage;if(finishPending()){render();if(state.stage!==oldStage)window.scrollTo(0,0);return}
 if(state.stage>=13&&state.stage<=14&&state.lastFinalAlert&&state.finalAlerts<3&&now()-state.lastFinalAlert>=90000&&!state.pending){
  const lines=["Die gemeinsamen Resonanzwerte verändern sich weiterhin. Wir beobachten die äußeren Vorrichtungen von einem gesicherten Standort aus.","Keine der Raststellungen wurde verändert. Der bisherige Gleichgewichtszustand lässt sich nicht mehr dauerhaft halten.","Wir bleiben bereit. Jede der beiden kontrollierten Maßnahmen ist möglich. Eine Entscheidung muss getroffen werden."];
  msg("Rettungsteam",lines[state.finalAlerts]);state.finalAlerts++;state.lastFinalAlert=now();save();if(!admin&&view==="messages")render();else if(!admin)toast("Neue Meldung des Rettungsteams")
 }
 updateClock();
}
function field(stage,id,label,placeholder="",numeric=false,opts={}){
 let val=draft(stage)[id]||"";
 return '<div class="field"><label for="f-'+esc(id)+'">'+esc(label)+'</label><input id="f-'+esc(id)+'" data-field="'+esc(id)+'" data-stage="'+stage+'" value="'+esc(val)+'" placeholder="'+esc(placeholder)+'" autocomplete="off" autocapitalize="'+(numeric?"off":"none")+'" spellcheck="false" '+(numeric?'inputmode="numeric" ':"")+(opts.max?'maxlength="'+opts.max+'"':"")+'></div>'
}
function hints(n,caption="Hilfestellung"){
 let count=state.hints[n]||0;
 return '<div class="hint"><div class="row between"><span class="help-label">'+esc(caption)+'</span><span class="small">'+count+' / 2</span></div>'+D.H[n].slice(0,count).map((s,i)=>'<div class="hint-text"><strong>'+(i===0?"Denkanstoß":"Konkreter Hinweis")+'</strong><br>'+esc(s)+'</div>').join("")+'<button class="ghost" data-action="hint" data-n="'+n+'" '+(count>=2||state.pending?"disabled":"")+'>'+(count===0?"Denkanstoß anfordern":count===1?"Konkreten Hinweis anfordern":"Keine weiteren Hinweise verfügbar")+'</button></div>'
}
function footer(){return '<footer class="footer"><span>ATTA RESEARCH · Fiktives Ermittlungsspiel</span><button data-action="toggle-sound" aria-pressed="'+prefs.sound+'">Signalton '+(prefs.sound?"an":"aus")+'</button><button data-action="admin">Verwaltung</button></footer>'}
function header(){
 const timer=state.deadline!==null?'<div class="timer"><small id="timer-label">'+(state.timerStopped?"Rettung beendet":"Rettungsfenster")+'</small><strong class="mono" id="timer-value">'+clock(remaining())+'</strong></div>':'<div class="small"><span class="status-dot"></span>Portal bereit</div>';
 const nav=state.stage>3&&!admin?'<nav class="nav" aria-label="Forschungsportal">'+[['task','Auftrag'],['messages','Kommunikation'],['files','Forschungsakten'],['archive','Freigegebene Akten']].map(([k,l])=>'<button data-action="nav" data-view="'+k+'" '+(k==="archive"&&!state.ended?"disabled":"")+' class="'+(view===k?"active":"")+'">'+l+(k==="messages"&&state.unread?'<span class="new-dot"></span>':"")+'</button>').join("")+'</nav>':"";
 return (testMode?'<div class="testbar">TESTLAUF · separater Spielstand</div>':'')+'<header class="header"><div class="header-inner"><div class="brand"><div class="mark" aria-hidden="true"></div><div><strong>ATTA RESEARCH</strong><small>Dr. Friedrich Westhoff · Forschungsportal</small></div></div>'+timer+'</div>'+nav+'</header>';
}
function attach(key){const m=D.media[key];return m?'<button type="button" class="attachment" data-action="zoom" data-media="'+key+'"><img src="'+m.url+'" alt="'+esc(m.caption)+'" loading="lazy"><span class="caption">'+esc(m.caption)+' · Vergrößern</span></button>':""}
function messageHTML(m){return '<article class="message '+(m.sender==="Ermittler"?"mine":"")+'"><div class="message-head"><span>'+esc(m.sender)+'</span><time>'+new Date(m.time).toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"})+'</time></div><p>'+esc(m.text)+'</p>'+(m.media?attach(m.media):"")+'</article>'}
function conversation(full=true){const msgs=full?state.messages:state.messages.slice(-3);return '<section class="panel stack conversation-aside"><div class="row between"><h2>Kommunikation</h2><span class="badge active"><span class="status-dot"></span>Verbindung</span></div>'+(msgs.length?'<div class="message-list" id="messages-list">'+msgs.map(messageHTML).join("")+'</div>':'<p class="muted">Noch keine Meldungen.</p>')+(state.pending?pendingHTML():"")+(!full?'<div class="row"><button class="ghost" data-action="nav" data-view="messages">Gesamten Verlauf öffnen</button><button type="button" class="secondary mobile-task-link" data-action="task-scroll">Zum Ermittlungsauftrag</button></div>':"")+'</section>'}
function pendingHTML(){return '<div class="pending" role="status"><span class="spinner"></span>'+(state.stage===3?"Zugang wird geprüft…":state.stage<=6?"Archivabgleich läuft…":"Rettungsteam führt Anweisung aus…")+'</div>'}
function login(){return '<main class="shell"><div class="login-wrap"><section class="panel intro"><div class="login-intro"><span class="smallcaps">Externer Zugang · Ermittlungsunterlagen</span><h1>Forschungsportal</h1><p class="muted">Zugriff auf die Forschungsunterlagen von Dr. Friedrich Westhoff. Haltet die Angaben aus Umschlag I bereit.</p></div><div class="notice"><strong>Gemeinsamer Zugang</strong><p class="small">Öffnet dieses Portal auf einem einzigen Smartphone oder Tablet für die gesamte Gruppe. Verwendet anschließend dasselbe Gerät und denselben Browser. Das Rettungsfenster läuft nach dem Login auch bei geschlossener Seite weiter.</p></div><form class="form-grid" id="task-form" style="margin-top:18px">'+field(3,"password","Forschungskennung","9 Buchstaben",false,{max:30})+field(3,"reference","Messpunktreferenz","4 Ziffern",true,{max:12})+'<div class="small">Die Kennung und die Referenz lassen sich unabhängig aus den Unterlagen ermitteln.</div><div class="feedback" role="status">'+esc(state.feedback)+'</div><button class="wide" '+(state.pending?"disabled":"")+'>Zugang überprüfen</button></form>'+(state.pending?pendingHTML():"")+'<details '+([1,2,3].some(n=>state.hints[n])?'open':'')+' style="margin-top:18px"><summary class="muted">Unterstützung bei der Anmeldung</summary>'+hints(1,"Vermessungspläne")+hints(2,"Forschungstagebuch und Belege")+hints(3,"Portalzugang")+'</details></section>'+(!storageOK?'<div class="notice warning">Lokale Speicherung ist nicht verfügbar. Benutzt einen anderen Browser oder deaktiviert den privaten Modus, bevor ihr startet.</div>':"")+footer()+'</div></main>'}
function chapterHeading(){const ch=D.chaptersFor(state.stage),progress=Math.min(100,(state.stage-3)/12*100);return '<div class="chapter-title"><div class="row between"><span class="smallcaps">Abschnitt '+["","I","II","III","IV","V"][ch]+'</span><span class="badge '+(state.stage>=13?"warning":"active")+'">'+(state.stage>=13?"Abschließende Untersuchung":"Ermittlung aktiv")+'</span></div><h1>'+esc(D.chapters[ch])+'</h1><div class="progress" aria-label="Fortschritt"><span style="width:'+progress+'%"></span></div></div>'}
function routeFields(prefix,count,label){return '<div class="stack gap-small"><strong>'+esc(label)+'</strong><div class="route '+(count===5?"five":"")+'">'+Array.from({length:count},(_,i)=>field(7,prefix+i,"Punkt "+(i+1),prefix==="u"?"U…":"…",prefix!=="u",{max:4})).join("")+'</div></div>'}
function dialPanel(){const vals=D.resonance(state.positions);return '<div class="notice"><strong>Modellierung der Raststellungen</strong><span class="small">Die Werte werden aus Westhoffs Messdaten simuliert. Die tatsächliche Einstellung erfolgt erst nach Übermittlung.</span></div><div class="dial-grid">'+D.seals.map((s,i)=>'<div class="dial-card"><div class="row between"><strong>'+s.name+'</strong><span class="small">'+s.station+'</span></div><div class="dial" aria-hidden="true"><div class="dial-pointer" style="transform:translateX(-50%) rotate('+((state.positions[i]-1)*90)+'deg)"></div></div><div class="dial-controls"><button type="button" class="secondary" data-action="dial" data-i="'+i+'" data-dir="-1" aria-label="'+s.name+' eine Stellung zurück" '+(state.pending?"disabled":"")+'>↶</button><strong>'+["I","II","III","IV"][state.positions[i]-1]+'</strong><button type="button" class="secondary" data-action="dial" data-i="'+i+'" data-dir="1" aria-label="'+s.name+' eine Stellung weiter" '+(state.pending?"disabled":"")+'>↷</button></div><div class="small">Resonanzwert</div><div class="reading mono '+(vals[i]===100?"neutral":"")+'">'+vals[i]+' RE</div><div class="bar"><span class="'+(vals[i]===100?"neutral":"")+'" style="width:'+Math.min(100,vals[i]/1.6)+'%"></span></div></div>').join("")+'</div><div class="row between"><small>Messkanäle · gemeinsame Resonanz</small><button type="button" class="ghost" data-action="reset-dials" '+(state.pending?"disabled":"")+'>Simulation zurücksetzen</button></div>'}
function sequencePanel(){
 const seq=state.sequence;
 return '<div class="mechanism"><img src="'+D.media.notverriegelung.url+'" alt="Sechs historische Druckelemente neben der Steinplatte">'+D.symbols.map(s=>{const ix=seq.indexOf(s.seal);return '<button type="button" class="hotspot '+(ix>=0?"chosen":"")+'" data-action="seal-press" data-i="'+s.seal+'" data-order="'+(ix+1)+'" style="left:'+(s.x-8.3)+'%;top:'+(s.y-11.2)+'%;width:16.6%;height:22.4%" aria-label="'+esc(s.desc)+'" '+(state.pending||seq.length>=6||ix>=0?"disabled":"")+'></button>'}).join("")+'</div><div class="small">Angewählte Druckfolge</div><div class="seq">'+Array.from({length:6},(_,i)=>seq[i]?'<span title="'+esc(D.symbols.find(s=>s.seal===seq[i]).desc)+'">'+esc(["Berg","Wellen","Tropfen","Sanduhr","Schall","Halbmond"][seq[i]-1])+'</span>':'<span class="empty">'+(i+1)+'</span>').join("")+'</div><div class="row"><button type="button" class="secondary" data-action="undo-seal" '+(!seq.length||state.pending?"disabled":"")+'>Letztes Zeichen zurück</button><button type="button" class="ghost" data-action="reset-seals" '+(!seq.length||state.pending?"disabled":"")+'>Zurücksetzen</button></div>'
}
function ritualPanel(){
 const selected=state.finalChoice;
 return '<div class="notice warning"><div class="row between"><strong>Resonanz instabil</strong><span class="mono warn" id="live-drift">— RE</span></div><p class="small">Ein kontrollierter Endzustand muss hergestellt werden. Es gibt keinen weiteren Countdown.</p></div><label class="checkbox-row"><input type="checkbox" id="prepared" '+(state.prepared?"checked":"")+' '+(state.pending?"disabled":"")+'><span>Wir haben beide historischen Willenserklärungen rekonstruiert und die Folgen besprochen.</span></label><div class="two">'+[['seal','Verschluss erneuern','Der Widerhall bleibt gebunden.'],['release','Verschluss auflösen','Der Widerhall erhält seine Freiheit.']].map(([k,t,d])=>'<div class="choice '+(selected===k?"selected":"")+'"><h3>'+t+'</h3><p class="small">'+d+'</p><button type="button" class="secondary" data-action="choose" data-choice="'+k+'" '+(!state.prepared||state.pending?"disabled":"")+'>'+ (selected===k?"Ausgewählt":"Diese Erklärung wählen")+'</button></div>').join("")+'</div>'+(selected&&state.prepared?'<div class="notice"><strong>Audioverbindung vorbereitet</strong><p class="small">Sprecht eure Willenserklärung in das Mikrofon. Prüft die erkannte Fassung und bestätigt erst dann. Alternativ könnt ihr den Wortlaut selbst eingeben. Die Spracherkennung kann je nach Browser einen Onlinedienst des Browseranbieters verwenden.</p><div class="row"><button type="button" class="secondary" data-action="speech" '+(state.pending?"disabled":"")+'>Mikrofon aktivieren</button><span class="small" id="speech-status">Bereit</span></div><div class="field"><label for="phrase">Erkannter / eingegebener Wortlaut</label><textarea id="phrase" data-field="phrase" data-stage="14" placeholder="Sprecht oder schreibt hier eure vollständige Erklärung.">'+esc(draft(14).phrase||"")+'</textarea></div></div>':"");
}
function taskPanel(){
 const s=state.stage,p=D.steps[s];
 const envelopes={4:"Öffnet jetzt Umschlag II.",8:"Öffnet jetzt Umschlag III.",11:"Öffnet jetzt Umschlag IV. IV-B bleibt verschlossen.",12:"Öffnet jetzt Innenumschlag IV-B.",13:"Öffnet jetzt Umschlag V. V-B bleibt verschlossen.",14:"Öffnet jetzt Innenumschlag V-B."};
 let fields="";
 if(p.fields)fields=p.fields.map(f=>field(s,f.id,f.label,f.placeholder,f.numeric)).join("");
 if(s===6)fields='<div class="media-card"><div class="row between"><strong>Wachswalze · Emil Hartmann</strong><span class="badge">Archivton</span></div><audio controls preload="metadata" src="assets/hartmann.mp3"></audio><small>Historische Aufnahme · rekonstruierte Stimme</small></div>'+fields;
 if(s===7)fields=routeFields("r",4,"Anmarschroute · Horizont A")+field(7,"depth","Höhenunterschied in Metern","m",true)+routeFields("u",5,"Tiefenroute · Horizont B");
 if(s===10)fields=attach("vorraum")+'<div class="two keep">'+D.seals.map((x,i)=>'<div class="field"><label for="s'+i+'">'+x.roman+' · '+x.name+'</label><select id="s'+i+'" data-field="s'+i+'" data-stage="10"><option value="">Station wählen</option>'+["A","B","C","D","E","F"].map(v=>'<option '+(draft(10)["s"+i]===v?"selected":"")+' value="'+v+'">'+v+'</option>').join("")+'</select></div>').join("")+'</div>';
 if(s===11)fields=dialPanel();
 if(s===12)fields=sequencePanel();
 if(s===13)fields=attach("kammer")+'<div class="notice warning"><strong>Resonanz instabil</strong><p class="small">Das Rettungsfenster wurde beendet. Die Messwerte entfernen sich vom Gleichgewicht.</p></div>'+fields;
 if(s===14)fields=ritualPanel();
 const buttonLabel=s===4?"Archivsuche starten":s===5||s===6||s===8||s===9?"Erkenntnis übermitteln":s===7?"Einsatzauftrag senden":s===10?"Zuordnung übermitteln":s===11?"Einstellungen an Rettungsteam übermitteln":s===12?"Druckfolge übermitteln":s===13?"Erkenntnis übermitteln":"Willenserklärung endgültig übermitteln";
 return '<section id="current-task" class="panel task-body">'+(envelopes[s]?'<div class="notice"><strong>'+envelopes[s]+'</strong></div>':'')+'<div class="task-heading"><span class="smallcaps">'+(s<=6||s===9?"Forschungsarchiv":"Aktueller Ermittlungsauftrag")+'</span><h2>'+esc(p.title)+'</h2><p>'+esc(p.desc)+'</p></div><form class="form-grid" id="task-form">'+fields+'<div class="feedback" role="status">'+esc(state.feedback)+'</div><button class="wide" '+(state.pending||(s===14&&(!state.prepared||!state.finalChoice))||(s===12&&state.sequence.length!==6)?"disabled":"")+'>'+buttonLabel+'</button></form>'+(state.pending?pendingHTML():"")+hints(s)+'</section>';
}
function filePanel(){
 let keys=[...new Set(state.messages.filter(m=>m.media).map(m=>m.media))];
 return '<section class="panel stack"><h2>Forschungsakten</h2><p class="muted">Digital übermittelte Aufnahmen und Archivmaterialien. Die Papierakten aus den geöffneten Umschlägen bleiben Bestandteil eurer Ermittlungen.</p>'+(state.stage>=6?'<div class="media-card"><strong>Wachswalze · Emil Hartmann</strong><audio src="assets/hartmann.mp3" controls preload="metadata"></audio></div>':"")+keys.map(attach).join("")+(!keys.length&&state.stage<6?'<div class="notice"><p>Es liegen noch keine digitalen Anhänge vor.</p></div>':"")+'</section>'
}
function finalKey(){return (state.rescue==="alive"?"alive":"dead")+"-"+state.choice}
function endingPanel(){const e=D.endings[finalKey()];return '<section class="panel ending"><div class="smallcaps">Einsatz abgeschlossen</div><h1>'+esc(e.title)+'</h1><div class="row" style="justify-content:center"><span class="badge '+(state.rescue==="alive"?"active":"warning")+'">Westhoff '+(state.rescue==="alive"?"gerettet":"verstorben")+'</span><span class="badge">'+(state.choice==="seal"?"Verschluss erneuert":"Verschluss aufgelöst")+'</span></div><p>'+esc(e.text)+'</p><div class="notice"><strong>Die Verantwortung bleibt bei euch.</strong><p class="small">Diese Entscheidung ist Teil eurer abgeschlossenen Ermittlungsakte.</p></div><button data-action="nav" data-view="archive">Freigegebene Forschungsakten öffnen</button><button class="ghost" data-action="nav" data-view="messages">Einsatzverlauf ansehen</button></section>'}
function archivePanel(){if(!state.ended)return '<div class="panel">Noch nicht freigegeben.</div>';const e=D.endings[finalKey()];return '<section class="panel stack archive"><div class="row between"><span class="badge active">Freigabe erteilt</span><span class="smallcaps">ATTA RESEARCH</span></div><h1>Freigegebene Forschungsakten</h1><p class="muted">Die nachstehenden Unterlagen wurden nach Abschluss des Einsatzes zur weiteren Einsicht freigegeben. Sie ändern eure Entscheidung nicht.</p><details open><summary>Abschließender Einsatzbericht</summary><p>'+esc(e.title)+'\n'+esc(e.text)+'\n\nRettungsphase: '+duration((state.timerStopped||now())-(state.timerStarted||now()))+'</p><button style="margin-top:12px" class="secondary" data-action="export-ending">Einsatzbericht sichern</button></details>'+D.archive.map(a=>'<details><summary>'+esc(a.title)+'</summary><p class="small">'+esc(a.source)+'</p><p>'+esc(a.text)+'</p>'+(a.file?'<p><a target="_blank" rel="noopener" href="'+a.file+'">Originalunterlage öffnen (PDF)</a></p>':"")+'</details>').join("")+'<article><h2>Fotografische Dokumentation</h2>'+["emblem","vorraum","notverriegelung","kammer"].map(attach).join("")+'</article></section>'}
function exportBlob(data,name,type){const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement("a");a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}
function exportEnding(){const e=D.endings[finalKey()];exportBlob(JSON.stringify({spiel:"ATTA – Das siebte Siegel",ende:e.title,westhoff:state.rescue==="alive"?"lebend gerettet":"verstorben",widerhall:state.choice==="seal"?"versiegelt":"freigelassen",datum:new Date(state.ended).toISOString(),rettungsdauer:duration((state.timerStopped||now())-(state.timerStarted||now()))},null,2),"ATTA-Einsatzbericht.json","application/json")}
function logRows(){const list=state.logs.filter(x=>x.type==="complete");return list.map(x=>({raetsel:x.stage===3?"1–3":String(x.stage),name:D.names[x.stage],sekunden:Math.round(x.ms/1000),versuche:x.attempts,fehler:Math.max(0,x.attempts-1),hinweise:x.hints}));}
function exportLogs(){const r=logRows(),cols=["raetsel","name","sekunden","versuche","fehler","hinweise"];let csv=cols.join(";")+"\r\n"+r.map(v=>cols.map(k=>'"'+String(v[k]).replace(/"/g,'""')+'"').join(";")).join("\r\n");exportBlob("\ufeff"+csv,"ATTA-Testauswertung.csv","text/csv;charset=utf-8");}
function adminPanel(){
 if(!unlocked)return '<section class="panel admin stack"><h2>Verwaltung</h2><p class="muted">Spielleitermodus · Zugriff nur für die Spielleitung.</p><form id="admin-login" class="form-grid"><div class="field"><label for="pin">PIN</label><input id="pin" inputmode="numeric" type="password" autocomplete="off"></div><button>Entsperren</button><button type="button" class="ghost" data-action="back">Zurück</button></form></section>';
 const rows=logRows(),logTable=rows.length?'<div class="data-table"><table><thead><tr><th>Aufgabe</th><th>Dauer</th><th>Fehler</th><th>Hinweise</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+esc(r.raetsel+" · "+r.name)+'</td><td>'+duration(r.sekunden*1000)+'</td><td>'+r.fehler+'</td><td>'+r.hinweise+'</td></tr>').join("")+'</tbody></table></div>':'<p class="small">Noch keine abgeschlossenen Aufgaben.</p>';
 return '<section class="panel admin stack"><div class="row between"><h2>Spielleitung</h2><button class="ghost" data-action="back">Zurück zum Portal</button></div><div class="notice warning"><strong>'+ (testMode?"Separater Testspielstand aktiv":"Regulärer Spielstand aktiv")+'</strong><p class="small">Der PIN dient nur als Schutz vor versehentlichem Zugriff. Bei einer statischen GitHub-Pages-Website sind Spielablauf und Antworten im Quellcode enthalten.</p></div><div class="two keep"><button class="secondary" data-action="switch-test">Zum '+(testMode?"regulären Spiel":"Testmodus")+'</button><button class="danger" data-action="reset-game">Aktiven Spielstand löschen</button></div><div class="field"><label for="minutes">Timer für neue Spiele (Minuten)</label><input type="number" id="minutes" min="1" max="600" value="'+prefs.minutes+'"></div><button class="secondary" data-action="set-minutes">Timer-Einstellung speichern</button><div class="field"><label for="newpin">PIN ändern</label><input id="newpin" type="password" inputmode="numeric" placeholder="Mindestens 4 Ziffern"></div><button class="secondary" data-action="set-pin">PIN speichern</button><details '+(testMode?"open":"")+'><summary>Teststeuerung · einzelne Aufgaben und Enden</summary><p class="small" style="margin:10px 0">Sprünge und Zeitsimulationen verändern ausschließlich den separaten Testspielstand.</p><div class="form-grid"><div class="field"><label for="jump">Aufgabe</label><select id="jump">'+Object.entries(D.names).map(([k,n])=>'<option value="'+k+'" '+(Number(k)===state.stage?"selected":"")+'>'+k+' · '+n+'</option>').join("")+'</select></div><div class="field"><label for="rescue">Simulierter Rettungszustand ab Kapitel V</label><select id="rescue"><option value="alive">Westhoff lebt</option><option value="dead">Westhoff verstorben</option></select></div><button data-action="jump">Testaufgabe öffnen</button><div class="two keep"><button class="secondary" data-action="test-expire">Rettungszeit ablaufen lassen</button><button class="secondary" data-action="test-time">10 Min. Restzeit setzen</button></div><div class="two keep">'+Object.entries(D.endings).map(([k,v])=>'<button class="secondary" data-action="test-ending" data-end="'+k+'">'+esc(v.title)+'</button>').join("")+'</div></div></details><div class="stack gap-small"><h3>Auswertung des aktiven Spielstands</h3><p class="small">Die physische Bearbeitung der beiden Anfangsrätsel und der Login werden gemeinsam erfasst. Die Zeit zählt ab dem ersten Besuch des Portals.</p>'+logTable+'<div class="row"><button class="secondary" data-action="export-csv">CSV exportieren</button><button class="secondary" data-action="export-json">Ereignisprotokoll (JSON)</button></div></div><div class="stack gap-small"><h3>QR-Zugang</h3><p class="small">Erst nach Veröffentlichung auf GitHub Pages ist die endgültige Adresse bekannt. Nutze diese Adresse für den QR-Code auf der Zugangskarte.</p><button class="secondary" data-action="copy-url">Aktuellen Portal-Link kopieren</button></div></section>'
}
function render(){
 let content="";
 if(admin)content='<main class="shell main">'+adminPanel()+footer()+'</main>';
 else if(state.stage===3)content=login();
 else {
  const ms=state.ended;
  if(view==="messages")content='<main class="shell main">'+conversation(true)+footer()+'</main>';
  else if(view==="files")content='<main class="shell main">'+filePanel()+footer()+'</main>';
  else if(view==="archive")content='<main class="shell main">'+archivePanel()+footer()+'</main>';
  else if(ms)content='<main class="shell main">'+endingPanel()+footer()+'</main>';
  else content='<main class="shell main split">'+chapterHeading()+taskPanel()+conversation(false)+'<div style="grid-column:1/-1">'+footer()+'</div></main>';
 }
 root.innerHTML=header()+content;
 if(!storageOK&&!admin&&state.started){const warn=document.createElement("div");warn.className="notice warning";warn.textContent="Der lokale Spielstand lässt sich nicht speichern. Lasst die Seite geöffnet und informiert die Spielleitung.";root.querySelector("main")?.prepend(warn)}
 updateClock();
 if(view==="messages")requestAnimationFrame(()=>{const list=$("messages-list");if(list)list.scrollIntoView({block:"start"});});
}
function speech(){
 if(listening&&recognition){recognition.stop();return}
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){toast("Spracherkennung ist nicht verfügbar. Nutzt die Texteingabe.");return}
 try{
 recognition=new SR();recognition.lang="de-DE";recognition.continuous=true;recognition.interimResults=true;
 let finalText="",interim="";
 listening=true;
 const setStatus=t=>{const el=$("speech-status");if(el)el.textContent=t};
 recognition.onstart=()=>{setStatus("Hört zu …");const b=root.querySelector('[data-action="speech"]');if(b)b.textContent="Aufnahme beenden"};
 recognition.onresult=e=>{
 finalText="";interim="";for(let i=0;i<e.results.length;i++){if(e.results[i].isFinal)finalText+=e.results[i][0].transcript+" ";else interim+=e.results[i][0].transcript+" "}
 const text=(finalText+interim).trim();draft(14).phrase=text;const el=$("phrase");if(el)el.value=text;save()
 };
 recognition.onerror=e=>{setStatus("Erkennung nicht verfügbar. Nutzt die Texteingabe.");listening=false;const b=root.querySelector('[data-action="speech"]');if(b)b.textContent="Mikrofon aktivieren"};
 recognition.onend=()=>{listening=false;setStatus("Bitte Wortlaut prüfen.");const b=root.querySelector('[data-action="speech"]');if(b)b.textContent="Mikrofon aktivieren";save()};
 recognition.start()
 }catch{listening=false;toast("Mikrofon nicht verfügbar. Bitte nutzt die Texteingabe.")}
}
function stopSpeech(){if(recognition&&listening){try{recognition.stop()}catch{}listening=false}}
function enterTest(){if(!testMode)switchTest(true)}
function jumpTo(stage,rescue){
 enterTest();state=fresh(prefs.minutes);
 if(stage>3){state.started=true;state.timerStarted=now();state.deadline=now()+state.duration*60000;}
 if(stage>=13){state.timerStopped=now();state.rescue=rescue;state.deadline=rescue==="alive"?now()+600000:now()-1}
 state.stage=stage;state.stepStart=now();if(stage>3)notifyStage(stage);state.unread=0;admin=false;view="task";save();render();window.scrollTo(0,0)
}
document.addEventListener("input",e=>{const el=e.target;if(el.matches("[data-field]")){draft(Number(el.dataset.stage))[el.dataset.field]=el.value;save()}});
document.addEventListener("change",e=>{const el=e.target;if(el.matches("[data-field]")){draft(Number(el.dataset.stage))[el.dataset.field]=el.value;save()}if(el.id==="prepared"){state.prepared=el.checked;if(!state.prepared){state.finalChoice=null;draft(14).phrase=""}save();render()}});
document.addEventListener("submit",e=>{if(e.target.id==="task-form"){e.preventDefault();stopSpeech();submit()}else if(e.target.id==="admin-login"){e.preventDefault();if($("pin").value===prefs.pin){unlocked=true;render()}else toast("PIN nicht korrekt.")}});
document.addEventListener("click",e=>{
 const b=e.target.closest("[data-action]");if(!b||b.disabled)return;const a=b.dataset.action;ensureAudio();
 if(a==="nav"){stopSpeech();view=b.dataset.view;if(view==="messages")state.unread=0;save();render();window.scrollTo({top:0,behavior:"instant"});}
 else if(a==="task-scroll")$("current-task")?.scrollIntoView({block:"start",behavior:"smooth"});
 else if(a==="hint"){showHint(Number(b.dataset.n));}
 else if(a==="toggle-sound"){prefs.sound=!prefs.sound;prefSave();ensureAudio();if(prefs.sound)setTimeout(beep,60);render();toast("Signalton "+(prefs.sound?"eingeschaltet":"ausgeschaltet"))}
 else if(a==="zoom"){const m=D.media[b.dataset.media];if(!m)return;const div=document.createElement("div");div.className="modal";div.id="image-modal";div.setAttribute("role","dialog");div.setAttribute("aria-label",m.caption);div.innerHTML='<div class="modal-inner"><button data-action="close-zoom">Schließen ×</button><img src="'+m.url+'" alt="'+esc(m.caption)+'"><p class="small">'+esc(m.caption)+'</p></div>';document.body.appendChild(div);div.querySelector("button").focus()}
 else if(a==="close-zoom")$("image-modal")?.remove();
 else if(a==="dial"&&!state.pending){let i=Number(b.dataset.i),dir=Number(b.dataset.dir);state.positions[i]=((state.positions[i]-1+dir+4)%4)+1;save();render()}
 else if(a==="reset-dials"&&!state.pending){state.positions=[1,1,1,1,1,1];save();render()}
 else if(a==="seal-press"&&!state.pending){let i=Number(b.dataset.i);if(!state.sequence.includes(i)&&state.sequence.length<6){state.sequence.push(i);save();render()}}
 else if(a==="undo-seal"){state.sequence.pop();save();render()}
 else if(a==="reset-seals"){state.sequence=[];save();render()}
 else if(a==="choose"&&state.prepared){if(state.finalChoice!==b.dataset.choice)draft(14).phrase="";state.finalChoice=b.dataset.choice;state.feedback="";save();render()}
 else if(a==="speech")speech();
 else if(a==="admin"){stopSpeech();admin=true;render();window.scrollTo(0,0)}
 else if(a==="back"){admin=false;view="task";render()}
 else if(a==="switch-test"){switchTest(!testMode)}
 else if(a==="set-minutes"){const n=Number($("minutes").value);if(!Number.isInteger(n)||n<1||n>600){toast("Bitte 1–600 Minuten eingeben.");return}prefs.minutes=n;if(!state.started){state.duration=n;save()}prefSave();toast("Timer für neue Spiele gespeichert");render()}
 else if(a==="set-pin"){const p=$("newpin").value;if(!/^\d{4,12}$/.test(p)){toast("Bitte 4–12 Ziffern eingeben.");return}prefs.pin=p;prefSave();toast("PIN geändert");render()}
 else if(a==="reset-game"){if(confirm("Aktiven "+(testMode?"Test":"Spiel")+"stand unwiderruflich löschen?")){state=fresh(prefs.minutes);save();view="task";render();toast("Spielstand zurückgesetzt")}}
 else if(a==="jump"){jumpTo(Number($("jump").value),$("rescue").value)}
 else if(a==="test-expire"||a==="test-time"){enterTest();if(state.stage<4){jumpTo(4,"alive");admin=true}if(state.stage>=13){toast("Der Rettungstimer wurde bereits gestoppt. Wählt eine frühere Testaufgabe.");return}state.deadline=now()+(a==="test-expire"?-1:600000);state.timerStopped=null;save();render();toast("Testzeit gesetzt")}
 else if(a==="test-ending"){let [rescue,choice]=b.dataset.end.split("-");enterTest();state=fresh(prefs.minutes);state.started=true;state.timerStarted=now()-600000;state.deadline=rescue==="alive"?now()+600000:now()-1;state.timerStopped=now();state.rescue=rescue;completeEnding(choice);admin=false;save();render()}
 else if(a==="export-ending")exportEnding();
 else if(a==="export-csv")exportLogs();
 else if(a==="export-json")exportBlob(JSON.stringify({testMode,created:new Date(state.created).toISOString(),timerMinutes:state.duration,rescue:state.rescue,choice:state.choice,stage:state.stage,timerStarted:state.timerStarted,timerStopped:state.timerStopped,summary:logRows(),events:state.logs},null,2),"ATTA-Ereignisprotokoll.json","application/json");
 else if(a==="copy-url"){const u=new URL("./",location.href).href;if(navigator.clipboard)navigator.clipboard.writeText(u).then(()=>toast("Portal-Link kopiert")).catch(()=>prompt("Portal-Link",u));else prompt("Portal-Link",u)}
});
document.addEventListener("keydown",e=>{if(e.key==="Escape")$("image-modal")?.remove()});
document.addEventListener("visibilitychange",()=>{if(!document.hidden){tick();updateClock()}});
window.addEventListener("storage",e=>{if(e.key===(testMode?TEST:K)&&e.newValue){try{state=JSON.parse(e.newValue);render()}catch{}}});
save();render();setInterval(tick,500);
})();
