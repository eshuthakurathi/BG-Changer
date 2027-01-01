const preview=document.getElementById("preview");
const chaos=document.getElementById("chaos");
const chaosValue=document.getElementById("chaosValue");
const vibeName=document.getElementById("vibeName");
const colorReadout=document.getElementById("colorReadout");
const colorNames=document.getElementById("colorNames");
const hexReadout=document.getElementById("hexReadout");
const angleReadout=document.getElementById("angleReadout");
const statusText=document.getElementById("statusText");
const historyCount=document.getElementById("historyCount");
const savedLooks=document.getElementById("savedLooks");
const savedCount=document.getElementById("savedCount");
const modeLabel=document.getElementById("modeLabel");
let mode="gradient",current={css:"linear-gradient(135deg,#f15b3a,#f4c95d,#254e70)",name:"SUNDAY SOMEWHERE",colors:["#F15B3A","#F4C95D","#254E70"],angle:135},history=[],saved=loadSaved(),autoTimer=null,study=1;
const recipes={citrus:["#e5c92d","#e75b36","#f4e8b1"],bluehour:["#1d3557","#457b9d","#a8dadc"],tomato:["#d93826","#ef8354","#f2cc8f"],meadow:["#52734d","#9caf88","#d7c98a"],sorbet:["#f49ac2","#f7d46b","#9ad9d6"],ink:["#20221f","#77776e","#dedbd2"]};

const namedColours=[
["Ink",32,34,31],["Charcoal",55,57,53],["Slate",105,112,119],["Stone Grey",145,145,132],["Cloud",220,219,210],["Paper",242,239,231],
["Navy",29,53,87],["Ocean Blue",37,79,112],["Sky Blue",90,160,205],["Teal",40,145,135],["Mint",105,205,165],["Forest Green",65,105,75],["Sage",156,175,136],
["Lemon",235,215,65],["Golden Yellow",244,201,93],["Peach",245,170,125],["Tangerine",235,125,55],["Coral",225,95,75],["Tomato Red",210,56,38],["Rose",220,125,150],["Blush Pink",244,170,190],["Lavender",175,155,220],["Lilac",195,175,220],["Chocolate",110,70,48],["Sand",205,180,135],["Cream",245,230,195]
];
function getColourName(hex){
 const value=hex.replace("#","");
 const rgb=[0,2,4].map(i=>parseInt(value.slice(i,i+2),16));
 let closest=namedColours[0],distance=Infinity;
 namedColours.forEach(item=>{const d=(rgb[0]-item[1])**2+(rgb[1]-item[2])**2+(rgb[2]-item[3])**2;if(d<distance){distance=d;closest=item}});
 return closest[0];
}
\nconst titles=["SUNDAY SOMEWHERE","ORANGE THEORY","BLUE ON MONDAY","PEACH STATIC","AFTER THE RAIN","PICNIC SEASON","WARM FREQUENCY","SOFT LANDING","TANGERINE DREAM","OFF THE RECORD"];
const rand=n=>Math.floor(Math.random()*n);
const randomHex=()=>"#"+rand(0x1000000).toString(16).padStart(6,"0");
function build(colors,angle){if(mode==="solid")return colors[0];if(mode==="mesh")return "radial-gradient(at "+rand(90)+"% "+rand(90)+"%,"+colors[0]+" 0%,transparent 58%),radial-gradient(at "+rand(90)+"% "+rand(90)+"%,"+colors[1]+" 0%,transparent 58%),radial-gradient(at 50% 50%,"+colors[2]+" 0%,"+colors[0]+" 100%)";return "linear-gradient("+angle+"deg,"+colors.join(",")+")"}
function paint(item,remember=true){if(remember){history.push({...current});if(history.length>12)history.shift()}current=item;preview.style.background=item.css;vibeName.textContent=item.name;colorReadout.textContent=item.colors.join("  /  ");colorNames.textContent=item.colors.map(getColourName).join("  /  ");hexReadout.textContent=mode.toUpperCase()+" / "+item.colors[0];angleReadout.textContent=mode==="gradient"?item.angle+"°":"LIVE";study++;document.getElementById("studyNumber").textContent=String(study).padStart(3,"0");historyCount.textContent="HISTORY "+String(history.length+1).padStart(2,"0");statusText.textContent="NEW STUDY GENERATED"}
function generate(palette){const wild=Number(chaos.value)/100;let colors;if(palette)colors=[...palette];else{const base=[randomHex(),randomHex(),randomHex()];colors=base.map((c,i)=>i===0||wild>.35?c:base[0])}const angle=wild<.2?135:rand(360);const item={css:build(colors,angle),name:titles[rand(titles.length)],colors,angle};paint(item)}
function loadSaved(){try{return JSON.parse(localStorage.getItem("colourDeptSaved")||"[]")}catch{return []}}
function persist(){try{localStorage.setItem("colourDeptSaved",JSON.stringify(saved))}catch{showToast("BROWSER STORAGE UNAVAILABLE")}}
function showToast(message){const toast=document.getElementById("toast");toast.textContent=message;toast.classList.add("show");setTimeout(()=>toast.classList.remove("show"),1700)}
function renderSaved(){savedCount.textContent=saved.length;savedLooks.innerHTML="";if(!saved.length){savedLooks.innerHTML='<p class="empty-state">Your collection is empty. Save a look when one feels right.</p>';return}saved.forEach((item,index)=>{const card=document.createElement("div");card.className="saved-card";card.style.background=item.css;const title=document.createElement("span");title.textContent=item.name;const remove=document.createElement("button");remove.textContent="×";remove.setAttribute("aria-label","Remove saved study");remove.addEventListener("click",event=>{event.stopPropagation();saved.splice(index,1);persist();renderSaved()});card.append(title,remove);card.addEventListener("click",()=>{paint(item);statusText.textContent="SAVED STUDY RESTORED"});savedLooks.append(card)})}
document.getElementById("generate").addEventListener("click",()=>generate());
document.getElementById("modeSwitch").addEventListener("click",event=>{const button=event.target.closest("[data-mode]");if(!button)return;mode=button.dataset.mode;document.querySelectorAll("[data-mode]").forEach(el=>el.classList.toggle("active",el===button));if(modeLabel)modeLabel.textContent=mode.toUpperCase()+" STUDY";generate()});
chaos.addEventListener("input",()=>chaosValue.textContent=chaos.value+"%");
document.querySelectorAll("[data-mood]").forEach(button=>button.addEventListener("click",()=>{mode="gradient";document.querySelectorAll("[data-mode]").forEach(el=>el.classList.toggle("active",el.dataset.mode==="gradient"));if(modeLabel)modeLabel.textContent=button.textContent.trim().toUpperCase()+" PALETTE";generate(recipes[button.dataset.mood])}));
document.getElementById("undoBtn").addEventListener("click",()=>{if(!history.length){statusText.textContent="NOTHING TO UNDO";return}const previous=history.pop();paint(previous,false);statusText.textContent="PREVIOUS STUDY RESTORED"});
const autoBtn=document.getElementById("autoBtn");autoBtn.addEventListener("click",()=>{if(autoTimer){clearInterval(autoTimer);autoTimer=null;autoBtn.textContent="↻ AUTO MIX";autoBtn.classList.remove("running");statusText.textContent="AUTO MIX PAUSED"}else{generate();autoTimer=setInterval(()=>generate(),2500);autoBtn.textContent="Ⅱ STOP MIX";autoBtn.classList.add("running");statusText.textContent="AUTO MIX RUNNING"}});
document.getElementById("saveBtn").addEventListener("click",()=>{if(saved.length>=12){showToast("COLLECTION FULL — 12 LOOKS MAX");return}saved.unshift({...current});persist();renderSaved();showToast("ADDED TO YOUR COLLECTION")});
document.getElementById("clearSaved").addEventListener("click",()=>{saved=[];persist();renderSaved()});
document.getElementById("copyBtn").addEventListener("click",async()=>{try{await navigator.clipboard.writeText("background: "+current.css+";");showToast("CSS COPIED TO CLIPBOARD")}catch{showToast("CLIPBOARD ACCESS BLOCKED")}});
document.addEventListener("keydown",event=>{if(event.code==="Space"&&!["INPUT","TEXTAREA","BUTTON"].includes(document.activeElement.tagName)){event.preventDefault();generate()}if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="z"){event.preventDefault();document.getElementById("undoBtn").click()}});
preview.addEventListener("pointermove",event=>{const rect=preview.getBoundingClientRect();preview.style.setProperty("--mouse-x",Math.round((event.clientX-rect.left)/rect.width*100)+"%");preview.style.setProperty("--mouse-y",Math.round((event.clientY-rect.top)/rect.height*100)+"%")});
renderSaved();paint(current,false);
const studyGuide=document.getElementById("studyGuide");
const studyToggle=document.getElementById("studyGuideToggle");
const closeStudy=document.getElementById("closeStudyGuide");
studyToggle.addEventListener("click",()=>{const opening=studyGuide.hidden;studyGuide.hidden=!opening;studyToggle.setAttribute("aria-expanded",String(opening));studyToggle.querySelector("b").textContent=opening?"× CLOSE GUIDE":"↗ HOW IT WORKS";if(opening)studyGuide.scrollIntoView({behavior:"smooth",block:"start"})});
closeStudy.addEventListener("click",()=>{studyGuide.hidden=true;studyToggle.setAttribute("aria-expanded","false");studyToggle.querySelector("b").textContent="↗ HOW IT WORKS";studyToggle.focus()});
