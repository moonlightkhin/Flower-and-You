const $ = s => document.querySelector(s);
const images = {};
let run, bag = load("fy-found"), fresh = load("fy-new");

/* ---------- saving (permanent collection) ---------- */
function load(key){ try { const v = JSON.parse(localStorage.getItem(key)); return Array.isArray(v) ? v : []; } catch { return []; } }
function store(){ try { localStorage.setItem("fy-found", JSON.stringify(bag)); localStorage.setItem("fy-new", JSON.stringify(fresh)); } catch {} }

/* ---------- images ---------- */
function loadImage(path){
  return images[path] ||= new Promise(done => {
    const i = new Image();
    i.onload = () => { i.ready = true; done(i); };
    i.onerror = () => { console.warn("Missing image:", path); done(i); };
    i.src = path; images[path + "#"] = i;
  });
}
const img = path => (loadImage(path), images[path + "#"]);
// draws an image, or a friendly dashed box if the file is missing
function draw(c, path, x, y, w, h){
  const i = img(path);
  if (i.ready) return c.drawImage(i, x, y, w, h);
  c.save(); c.setLineDash([12,8]); c.strokeStyle = "#8aa"; c.strokeRect(x,y,w,h);
  c.fillStyle = "#566477"; c.font = "24px sans-serif"; c.textAlign = "center"; c.fillText(path.split("/").pop(), x+w/2, y+h/2); c.restore();
}

/* ---------- screens ---------- */
function newRun(){ run = {flower:null, hair:HAIRS[0][0], glasses:false, caught:false, duplicate:false}; }
function show(id){
  if (id === "start") newRun();
  document.querySelectorAll("section").forEach(s => s.classList.toggle("active", s.id === id));
  document.body.className = "";
  scrollTo(0,0);
  if (id === "fishing") startFishing();
  if (id === "dress") buildDress();
  if (id === "card") drawPostcard();
  if (id === "collection") buildShelf();
}
document.querySelectorAll("[data-go]").forEach(b => b.onclick = () => show(b.dataset.go));

/* ---------- twinkles ---------- */
function sparkle(box, n, colors){
  box.querySelectorAll(":scope > .spark").forEach(e => e.remove());
  for (let i = 0; i < n; i++){
    const s = document.createElement("span"); s.className = "spark";
    // keep the middle clear so bouquets and words stay visible
    const left = i % 2 ? Math.random()*15 : 82 + Math.random()*14;
    s.style.cssText = `left:${left}%;top:${Math.random()*95}%;background:${colors[i % colors.length]};animation-delay:${-Math.random()*3}s`;
    box.append(s);
  }
}

/* ---------- fishing scene ---------- */
function drawScene(canvas, t){
  const c = canvas.getContext("2d"), F = FISHING, time = t/1000 * F.speed;
  c.clearRect(0,0,1000,900);
  c.save(); c.beginPath(); c.roundRect ? c.roundRect(0,0,1000,900,60) : c.rect(0,0,1000,900); c.clip();
  c.fillStyle = "#EAF5FF"; c.fillRect(0,0,1000,900);
  ["#B9DDF5","#9FD0F0","#85C1E8","#74B4E0"].forEach((color, n) => {
    c.fillStyle = color; c.beginPath(); c.moveTo(0,900);
    for (let x = 0; x <= 1000; x += 20) c.lineTo(x, 660 + n*60 + Math.sin(x/70 + time*(n%2 ? -1 : 1) + n)*14);
    c.lineTo(1000,900); c.fill();
  });
  draw(c, "assets/character/fishing.png", 0, 0, 1000, 1000);
  const endX = F.tipX + Math.sin(time)*F.sway, endY = F.tipY + F.length + Math.sin(time*1.7)*F.sway/2;
  c.strokeStyle = "#566477"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(F.tipX, F.tipY);
  c.quadraticCurveTo(F.tipX + F.curve + Math.sin(time*1.3)*F.sway, F.tipY + F.length*.55, endX, endY); c.stroke();
  c.fillStyle = "#E98AAE"; c.beginPath(); c.arc(endX, endY, 13, 0, 7); c.fill();
  c.strokeStyle = "#fff"; c.beginPath(); c.ellipse(endX, endY+16, 34 + Math.sin(time*2)*6, 8, 0, 0, 7); c.stroke();
  c.restore();
}
let dotPos = 0, zoneStart = 40, began = 0, waitUntil = 0;
function startFishing(){
  run.caught = false; $("#msg").textContent = "Press Catch when the dot is in the green.";
  placeZone(); began = performance.now(); waitUntil = 0;
}
function placeZone(){
  zoneStart = 8 + Math.random()*(84 - FISHING.zoneWidth);
  $("#zone").style.cssText = `left:${zoneStart}%;width:${FISHING.zoneWidth}%`;
}
function loop(t){
  const screen = document.querySelector("section.active"), scene = screen.querySelector(".scene");
  if (scene) drawScene(scene, t);
  if (screen.id === "fishing" && !run.caught && t > waitUntil){
    const p = ((t - began)/1000 / FISHING.dotSeconds) % 1;
    dotPos = (p < .5 ? p*2 : 2 - p*2) * 100;
    $("#dot").style.left = dotPos + "%";
  }
  requestAnimationFrame(loop);
}
function tryCatch(){
  if (run.caught || performance.now() < waitUntil || !$("#fishing").classList.contains("active")) return;
  if (dotPos < zoneStart - 1 || dotPos > zoneStart + FISHING.zoneWidth + 1){
    $("#msg").textContent = "Almost! Try again.";
    waitUntil = performance.now() + 500; return;
  }
  run.caught = true;                       // locks out double rewards
  run.flower = pickFlower();
  run.duplicate = bag.includes(run.flower.id);
  if (!run.duplicate){ bag.push(run.flower.id); fresh.push(run.flower.id); store(); }
  $("#msg").textContent = "You caught something special!";
  setTimeout(showReward, 900);
}
function pickFlower(){
  let r = Math.random() * FLOWERS.reduce((sum,f) => sum + f.chance, 0);
  return FLOWERS.find(f => (r -= f.chance) < 0);
}
$("#catch").onpointerdown = tryCatch;
addEventListener("keydown", e => {
  if ($("#fishing").classList.contains("active") && (e.code === "Space" || e.code === "Enter")){ e.preventDefault(); if (!e.repeat) tryCatch(); }
});

/* ---------- reward ---------- */
function picture(f){
  const i = new Image(); i.alt = f.name; i.src = f.image;
  i.onerror = () => { const d = document.createElement("div"); d.className = "ph"; d.textContent = "✿"; i.replaceWith(d); };
  return i;
}
function showReward(){
  const f = run.flower, rare = f.rarity === "Rare";
  show("reward");
  document.body.className = f.rarity.toLowerCase();
  $("#r-head").textContent = rare ? "RARE FLOWER FOUND!" : "You caught a bouquet";
  $("#r-name").textContent = rare ? f.name.toUpperCase() : f.name;
  $("#r-rarity").textContent = rare ? "RARE COLLECTION ITEM" : f.rarity.toUpperCase();
  $("#r-text").textContent = `“${f.message}”`;
  $("#r-dup").textContent = run.duplicate ? "YOU ALREADY HAVE THIS FLOWER!" : "Added to your collection.";
  $("#r-art").replaceChildren(picture(f));
  sparkle($("#r-art"), rare ? 40 : f.rarity === "Uncommon" ? 24 : 12, rare ? ["#FFD24A","#FFF0B5"] : ["#fff","#F7D75C"]);
}

/* ---------- character ---------- */
function drawCharacter(c, x, y, w, h){
  draw(c, "assets/character/base.png", x, y, w, h);
  const layer = (path, fit) => draw(c, path, x + (w - w*fit.scale)/2 + fit.x*w/1000, y + (h - h*fit.scale)/2 + fit.y*h/1000, w*fit.scale, h*fit.scale);
  layer(`assets/hairstyles/${run.hair}.png`, CHARACTER_FIT.hair);
  if (run.glasses) layer("assets/character/glasses.png", CHARACTER_FIT.glasses);
}
function refreshDress(){
  const c = $("#preview").getContext("2d");
  c.clearRect(0,0,700,700); drawCharacter(c, -80, -100, 860, 860);
  document.querySelectorAll("#hairs button").forEach(b => b.classList.toggle("on", b.dataset.hair === run.hair));
  $("#g-on").classList.toggle("on", run.glasses); $("#g-off").classList.toggle("on", !run.glasses);
}
async function buildDress(){
  $("#hairs").replaceChildren(...HAIRS.map(([id,label]) => {
    const b = document.createElement("button"); b.dataset.hair = id;
    b.innerHTML = `<i style="background-image:url('assets/hairstyles/${id}.png')"></i>${label}`;
    b.onclick = () => { run.hair = id; refreshDress(); };
    return b;
  }));
  await Promise.all(["base","glasses"].map(n => loadImage(`assets/character/${n}.png`)).concat(HAIRS.map(h => loadImage(`assets/hairstyles/${h[0]}.png`))));
  refreshDress();
}
$("#g-on").onclick = () => { run.glasses = true; refreshDress(); };
$("#g-off").onclick = () => { run.glasses = false; refreshDress(); };

/* ---------- postcard ---------- */
function star(c, x, y, r, color){
  c.fillStyle = color; c.beginPath(); c.moveTo(x, y-r);
  [[x+r,y],[x,y+r],[x-r,y],[x,y-r]].forEach(p => c.quadraticCurveTo(x, y, ...p)); c.fill();
}
function dot(c, x, y, r, color){ c.fillStyle = color; c.beginPath(); c.arc(x,y,r,0,7); c.fill(); }
function bloom(c, x, y, r, color){
  for (let a = 0; a < 5; a++) dot(c, x + Math.cos(a*1.257)*r*.7, y + Math.sin(a*1.257)*r*.7, r*.55, color);
  dot(c, x, y, r*.4, "#FFD968");
}
async function drawPostcard(){
  const P = POSTCARD_CONFIG, cv = $("#postcard"), c = cv.getContext("2d"), f = run.flower, B = P.bouquet, R = P.frame, T = P.text;
  $("#save").disabled = true; $("#saved").hidden = true; $("#s-msg").textContent = "";
  cv.width = P.width; cv.height = P.height;
  await Promise.all(["assets/postcard/title.png","assets/character/base.png","assets/character/glasses.png",`assets/hairstyles/${run.hair}.png`,f.image].map(loadImage));
  try { await Promise.all([document.fonts.load("600 40px Mali"), document.fonts.load("400 40px Mali")]); } catch {}
  // background
  const g = c.createLinearGradient(0,0,0,P.height);
  P.background.forEach((col,i) => g.addColorStop(i/(P.background.length-1), col));
  c.fillStyle = g; c.fillRect(0,0,P.width,P.height);
  for (let i = 0; i < P.sparkles.count; i++) dot(c, (i*397)%P.width, (i*613)%P.height, P.sparkles.size*(1 + i%3)/2, "#ffffffaa");
  // window with soft sky, sun and clouds
  c.save(); c.beginPath(); c.roundRect ? c.roundRect(R.x,R.y,R.width,R.height,R.radius) : c.rect(R.x,R.y,R.width,R.height);
  c.fillStyle = "#FFF9ED"; c.fill(); c.clip();
  dot(c, 540, 620, 360, f.color + "40");
  [[180,470],[890,540],[150,860],[930,930]].forEach(([x,y]) => { dot(c,x,y,45,"#DCEEFF"); dot(c,x+50,y+10,35,"#DCEEFF"); dot(c,x-48,y+12,32,"#DCEEFF"); });
  // character inside the window
  const C = P.character; drawCharacter(c, C.x, C.y, C.width, C.height);
  c.restore();
  c.lineWidth = R.line; c.strokeStyle = "#fff"; c.strokeRect(24,24,P.width-48,P.height-48);
  c.beginPath(); c.roundRect ? c.roundRect(R.x,R.y,R.width,R.height,R.radius) : c.rect(R.x,R.y,R.width,R.height); c.stroke();
  // bouquet, held close to the chest (keeps its own proportions)
  const b = img(f.image), ratio = b.ready ? b.width/b.height : 1;
  const bw = Math.min(B.width, B.height*ratio)*f.scale, bh = bw/ratio;
  c.save(); c.translate(B.x + f.dx, B.y + f.dy); c.rotate((B.rotation + f.rotate)*Math.PI/180);
  c.shadowColor = "#56647744"; c.shadowBlur = 24; c.shadowOffsetY = 10;
  draw(c, f.image, -bw/2, -bh/2, bw, bh); c.restore();
  P.stars.forEach(([x,y,r],i) => star(c, x, y, r, f.rarity === "Rare" ? "#E8B21E" : i%2 ? "#fff" : "#F7D75C"));
  P.flowers.forEach(([x,y,r],i) => bloom(c, x, y, r, i%2 ? f.color : "#F8DCE7"));
  // your title: only the empty transparent edges are trimmed, never stretched
  const t = img("assets/postcard/title.png"), tw = P.title.width*P.title.scale;
  if (t.ready){ const [sx,sy,sw,sh] = trim(t), th = tw*sh/sw; c.drawImage(t, sx,sy,sw,sh, P.title.x-tw/2, P.title.y-th/2, tw, th); }
  else draw(c, "assets/postcard/title.png", P.title.x-tw/2, P.title.y-60, tw, 120);
  c.fillStyle = "#566477"; c.textAlign = T.align;
  c.font = `600 ${T.nameSize}px Mali, cursive`; c.fillText(f.name, T.x, T.nameY);
  c.font = `400 ${T.messageSize}px Mali, cursive`; c.fillText(f.message, T.x, T.messageY, 920);
  c.font = "400 22px Mali, cursive"; c.fillText(new Date().toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}), T.x, T.dateY);
  $("#save").disabled = false;
  sparkle($("#card"), 14, f.rarity === "Rare" ? ["#E8B21E"] : ["#fff","#F7D75C"]);
}
// finds the visible part of a picture
function trim(i){
  const k = document.createElement("canvas"); k.width = i.width; k.height = i.height;
  const x = k.getContext("2d"); x.drawImage(i,0,0);
  try {
    const d = x.getImageData(0,0,k.width,k.height).data;
    let l = k.width, t = k.height, r = 0, b = 0;
    for (let p = 3; p < d.length; p += 4) if (d[p] > 8){
      const px = (p>>2) % k.width, py = Math.floor((p>>2) / k.width);
      l = Math.min(l,px); r = Math.max(r,px); t = Math.min(t,py); b = Math.max(b,py);
    }
    return [l,t,r-l+1,b-t+1];
  } catch { return [0,0,i.width,i.height]; }
}
$("#save").onclick = () => {
  try {
    const url = $("#postcard").toDataURL("image/jpeg", .95);
    const a = document.createElement("a"); a.href = url; a.download = "flowers-and-you-postcard.jpg";
    document.body.append(a); a.click(); a.remove();
    $("#saved").src = url; $("#saved").hidden = false;
    $("#s-msg").textContent = "If nothing downloaded, press and hold the picture below.";
  } catch {
    $("#s-msg").textContent = "Saving needs a web server (GitHub Pages or the command in README). Take a screenshot for now.";
  }
};

/* ---------- collection ---------- */
function buildShelf(){
  $("#count").textContent = `${FLOWERS.filter(f => bag.includes(f.id)).length} / 8 FLOWERS DISCOVERED`;
  $("#shelf").replaceChildren(...FLOWERS.map(f => {
    const d = document.createElement("div"), has = bag.includes(f.id), isNew = fresh.includes(f.id);
    d.className = "item" + (f.id === "padauk" ? " gold" : "") + (isNew ? " new" : "");
    if (!has){ d.innerHTML = `<div class="ph">?</div><b>Undiscovered</b>${f.id === "padauk" ? "<br>✦ RARE ✦" : ""}`; return d; }
    d.innerHTML = `<b>${f.name}</b><br>${f.id === "padauk" ? "✦ RARE ✦" : f.rarity}<br>${f.message}${isNew ? "<br><span class='tag'>NEW ✨</span>" : ""}`;
    d.prepend(picture(f)); return d;
  }));
  fresh = []; store();
}
$("#reset").onclick = () => {
  if (confirm("Reset your flower collection? This cannot be undone.")){ bag = []; fresh = []; store(); buildShelf(); }
};

/* ---------- start ---------- */
for (let i = 0; i < 4; i++){
  const d = document.createElement("div"); d.className = "cloud";
  d.style.cssText = `left:${[2,70,8,75][i]}%;top:${[4,12,70,85][i]}%;animation-delay:${-i*3}s`; $("#sky").append(d);
}
sparkle($("#sky"), 22, ["#fff","#F7D75C","#F8DCE7"]);
newRun(); loadImage("assets/character/fishing.png"); requestAnimationFrame(loop);
