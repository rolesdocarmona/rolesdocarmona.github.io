{
const SHEET="1l2T4CY5d5kqvvlEXf2PsFmdVQkbRwiumTgNFxVrm5bo";
const TIPOS=[["Vende","#ec6b93","#fff"],["Procura","#d4f53c","#1b1e20"],["Doa","#7ee0b5","#1b1e20"],["Troca","#9fb6ff","#1b1e20"]];
const esc=s=>String(s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const norm=s=>String(s).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().trim();
const parse=t=>{const out=[];let row=[],f="",qd=false;for(let i=0;i<t.length;i++){const ch=t[i];if(qd){if(ch=='"'){if(t[i+1]=='"'){f+='"';i++}else qd=false}else f+=ch}else if(ch=='"')qd=true;else if(ch==','){row.push(f);f=""}else if(ch=='\n'||ch=='\r'){if(ch=='\r'&&t[i+1]=='\n')i++;row.push(f);out.push(row);row=[];f=""}else f+=ch}if(f||row.length){row.push(f);out.push(row)}return out};
const dt=s=>{const m=String(s).trim().match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/);if(!m)return null;const y=m[3]?(m[3].length==2?2000+ +m[3]:+m[3]):new Date().getFullYear();return new Date(y,+m[2]-1,+m[1])};
const tipoOf=s=>{const n=norm(s);const t=TIPOS.find(([k])=>n.startsWith(norm(k).slice(0,4)));return t||["Anúncio","#3c3b5e","#f6f4fb"]};
const css=`#ingressos{padding:34px max(5vw,18px) 10px;max-width:820px;margin:0 auto}#ingressos h2{font:400 28px/1.1 Anton,sans-serif;text-transform:uppercase;margin:0 0 6px}#ingressos .sub{margin:0 0 14px;color:#c3c0d6;font-size:15px}#ingressos .rules{background:#1b1e20;border-left:4px solid #d4f53c;border-radius:10px;padding:10px 14px;font-size:14px;color:#c3c0d6;margin:0 0 14px}#ingressos .rules b{color:#f6f4fb}#ingressos .chips{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}#ingressos .chips button{border:0;border-radius:999px;padding:7px 14px;font:700 14px Archivo,sans-serif;background:#33364a;color:#f6f4fb;cursor:pointer}#ingressos .chips button[aria-pressed=true]{background:#d4f53c;color:#1b1e20}#ingressos .ad{background:#2b2f3a;border-radius:14px;padding:14px 16px;margin:0 0 10px}#ingressos .ad .t{display:inline-block;border-radius:999px;padding:2px 10px;font:700 12px Archivo,sans-serif;text-transform:uppercase;margin-right:8px}#ingressos .ad h4{margin:8px 0 4px;font:400 20px/1.15 Anton,sans-serif;text-transform:uppercase}#ingressos .ad .m{font-size:14px;color:#c3c0d6}#ingressos .ad .o{font-size:14px;margin-top:6px}#ingressos .ad .w{font-size:13px;margin-top:8px;color:#d4f53c;font-weight:700}#ingressos .none{color:#c3c0d6;font-size:15px}`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
const sec=document.createElement("section");sec.id="ingressos";
sec.innerHTML=`<h2><span class="hl">Mural de ingressos</span></h2><p class="sub">Quem vende, procura, troca ou doa ingresso no grupo do Carmona aparece aqui. É só pra conectar as pessoas.</p><div class="rules"><b>O site não vende nada.</b> Combine direto com a pessoa, pelo grupo. Desconfie de preço bom demais e de quem pede pagamento adiantado sem mostrar o ingresso.</div><div class="chips" id="ingchips"></div><div id="inglist"><p class="none">Carregando anúncios…</p></div>`;
const foot=document.querySelector("footer");foot?foot.parentNode.insertBefore(sec,foot):document.body.appendChild(sec);
const cta=document.querySelector(".cta");if(cta){const a=document.createElement("a");a.className="btn ghost";a.href="#ingressos";a.textContent="Ingressos";cta.appendChild(a)}
let ADS=[],tipo="";
const draw=()=>{
const tipos=[...new Set(ADS.map(a=>a.tp[0]))];
document.getElementById("ingchips").innerHTML=tipos.length>1?[["","Todos"],...tipos.map(t=>[t,t])].map(([v,l])=>`<button type="button" data-t="${esc(v)}" aria-pressed="${v===tipo}">${esc(l)}</button>`).join(""):"";
const rows=ADS.filter(a=>!tipo||a.tp[0]===tipo);
document.getElementById("inglist").innerHTML=rows.length?rows.map(a=>`<div class="ad"><span class="t" style="background:${a.tp[1]};color:${a.tp[2]}">${esc(a.tp[0])}</span><span class="m">${esc([a.cidade,a.data?("dia "+a.data):"",a.qtd?(a.qtd+(a.qtd=="1"?" ingresso":" ingressos")):"",a.valor].filter(Boolean).join(" · "))}</span><h4>${esc(a.evento||"Evento a confirmar")}</h4>${a.obs?`<div class="o">${esc(a.obs)}</div>`:""}<div class="w">${a.quem?esc(a.quem)+" postou no grupo":"Postado no grupo"}${a.post?" em "+esc(a.post):""}. Chama no grupo!</div></div>`).join(""):`<p class="none">Nenhum anúncio no momento. Volta mais tarde!</p>`;
};
document.getElementById("ingchips").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;tipo=b.dataset.t;draw()});
fetch(`https://docs.google.com/spreadsheets/d/${SHEET}/gviz/tq?tqx=out:csv&sheet=Ingressos`,{cache:"no-store"})
.then(r=>r.ok?r.text():Promise.reject())
.then(t=>{const hoje=new Date();hoje.setHours(0,0,0,0);
ADS=parse(t).slice(1).map(c=>c.map(x=>(x||"").trim())).filter(c=>c[2]||c[1]).map(([post,tp,evento,data,cidade,qtd,valor,quem,obs,mostra])=>({post,tp:tipoOf(tp),evento,data,cidade,qtd,valor,quem,obs,mostra,d:dt(data)}))
.filter(a=>!/^n/i.test(norm(a.mostra||"")))
.filter(a=>!a.d||a.d>=hoje)
.sort((a,b)=>(a.d?a.d.getTime():9e15)-(b.d?b.d.getTime():9e15));
draw()})
.catch(()=>{document.getElementById("inglist").innerHTML=`<p class="none">Não deu pra carregar o mural agora.</p>`});
}
