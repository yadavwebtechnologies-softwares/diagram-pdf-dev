/* Deterministic SVG diagram factory. All returned diagrams are vector SVG. */
(() => {
  const esc = s => String(s ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const base = body => `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="150" viewBox="0 0 360 150"><rect width="360" height="150" fill="#fff"/>${body}</svg>`;
  const line=(x1,y1,x2,y2,extra="")=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#111" stroke-width="2" ${extra}/>`;
  const txt=(x,y,t,size=15)=>`<text x="${x}" y="${y}" font-family="Arial,sans-serif" font-size="${size}" fill="#111" text-anchor="middle">${esc(t)}</text>`;
  function parse(raw){const [type,...parts]=raw.split("|");const p={};parts.forEach(x=>{const i=x.indexOf("=");if(i>0)p[x.slice(0,i).trim()]=x.slice(i+1).trim()});return {type:type.trim().toLowerCase(),p};}
  function make(raw){
    if(!raw)return null; const {type,p}=parse(raw); let b="";
    if(type==="triangle"){
      const labels=(p.labels||"A,B,C").split(","), a=(p.angles||"").split(",");
      b=`<path d="M180 18 L55 128 L305 128 Z" fill="none" stroke="#111" stroke-width="2.4"/>`;
      b+=txt(180,12,labels[0])+txt(42,143,labels[1])+txt(318,143,labels[2]);
      if(a.length===3)b+=txt(180,112,a[0]+"°",12)+txt(82,119,a[1]+"°",12)+txt(278,119,a[2]+"°",12);
    } else if(type==="circle"){
      b=`<circle cx="180" cy="75" r="55" fill="none" stroke="#111" stroke-width="2.4"/>${line(125,75,235,75)}${line(180,20,180,130)}${txt(180,12,"O")}`;
    } else if(type==="sequence"){
      const vals=(p.values||"1,2,3,?").split(","); const w=Math.min(66,300/vals.length);
      vals.forEach((v,i)=>{let x=180-(vals.length*w+(vals.length-1)*7)/2+i*(w+7);b+=`<rect x="${x}" y="48" width="${w}" height="52" rx="4" fill="white" stroke="#111" stroke-width="1.8"/>`+txt(x+w/2,80,v,16)});
    } else if(type==="coordinate"||type==="graph"){
      b+=line(35,125,330,125,'marker-end="url(#arr)"')+line(55,137,55,15,'marker-end="url(#arr)"')+`<defs><marker id="arr" markerWidth="6" markerHeight="6" refX="4" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6" fill="#111"/></marker></defs>`;
      b+=`<path d="M75 115 Q175 -35 300 110" fill="none" stroke="#111" stroke-width="2.5"/>`+txt(335,140,"x",12)+txt(42,15,"y",12);
    } else if(type==="dice"){
      const die=(x,y,n)=>{let s=`<rect x="${x}" y="${y}" width="78" height="78" rx="7" fill="white" stroke="#111" stroke-width="2"/>`;const pts={1:[[39,39]],2:[[20,20],[58,58]],3:[[20,20],[39,39],[58,58]],4:[[20,20],[58,20],[20,58],[58,58]],5:[[20,20],[58,20],[39,39],[20,58],[58,58]],6:[[20,18],[20,39],[20,60],[58,18],[58,39],[58,60]]}[Math.max(1,Math.min(6,n))];pts.forEach(([a,b])=>s+=`<circle cx="${x+a}" cy="${y+b}" r="5" fill="#111"/>`);return s};
      const ns=(p.values||"1,2,3").split(",").map(Number);ns.slice(0,3).forEach((n,i)=>b+=die(45+i*105,36,n));
    } else if(type==="venn"){
      b=`<circle cx="150" cy="75" r="53" fill="none" stroke="#111" stroke-width="2.2"/><circle cx="210" cy="75" r="53" fill="none" stroke="#111" stroke-width="2.2"/>`+txt(125,76,p.left||"A")+txt(235,76,p.right||"B")+txt(180,76,p.middle||"AB");
    } else if(type==="clock"){
      b=`<circle cx="180" cy="75" r="57" fill="white" stroke="#111" stroke-width="2.2"/>`;
      for(let i=1;i<=12;i++){let a=(i*30-90)*Math.PI/180;b+=txt(180+43*Math.cos(a),80+43*Math.sin(a),i,12)}
      b+=line(180,75,180,34)+line(180,75,211,91)+`<circle cx="180" cy="75" r="3" fill="#111"/>`;
    } else if(type==="polygon"){
      const n=Math.max(3,Math.min(12,Number(p.sides)||5)), pts=Array.from({length:n},(_,i)=>`${180+62*Math.cos(2*Math.PI*i/n-Math.PI/2)},${75+62*Math.sin(2*Math.PI*i/n-Math.PI/2)}`).join(" ");
      b=`<polygon points="${pts}" fill="none" stroke="#111" stroke-width="2.4"/>`;
    } else if(type==="fold"){
      b=`<rect x="85" y="20" width="190" height="110" fill="white" stroke="#111" stroke-width="2"/>${line(180,20,180,130,'stroke-dasharray="5 4"')}${line(85,75,275,75,'stroke-dasharray="5 4"')}`+txt(180,12,"Fold lines",12);
    } else return null;
    return base(b);
  }
  window.DiagramSVG={make};
})();