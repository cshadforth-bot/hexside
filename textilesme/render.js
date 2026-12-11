// Shared card rendering for cards.html and print.html. Needs data.js loaded first.

const TIER={2:'#12a39a',4:'#f08a24',6:'#8a45c8'};
// 14px tiles of fabric texture, drawn once and shared by swatches, chips and garments.
const dk='rgba(0,0,0,.28)',lt='rgba(255,255,255,.45)';
const TEX={
D:`<path d="M-4 14L14 -4M0 18L18 0M-4 6L6 -4" stroke="${dk}" stroke-width="1.6"/><path d="M0 7L7 0" stroke="${lt}" stroke-width="1"/>`,
W:`<path d="M1 3l4 4 4-4 4 4M1 10l4 4 4-4 4 4" stroke="${dk}" stroke-width="1.6" fill="none"/>`,
S:`<rect width="14" height="14" fill="url(#sheen)"/><path d="M0 7Q7 3 14 7" stroke="${lt}" stroke-width="1.4" fill="none"/>`,
L:`<circle cx="7" cy="7" r="4.5" fill="none" stroke="#d99a6a" stroke-width="1.4"/><circle cx="7" cy="7" r="1.2" fill="#d99a6a"/><circle cx="0" cy="0" r="1.2" fill="#d99a6a"/><circle cx="14" cy="14" r="1.2" fill="#d99a6a"/>`,
C:`<path d="M0 3.5H14M0 10.5H14M3.5 0V14M10.5 0V14" stroke="${dk}" stroke-width="1.2"/>`,
K:`<path d="M2 2l2.5 5L7 2M9 2l2.5 5L14 2M2 9l2.5 5L7 9M9 9l2.5 5L14 9" stroke="${dk}" stroke-width="1.3" fill="none" transform="translate(-1 -1)"/>`};
function installDefs(el){el.innerHTML=`<linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>`+
Object.keys(TEX).map(k=>`<pattern id="p${k}" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="${FABRICS[k][1]}"/>${TEX[k]}</pattern>`).join('')}
const fill=(f,w,h)=>`<rect width="${w}" height="${h}" fill="url(#p${f})"/>`;
// Garment silhouettes in a 100x100 box. paths = clip/fill shapes; extra = decoration drawn on top.
const MIR='transform="translate(100 0) scale(-1 1)"';
const G={
'Pocket Tee':{p:['M30 15L10 30 18 42 28 36V88H72V36L82 42 90 30 70 15Q50 26 30 15Z'],x:'<rect x="56" y="46" width="12" height="13" rx="2" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 2"/>'},
'Scarf':{p:['M12 22Q50 4 88 22V36Q50 20 12 36Z','M58 30H78L84 88H62Z'],x:'<path d="M64 88v8M70 88v8M76 88v8M82 88v8" stroke="#2b2118" stroke-width="1.6"/>'},
'Scrunchie':{p:['M50 10A40 40 0 1 0 50.01 10ZM50 32A18 18 0 1 1 49.99 32Z'],e:1},
'Tote Bag':{p:['M20 38H80L86 92H14Z'],x:'<path d="M36 38Q36 8 50 8Q64 8 64 38" fill="none" stroke="#2b2118" stroke-width="3.5"/>'},
'Beanie':{p:['M16 66Q16 20 50 20Q84 20 84 66Z','M12 66H88V84H12Z','M50 10m-8 0a8 8 0 1 0 16 0a8 8 0 1 0-16 0'],x:'<path d="M12 75H88" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 2"/>'},
'Hankie':{p:['M50 6L94 50 50 94 6 50Z'],x:'<path d="M50 20L80 50 50 80 20 50Z" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 2"/>'},
'Denim Jacket':{p:['M32 12L8 28V84H24L26 52V90H74V52L76 84H92V28L68 12 50 28Z'],x:'<path d="M50 28V90M32 12L50 34 68 12" stroke="#fff" stroke-width="1.6" fill="none" stroke-dasharray="3 2"/>'},
'Cardigan':{p:['M34 12L10 30V86H26L28 56V92H72V56L74 86H90V30L66 12 50 38Z'],x:'<path d="M50 38V92" stroke="#2b2118" stroke-width="2.4"/><path d="M34 12L50 38 66 12" stroke="#fff" stroke-width="1.6" fill="none" stroke-dasharray="3 2"/><circle cx="45" cy="52" r="2.4" fill="#fff" stroke="#2b2118"/><circle cx="45" cy="68" r="2.4" fill="#fff" stroke="#2b2118"/><circle cx="45" cy="84" r="2.4" fill="#fff" stroke="#2b2118"/>'},
'Slip Dress':{p:['M36 8H41L43 28Q50 35 57 28L59 8H64L68 38 79 92H21L32 38Z']},
'Boiler Suit':{p:['M34 10L14 22 16 42 28 36 30 52 32 94H47L50 66 53 94H68L70 52 72 36 84 42 86 22 66 10Q50 24 34 10Z'],x:'<path d="M50 24V66" stroke="#fff" stroke-width="1.6" stroke-dasharray="3 2"/>'},
'Peacoat':{p:['M30 10L8 26 10 64H22L24 94H76L78 64H90L92 26 70 10 50 32Z'],x:'<path d="M50 32V94" stroke="#fff" stroke-width="1.6" stroke-dasharray="3 2"/><circle cx="56" cy="56" r="2.2" fill="#fff"/><circle cx="56" cy="72" r="2.2" fill="#fff"/>'},
'Kimono':{p:['M40 8L50 26 60 8 98 22V54H76V92H24V54H2V22Z'],x:'<path d="M24 60H76" stroke="#2b2118" stroke-width="6"/><path d="M24 60H76" stroke="#fff" stroke-width="1.2" stroke-dasharray="3 2"/>'},
'Pinafore':{p:['M30 10H38L40 34H60L62 10H70L74 42 86 92H14L26 42Z']},
'Shawl':{p:['M4 24Q50 0 96 24Q72 64 50 96Q28 64 4 24Z'],x:'<path d="M20 30Q50 14 80 30" stroke="#fff" stroke-width="1.5" fill="none" stroke-dasharray="3 2"/>'},
'Patchwork Coat':{p:['M30 10L6 30 8 68H22L16 94H84L78 68H92L94 30 70 10 50 30Z'],x:'<path d="M50 30V94" stroke="#fff" stroke-width="1.6" stroke-dasharray="3 2"/>'},
'Wedding Dress':{p:['M38 6H62L58 36 66 44 94 94H6L34 44 42 36Z'],x:'<path d="M50 44V94M36 60L22 94M64 60L78 94" stroke="#fff" stroke-width="1.2" fill="none" opacity=".8"/>'},
'Quilt':{p:['M8 12H92V88H8Z'],x:'<path d="M36 12V88M64 12V88M8 37H92M8 63H92" stroke="#fff" stroke-width="1.6" stroke-dasharray="4 2.5"/>'},
'Evening Gown':{p:['M40 6L44 24Q50 30 56 24L60 6 66 36 58 52 76 96H24L42 52 34 36Z'],x:'<path d="M50 30V52" stroke="#fff" stroke-width="1.4" stroke-dasharray="3 2"/>'},
};
let uid=0;
// The garment is cut from four triangles meeting at its centre, one per card edge: top, right, bottom, left.
function garment(c){
  const g=G[c.name]; const id='c'+(uid++);
  const shapes=g.p.map(s=>{const [d,tr]=s.split('|');return `<path d="${d}" ${tr||''} ${g.e?'clip-rule="evenodd" fill-rule="evenodd"':''}/>`}).join('');
  const tri=[[c.top,'0,0 100,0 50,50'],[c.right,'100,0 100,100 50,50'],[c.bottom,'100,100 0,100 50,50'],[c.left,'0,100 0,0 50,50']]
    .map(([f,pts])=>`<polygon points="${pts}" fill="url(#p${f})"/>`).join('');
  return `<svg viewBox="0 0 100 100"><defs><clipPath id="${id}">${shapes}</clipPath></defs>
  <g transform="translate(2 4)" opacity=".18"><g clip-path="url(#${id})"><rect width="100" height="100" fill="#000"/></g></g>
  <g clip-path="url(#${id})">${tri}<path d="M0 0L100 100M100 0L0 100" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 2.2"/></g>
  <g fill="none" stroke="#2b2118" stroke-width="2.4" stroke-linejoin="round">${g.p.map(s=>{const [d,tr]=s.split('|');return `<path d="${d}" ${tr||''} ${g.e?'fill-rule="evenodd"':''}/>`}).join('')}</g></svg>`;
}
const band=(cls,f,inner)=>`<div class="band ${cls}"><svg viewBox="0 0 ${cls==='bt'||cls==='bb'?'252 38':'28 280'}" preserveAspectRatio="xMidYMid slice">${fill(f,252,280)}</svg>${inner}</div>`;
function cardHTML(c,i){
  const nm=f=>FABRICS[f][0], dot=f=>`<span class="vpill">${nm(f)}</span>`; // side edges: the full fabric name, written vertically
  return `<div class="c" style="--f:${FABRICS[c.top][1]}">
${band('bt',c.top,`<span class="pill">${nm(c.top)}</span>`)}
<div class="mid">${band('bl',c.left,dot(c.left))}
<div class="core"><h2><small>${String(i+1).padStart(2,'0')}</small>${c.name}</h2><div class="art">${garment(c)}</div><div class="e"><b>${c.effect[0]}</b>${c.effect[1]}</div></div>
${band('br',c.right,dot(c.right))}</div>
${band('bb',c.bottom,`<span class="pill">${nm(c.bottom)}</span>`)}</div>`}

// Card back: a patchwork of all six fabrics, stitched, with the name on a label.
function backHTML(){
  const order='DWSLKC'.split(''), cols=6, rows=8, pw=252/cols, ph=352/rows;
  // Each cell is a flat fabric colour with its texture tiles drawn as real paths under a clip, not a <pattern> fill: Chrome's PDF engine rasterises
  // every pattern-filled shape as a full-card image, which made the backs page 120 MB. Drawn this way the back stays vector.
  let cells='',clips='';const bid='b'+(uid++);
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const f=order[(c*2+r*5+((r*c)%3))%6],x=c*pw,y=r*ph,id=`${bid}-${r}-${c}`;
    clips+=`<clipPath id="${id}"><rect x="${x}" y="${y}" width="${pw}" height="${ph}"/></clipPath>`;
    let tiles='';for(let ty=0;ty<ph;ty+=14)for(let tx=0;tx<pw;tx+=14)tiles+=`<g transform="translate(${(x+tx).toFixed(1)} ${(y+ty).toFixed(1)})">${TEX[f]}</g>`;
    cells+=`<rect x="${x}" y="${y}" width="${pw}" height="${ph}" fill="${FABRICS[f][1]}"/><g clip-path="url(#${id})">${tiles}</g>`;}
  cells=`<defs>${clips}</defs>`+cells;
  let seams='';for(let c=1;c<cols;c++)seams+=`<path d="M${c*pw} 0V352"/>`;for(let r=1;r<rows;r++)seams+=`<path d="M0 ${r*ph}H252"/>`;
  return `<div class="c back"><svg viewBox="0 0 252 352">${cells}
  <g stroke="#fff" stroke-width="1.4" stroke-dasharray="4 3" opacity=".85">${seams}</g>
  <rect x="9" y="9" width="234" height="334" rx="8" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="6 4"/>
  <rect x="26" y="136" width="200" height="80" rx="14" fill="#2b1d3a" stroke="#fff" stroke-width="3"/>
  <text x="126" y="176" text-anchor="middle" font-family="Jost,Futura,sans-serif" font-weight="700" font-size="25" letter-spacing="2" fill="#fff">TEXTILESME</text>
  <text x="126" y="199" text-anchor="middle" font-family="Jost,Futura,sans-serif" font-weight="600" font-size="11" letter-spacing="3" fill="#f2b632">NOTHING IS WASTED</text></svg></div>`;
}

// ---- The Order Book. An order card shows its pattern as mini cards from the Order Book's own wardrobe (garments not in the deck), the card you lay
// lifted off the quilt with a gold edge and a YOU tag, the seams to match as fabric-textured edge bands meeting at a white stitch. Every texture here is
// drawn as clipped vector tiles, never a <pattern> fill: Chrome's PDF engine rasterises pattern fills as full-card images (see backHTML).
const OC={ink:'#000',cream:'#fffaf1',pink:'#c2408f',gold:'#f2b632',plum:'#2b1d3a'};
const tiles=(f,w,h,t)=>{const s=(t/14).toFixed(3);let o='';for(let y=0;y<h;y+=t)for(let x=0;x<w;x+=t)o+=`<g transform="translate(${+x.toFixed(1)} ${+y.toFixed(1)}) scale(${s})">${TEX[f]}</g>`;return o;};
// A rectangle of fabric f: flat colour under its texture tiles, clipped to the rectangle.
function fabRect(x,y,w,h,f,t=14,rx=0){const id='fr'+(uid++);
  return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/></clipPath><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${FABRICS[f][1]}"/><g clip-path="url(#${id})"><g transform="translate(${x} ${y})">${tiles(f,w,h,t)}</g></g>`;}
// The Order Book's wardrobe: sixteen garments none of the eighteen deck cards carry, in the same 100x100 box as G.
const OG={
'Mitten':'M30 92V44Q30 16 52 16Q74 16 74 44V52L86 42Q96 48 90 58L74 72V92Z',
'Sock':'M34 8H66V52Q66 62 76 68L90 78Q96 90 84 92H46Q34 92 34 80Z',
'Apron':'M36 8H64V34H86L94 92H6L14 34H36Z',
'Trousers':'M22 8H78L86 92H58L50 50 42 92H14Z',
'Dungarees':'M28 6H42V26H58V6H72V30H86V94H58L50 66 42 94H14V30H28Z',
'Sun Hat':'M50 10Q26 10 26 46H6Q6 62 50 66Q94 62 94 46H74Q74 10 50 10Z',
'Bow Tie':'M6 26L44 46V54L6 74ZM94 26L56 46V54L94 74ZM42 40H58V60H42Z',
'Skirt':'M30 8H70L92 92H8Z',
'Tea Cosy':'M12 72Q12 18 50 18Q88 18 88 72ZM8 72H92V88H8ZM43 12A7 7 0 1 0 57 12A7 7 0 1 0 43 12Z',
'Bucket Hat':'M30 10H70L76 54H94L88 72H12L6 54H24Z',
'Hoodie':'M30 14L8 30 14 46 26 40V92H74V40L86 46 92 30 70 14Q66 4 50 4Q34 4 30 14Z',
'Necktie':'M38 6H62L56 24 68 82 50 96 32 82 44 24Z',
'Bunting':'M4 16H96V22H4ZM10 22L22 58 34 22ZM38 22L50 58 62 22ZM66 22L78 58 90 22Z',
'Bib':'M24 14Q50 34 76 14V50Q76 92 50 92Q24 92 24 50Z',
'Shorts':'M20 8H80L88 72H58L50 44 42 72H12Z',
'Beret':'M10 54Q10 22 50 22Q90 22 90 54Q50 72 10 54ZM47 22V12H53V22Z'};
const OG_NAMES=Object.keys(OG);
// A garment cut from one fabric, scaled by s into the mini card.
function garmentMini(name,f,gx,gy,s){const id='gm'+(uid++),d=OG[name];
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g transform="translate(${gx.toFixed(1)} ${gy.toFixed(1)}) scale(${s.toFixed(4)})"><g clip-path="url(#${id})"><rect width="100" height="100" fill="${FABRICS[f][1]}"/>${tiles(f,100,100,36)}</g><path d="${d}" fill="none" stroke="${OC.ink}" stroke-width="6" stroke-linejoin="round"/></g>`;}
// One mini card of the pattern: a garment on white, a fabric band on each edge that is part of a seam, and for the card you lay a lift, a gold edge and a tag.
function miniCard(x,y,cw,ch,g,f,bands,laid){
  const b=7,r={x:x+1.2,y:y+1.2,w:cw-2.4,h:ch-2.4},id='mc'+(uid++);let o='';
  if(laid)o+=`<rect x="${r.x+2.6}" y="${r.y+3.6}" width="${r.w}" height="${r.h}" rx="3.5" fill="#000" opacity=".28"/>`;
  o+=`<g transform="translate(${laid?-1.8:0} ${laid?-2.4:0})"><rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="3.5" fill="#fff"/>`;
  let bo='';
  if(bands.top)bo+=fabRect(r.x,r.y,r.w,b,bands.top,10);
  if(bands.bottom)bo+=fabRect(r.x,r.y+r.h-b,r.w,b,bands.bottom,10);
  if(bands.left)bo+=fabRect(r.x,r.y,b,r.h,bands.left,10);
  if(bands.right)bo+=fabRect(r.x+r.w-b,r.y,b,r.h,bands.right,10);
  if(bo)o+=`<clipPath id="${id}"><rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="3.5"/></clipPath><g clip-path="url(#${id})">${bo}</g>`;
  const L=bands.left?b:0,T=bands.top?b:0,R=bands.right?b:0,B=bands.bottom?b:0,tag=laid?11:0;
  const fx=r.x+L+1.5,fy=r.y+T+1.5,fw=r.w-L-R-3,fh=r.h-T-B-3-tag,s=Math.min(fw,fh,24)/100;
  o+=garmentMini(g,f,fx+(fw-100*s)/2,fy+(fh-100*s)/2,s);
  if(laid){const ty=r.y+r.h-B-13;o+=`<rect x="${r.x+3.5}" y="${ty}" width="${r.w-7}" height="10" rx="2.5" fill="${OC.gold}" stroke="${OC.ink}" stroke-width=".9"/><text x="${r.x+r.w/2}" y="${ty+7.6}" text-anchor="middle" font-family="Jost,Futura,sans-serif" font-weight="800" font-size="8" letter-spacing=".5" fill="${OC.ink}">YOU</text>`;}
  o+=`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="3.5" fill="none" stroke="${OC.ink}" stroke-width="${laid?3.2:1.8}"/>`;
  if(laid)o+=`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="3.5" fill="none" stroke="${OC.gold}" stroke-width="1.7"/>`;
  return o+'</g>';}
function patternSVG(o,oi){
  const rows=o.pat.length,cols=o.pat[0].length,cw=34,ch=47,pad=7,W=cols*cw+pad*2,H=rows*ch+pad*2;
  const bands={},B=(r,c)=>bands[r+','+c]||(bands[r+','+c]={});let stitches='';
  (o.seams||[]).forEach(([a,b,f])=>{const [r1,c1]=a,[r2,c2]=b;
    if(r1===r2){const l=Math.min(c1,c2);B(r1,l).right=f;B(r1,l+1).left=f;const x=pad+(l+1)*cw;stitches+=`M${x} ${pad+r1*ch+5}V${pad+(r1+1)*ch-5}`;}
    else{const t=Math.min(r1,r2);B(t,c1).bottom=f;B(t+1,c1).top=f;const y=pad+(t+1)*ch;stitches+=`M${pad+c1*cw+5} ${y}H${pad+(c1+1)*cw-5}`;}});
  let cells='',laidCell='',k=0;
  o.pat.forEach((row,r)=>[...row].forEach((ch_,c)=>{if(ch_==='.')return;const laid=ch_==='*',bd=B(r,c),used=Object.values(bd);
    const g=OG_NAMES[(oi*5+k)%OG_NAMES.length];let f=null;for(let j=0;j<6&&!f;j++){const cand='DWSLKC'[(oi+k*2+j)%6];if(!used.includes(cand))f=cand;}k++;
    const m=miniCard(pad+c*cw,pad+r*ch,cw,ch,g,f,bd,laid);if(laid)laidCell=m;else cells+=m;}));
  return `<svg viewBox="0 0 ${W} ${H}">${cells}<path d="${stitches}" fill="none" stroke="#fff" stroke-width="1.4" stroke-dasharray="2.6 2"/>${laidCell}</svg>`;}
// The patchwork frame round every Order Book card: a band of the six fabrics, stitched, like the deck's back.
function frameParts(){const F='DWSLKC',b=12,W=252,H=352;let o='',i=0,st='';
  const seg=(x,y,w,h)=>{o+=fabRect(x,y,w,h,F[i++%6],12);};
  for(let x=0;x<W;x+=36)seg(x,0,36,b);i+=3;for(let x=0;x<W;x+=36)seg(x,H-b,36,b);
  i+=1;for(let y=b;y<H-b;y+=41)seg(0,y,b,41);i+=2;for(let y=b;y<H-b;y+=41)seg(W-b,y,b,41);
  for(let x=36;x<W;x+=36)st+=`M${x} 0V${b}M${x} ${H-b}V${H}`;for(let y=b+41;y<H-b;y+=41)st+=`M0 ${y}H${b}M${W-b} ${y}H${W}`;
  return o+`<path d="${st}M${b} ${b}H${W-b}V${H-b}H${b}Z" fill="none" stroke="#fff" stroke-width="1.3" stroke-dasharray="3.5 2.5" opacity=".9"/>`;}
const frameSVG=()=>`<svg class="oframe" viewBox="0 0 252 352">${frameParts()}</svg>`;
const swatch=f=>`<svg class="sw" viewBox="0 0 18 9">${fabRect(0,0,18,9,f,9,2)}<rect x=".5" y=".5" width="17" height="8" rx="2" fill="none" stroke="#000"/></svg>`;
const youKey=`<svg class="sw yk" viewBox="0 0 12 16"><rect x="1.5" y="1.5" width="9" height="13" rx="2" fill="#fff" stroke="#000" stroke-width="2.2"/><rect x="1.5" y="1.5" width="9" height="13" rx="2" fill="none" stroke="${OC.gold}" stroke-width="1.1"/></svg>`;
const OHEAD={line4:'D',line5:'W',perfect4:'S',longseam:'K',twofab:'C',square9:null}; // header fabric per order; the Nine-Patch keeps the book's plum
function orderHTML(o,i){
  const fabs=o.seams?[...new Set(o.seams.map(s=>s[2]))]:[],legend=fabs.map(swatch).join('')+(fabs.length?' ':'')+o.legend;
  const hf=OHEAD[o.code],hb=hf?FABRICS[hf][1]:OC.plum,ht=hf==='C'||hf==='L'?'#000':'#fff';
  return `<div class="c order">${frameSVG()}<div class="oin">
<div class="ohead" style="background:${hb};color:${ht}"><span class="oeyebrow">The Order Book &middot; ${i+1} of ${ORDERS.length}</span><h2>${o.name}</h2></div>
<div class="oclient">${o.client}</div>
<div class="opat">${patternSVG(o,i)}</div><div class="olegend">${legend}</div>
<div class="ofoot"><div class="otext">${o.text}</div><div class="oval"><b>${o.v}</b><span>buttons</span></div></div>
<div class="orule">Yours when the card you lay ${youKey}, sewn or upcycled, makes this where it was not before. Take this card.</div></div></div>`;}
function orderBackHTML(){let lines='';for(let y=50;y<=320;y+=18)lines+=`<path d="M30 ${y}H222" stroke="${OC.gold}" stroke-width="1" opacity=".3"/>`;
  return `<div class="c back oback"><svg viewBox="0 0 252 352">${frameParts()}
  <rect x="12" y="12" width="228" height="328" rx="8" fill="${OC.plum}" stroke="#fff" stroke-width="1.5"/>${lines}
  <path d="M62 32V320" stroke="${OC.pink}" stroke-width="1.4" opacity=".75"/>
  <rect x="26" y="128" width="200" height="96" rx="14" fill="${OC.cream}" stroke="${OC.gold}" stroke-width="3"/>
  <text x="126" y="160" text-anchor="middle" font-family="Jost,Futura,sans-serif" font-weight="600" font-size="11" letter-spacing="3" fill="${OC.plum}">TEXTILESME</text>
  <text x="126" y="189" text-anchor="middle" font-family="Jost,Futura,sans-serif" font-weight="700" font-size="19" letter-spacing=".5" fill="${OC.plum}">THE ORDER BOOK</text>
  <text x="126" y="210" text-anchor="middle" font-family="Jost,Futura,sans-serif" font-weight="600" font-size="9.5" letter-spacing="2.5" fill="${OC.pink}">SIX ORDERS, THREE A DAY</text></svg></div>`;}
// The seventh card on the sheet: how the Order Book works, so the rules travel with the cards.
function orderRulesHTML(){return `<div class="c order orules">
<div class="ohead"><span class="oeyebrow">The Order Book &middot; an expansion for Textilesme</span><h2>How it works</h2></div>
<div class="orbody">
<p><b>Setup.</b> Shuffle the six orders. Three lie face up beside the Rail for day 1. At Unpicking, turn any unclaimed orders face down and lay out the other three for day 2.</p>
<p><b>Claiming.</b> When a card you lay, sewn or upcycled, makes an order&rsquo;s pattern on the quilt where it was not before, take the order card: its buttons are yours, on top of the card&rsquo;s seams and effect. One card can claim two orders at once.</p>
<p><b>Reading the quilt.</b> A line is a row or column of cards touching edge to edge, the Foundation counted. A seam is two touching edges in the same fabric. A block is a square of four cards.</p>
<p><b>Solo.</b> The same: three orders a day, claimed into your score; the Nine-Patch is a block of six. Add 18 to each rank.</p>
<p class="olist">${ORDERS.map(o=>`<span><b>${o.name}</b> ${o.v}</span>`).join('')}</p>
</div></div>`;}
if(typeof window!=='undefined')window.TX={installDefs,cardHTML,backHTML,orderHTML,orderBackHTML,orderRulesHTML};
