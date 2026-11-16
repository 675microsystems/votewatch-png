const $=i=>document.getElementById(i),n=v=>Number(v).toLocaleString(),tx=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");let team,uid;
async function load(){
 const{data:{session}}=await sb.auth.getSession();if(!session){location.href="auth.html";return}uid=session.user.id;$("who").textContent=session.user.email;
 const{data:mem}=await sb.from("team_members").select("role,teams(id,team_name,status,code,electorate)").eq("user_id",uid).limit(1);
 if(!mem||!mem[0]){$("tn").textContent="No team yet";$("st").innerHTML='<a href="auth.html?m=register"><u>Register as a candidate</u></a> or <a href="auth.html?m=scrut"><u>join a team</u></a>.';return}
 team=mem[0].teams;$("tn").textContent=team.team_name;
 if(team.status!=="approved"){$("st").textContent="Your registration is "+team.status+". Your dashboard opens once an administrator approves your team.";return}
 $("st").textContent="Unofficial tallies from your scrutineers. Not election results.";$("app").hidden=false;
 if(mem[0].role==="leader"){$("cd").hidden=false;$("code").textContent=team.code}
 await refresh()}
async function refresh(){
 const{data,error}=await sb.from("entries").select("*").eq("team_id",team.id).order("created_at",{ascending:false});if(error)return;
 const P={};let my=0,all=0;data.forEach(e=>{const p=P[e.province]||(P[e.province]={m:0,t:0});p.m+=e.my_votes;p.t+=e.total_votes;my+=e.my_votes;all+=e.total_votes});
 $("k1").textContent=n(my);$("k2").textContent=n(all);$("k3").textContent=(all?my/all*100:0).toFixed(1)+"%";$("k4").textContent=n(data.length);
 $("tb").innerHTML=Object.entries(P).sort((a,b)=>b[1].m-a[1].m).map(([k,v])=>`<tr><td><b>${tx(k)}</b></td><td>${n(v.m)}</td><td>${n(v.t)}</td><td>${(v.t?v.m/v.t*100:0).toFixed(1)}%</td><td style="width:90px"><div class="bar"><i style="width:${v.t?v.m/v.t*100:0}%"></i></div></td></tr>`).join("")||'<tr><td colspan="5">No entries yet.</td></tr>';
 $("rc").innerHTML=data.slice(0,15).map(e=>`<tr><td>${new Date(e.created_at).toLocaleString()}</td><td>${tx(e.province)}</td><td>${tx(e.polling_place)}</td><td>${n(e.my_votes)}</td><td>${n(e.total_votes)}</td></tr>`).join("")}
$("f").onsubmit=async e=>{e.preventDefault();const m=$("m");m.className="msg";m.textContent="";
 const{error}=await sb.from("entries").insert({team_id:team.id,province:$("pv").value.trim(),polling_place:$("pp").value.trim(),my_votes:+$("mv").value,total_votes:+$("tv").value});
 if(error){m.className="msg e";m.textContent=/check/.test(error.message)?"Your votes cannot exceed the total voted.":error.message;return}
 m.className="msg s";m.textContent="Saved.";e.target.reset();refresh()};
$("out").onclick=async()=>{await sb.auth.signOut();location.href="index.html"};
load();
