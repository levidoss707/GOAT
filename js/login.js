(() => {
  const cfg=window.APP_CONFIG||{};
  const configured=!!(cfg.SUPABASE_URL&&cfg.SUPABASE_ANON_KEY&&!cfg.SUPABASE_URL.includes("YOUR-PROJECT")&&!cfg.SUPABASE_ANON_KEY.includes("YOUR_SUPABASE"));
  document.addEventListener("DOMContentLoaded",()=>{
    const form=document.querySelector("#loginForm"), msg=document.querySelector("#msg");
    if(!configured){msg.textContent="Supabase is not configured yet. Copy config.example.js to config.js and add your project URL + anon key.";return;}
    if(!window.supabase){msg.textContent="Supabase library failed to load.";return;}
    const sb=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY);
    sb.auth.getSession().then(({data})=>{if(data.session)location.replace("admin.html");});
    form.addEventListener("submit",async e=>{
      e.preventDefault();msg.textContent="Signing in…";
      const email=document.querySelector("#email").value.trim(), password=document.querySelector("#password").value;
      const {error}=await sb.auth.signInWithPassword({email,password});
      if(error){msg.textContent=error.message;return;}
      location.replace("admin.html");
    });
  });
})();