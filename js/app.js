(() => {
  const cfg = window.APP_CONFIG || {};
  const hasSupabase = !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY &&
    !cfg.SUPABASE_URL.includes("YOUR-PROJECT") && !cfg.SUPABASE_ANON_KEY.includes("YOUR_SUPABASE"));

  const demoCatalog = [
    {id:"d1",title:"Demon Slayer",year:2024,category:"Anime",rating:8.6,poster:"assets/poster-1.svg",description:"A sample catalog entry. Replace it from the Admin panel."},
    {id:"d2",title:"Jujutsu Kaisen",year:2023,category:"Anime",rating:8.5,poster:"assets/poster-2.svg",description:"A sample catalog entry."},
    {id:"d3",title:"Example Tamil Film",year:2025,category:"Tamil Movies",rating:8.0,poster:"assets/poster-3.svg",description:"A sample catalog entry."},
    {id:"d4",title:"Interstellar",year:2014,category:"Hollywood Movies",rating:8.7,poster:"assets/poster-4.svg",description:"A sample catalog entry."},
    {id:"d5",title:"Vikram",year:2022,category:"Tamil Movies",rating:8.3,poster:"assets/poster-5.svg",description:"A sample catalog entry."},
    {id:"d6",title:"Attack on Titan",year:2023,category:"Anime",rating:9.0,poster:"assets/poster-6.svg",description:"A sample catalog entry."}
  ];

  window.TG = {
    async client() {
      if (!hasSupabase) return null;
      if (!window.supabase) return null;
      if (!this._client) this._client = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
      return this._client;
    },
    async catalog() {
      const c = await this.client();
      if (!c) return demoCatalog;
      const {data,error} = await c.from("catalog").select("*").order("created_at",{ascending:false});
      if (error) { console.warn(error); return demoCatalog; }
      return data || [];
    },
    async theme() {
      const c = await this.client();
      if (!c) return {hero_title:"TAMILGOAT",hero_subtitle:"Featured",hero_image:"assets/hero.svg"};
      const {data,error} = await c.from("site_settings").select("value").eq("key","theme").maybeSingle();
      if (error || !data) return {hero_title:"TAMILGOAT",hero_subtitle:"Featured",hero_image:"assets/hero.svg"};
      return data.value || {};
    }
  };

  function esc(v){return String(v??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]));}
  window.cardHTML = item => `<article class="card">
    <a href="details.html?id=${encodeURIComponent(item.id)}">
      <div class="poster"><img loading="lazy" src="${esc(item.poster||"assets/poster-1.svg")}" alt="${esc(item.title)}"><span class="rating">★ ${esc(item.rating||"—")}</span></div>
      <div class="card-title">${esc(item.title)}</div><div class="meta">${esc(item.year||"")} · ${esc(item.category||"")}</div>
    </a></article>`;

  async function renderHome(){
    const hero = await TG.theme();
    const hb = document.querySelector(".hero-bg");
    const ha = document.querySelector(".hero-art");
    if(hb && hero.accent) document.documentElement.style.setProperty("--accent",hero.accent);
    if(ha && hero.hero_image) ha.style.backgroundImage=`url("${hero.hero_image}")`;
    const title=document.querySelector("[data-hero-title]"); if(title) title.textContent=hero.hero_title||"TAMILGOAT";
    const sub=document.querySelector("[data-hero-subtitle]"); if(sub) sub.textContent=hero.hero_subtitle||"Featured";
    const items=await TG.catalog();
    const featured=items.filter(x=>x.featured!==false).slice(0,5);
    const latest=items.slice(0,5);
    const f=document.querySelector("#featured"); if(f) f.innerHTML=featured.length?featured.map(cardHTML).join(""):`<div class="empty">No catalog items yet.</div>`;
    const l=document.querySelector("#latest"); if(l) l.innerHTML=latest.length?latest.map(cardHTML).join(""):`<div class="empty">No catalog items yet.</div>`;
  }

  async function renderSearch(){
    const q=new URLSearchParams(location.search).get("q")?.trim().toLowerCase()||"";
    const out=document.querySelector("#results"); if(!out)return;
    const items=await TG.catalog();
    const found=items.filter(x=>[x.title,x.category,x.description].join(" ").toLowerCase().includes(q));
    document.querySelector("[data-query]")?.replaceChildren(document.createTextNode(q));
    out.innerHTML=found.length?found.map(cardHTML).join(""):`<div class="empty">No titles found for “${esc(q)}”.</div>`;
  }

  async function renderCategory(){
    const q=new URLSearchParams(location.search).get("name")||"";
    const items=(await TG.catalog()).filter(x=>(x.category||"").toLowerCase()===q.toLowerCase());
    document.querySelector("[data-category]")?.replaceChildren(document.createTextNode(q));
    const out=document.querySelector("#results"); if(out) out.innerHTML=items.length?items.map(cardHTML).join(""):`<div class="empty">No titles in this category yet.</div>`;
  }

  async function renderDetails(){
    const id=new URLSearchParams(location.search).get("id"); if(!id)return;
    const item=(await TG.catalog()).find(x=>String(x.id)===String(id));
    const out=document.querySelector("#detail"); if(!out)return;
    if(!item){out.innerHTML=`<div class="empty">Title not found.</div>`;return;}
    out.innerHTML=`<div class="detail"><div class="poster"><img src="${esc(item.poster)}" alt="${esc(item.title)}"></div><div>
      <div class="eyebrow">${esc(item.category)}</div><h1>${esc(item.title)}</h1>
      <div class="meta">${esc(item.year)} · ★ ${esc(item.rating)}</div>
      <div class="chips"><span class="chip">${esc(item.category)}</span><span class="chip">${esc(item.year)}</span></div>
      <p>${esc(item.description||"No description yet.")}</p>
      ${item.watch_url?`<a class="btn btn-danger" href="${esc(item.watch_url)}" target="_blank" rel="noopener">Watch</a>`:""}
    </div></div>`;
  }

  function wire(){
    const menu=document.querySelector(".menu-btn"), drawer=document.querySelector(".drawer"), back=document.querySelector(".drawer-backdrop");
    const toggle=()=>{drawer?.classList.toggle("open");back?.classList.toggle("open")};
    menu?.addEventListener("click",toggle);back?.addEventListener("click",toggle);
    document.querySelector("#searchForm")?.addEventListener("submit",e=>{e.preventDefault();const q=document.querySelector("#searchInput").value.trim();if(q)location.href=`search.html?q=${encodeURIComponent(q)}`});
  }
  document.addEventListener("DOMContentLoaded",async()=>{
    wire();
    if(document.body.dataset.page==="home") await renderHome();
    if(document.body.dataset.page==="search") await renderSearch();
    if(document.body.dataset.page==="category") await renderCategory();
    if(document.body.dataset.page==="details") await renderDetails();
  });
})();