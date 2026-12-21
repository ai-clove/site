(function(){
const C=window.CATEGORIES, $=id=>document.getElementById(id);
let cat=C[0], rule={}, mode="all", gut={};
const GK="borderline-gut";
try{gut=JSON.parse(localStorage.getItem(GK)||"{}")}catch(e){gut={}}
function matches(c,r,m){
  const ks=Object.keys(r).filter(k=>r[k]); if(!ks.length) return null;
  const t=k=> r[k]==="must" ? c.p.includes(k) : !c.p.includes(k);
  return m==="all" ? ks.every(t) : ks.some(t);
}
function load(){
  const h=new URLSearchParams(location.hash.slice(1));
  const id=h.get("c"); if(id){const f=C.find(x=>x.id===id); if(f) cat=f;}
  rule={}; (h.get("r")||"").split(",").forEach(s=>{const [k,v]=s.split(":"); if(k&&cat.props[k]&&(v==="must"||v==="not")) rule[k]=v;});
  mode=h.get("m")==="any"?"any":"all";
}
function save(){
  const r=Object.entries(rule).filter(e=>e[1]).map(e=>e.join(":")).join(",");
  history.replaceState(null,"","#c="+cat.id+"&m="+mode+(r?"&r="+r:""));
}
function render(){
  $("tabs").innerHTML="";
  C.forEach(x=>{const b=document.createElement("button");b.textContent=x.name;b.setAttribute("aria-pressed",x===cat);
    b.onclick=()=>{cat=x;rule={};mode="all";save();render()};$("tabs").append(b)});
  $("qtitle").textContent=cat.name; $("mode").value=mode;
  const P=$("props");P.innerHTML="";
  Object.entries(cat.props).forEach(([k,label])=>{
    const d=document.createElement("div");d.className="prop";d.innerHTML="<span></span><span class=tri></span>";
    d.firstChild.textContent=label;
    [["must","must"],["not","not"],["","—"]].forEach(([v,t])=>{
      const b=document.createElement("button");b.textContent=t;b.setAttribute("aria-pressed",(rule[k]||"")===v);
      b.onclick=()=>{if(v)rule[k]=v;else delete rule[k];save();render()};d.lastChild.append(b)});
    P.append(d)});
  const ks=Object.keys(rule);
  $("rule").textContent = ks.length ? "A "+cat.name.replace(/^Is it an? /,"").replace("?","")+" "+(mode==="all"?"has ALL of:":"has ANY of:")+" "+ks.map(k=>(rule[k]==="not"?"NOT ":"")+cat.props[k]).join(mode==="all"?"; ":" | ") : "No rule yet. Click a fact on the left.";
  const L=$("cases");L.innerHTML="";let nIn=0,clash=0,marked=0;
  cat.cases.forEach(c=>{
    const m=matches(c,rule,mode), g=(gut[cat.id]||{})[c.n];
    if(m)nIn++; if(g)marked++; const bad=g&&m!==null&&((g==="yes")!==m); if(bad)clash++;
    const d=document.createElement("div");d.className="case"+(bad?" clash":"");
    d.innerHTML="<div class=name></div><div class=verdict></div><div class=note></div><div class=gut></div>";
    d.children[0].textContent=c.n;d.children[2].textContent=c.note;
    const v=d.children[1];v.textContent=m===null?"?":m?"in":"out";v.className="verdict "+(m?"in":"out");
    const G=d.children[3];G.append("gut: ");
    ["yes","no"].forEach(x=>{const b=document.createElement("button");b.textContent=x;b.setAttribute("aria-pressed",g===x);
      b.onclick=()=>{gut[cat.id]=gut[cat.id]||{};if(g===x)delete gut[cat.id][c.n];else gut[cat.id][c.n]=x;
        try{localStorage.setItem(GK,JSON.stringify(gut))}catch(e){}render()};G.append(b)});
    L.append(d)});
  $("summary").textContent = ks.length ? nIn+" of "+cat.cases.length+" cases in."+(marked? " Your gut disagrees on "+clash+" of "+marked+" marked." :" Mark your gut to find the disagreements.") : "Add a fact to the rule to begin.";
}
$("mode").onchange=e=>{mode=e.target.value;save();render()};
$("reset").onclick=()=>{rule={};mode="all";save();render()};
$("share").onclick=()=>{const u=location.href;(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>$("msg").textContent="Link copied.",()=>$("msg").textContent="Copy it from the address bar.")};
load();render();
})();
