/* =========================================================
   SETTINGS — fill in your numbers here (only place needed)
   ========================================================= */
const CONFIG = {
  phone:    "[YOUR MOBILE NUMBER]",   // shown on page and used for Call. Example: "+91 98XXXXXXXX"
  whatsapp: "[YOUR MOBILE NUMBER]"    // with country code, e.g. "9198XXXXXXXX"
};

document.documentElement.classList.add('js');
const $  = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ===== PHONE & WHATSAPP ===== */
const digits = v => v.replace(/\D/g, '');
let toastTimer;
function toast(msg){
  const t = $('#toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 4000);
}
function openWhatsApp(message){
  let n = digits(CONFIG.whatsapp);
  if (n.length === 10) n = '91' + n;
  if (n.length < 11) return toast('WhatsApp number not added yet. Fill it in script.js.');
  window.open(`https://wa.me/${n}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
}
$$('[data-wa]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  openWhatsApp('Hello Bright Aura, I want to know about your lights.');
}));
const hasPhone = digits(CONFIG.phone).length >= 10;
if (hasPhone) $$('[data-phone-text]').forEach(el => el.textContent = CONFIG.phone);
$$('[data-call]').forEach(a => {
  if (hasPhone) a.href = 'tel:' + CONFIG.phone.replace(/[^\d+]/g, '');
  else a.addEventListener('click', e => { e.preventDefault(); toast('Phone number not added yet. Fill it in script.js.'); });
});

/* ===== QUOTE FORM ===== */
$('#quoteForm').addEventListener('submit', e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.target));
  openWhatsApp(`Hello Bright Aura, I need a quote.\n\nName: ${d.name}\nPhone: ${d.phone}\nCity: ${d.city}\nProduct: ${d.product}\nQuantity: ${d.qty}`);
});
$$('[data-product]').forEach(b => b.addEventListener('click', () => $('#product').value = b.dataset.product));

/* ===== NAVBAR ===== */
const nav = $('#nav'), burger = $('#burger');
const setMenu = open => {
  nav.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
};
burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
$$('#menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
const onScroll = () => {
  nav.classList.toggle('scrolled', scrollY > 20);
  let current = 'home';
  ['products','about','contact'].forEach(id => { if ($('#'+id).getBoundingClientRect().top < innerHeight * .4) current = id; });
  $$('#menu a:not(.btn)').forEach(a => a.classList.toggle('active', a.hash === '#' + current));
};
addEventListener('scroll', onScroll, {passive:true}); onScroll();

/* ===== PRODUCT FILTER ===== */
$$('.filters button').forEach(btn => btn.addEventListener('click', () => {
  const f = btn.dataset.filter;
  $$('.filters button').forEach(b => b.setAttribute('aria-pressed', b === btn));
  const slots = $$('.card-slot');
  const shown = slots.filter(s => f === 'all' || s.dataset.type.split(' ').includes(f));
  slots.forEach(s => { s.classList.toggle('hide', !shown.includes(s)); s.classList.remove('wide','pop'); });
  // make the last row fill the full width on desktop
  const rest = shown.length % 3;
  if (rest === 2) shown.slice(-2).forEach(s => s.classList.add('wide'));
  if (rest === 1 && shown.length > 3) shown.slice(-4).forEach(s => s.classList.add('wide'));
  shown.forEach(s => { s.classList.add('in'); void s.offsetWidth; s.classList.add('pop'); });
}));

/* ===== 3D TILT ON CARDS (mouse only) ===== */
if (matchMedia('(hover:hover) and (pointer:fine)').matches && !reduceMotion){
  $$('.card').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--ry', `${(x - .5) * 10}deg`);
      card.style.setProperty('--rx', `${(.5 - y) * 10}deg`);
      card.style.setProperty('--mx', `${x * 100}%`);
      card.style.setProperty('--my', `${y * 100}%`);
    });
    card.addEventListener('pointerleave', () => { card.style.setProperty('--rx','0deg'); card.style.setProperty('--ry','0deg'); });
  });
}

/* ===== SCROLL REVEAL ===== */
if ('IntersectionObserver' in window){
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); }
  }), {threshold:.08});
  $$('.reveal').forEach(el => io.observe(el));
} else $$('.reveal').forEach(el => el.classList.add('in'));

$('#year').textContent = new Date().getFullYear();

/* ===== 3D GLOWING ORB (Three.js) ===== */
(function(){
  if (!window.THREE) return;                    // offline: the CSS orb is shown instead
  const stage = $('#stage'), canvas = $('#orb');
  let renderer;
  try { renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true}); }
  catch (e) { return; }
  stage.classList.add('has-3d');
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, .1, 100);
  camera.position.z = 8.4;
  const world = new THREE.Group(); scene.add(world);

  // colours are read from :root so they follow your theme
  const css = name => new THREE.Color(getComputedStyle(document.documentElement).getPropertyValue(name).trim());
  const blue = css('--blue'), cyan = css('--cyan'), white = new THREE.Color('#ffffff');

  // core sphere with flowing light
  const coreMat = new THREE.ShaderMaterial({
    uniforms:{time:{value:0}, a:{value:blue}, b:{value:cyan}},
    vertexShader:`
      varying vec3 vN; varying vec3 vP; varying vec3 vV;
      void main(){
        vN = normalize(normalMatrix * normal); vP = position;
        vec4 mv = modelViewMatrix * vec4(position,1.0); vV = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader:`
      uniform float time; uniform vec3 a; uniform vec3 b;
      varying vec3 vN; varying vec3 vP; varying vec3 vV;
      void main(){
        float facing = clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0);
        float wave = sin(vP.x*2.6 + time) * sin(vP.y*3.1 - time*.8) * sin(vP.z*2.8 + time*.6);
        vec3 col = mix(a, b, clamp(.45 + wave*.9, 0.0, 1.0));
        col = mix(col, vec3(1.0), pow(facing, 5.0)*.85);
        col = mix(col, vec3(.72,.93,1.0), pow(1.0-facing, 2.5));
        gl_FragColor = vec4(col, 1.0);
      }`
  });
  const core = new THREE.Mesh(new THREE.SphereGeometry(1.35, 64, 64), coreMat);
  world.add(core);

  // soft glow around the sphere
  const g = document.createElement('canvas'); g.width = g.height = 256;
  const ctx = g.getContext('2d');
  const grad = ctx.createRadialGradient(128,128,0,128,128,128);
  grad.addColorStop(0,'rgba(25,184,255,.9)'); grad.addColorStop(.45,'rgba(25,184,255,.35)'); grad.addColorStop(1,'rgba(25,184,255,0)');
  ctx.fillStyle = grad; ctx.fillRect(0,0,256,256);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(g), transparent:true, depthWrite:false}));
  glow.scale.set(5,5,1); scene.add(glow);
  glow.position.z = -1.5;

  // wire shell
  const shell = new THREE.LineSegments(
    new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1.75, 1)),
    new THREE.LineBasicMaterial({color:blue, transparent:true, opacity:.2}));
  world.add(shell);

  // orbit rings with light beads
  const rings = [[2.15,1.25,.3,.5],[2.45,1.9,-.55,-.34],[2.7,1.45,.95,.24]].map(([r,rx,ry,speed]) => {
    const tilt = new THREE.Group(); tilt.rotation.set(rx, ry, 0);
    const spin = new THREE.Group(); tilt.add(spin);
    spin.add(new THREE.Mesh(new THREE.TorusGeometry(r, .008, 8, 160),
      new THREE.MeshBasicMaterial({color:blue, transparent:true, opacity:.38})));
    const bead = new THREE.Mesh(new THREE.SphereGeometry(.075, 20, 20), new THREE.MeshBasicMaterial({color:blue}));
    bead.position.x = r; spin.add(bead);
    const halo = new THREE.Sprite(glow.material); halo.scale.set(.6,.6,1); bead.add(halo);
    world.add(tilt);
    return {spin, speed};
  });

  // floating light particles
  const pts = [];
  for (let i = 0; i < 220; i++){
    const v = new THREE.Vector3(Math.random()-.5, Math.random()-.5, Math.random()-.5).normalize().multiplyScalar(2 + Math.random()*1.2);
    pts.push(v.x, v.y, v.z);
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const dust = new THREE.Points(pGeo, new THREE.PointsMaterial({color:blue, size:.028, transparent:true, opacity:.55}));
  world.add(dust);

  // size
  const resize = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = w < h ? 8.4 * Math.min(h / w, 1.5) : 8.4;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  };
  addEventListener('resize', resize); resize();

  // mouse follow + drag to spin
  let px = 0, py = 0, spinY = 0, dragging = false, lastX = 0;
  addEventListener('pointermove', e => {
    px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5;
    if (dragging){ spinY += (e.clientX - lastX) * .008; lastX = e.clientX; }
  }, {passive:true});
  stage.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; });
  addEventListener('pointerup', () => dragging = false);
  addEventListener('pointercancel', () => dragging = false);

  if (reduceMotion) return;

  // animate only while visible (saves battery)
  let visible = true, t = 0, last = performance.now();
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(stage);
  renderer.setAnimationLoop(now => {
    const dt = Math.min((now - last) / 1000, .05); last = now;
    if (!visible) return;
    t += dt;
    coreMat.uniforms.time.value = t;
    core.rotation.y = t * .25;
    shell.rotation.set(t * .07, -t * .12, 0);
    dust.rotation.y = t * .05;
    rings.forEach(r => r.spin.rotation.z = t * r.speed);
    world.rotation.y += (px * .6 + spinY - world.rotation.y) * .05;
    world.rotation.x += (py * .4 - world.rotation.x) * .05;
    world.position.y = Math.sin(t * .9) * .08;
    renderer.render(scene, camera);
  });
})();
