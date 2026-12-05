'use strict';
const $ = s => document.querySelector(s);
const all = s => Array.from(document.querySelectorAll(s));
const panels = all('#skills article');
const filters = $('#filters');
panels.forEach(panel => {
  const button = document.createElement('button');
  const heading = panel.querySelector('h3');
  button.textContent = heading.textContent;
  heading.hidden = true;
  button.setAttribute('aria-controls',panel.id);
  button.onclick = () => {
    panels.forEach(p => p.hidden = p !== panel);
    all('#filters button').forEach(b => b.setAttribute('aria-pressed',b === button));
  };
  filters.append(button);
});
filters.hidden = false;
filters.firstElementChild.click();

const modal = $('dialog'), search = $('input'), quick = $('#quick');
if (modal.showModal) {
  quick.hidden = false;
  if (!/Mac/.test(navigator.platform)) quick.textContent = 'Ctrl K';
  const sources = [...all('nav a'),$('.small'),$('.outline'),$('a[href^="mailto"]'),...all('.links a')];
  const shortcuts = sources.map(source => {
    const a = source.cloneNode(true);
    a.className = '';
    if(source.closest('.socials')) a.textContent = source.title;
    if (a.hash === '#contact') a.textContent = 'Contact';
    if (a.protocol === 'mailto:') a.textContent = 'Email Said';
    if (a.protocol === 'tel:') a.textContent = 'Call Said';
    a.onclick = () => modal.close();
    $('#results').append(a);
    return a;
  });
  search.oninput = () => {
    const normalize = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    shortcuts.forEach(a => a.hidden = !normalize(a.textContent).includes(normalize(search.value.trim())));
    $('#empty').hidden = shortcuts.some(a => !a.hidden);
  };
  quick.onclick = () => {search.value='';search.oninput();modal.showModal();search.focus()};
  $('#close').onclick = () => modal.close();
  $('form').onsubmit = e => {e.preventDefault();shortcuts.find(a=>!a.hidden)?.click()};
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase()==='k') {
      e.preventDefault();modal.open ? modal.close() : quick.click();
    }
    if (modal.open && ['ArrowDown','ArrowUp'].includes(e.key)) {
      e.preventDefault();
      const items=[search,...shortcuts.filter(a=>!a.hidden)];
      items[(items.indexOf(document.activeElement)+items.length+(e.key==='ArrowDown'?1:-1))%items.length].focus();
    }
  });
}
$('#copy').hidden=false;
$('#copy').onclick=async()=>{
  const address=$('a[href^="mailto"]').href.slice(7);
  try {await navigator.clipboard.writeText(address);$('#status').textContent='Email address copied.'}
  catch {$('#status').textContent='Select and copy this address manually — '+address}
};
const links=all('nav a');
function highlight(){
  links.forEach(a=>{
    const rect=$(a.hash).getBoundingClientRect();
    a.classList.toggle('active',rect.top<=100 && rect.bottom>100);
  });
}
addEventListener('scroll',highlight,{passive:true});highlight();

// A radial field of short traces bends toward the pointer. Draw only on input.
const scene=$('#scene'), canvas=$('canvas'), ctx=canvas.getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let pointer=null,frame=0;
function draw(){
  frame=0;
  const size=Math.round(scene.clientWidth*Math.min(devicePixelRatio,2));
  if(canvas.width!==size || canvas.height!==size) canvas.width=canvas.height=size;
  ctx.setTransform(size/500,0,0,size/500,size/2,size/2);
  ctx.clearRect(-250,-250,500,500);
  for(let ring=0;ring<6;ring++) for(let i=0;i<112;i++){
    const a=i*Math.PI/56+ring*.016,r=179+ring*12;
    const x=r*Math.cos(a),y=r*Math.sin(a);
    const dx=pointer?pointer.x-x:0,dy=pointer?pointer.y-y:0;
    const strength=pointer&&!reduced.matches?Math.max(0,1-Math.hypot(dx,dy)/115):0;
    ctx.strokeStyle=strength>.25?'#c1ff69':'#84e7dc';
    ctx.globalAlpha=.55-ring*.06+strength*.44;
    ctx.lineWidth=1.6;
    ctx.beginPath();ctx.moveTo(x,y);
    ctx.lineTo(x+4*Math.cos(a+.65)+dx*strength*.35,y+4*Math.sin(a+.65)+dy*strength*.35);
    ctx.stroke();
  }
}
function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
scene.onpointermove=e=>{
  if(reduced.matches)return;
  const r=scene.getBoundingClientRect();
  pointer={x:(e.clientX-r.left)*500/r.width-250,y:(e.clientY-r.top)*500/r.height-250};schedule();
};
scene.onpointerleave=scene.onpointercancel=()=>{pointer=null;schedule()};
reduced.addEventListener('change',schedule);
addEventListener('resize',schedule);schedule();
