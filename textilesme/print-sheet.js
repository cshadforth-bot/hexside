// Shared by print-cards.html and print-orders.html: one A4 sheet of up to nine cards, with crop marks. Needs data.js and render.js.
const X=[10.5,73.5,136.5,199.5], Y=[16.5,104.5,192.5,280.5];
function marks(){let m='';
  for(const y of Y){m+=`<i class="mk h" style="left:3.5mm;top:${y-.1}mm"></i><i class="mk h" style="left:202.5mm;top:${y-.1}mm"></i>`;}
  for(const x of X){m+=`<i class="mk v" style="left:${x-.1}mm;top:8.5mm"></i><i class="mk v" style="left:${x-.1}mm;top:284.5mm"></i>`;}
  return m;}
// items: up to nine entries (null = an empty slot); front(item) renders a face; back(item), when given, renders the sheet of backs: double-sided,
// flipped on the long edge, so the back of a card sits in the mirrored column.
function sheet(items,front,back,label){
  const cells=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++){const k=r*3+(back?2-c:c),it=items[k];cells.push(`<div class="cell">${it==null?'':back?back(it):front(it)}</div>`);}
  return `<section class="page"><div class="grid">${cells.join('')}</div>${marks()}<div class="lbl">${label}</div></section>`;}
