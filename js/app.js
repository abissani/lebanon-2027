const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const regionOf = e => e.region || (BEIRUT_AREAS.includes((e.area||"").trim().toLowerCase()) ? "beirut" : "around");
const REG = { beirut:"Beirut", around:"Around Lebanon" };
const mapsLink = e => e.mapsUrl || (e.placeholder || !e.name ? "" : "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(e.name + " " + (e.area||"") + " Lebanon"));
const link = (u,t) => u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${t}</a>` : "";
const num = n => "[" + String(n).padStart(2,"0") + "]";
const groupByArea = (list,k="area") => { const m = new Map(); list.forEach(e => { const a = e[k] || "Other"; if(!m.has(a)) m.set(a, []); m.get(a).push(e); }); return m; };

/* Theme */
$("theme").onclick = () => {
  const r = document.documentElement, dark = r.dataset.theme ? r.dataset.theme === "dark" : matchMedia("(prefers-color-scheme:dark)").matches;
  r.dataset.theme = dark ? "light" : "dark";
};

/* Opening */
const t = DATA.trip;
$("meta").innerHTML = [["Destination",t.title],["Dates",t.dates],["Party",t.group],["Status",t.note],["Budget",t.budget]].map(([k,v]) => `<div><b>${k}</b>${esc(v)}</div>`).join("");
$("lead").textContent = DATA.intro[0] || "";
$("more").innerHTML = DATA.intro.slice(1).map(p => `<p>${esc(p)}</p>`).join("");
$("ft").textContent = t.title + " — " + t.dates;

/* Flights */
(function(){
  const prices = DATA.flights.map(f => f.price).filter(p => typeof p === "number");
  const min = prices.length > 1 ? Math.min(...prices) : null;
  const d = x => x ? esc(x) : "—";
  $("fl").innerHTML = DATA.flights.map((f,i) => {
    const L = f.legs || [];
    const name = f.link ? `<a href="${esc(f.link)}" target="_blank" rel="noopener">${d(f.airline)} ↗</a>` : d(f.airline);
    const fare = (typeof f.price==="number" ? esc(f.currency)+" "+f.price.toLocaleString() : "—") + (min!==null && f.price===min ? '<span class="s">Lowest</span>' : "");
    return `<div class="fo g"><span class="n s">${num(i+1)}</span><span class="c1">${name}</span><span class="c5">${fare}</span></div>` +
      L.map((l,k) => `<div class="fr lg g${k<L.length-1?" a":""}"><span class="c2">${d(l.flightNo)}</span><span class="c3">${d(l.from)} → ${d(l.to)}<br><span class="s">${esc(l.label||"")}${l.date?" · "+esc(l.date):""}</span></span><span class="c4">${d(l.depart)} → ${d(l.arrive)}</span></div>`).join("");
  }).join("") || `<p class="none">No flights added yet.</p>`;
})();

/* Entries — layout variant alternates so no two neighbours compose alike */
function entry(e, i, opts){
  const pv = e.platform && e.bookingUrl ? `<a class="pv" href="${esc(e.bookingUrl)}" target="_blank" rel="noopener"><span class="s">${esc(e.platform)}${e.dates?" · "+esc(e.dates):""}</span><b>${esc(e.name)}</b><span>${esc([e.price,e.guests&&(e.guests+" guests")].filter(Boolean).join(" · "))}</span><span class="s">View on ${esc(e.platform)} ↗</span></a>` : "";
  const subs = (e.subs||[]).map(u => `<div class="sb"><h6>${esc(u.name)}</h6><p>${esc(u.description)}</p><div class="lk">${link(mapsLink({name:u.name,area:e.area}),"Map ↗")}</div></div>`).join("");
  return `<details${i===0?" open":""}><summary><span class="n">${num(opts.n)}</span><span class="t">${esc(e.name)}${e.badge?`<em class="bd">${esc(e.badge)}</em>`:""}${(e.subtitle||e.architect)?`<small class="au">${esc(e.subtitle||e.architect)}</small>`:""}</span><span class="m1 s">${esc(opts.m1||"")}</span><span class="m2 s">${esc(opts.m2||"")}</span></summary>
  <div class="d"><div class="x">${e.description?`<p>${esc(e.description)}</p>`:""}${subs}${pv}${opts.facts.length?`<div class="fa">${opts.facts.map(f=>`<span>${esc(f)}</span>`).join("")}</div>`:""}<div class="lk">${opts.links.join("")}</div></div></div></details>`;
}
function region(r, list, mk, filterHtml, emptyMsg, gk){
  let n = 0;
  const body = [...groupByArea(list,gk)].map(([a,items]) =>
    `<div class="ar g"><span class="a s">${esc(a)}</span><span class="b s">${items.length}</span></div>` + items.map((e,i) => (e.sub && (i===0 || items[i-1].sub!==e.sub) ? `<div class="ar g"><span class="a s">${esc(e.sub)}</span><span class="b s"></span></div>` : "") + entry(e,i,mk(e,++n))).join("")).join("") || `<p class="none">${emptyMsg}</p>`;
  return `<div class="rg" id="${gk==="category"?"d-"+r:"s-"+r}"><div class="g"><span class="lb s">${r==="beirut"?"A":"B"}</span><h3 class="nm">${REG[r]}<sup>[${list.length}]</sup></h3></div>${filterHtml||""}${body}</div>`;
}

/* Stay */
$("stayOut").innerHTML = ["beirut","around"].map(r => region(r, DATA.stays.filter(e => regionOf(e)===r),
  (e,n) => ({ n, m1:e.area, m2:[e.price,e.guests&&(e.guests+" guests")].filter(Boolean).join(" · "), facts:[...(e.amenities||[])].filter(Boolean),
    links:[link(e.bookingUrl,"Book ↗"), link(e.instagram,"Instagram ↗"), link(e.url,"Website ↗"), link(mapsLink(e),"Map ↗")].filter(Boolean) }), "", "Nothing added yet.", r==="beirut"?"type":undefined)).join("");

/* Discover */
const filt = { beirut:"All", around:"All" };
function mapHtml(all){
  const pts = all.filter(e => e.coords), u = DATA.map && DATA.map.embedUrl;
  const frame = u ? `<iframe class="gm" src="${esc(u)}" title="Map of the day trips" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>` : `<div class="gm gm0">Google Map to come</div>`;
  const rows = pts.map((e,i) => `<li><span class="s">${num(i+1)}</span><a href="${esc(mapsLink(e))}" target="_blank" rel="noopener">${esc(e.name)} ↗</a></li>`).join("");
  return `<div class="mp g"><div class="gmw">${frame}</div><div class="lg"><span class="s">Day trips</span><ol>${rows}</ol></div></div>`;
}
function aroundHtml(){
  const all = DATA.places.filter(e => regionOf(e)==="around");
  let n = 0;
  const mk = (e,k) => ({ n:k, m1:e.tag||e.area, m2:"", facts:[], links:[link(mapsLink(e),"Map ↗"), link(e.url,"Website ↗"), link(e.instagram,"Instagram ↗")].filter(Boolean) });
  const row = e => { const k = ++n; return entry(e, k===1?0:1, mk(e,k)); };
  const body = ["Day Trips","Restaurants"].map(g => {
    const items = all.filter(e => (e.group||"Day Trips")===g); if(!items.length) return "";
    const inner = [...groupByArea(items)].map(([a,its]) => (g==="Day Trips" && its.length>1 ? `<div class="ar g"><span class="a s">${esc(a)}</span><span class="b s">${its.length}</span></div>` : "") + its.map(row).join("")).join("");
    return `<div class="gt g"><span class="b">${g}</span></div>${DATA.groupNotes&&DATA.groupNotes[g]?`<div class="g"><p class="fnote">${esc(DATA.groupNotes[g])}</p></div>`:""}${inner}`;
  }).join("") || `<p class="none">Nothing added yet.</p>`;
  return `<div class="rg" id="d-around"><div class="g"><span class="lb s">B</span><h3 class="nm">${REG.around}<sup>[${all.length}]</sup></h3></div>${mapHtml(all)}${body}</div>`;
}
function renderDiscover(){
  $("discOut").innerHTML = ["beirut","around"].map(r => {
    if(r==="around") return aroundHtml();
    const all = DATA.places.filter(e => regionOf(e)===r);
    const cats = CATEGORIES.filter(c => all.some(e => e.category===c));
    const shown = (filt[r]==="All" ? all : all.filter(e => e.category===filt[r])).slice().sort((x,y) => CATEGORIES.indexOf(x.category)-CATEGORIES.indexOf(y.category));
    const btn = (c,k) => `<button data-r="${r}" data-c="${esc(c)}" aria-pressed="${filt[r]===c}">${esc(c)} [${k}]</button>`;
    const fh = `<div class="g"><div class="fs" style="grid-column:4/-1">${btn("All",all.length)}${cats.map(c=>btn(c,all.filter(e=>e.category===c).length)).join("")}</div></div>`;
    return region(r, shown, (e,n) => ({ n, m1:e.area, m2:"", facts:[],
      links:[link(mapsLink(e),"Map ↗"), link(e.url,"Website ↗"), link(e.instagram,"Instagram ↗")].filter(Boolean) }), fh, "Nothing in this category yet.", "category");
  }).join("");
}
$("discOut").addEventListener("click", ev => { const b = ev.target.closest("button[data-r]"); if(b){ filt[b.dataset.r]=b.dataset.c; renderDiscover(); } });
renderDiscover();
(function(){
  const B = DATA.budget, f = n => B.currency+" "+n.toLocaleString();
  const amt = i => i.amount ?? i.rate*i.days;
  let all = 0, opt = 0, optName = "";
  const rows = B.groups.map(g => {
    const sub = g.items.reduce((a,i) => a + amt(i), 0), share = g.split ? sub/g.split : sub; all += share; if(g.optional){ opt += share; optName = g.title.toLowerCase(); }
    return `<div class="gt g"><span class="b">${esc(g.title)}</span></div>` + (g.note ? `<div class="g"><p class="bn">${esc(g.note)}</p></div>` : "") +
      g.items.map(i => `<div class="bg g"><span class="l">${esc(i.label)}${i.note?` <span class="s">${esc(i.note)}</span>`:""}</span><span class="c">${i.rate?f(i.rate)+" × "+i.days+" days":""}</span><span class="v">${f(amt(i))}</span></div>`).join("") +
      `<div class="bg st g"><span class="l">${esc(g.title)} total</span><span class="v">${f(sub)}</span></div>` +
      (g.split ? `<div class="bg st g"><span class="l">Per person <span class="s">split equally between ${g.split}</span></span><span class="c">${f(sub)} ÷ ${g.split}</span><span class="v">${f(share)}</span></div>` : "");
  }).join("");
  $("budgetOut").innerHTML = rows + `<div class="gt g"><span class="b">Total</span></div><div class="bg bt g"><span class="l">Everything</span><span class="v">${f(all)}</span></div>` +
    (opt ? `<div class="bg g"><span class="l s">Without ${esc(optName)}</span><span class="v">${f(all-opt)}</span></div>` : "");
})();