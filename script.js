const preview=document.getElementById("preview");
const generateBtn=document.getElementById("generate");
const chaos=document.getElementById("chaos");
const chaosValue=document.getElementById("chaosValue");
const vibeName=document.getElementById("vibeName");
const colorReadout=document.getElementById("colorReadout");
const hexReadout=document.getElementById("hexReadout");
const angleReadout=document.getElementById("angleReadout");
const statusText=document.getElementById("statusText");
const savedLooks=document.getElementById("savedLooks");
const savedCount=document.getElementById("savedCount");
const historyCount=document.getElementById("historyCount");
let mode="gradient",currentCSS="linear-gradient(135deg, #6c63ff, #ff6584)",history=[],saved=[],autoTimer=null;
const moodPalettes={cyber:["#00f5d4","#9b5de5","#f15bb5"],sunset:["#ff7b54","#ffb26b","#ffd166"],forest:["#134e4a","#588157","#a3b18a"],candy:["#ff70a6","#ff9770","#70d6ff"],ocean:["#03045e","#0077b6","#00b4d8"],mono:["#111111","#777777","#eeeeee"]};
const names=["NEON DAYDREAM","COSMIC DRIFT","AFTER HOURS","PIXEL FEVER","SOFT DISORDER","DEEP SPACE","ELECTRIC BLOOM","SYNTHETIC SUNSET","WILD FREQUENCY","UNKNOWN TERRITORY"];
const rand=(n)=>Math.floor(Math.random()*n);
const hex=()=>"#"+rand(0x1000000).toString(16).padStart(6,"0");
function makeGradient(colors,angle){if(mode==="solid")return colors[0];if(mode==="mesh")return "radial-gradient(at "+rand(100)+"% "+rand(100)+"%, "+colors[0]+" 0%, transparent 55%), radial-gradient(at "+rand(100)+"% "+rand(100)+"%, "+colors[1]+" 0%, transparent 55%), radial-gradient(at "+rand(100)+"% "+rand(100)+"%, "+colors[2]+" 0%, "+colors[0]+" 100%)";return "linear-gradient("+angle+"deg, "+colors.join(", ")+")"}
function apply(css,colors,label="RANDOM FREQUENCY",angle=135,remember=true){if(remember&&currentCSS!==css){history.push(currentCSS);if(history.length>12)history.shift()}currentCSS=css;preview.style.background=css;vibeName.textContent=label;colorReadout.textContent=colors.join(" · ");hexReadout.textContent=mode.toUpperCase()+" / "+colors[0];angleReadout.textContent=mode==="gradient"?angle+"°":"LIVE";historyCount.textContent=String(history.length+1).padStart(2,"0")+" / 12";statusText.textContent="NEW LOOK GENERATED"}
function generate(palette){const level=Number(chaos.value)/100;let colors=palette?[...palette]:[hex(),hex(),hex()];if(!palette&&level<.35)colors=colors.map(c=>c);const angle=rand(360);const css=makeGradient(colors,angle);apply(css,colors,names[rand(names.length)],angle)}
generateBtn.addEventListener("click",()=>generate());
document.getElementById("modeSwitch").addEventListener("click",e=>{const b=e.target.closest("button[data-mode]");if(!b)return;mode=b.dataset.mode;document.querySelectorAll("#modeSwitch button").forEach(x=>x.classList.toggle("active",x===b));document.getElementById("modeLabel").textContent=mode.toUpperCase()+" / RANDOM";generate()});
chaos.addEventListener("input",()=>{chaosValue.textContent=chaos.value+"%"});
document.querySelectorAll("[data-mood]").forEach(b=>b.addEventListener("click",()=>{const mood=b.dataset.mood;mode="gradient";document.querySelectorAll("#modeSwitch button").forEach(x=>x.classList.toggle("active",x.dataset.mode===mode));document.getElementById("modeLabel").textContent="GRADIENT / "+mood.toUpperCase();generate(moodPalettes[mood]);vibeName.textContent=mood.toUpperCase()+" MOOD"}));
document.getElementById("undoBtn").addEventListener("click",()=>{if(!history.length){statusText.textContent="NO PREVIOUS LOOK";return}const previous=history.pop();currentCSS=previous;preview.style.background=previous;hexReadout.textContent="RESTORED LOOK";historyCount.textContent=String(history.length+1).padStart(2,"0")+" / 12";statusText.textContent="PREVIOUS LOOK RESTORED"});
const autoBtn=document.getElementById("autoBtn");autoBtn.addEventListener("click",()=>{if(autoTimer){clearInterval(autoTimer);autoTimer=null;autoBtn.textContent="▶ AUTO CHAOS";autoBtn.classList.remove("running");statusText.textContent="AUTO CHAOS PAUSED"}else{generate();autoTimer=setInterval(()=>generate(),2200);autoBtn.textContent="Ⅱ STOP CHAOS";autoBtn.classList.add("running");statusText.textContent="AUTO CHAOS ACTIVE"}});
document.getElementById("copyBtn").addEventListener("click",async()=>{try{await navigator.clipboard.writeText("background: "+currentCSS+";");showToast("CSS COPIED")}catch{showToast("CLIPBOARD BLOCKED")}});
function showToast(msg){const t=document.getElementById("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),1600)}
document.getElementById("saveBtn").addEventListener("click",()=>{if(saved.length>=8){showToast("SAVE LIMIT REACHED");return}saved.unshift({css:currentCSS,name:vibeName.textContent});renderSaved();showToast("LOOK SAVED")});
function renderSaved(){savedCount.textContent=saved.length;savedLooks.innerHTML="";if(!saved.length){savedLooks.innerHTML='<p class="empty-state">Nothing saved yet. Find a vibe worth keeping.</p>';return}saved.forEach((item,i)=>{const card=document.createElement("div");card.className="saved-card";card.style.background=item.css;const label=document.createElement("span");label.textContent=item.name;const remove=document.createElement("button");remove.textContent="×";remove.setAttribute("aria-label","Remove saved look");remove.addEventListener("click",e=>{e.stopPropagation();saved.splice(i,1);renderSaved()});card.append(label,remove);card.addEventListener("click",()=>{currentCSS=item.css;preview.style.background=item.css;vibeName.textContent=item.name;hexReadout.textContent="SAVED LOOK";statusText.textContent="SAVED LOOK LOADED"});savedLooks.append(card)})}
document.getElementById("clearSaved").addEventListener("click",()=>{saved=[];renderSaved()});
document.addEventListener("keydown",e=>{if(e.code==="Space"&&!["INPUT","TEXTAREA","BUTTON"].includes(document.activeElement.tagName)){e.preventDefault();generate()}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"){e.preventDefault();document.getElementById("undoBtn").click()}});
preview.addEventListener("pointermove",e=>{const r=preview.getBoundingClientRect();const x=Math.round((e.clientX-r.left)/r.width*100),y=Math.round((e.clientY-r.top)/r.height*100);preview.style.setProperty("--mouse-x",x+"%");preview.style.setProperty("--mouse-y",y+"%")});
generate();