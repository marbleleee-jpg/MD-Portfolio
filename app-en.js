document.documentElement.classList.add('js');

/* ---------- image fallback ----------
   While uploading images one by one to GitHub, any image that
   isn't there yet is automatically replaced with a branded
   "Coming soon" placeholder, so the layout never breaks. */
(function(){
  function placeholder(label){
    label = (label || 'Coming soon').replace(/[<>&]/g, '');
    const svg =
      "<svg xmlns='http://www.w3.org/2000/svg' width='800' height='600'>" +
      "<rect width='800' height='600' fill='#F3E8DE'/>" +
      "<circle cx='400' cy='250' r='34' fill='#D6481F'/>" +
      "<text x='400' y='340' fill='#8C7868' font-family='Space Grotesk,sans-serif' font-size='32' font-weight='600' text-anchor='middle'>" + label + "</text>" +
      "<text x='400' y='386' fill='#A8907E' font-family='sans-serif' font-size='22' font-weight='500' text-anchor='middle'>Coming soon</text>" +
      "</svg>";
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }
  function handle(img){
    if(img.dataset.phApplied) return;
    img.dataset.phApplied = '1';
    img.src = placeholder(img.getAttribute('alt'));
  }
  document.querySelectorAll('img').forEach(function(img){
    img.addEventListener('error', function(){ handle(img); }, { once:true });
    if(img.complete && img.naturalWidth === 0) handle(img);
  });
})();

/* ---------- marquee ---------- */
(function(){
  const kw = ['PRODUCT PLANNING','RETAIL MD','SOURCING','D2C LAUNCH','WADIZ 411%','CUSTOMER INSIGHT','COST −71%','SUPPLIER COMM.','PROMOTION OPS','GLOBAL COMM.'];
  const row = document.getElementById('marquee');
  if(row){
    const make = () => kw.map(k=>`<span class="t">${k}</span>`).join('');
    row.innerHTML = make() + make();
  }
})();

/* ---------- count-up ---------- */
function countUp(el){
  if(el.dataset.counted === '1') return;
  el.dataset.counted = '1';
  const raw = el.dataset.to;
  if(!raw) return;
  const to = parseFloat(raw);
  const decimals = (raw.split('.')[1] || '').length;
  const suf = el.dataset.suffix || '';
  const em = el.querySelector('em');
  const set = (txt) => { if(em) em.textContent = txt; else el.textContent = txt; };
  const dur = 1500, t0 = performance.now();
  function tick(now){
    const p = Math.min(1, (now - t0) / dur);
    const e = 1 - Math.pow(1 - p, 3);
    const val = decimals ? (to * e).toFixed(decimals) : Math.round(to * e);
    set(val + suf);
    if(p < 1) requestAnimationFrame(tick);
  }
  set((decimals ? (0).toFixed(decimals) : 0) + suf);
  requestAnimationFrame(tick);
}
/* ---------- scroll-driven reveal + count-up (robust, no IO dependency) ---------- */
function inView(el, ratio){
  const r = el.getBoundingClientRect();
  const vh = window.innerHeight || document.documentElement.clientHeight;
  if(r.height === 0) return r.top < vh && r.bottom > 0;
  const visible = Math.min(r.bottom, vh) - Math.max(r.top, 0);
  return visible > 0 && (visible / Math.min(r.height, vh)) >= (ratio || 0.12);
}
const reveals = Array.from(document.querySelectorAll('.reveal'));
const counters = Array.from(document.querySelectorAll('.cu'));
function checkAnimations(){
  for(let i = reveals.length - 1; i >= 0; i--){
    if(inView(reveals[i], 0.1)){ reveals[i].classList.add('in'); reveals.splice(i,1); }
  }
  for(let i = counters.length - 1; i >= 0; i--){
    if(inView(counters[i], 0.4)){ countUp(counters[i]); counters.splice(i,1); }
  }
}
window.addEventListener('scroll', checkAnimations, { passive: true });
window.addEventListener('resize', checkAnimations, { passive: true });
// initial passes (cover layout/font settle)
checkAnimations();
requestAnimationFrame(checkAnimations);
setTimeout(checkAnimations, 250);
setTimeout(checkAnimations, 700);
window.addEventListener('load', checkAnimations);
setTimeout(function(){ document.querySelectorAll('.hero-stats .cu').forEach(countUp); }, 900);

/* ---------- nav scrolled state ---------- */
const nav = document.getElementById('nav');
let lastScroll = 0;
window.addEventListener('scroll', ()=>{
  const y = window.scrollY;
  if(nav){ nav.style.boxShadow = y > 12 ? '0 6px 24px -16px rgba(40,22,14,.45)' : 'none'; }
  lastScroll = y;
}, { passive: true });

/* ---------- hero parallax ---------- */
const portrait = document.querySelector('.hero-portrait .ph');
if(portrait && !matchMedia('(prefers-reduced-motion: reduce)').matches){
  window.addEventListener('scroll', ()=>{
    const y = window.scrollY;
    if(y < 900) portrait.style.transform = `translateY(${y * 0.06}px)`;
  }, { passive: true });
}
