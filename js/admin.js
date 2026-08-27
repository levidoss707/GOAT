(() => {
  const cfg=window.APP_CONFIG||{};
  const configured=!!(cfg.SUPABASE_URL&&cfg.SUPABASE_ANON_KEY&&!cfg.SUPABASE_URL.includes("YOUR-PROJECT")&&!cfg.SUPABASE_ANON_KEY.includes("YOUR_SUPABASE"));
  let sb=null;
  const $=s=>document.querySelector(s);
  function toast(t){const x=$("#toast");if(!x)return;x.textContent=t;x.classList.add("show");setTimeout(()=>x.classList.remove("show"),2500)}
  function esc(v){return String(v??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]));}
  async function init(){
    if(!configured){ $("#setupWarning").hidden=false; return; }
    if(!window.supabase){toast("Supabase library did not load.");return;}
    sb=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY);
    const {data:{session}}=await sb.auth.getSession();
    if(!session){location.replace("admin-login.html");return;}
    const {data:profile,error}=await sb.from("profiles").select("role").eq("id",session.user.id).maybeSingle();
    if(error||!profile||profile.role!=="admin"){await sb.auth.signOut();location.replace("admin-login.html?error=unauthorized");return;}
    $("#adminEmail").textContent=session.user.email||"";
    await loadCatalog(); await loadTheme();
  }
  async function loadCatalog(){
    const {data,error}=await sb.from("catalog").select("*").order("created_at",{ascending:false});
    if(error){toast(error.message);return;}
    $("#catalogRows").innerHTML=(data||[]).map(x=>`<tr><td><img class="thumb" src="${esc(x.poster)}"></td><td>${esc(x.title)}</td><td>${esc(x.category)}</td><td>${esc(x.year)}</td><td>★ ${esc(x.rating)}</td><td><button class="btn btn-dark edit" data-id="${esc(x.id)}">Edit</button> <button class="btn btn-danger del" data-id="${esc(x.id)}">Delete</button></td></tr>`).join("");
    document.querySelectorAll(".del").forEach(b=>b.onclick=async()=>{if(confirm("Delete this title?")){const {error}=await sb.from("catalog").delete().eq("id",b.dataset.id);if(error)toast(error.message);else{toast("Deleted");loadCatalog();}}});
    document.querySelectorAll(".edit").forEach(b=>b.onclick=async()=>{const {data}=await sb.from("catalog").select("*").eq("id",b.dataset.id).single();if(data)fillForm(data)});
  }
  function fillForm(x){for(const k of ["id","title","year","category","rating","poster","description","watch_url","featured"]) {const el=$("#f_"+k);if(el)el.value=x[k]??"";} $("#f_featured").checked=!!x.featured; window.scrollTo({top:0,behavior:"smooth"});}
  async function loadTheme(){
    const {data}=await sb.from("site_settings").select("value").eq("key","theme").maybeSingle();
    const x=data?.value||{}; for(const k of ["hero_title","hero_subtitle","hero_image","accent"]){const el=$("#t_"+k);if(el)el.value=x[k]||"";}
  }
  $("#catalogForm")?.addEventListener("submit",async e=>{
    e.preventDefault(); const id=$("#f_id").value.trim();
    const row={title:$("#f_title").value.trim(),year:Number($("#f_year").value)||null,category:$("#f_category").value.trim(),rating:Number($("#f_rating").value)||null,poster:$("#f_poster").value.trim(),description:$("#f_description").value.trim(),watch_url:$("#f_watch_url").value.trim(),featured:$("#f_featured").checked};
    if(!row.title||!row.poster){toast("Title and poster are required.");return;}
    const r=id?await sb.from("catalog").update(row).eq("id",id):await sb.from("catalog").insert(row);
    if(r.error)toast(r.error.message);else{toast(id?"Updated":"Added");e.target.reset();$("#f_id").value="";loadCatalog();}
  });
  $("#themeForm")?.addEventListener("submit",async e=>{
    e.preventDefault(); const value={hero_title:$("#t_hero_title").value.trim(),hero_subtitle:$("#t_hero_subtitle").value.trim(),hero_image:$("#t_hero_image").value.trim(),accent:$("#t_accent").value.trim()};
    const r=await sb.from("site_settings").upsert({key:"theme",value,updated_at:new Date().toISOString()},{onConflict:"key"});
    if(r.error)toast(r.error.message);else toast("Theme saved.");
  });
  $("#logout")?.addEventListener("click",async()=>{await sb?.auth.signOut();location.replace("admin-login.html");});
  document.addEventListener("DOMContentLoaded",init);
})();