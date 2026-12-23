// Collez entre les guillemets votre lien Apps Script qui finit par /exec
const API_URL="https://script.google.com/macros/s/AKfycbzTfCd90-nwhZENZf1mByZuLOFxXndDlw7X9q9aGHNpoE4Y41VX8r0wManTUm0YOj-YNg/exec";
window.onerror=m=>{document.getElementById("msg").textContent="Erreur : "+m};
const $=id=>document.getElementById(id);
const serveur=!!(window.google&&google.script)||!!API_URL;
const lire=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const garder=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
async function api(a,d){
if(!API_URL)throw new Error("le site n’est pas relié à Google. Collez votre lien /exec dans script.js.");
const rep=await fetch(API_URL,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({action:a,data:d})});
return rep.json()
}
const DEFAUT={nom:"Soirée du Nouvel An",date:"2026-12-31T21:00",lieu:"Lieu à préciser",programme:"",capacite:200};
let ev=DEFAUT,billet=lire("billet2");
function compter(){const j=Math.ceil((new Date(ev.date)-Date.now())/864e5);$("compte").textContent=j>1?"Dans "+j+" jours":j===1?"Bientôt":"C’est le moment"}
function afficher(i){ev=i;const q=new Date(ev.date).toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long",year:"numeric"})+" à "+ev.date.slice(11);
$("titre").textContent=$("bnom").textContent=ev.nom;$("quand").textContent=$("bquand").textContent=q;$("ou").textContent=$("bou").textContent=ev.lieu;
$("tarif").textContent=ev.prix?"Prix de la place : "+ev.prix:"Entrée gratuite";$("eprix").value=ev.prix||"";$("epaie").value=ev.paiement||"";paiement();
$("prog").textContent=ev.programme;$("bloc").hidden=!ev.programme;compter();
for(const [id,k] of [["enom","nom"],["edate","date"],["elieu","lieu"],["eprog","programme"],["ecap","capacite"]])$(id).value=ev[k]}
async function charger(){try{const r=await api("infos",{});afficher(r.infos);$("restant").textContent=r.restantes>0?r.restantes+" places restantes":"Complet"}catch(e){}}
$("supprimer").onclick=async()=>{const b=$("supprimer");
if(b.textContent!=="Confirmer la suppression"){b.textContent="Confirmer la suppression";return}
b.textContent="Supprimer l’événement et toutes les places";
try{const r=await api("supprimer",{mdp:$("mdp").value});if(!r.supprime){$("ok").textContent=r.erreur;return}
await admin("liste");await verifier();await charger();$("ok").textContent="Événement supprimé. Saisissez le nouveau puis enregistrez."}catch(e){$("ok").textContent="Suppression impossible, réessayez."}};
$("envoyer").onclick=async()=>{const b=$("envoyer");
if(b.textContent!=="Confirmer l’envoi"){b.textContent="Confirmer l’envoi";return}
b.textContent="Envoyer";b.disabled=true;
try{const r=await api("message",{mdp:$("mdp").value,groupe:$("groupe").value,sujet:$("sujet").value,texte:$("texte").value});
$("envoi").textContent=r.erreur||r.envoyes+" e-mail(s) envoyé(s)."}catch(e){$("envoi").textContent="Envoi impossible : "+e.message}
b.disabled=false};
$("sauver").onclick=async()=>{try{const r=await api("configurer",{mdp:$("mdp").value,infos:{nom:$("enom").value,date:$("edate").value,lieu:$("elieu").value,programme:$("eprog").value,capacite:+$("ecap").value,prix:$("eprix").value,paiement:$("epaie").value}});
if(r.infos){$("ok").textContent="Enregistré.";charger()}else $("ok").textContent=r.erreur2||r.erreur}catch(e){$("ok").textContent="Non enregistré, réessayez."}};
charger();
$("monvip").onclick=async()=>{try{const r=await api("monvip",{mdp:$("mdp").value});if(r.erreur)return;billet=r;garder("billet2",r);page("accueil");await verifier();charger()}catch(e){$("ok").textContent="Billet VIP non créé, réessayez."}};
api("moi",{}).then(r=>{if(r.admin){$("mdp").parentElement.hidden=true;page("orga");admin("liste")}}).catch(()=>{});
function paiement(){const p=ev.paiement||"",paypal=/^https:\/\/(www\.)?paypal\.(me|com)\//i.test(p);
$("payer").hidden=!(ev.prix&&p&&billet);if($("payer").hidden)return;
$("montant").textContent="À payer : "+ev.prix+". Indiquez la référence "+billet.ref+".";
$("moyen").textContent=paypal?"":"Virement : "+p;$("lien").hidden=!paypal;if(paypal)$("lien").href=p}
function etat(s){if(s==="absente"){billet=null;garder("billet2",null);$("f").hidden=false;$("billet").hidden=$("attente").hidden=true;$("payer").hidden=true;$("code").hidden=true;$("code").value="";$("go").textContent="Recevoir mon code";return}paiement();$("f").hidden=true;$("attente").hidden=s!=="attente";$("billet").hidden=s!=="valide";if(s==="valide")montrer();else $("msg").textContent=s==="attente"?"":"Votre place a été retirée par l’organisateur."}
function montrer(){$("msg").textContent="";$("qui").textContent=billet.nom;$("ref").textContent=billet.ref;$("billet").hidden=false;$("qr").textContent="";if(window.QRCode)new QRCode($("qr"),{text:billet.ref,width:192,height:192});$("f").hidden=true}
async function verifier(){
if(!billet)return;
try{const r=await api("statut",{ref:billet.ref});if(!r.statut)return;etat(r.statut);if(!billet)return;$("categorie").textContent=r.vip?"★ Accès VIP, 1 personne":"Entrée générale, 1 personne";$("billet").style.background=r.vip?"linear-gradient(135deg,#fbe7a1,#d4a53c)":""}catch(e){}
}
setInterval(verifier,30000);
verifier();
if(!serveur)$("msg").textContent="Site non relié à Google : collez votre lien /exec dans script.js.";
function vrai(v){const m=v.split(/\s+/),non=["test","pseudo","anonyme","inconnu","toto","boss","king","queen","gamer","dark"];
return m.length>1&&m.every(x=>/^\p{L}+([’'-]\p{L}+)*$/u.test(x)&&x.length>1&&!/(.)\1\1/i.test(x)&&!non.includes(x.toLowerCase()))}
$("go").onclick=async()=>{
const nom=$("nom").value.trim();
if(!vrai(nom)){$("msg").textContent="Indiquez votre vrai prénom et votre nom.";return}
const bouton=$("go");bouton.disabled=true;
const attente=!$("code").hidden;
try{const r=await api(attente?"reserver":"code",{nom,email:$("email").value,code:$("code").value.trim()});
if(r.erreur)$("msg").textContent=r.erreur;
else if(r.envoye){$("code").hidden=false;bouton.textContent="Confirmer le code";$("msg").textContent=serveur?"Code envoyé. Regardez aussi vos courriers indésirables.":"Aperçu, aucun e-mail envoyé. Code : "+lire("code")}
else{billet=r;garder("billet2",r);etat(r.statut||"attente")}
}catch(x){$("msg").textContent="Erreur : "+(x.message||x)}
bouton.disabled=false};
function page(id){for(const p of ["accueil","orga","scan"])$(p).hidden=p!==id}
$("ouvrir").onclick=()=>page("orga");
$("quitter").onclick=()=>{$("mdp").value="";$("admin").hidden=true;$("total").textContent="";page("accueil")};
$("oeil").onclick=()=>{const cache=$("mdp").type==="password";$("mdp").type=cache?"text":"password";$("oeil").textContent=cache?"Masquer le mot de passe":"Afficher le mot de passe"};
$("encore").onclick=()=>{$("mdp").value="";$("total").textContent="";$("encore").hidden=true;$("mdp").focus()};
async function admin(action,ref){
try{const r=await api(action,{mdp:$("mdp").value,ref});
$("liste").textContent="";$("demandes").textContent="";$("retirees").textContent="";$("titreR").hidden=true;
if(r.erreur){$("total").textContent=r.erreur;$("admin").hidden=true;$("encore").hidden=false;return}
$("admin").hidden=false;$("encore").hidden=true;
$("total").textContent="Total : "+r.liste.length+(r.liste.length>1?" personnes":" personne");
for(const p of r.liste){const li=document.createElement("li"),n=document.createElement("span"),b=document.createElement("button");
n.textContent=p.nom+" · "+(p.email||"")+" · "+p.ref;n.style.overflowWrap="anywhere";n.style.minWidth="0";b.textContent="Retirer";b.className="discret";b.type="button";
b.onclick=async()=>{if(b.textContent==="Retirer"){b.textContent="Confirmer";return}await admin("retirer",p.ref);verifier()};
const v=document.createElement("button");v.textContent=p.vip?"★ VIP":"Passer VIP";v.className="discret";v.type="button";
v.onclick=async()=>{await admin("vip",p.ref);verifier()};
li.append(n,v,b);$("liste").append(li)}
for(const p of r.attente){const li=document.createElement("li"),n=document.createElement("span"),b=document.createElement("button");
n.textContent=p.nom+" · "+p.email;n.style.overflowWrap="anywhere";n.style.minWidth="0";b.textContent="Autoriser";b.className="discret";b.type="button";
b.onclick=async()=>{await admin("redonner",p.ref);verifier()};
li.append(n,b);$("demandes").append(li)}
$("titreR").hidden=!r.retirees.length;
for(const p of r.retirees){const li=document.createElement("li"),n=document.createElement("span"),b=document.createElement("button");
n.textContent=p.nom+" · "+p.email;n.style.overflowWrap="anywhere";n.style.minWidth="0";b.textContent="Redonner";b.className="discret";b.type="button";
b.onclick=async()=>{await admin("redonner",p.ref);verifier()};
li.append(n,b);$("retirees").append(li)}
}catch(e){$("total").textContent="Erreur : "+(e.message||e)}
}
$("scanner").onclick=()=>{page("scan");$("resultat").textContent=""};
$("retour").onclick=()=>page("orga");
function dire(texte,ok){$("resultat").textContent=(ok?"✅ ":"❌ ")+texte;$("resultat").style.color=ok?"#7ee2a0":"#ff9a9a"}
$("photo").onchange=()=>{const fichier=$("photo").files[0];if(!fichier)return;
$("resultat").textContent="Vérification…";
const img=new Image(),url=URL.createObjectURL(fichier);
img.onload=async()=>{URL.revokeObjectURL(url);
try{const k=Math.min(1,1200/Math.max(img.width,img.height)),c=document.createElement("canvas");
c.width=img.width*k;c.height=img.height*k;
const x=c.getContext("2d");x.drawImage(img,0,0,c.width,c.height);
const code=jsQR(x.getImageData(0,0,c.width,c.height).data,c.width,c.height);
if(!code)return dire("QR code illisible, reprenez la photo.",false);
const r=await api("scanner",{mdp:$("mdp").value,ref:code.data});
dire(r.erreur||r.message,r.ok)}catch(e){dire("Vérification impossible, réessayez.",false)}
};
img.onerror=()=>dire("Photo illisible.",false);
img.src=url;$("photo").value=""};
$("voir").onclick=()=>admin("liste");
