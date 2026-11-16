let mode=new URLSearchParams(location.search).get("m")||"login";
const X={login:"",register:'<label for="nm">Full name</label><input class="in" id="nm" required placeholder="John Smith"><label for="el">Electorate</label><input class="in" id="el" required placeholder="e.g. Moresby North-East">',
scrut:'<label for="tn">Team name</label><input class="in" id="tn" required placeholder="Team Smith"><label for="tc">Team code</label><input class="in" id="tc" required placeholder="Code from your candidate">'};
const T={login:"Sign in",register:"Register as a candidate",scrut:"Join as a scrutineer"};
const $=i=>document.getElementById(i),say=(t,c)=>{$("m").textContent=t;$("m").className="msg "+(c||"")};
function show(){$("t").textContent=T[mode];$("x").innerHTML=X[mode];$("go").textContent=mode==="login"?"Sign in":"Continue";
 document.querySelectorAll(".tabs button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.m===mode));say("")}
document.querySelectorAll(".tabs button").forEach(b=>b.onclick=()=>{mode=b.dataset.m;show()});show();
$("f").onsubmit=async e=>{e.preventDefault();const email=$("em").value.trim(),password=$("pw").value;$("go").disabled=true;say("Working...");
 try{let r=await sb.auth.signInWithPassword({email,password});
  if(r.error&&mode!=="login"){r=await sb.auth.signUp({email,password});if(r.error)throw r.error;
   if(!r.data.session){say("Check your email to confirm your account, then sign in again to finish.","s");return}}
  if(r.error)throw r.error;
  if(mode==="register"){const{error}=await sb.rpc("register_candidate",{p_name:$("nm").value,p_electorate:$("el").value});if(error&&!/duplicate/.test(error.message))throw error}
  if(mode==="scrut"){const{error}=await sb.rpc("join_team",{p_team:$("tn").value,p_code:$("tc").value});if(error)throw error}
  location.href="dashboard.html"}
 catch(err){say(err.message||"Something went wrong","e")}finally{$("go").disabled=false}};
