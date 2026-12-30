"use strict";
window.ATTA = (() => {
const chapters={1:"Das Vermächtnis",2:"Die Entdeckung von 1907",3:"Custodes Attae",4:"Die Stabilisierung",5:"Das siebte Siegel"};
const names={3:"Forschungszugang",4:"Historische Expedition",5:"Fotografische Beweise",6:"Hartmanns Abstieg",7:"Einsatzauftrag",8:"Die vergessene Bruderschaft",9:"Der Bruch",10:"Die sechs Vorrichtungen",11:"Resonanzüberwachung",12:"Notverriegelung",13:"Das Vermächtnis",14:"Der freie Wille"};
const chaptersFor=s=>s<=3?1:s<=7?2:s<=10?3:s<=12?4:5;
const seals=[{name:"Stein",station:"D",roman:"I"},{name:"Wasser",station:"B",roman:"II"},{name:"Blut",station:"E",roman:"III"},{name:"Zeit",station:"C",roman:"IV"},{name:"Stimme",station:"A",roman:"V"},{name:"Schatten",station:"F",roman:"VI"}];
const symbols=[
 {seal:1,desc:"Berg mit Riss",mark:"△",x:27.5,y:39.5},{seal:6,desc:"Halbmond mit Kerben",mark:"☾",x:45.7,y:39.5},{seal:2,desc:"Drei Wellen",mark:"≋",x:63.6,y:39.5},
 {seal:5,desc:"Punkt mit Schallbögen",mark:"◉",x:27.5,y:65.3},{seal:3,desc:"Tropfen",mark:"♧",x:45.7,y:65.3},{seal:4,desc:"Sanduhr",mark:"⧖",x:63.6,y:65.3}
];
const rites={
 seal:"Was zwischen den Welten gebunden ward, soll gebunden bleiben. Aus freiem Willen erneuern wir den Verschluss. Wir tragen die Verantwortung. Der Übergang sei geschlossen.",
 release:"Was zwischen den Welten gebunden ward, soll nicht länger gebunden sein. Aus freiem Willen lösen wir den Verschluss. Wir tragen die Verantwortung. Der Übergang sei geöffnet."
};
const media={
 emblem:{url:"assets/emblem.png",caption:"Aufnahme des Einsatzteams · Zeichen im Fels"},
 vorraum:{url:"assets/vorraum.png",caption:"Aufnahme des Einsatzteams · Vorraum"},
 notverriegelung:{url:"assets/notverriegelung.png",caption:"Nahaufnahme · freigelegte Druckelemente"},
 kammer:{url:"assets/kammer.png",caption:"Aufnahme des Einsatzteams · innere Kammer"}
};
const H={
 1:["Vergleicht die historischen und modernen Pläne anhand der übereinstimmenden Geländemarken.","Schließt die im geologischen Protokoll erklärten Veränderungen aus. Die alten Punktkennungen sind weiterhin gültig."],
 2:["Der Rückblick im Forschungstagebuch beschreibt die Reihenfolge der Arbeiten, nicht einfach alle Belege nach Datum.","Ordnet genau neun zugehörige Belege den beschriebenen Arbeitsschritten zu. Notiert deren Kennbuchstaben in der Reihenfolge des Tagebuchs."],
 3:["Der Portalzugang setzt sich aus zwei unabhängigen Erkenntnissen aus Umschlag I zusammen.","Das Tagebuch führt zur neunstelligen Forschungskennung; der Planvergleich liefert die vierstellige Messpunktreferenz."],
 4:["Die Zeitung berichtet nur über zwei Begehungen. Vergleicht diese mit den Nachweisen.","Hartmann erwähnt im Messbuch ein besonders benötigtes Gerät. Die Geräteausgabe verbindet es mit einem Begehungsnachweis."],
 5:["Achtet auf kleine Details in den historischen Fotografien, nicht nur auf die Tropfsteinformationen.","Eine Aufnahme zeigt einen Teil der Ausrüstung. Identifiziert ihre Geländemarke mithilfe des Messbuchs und sucht den entsprechenden Messpunkt auf Teilaufnahme IV."],
 6:["Die Skizze ergänzt die Tonaufnahme. Wie oft wurde dieselbe Leiter benutzt?","Die nutzbare Länge der Leiter ist bei jeder Etappe kürzer als ihre Gesamtlänge. Zieht die Befestigungsstrecken einzeln ab und addiert die nutzbaren Längen."],
 7:["Für den Anmarsch helfen die bekannten Messpunkte des oberen Plans. Für die Tiefe gelten andere Bedingungen.","Nutzt den kürzesten begehbaren Weg zum ermittelten Abstieg; auf dem unteren Plan sind die überflutete Passage und die zu enge Stelle mit Ausrüstung nicht geeignet."],
 8:["Die Form des zusammengesetzten Zeichens ist wichtig. Achtet auf Bogen, Auge und Wellen.","Vergleicht die zusammengesetzte Abzeichnung mit den Siegeln auf den Briefen. Nur die übereinstimmenden Briefe gehören zur gesuchten Bruderschaft."],
 9:["Hartmanns Brief nennt die Art des Gesuchs und wer beteiligt war.","Kombiniert die Anzahl der Antragsteller, Aufsicht, Gegenstand und den endgültigen Beschluss aus Achenbachs Antwort. Abgelehnt und vertagt sind verschiedene Entscheidungen."],
 10:["Beginnt mit dem eindeutig erkennbaren Kennzeichen auf einer Vorrichtung.","Die historischen Sätze beschreiben gegenüberliegende Stationen, Nachbarschaften und eine Richtung im Uhrzeigersinn. Übertragt sie auf die Buchstaben der Aufnahme."],
 11:["Vergleicht die Messwerte zwischen aufeinanderfolgenden Zeilen von Westhoffs Versuch.","Die Forschungsnotiz verrät, welcher zweite Messkanal mitreagiert. Bestimmt die beiden Änderungen pro Raststellung und bringt alle Messwerte gemeinsam ins Gleichgewicht."],
 12:["Hartmanns Anleitung verweist auf Ereignisse aus euren früheren Unterlagen.","Sucht für jedes Ereignis das Datum beziehungsweise das Gründungsjahr. Bringt sie vom frühesten zum jüngsten in eine Reihenfolge und gleicht ihre Zeichen mit dem Siegelverzeichnis ab."],
 13:["Alle drei Brüder sprechen dieselben Worte. Entscheidend ist, unter welchen Umständen sie das tun.","Vergleicht Unwissenheit, Zwang und die Haltung des dritten Bruders. Welcher menschliche Beweggrund machte allein den letzten Versuch wirksam?"],
 14:["Legt beide Erklärungen parallel aus: erst das Ziel, dann die Bekräftigung, die Verantwortung und zuletzt das Schlußwort.","Die Erklärung der Verantwortung gehört zu beiden Varianten. Die übrigen Teile müssen in ihrer Bedeutung konsequent zur gewählten Handlung passen."]
};
const steps={
 4:{title:"Historische Archivsuche",desc:"Ermittelt den Tag der Begehung, über die in den üblichen Veröffentlichungen nicht berichtet wurde. Verwendet die historischen Nachweise.",fields:[{id:"date",label:"Datum der Expedition",placeholder:"TT.MM.JJJJ",numeric:true}],success:"Archivdatensatz gefunden. Die zugehörigen Unterlagen zu den fotografischen Platten sind zur weiteren Prüfung freigegeben.",fail:"Zu diesem Datum konnte ich die gesuchte geheime Begehung nicht eindeutig zuordnen. Vergleicht die Nachweise erneut."},
 5:{title:"Standort des Abstiegs",desc:"Bestimmt aus den historischen Fotografien, Hartmanns Messbuch und dem oberen Vermessungsplan den Messpunkt, von dem der Abstieg ausging.",fields:[{id:"point",label:"Messpunkt",placeholder:"Messpunktnummer",numeric:true}],success:"Messpunkt zugeordnet. Im Archiv befindet sich eine digitalisierte Wachswalzenaufnahme von Emil Hartmann, die mit dem Abstieg in Verbindung steht.",fail:"Die Bildbeschreibung und der Messpunkt stimmen noch nicht mit dem historischen Material überein."},
 6:{title:"Tiefe des Abstiegs",desc:"Hört Hartmanns Aufnahme an und gleicht seine Angaben mit den historischen Geräteunterlagen und der Abstiegsskizze ab. Berechnet den gesamten Höhenunterschied.",fields:[{id:"depth",label:"Höhenunterschied in Metern",placeholder:"m",numeric:true}],success:"Die Abstiegstiefe wurde erfasst. Jetzt benötigen wir die vollständige Route bis zum vermuteten Technikraum.",fail:"Die angegebene Tiefe passt nicht zu den Angaben über die beiden Etappen. Prüft die Berechnung."},
 7:{title:"Einsatzauftrag übermitteln",desc:"Gebt die Anmarschroute bis zum Abstieg, die Tiefe und den mit der Ausrüstung begehbaren Weg durch die untere Höhlenebene an. Verwendet die bereits ermittelten Ergebnisse und den Grundriss von Horizont B.",success:"Anmarschroute und Abstiegsdaten sind bestätigt. Wir gehen nach euren Angaben vor. Der Technikraum ist erreicht. Wir benötigen eure weitere Unterstützung.",fail:"Die Route lässt sich mit den vorliegenden Strecken- und Ausrüstungsangaben nicht sicher bestätigen. Bitte überprüft die Wegpunkte und den Höhenunterschied."},
 8:{title:"Identität der Bruderschaft",desc:"Setzt die überlieferten Abzeichnungen zueinander und vergleicht sie mit den historischen Schriftstücken. Ermittelt den Namen und das Gründungsjahr der Gemeinschaft.",fields:[{id:"order",label:"Name der Bruderschaft",placeholder:"Vollständiger Name"},{id:"year",label:"Gründungsjahr",placeholder:"JJJJ",numeric:true}],success:"Die Identifikation stimmt mit dem vorgefundenen Steinzeichen überein. Wir übersenden euch die unverdeckte Aufnahme.",fail:"Die Zuordnung der Bruderschaft ist nicht stimmig. Prüft, welche Briefe tatsächlich dasselbe Zeichen tragen."},
 9:{title:"Historischer Beschluss",desc:"Die beiden Briefe zum Zugang zur Kammer verweisen auf eine Beschlussakte. Ordnet ihnen den richtigen Vorgang im Beschlussverzeichnis zu.",fields:[{id:"act",label:"Aktenzeichen",placeholder:"JJ/NN"}],success:"Die gesuchte Akte wurde zugeordnet. Wir haben einen größeren, künstlich angelegten Raum erreicht und die vorgefundenen Vorrichtungen gekennzeichnet.",fail:"Diese Akte entspricht nicht eindeutig dem in den beiden Briefen beschriebenen Gesuch. Vergleicht die Merkmale erneut."},
 10:{title:"Identifikation der Vorrichtungen",desc:"Gleicht die Fotografie mit dem Verzeichnis der historischen Zeichen und der Niederschrift über ihre Anordnung ab. Ordnet jedem Siegel den passenden Stationsbuchstaben zu.",success:"Die sechs Vorrichtungen wurden entsprechend eurer Angaben zugeordnet.",fail:"Die Anordnung entspricht nicht allen überlieferten Beziehungen. Prüft insbesondere die gegenüberliegenden Stationen und die Richtung der Nachbarschaften."},
 11:{title:"Resonanzüberwachung",desc:"Modelliert die Raststellungen anhand von Westhoffs Versuchsprotokoll und Notizen. Übermittelt die gemeinsame Einstellung erst, wenn ihr euch sicher seid.",success:"Die Einstellungen wurden übernommen. Sämtliche Messwerte haben sich bei 100 Einheiten eingependelt. Aus Richtung der Steinplatte war ein deutliches Geräusch zu hören. Die Platte hat sich allerdings noch nicht bewegt. Offenbar wurde ein weiterer Mechanismus aktiviert.",fail:"Wir haben die Einstellungen wie angegeben vorgenommen. Die Messwerte schwanken weiterhin. Eine Stabilisierung ist nicht eingetreten. Bitte überprüft eure Berechnungen.",almost:"Die Messwerte haben sich deutlich beruhigt, allerdings besteht weiterhin ein Ungleichgewicht. An der Steinplatte konnten wir keine Veränderung feststellen. Wir benötigen korrigierte Einstellungen."},
 12:{title:"Notverriegelung",desc:"Ermittelt die Folge der Druckelemente aus Hartmanns Niederschrift und euren bisherigen historischen Unterlagen. Tippt auf die Zeichen in der vorgesehenen Reihenfolge.",success:"Die letzte Eingabe wurde übernommen. Die Steinplatte hat sich geöffnet. Wir betreten jetzt die Kammer.",fail:"Der Mechanismus hat auf unsere Eingabe reagiert, ist jedoch in seine Ausgangsstellung zurückgekehrt. Die Kammer bleibt verschlossen."},
 13:{title:"Das siebte Siegel",desc:"Prüft die historischen Berichte aus der inneren Kammer. Welches menschliche Merkmal vollendet den Verschluss?",fields:[{id:"will",label:"Bezeichnung des siebten Siegels",placeholder:"Erkenntnis"}],success:"Die Erkenntnis ist schlüssig. Die zentrale Vorrichtung ist kein weiteres physisches Siegel. Erst der freie Wille eines Menschen kann den Verschluss vollenden oder auflösen.",fail:"Diese Erkenntnis erklärt noch nicht, weshalb allein die dritte Bekräftigung wirksam war. Überprüft die historischen Berichte."},
 14:{title:"Willenserklärung",desc:"Rekonstruiert beide überlieferten Erklärungen. Entscheidet euch gemeinsam für die Erneuerung oder die Auflösung und richtet die gewählte Erklärung bewusst an die vorbereitete Vorrichtung.",success:"",fail:"Die übermittelten Worte konnten nicht eindeutig der gewählten Erklärung zugeordnet werden. Überprüft den Wortlaut und versucht es erneut. Keine Veränderung wurde vorgenommen."}
};
function clean(s){return String(s??"").trim().toLowerCase().replace(/ß/g,"ss").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim().replace(/\s+/g," ")}
const compact=s=>clean(s).replace(/ /g,"");
const digits=s=>String(s??"").replace(/\D/g,"");
const eqNum=(v,n)=>String(v??"").trim()!==""&&Number(String(v).trim().replace(/^U\s*/i,""))===n;
function dateOk(s){const a=String(s??"").trim();return ["12091907","19070912"].includes(digits(a)) || /^12\s*[.\/-]\s*9\s*[.\/-]\s*1907$/.test(a)}
function resonance(p){const base=[78,64,85,61,71,54],partner=[4,2,1,5,0,3];return base.map((v,i)=>v+12*(p[i]-1)+5*(p[partner[i]]-1))}
function riteMatch(choice,phrase) {
 let s=clean(phrase).replace(/\bwurde\b/g,"ward").replace(/\bunsere\b/g,"die").replace(/\bubergange\b/g,"ubergang").replace(/\bverschlusse\b/g,"verschluss");
 const expected=clean(rites[choice]||"");
 if(!s||!expected)return false;
 const mandatory= choice==="seal"?["gebunden bleiben","freien will"]:["nicht langer gebunden sein","freien will"];
 // Normalize accepted common speech recognition spellings, keeping the decision words strict.
 if(!s.includes("aus freiem willen")||!s.includes("wir tragen die verantwortung")||!s.includes("was zwischen den welten gebunden ward"))return false;
 if(choice==="seal"&&(!s.includes("soll gebunden bleiben")||!s.includes("erneuern wir den verschluss")||!s.includes("der ubergang sei geschlossen")||s.includes("nicht langer")||s.includes("geoffnet")||s.includes("losen wir")))return false;
 if(choice==="release"&&(!s.includes("soll nicht langer gebunden sein")||!s.includes("losen wir den verschluss")||!s.includes("der ubergang sei geoffnet")||s.includes("geschlossen")||s.includes("erneuern wir")))return false;
 const ordered=choice==="seal"?["soll gebunden bleiben","aus freiem willen","wir tragen die verantwortung","der ubergang sei geschlossen"]:["soll nicht langer gebunden sein","aus freiem willen","wir tragen die verantwortung","der ubergang sei geoffnet"];
 let last=-1;for(const part of ordered){const k=s.indexOf(part);if(k<=last)return false;last=k}
 return true;
}
function validate(stage,d){
 switch(stage){
 case 3:return compact(d.password)==="kalvetnqs"&&digits(d.reference)==="0304";
 case 4:return dateOk(d.date);
 case 5:return eqNum(d.point,14);
 case 6:return eqNum(d.depth,19)||/^19\s*m(?:eter)?$/i.test(String(d.depth).trim());
 case 7:return [2,5,13,14].every((v,i)=>eqNum(d["r"+i],v)) && eqNum(d.depth,19)&&[1,2,6,7,8].every((v,i)=>eqNum(d["u"+i],v));
 case 8:return compact(d.order)==="custodesattae"&&eqNum(d.year,1222);
 case 9:return digits(d.act)==="0317";
 case 10:return seals.every((s,i)=>compact(d["s"+i])===s.station.toLowerCase());
 case 11:return Array.isArray(d.positions)&&d.positions.length===6&&resonance(d.positions).every(x=>x===100);
 case 12:return Array.isArray(d.sequence)&&d.sequence.join(",")==="1,6,5,3,4,2";
 case 13:return ["wille","der wille","willen","freier wille","der freie wille","freien willen","freier menschlicher wille","menschlicher wille","willensfreiheit","freie entscheidung","bewusste freiwillige entscheidung","eigener wille"].includes(clean(d.will));
 case 14:return riteMatch(d.choice,d.phrase);
 default:return false;
 }
}
const archive=[
 {title:"Chronik der Custodes Attae",source:"Historische Zusammenstellung · Forschungsarchiv",text:"Die älteste in Westhoffs Unterlagen belegte Jahreszahl ist 1222. Die Überlieferung berichtet von einem Übergang zu einer Zwischenebene. Die Bruderschaft errichtete einen Verschluss, dessen sechs materielle Teile in der Höhle erhalten blieben. Die damaligen Berichte belegen weder, dass der Widerhall ein Feind war, noch dass von ihm keine Gefahr ausging.\n\nDer alte Zugang wurde im Laufe der Geschichte verschüttet. Mit der Entdeckung der Höhle im Jahr 1907 wurden Teile des vergessenen Zugangs erneut untersucht."},
 {title:"Bewahrer und Suchende",source:"Historische Korrespondenz · Auswertung",text:"Die Bruderschaft zerbrach an der Frage, ob Sicherheit eine unbefristete Gefangenschaft rechtfertigt. Die Bewahrer hielten am Verschluss fest. Die Suchenden verlangten eine Untersuchung des Wesens. Das dokumentierte Gesuch Hartmanns und seiner beiden Kollegen wurde im Mai 1903 endgültig abgelehnt.\n\nDie geheime Begehung im September 1907 und die nachfolgenden Aufzeichnungen zeigen, dass der Streit damit nicht beendet war. Ob die Suchenden in irgendeiner Form fortbestanden, ist nicht geklärt."},
 {title:"Das Dazwischen",source:"Westhoffs Hypothesen · nicht bestätigt",text:"Die Messungen deuten auf eine Verbindung zu einer Ebene hin, die sich mit den bekannten Vermessungsverfahren nicht erfassen lässt. Ob dieses Dazwischen nur einen Übergang enthält oder mit weiteren Orten verbunden ist, bleibt offen.\n\nDer Widerhall ist offenbar nicht identisch mit der Resonanz selbst. Eine Reaktion auf die menschliche Anwesenheit lässt noch keinen Schluß auf seine Absichten zu."},
 {title:"Hartmanns hinterlassene Niederschrift",source:"Abschrift vom November 1907",text:"Nach seinem Abstieg brachte Hartmann die Entriegelungsfolge mit historischen Ereignissen in Verbindung. Die Niederschrift blieb Teil der verstreuten Überlieferung. Sie erklärt den Zugang, beantwortet jedoch nicht die moralische Frage, die ihn beschäftigte.",file:"assets/hartmann-niederschrift.pdf"},
 {title:"Westhoffs letzte Forschungsakte",source:"Persönliche Notizen und Resonanzmodell",text:"In den letzten Aufzeichnungen ist keine abschließende Bewertung des Widerhalls enthalten. Westhoff hatte das beschädigte System untersucht, nicht geschaffen. Seine Erkenntnisse über das Gleichgewicht erklärten die Dringlichkeit, nicht die Absicht des Wesens.",file:"assets/forschungsnotizen.pdf"}
];
const endings={
 "alive-seal":{title:"Die neuen Wächter",text:"Westhoff wurde lebend geborgen. Er bleibt zunächst ohne Bewusstsein. Der Verschluss ist wieder vollständig; die sechs Messstellen beruhigen sich. Ihr habt die Entscheidung der Bewahrer erneuert. Ob ihr die Menschheit geschützt oder eine alte Gefangenschaft fortgesetzt habt, bleibt unbeantwortet."},
 "alive-release":{title:"Die Befreiung",text:"Westhoff wurde lebend geborgen. Die kontrollierte Auflösung hat den Widerhall aus seiner Bindung entlassen. Die Messgeräte verstummen. Der Widerhall gibt keine eindeutige Antwort darauf, was er nun tun wird. Ihr habt ihm die Freiheit gegeben und die Verantwortung dafür übernommen."},
 "dead-seal":{title:"Das ewige Schweigen",text:"Westhoff konnte nicht mehr gerettet werden. Die Ursache seines Todes ist weiterhin ungeklärt. Der Verschluss ist erneuert, die Kammer ruhig. Ihr habt die Sicherheit des Verschlusses gewählt. Das Schweigen sagt euch nicht, ob es Schutz ist oder Unrecht."},
 "dead-release":{title:"Der letzte Zeuge",text:"Westhoff konnte nicht mehr gerettet werden. Die Ursache seines Todes bleibt ungeklärt. Der Widerhall ist aus seiner Bindung entlassen; der Übergang ist kontrolliert zur Ruhe gekommen. Das erhoffte Wissen bleibt lückenhaft. Ihr habt euch für seine Freiheit entschieden, ohne zu wissen, was daraus folgen wird."}
};
return {chapters,names,chaptersFor,seals,symbols,rites,media,H,steps,clean,compact,digits,resonance,validate,archive,endings};
})();
