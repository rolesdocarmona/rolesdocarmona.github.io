{
let D=window.DADOS.map(([r,c,n,h,d])=>({r,c,n,h,d,v:"",t:"",fv:"",en:"",ep:"",at:"",lk:""}));
const SITE="https://rolesdocarmona.github.io/";
const STATES=[["RR",2,0],["AP",3,0],["AM",1,1],["PA",2,1],["MA",3,1],["CE",4,1],["RN",5,1],["AC",0,2],["RO",1,2],["TO",2,2],["PI",3,2],["PE",4,2],["PB",5,2],["MT",1,3],["GO",2,3],["BA",3,3],["SE",4,3],["AL",5,3],["MS",1,4],["DF",2,4],["MG",3,4],["ES",4,4],["PR",1,5],["SP",2,5],["RJ",3,5],["SC",1,6],["RS",1,7]];
const UFNAME={AC:"Acre",AL:"Alagoas",AP:"Amapá",AM:"Amazonas",BA:"Bahia",CE:"Ceará",DF:"Distrito Federal",ES:"Espírito Santo",GO:"Goiás",MA:"Maranhão",MT:"Mato Grosso",MS:"Mato Grosso do Sul",MG:"Minas Gerais",PA:"Pará",PB:"Paraíba",PR:"Paraná",PE:"Pernambuco",PI:"Piauí",RJ:"Rio de Janeiro",RN:"Rio Grande do Norte",RS:"Rio Grande do Sul",RO:"Rondônia",RR:"Roraima",SC:"Santa Catarina",SP:"São Paulo",SE:"Sergipe",TO:"Tocantins"};
const ALIAS={BH:"MG",POA:"RS",CWB:"PR",BSB:"DF",SSA:"BA"};
const VIBES=[["Carnaval",/carnaval|\bbloco/],["Samba",/samba|pagode/],["Alternativo",/alternativ|independente|fora do circuito|underground/],["Festa & noite",/festa|\bnoite|balada|noturn|\bshows?\b|\bbaile/],["Praia & ilha",/\bilha\b|praia|\bpipa\b|itacare|boipeba|floripa/],["Rolê barato",/acessive|bolso|desconto|gratuit|barato|de graca/],["Gastronomia",/gastronom|sabores|\bbares\b|comida|boteco/],["Agenda cultural",/agenda|cultur|teatro|cinema|musica|\barte\b/]];
const MES={jan:0,fev:1,mar:2,abr:3,mai:4,jun:5,jul:6,ago:7,set:8,out:9,nov:10,dez:11};
const esc=s=>String(s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const norm=s=>String(s).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
const cityName=c=>c.replace(/\s*\(.*\)\s*$/,"");
const slug=s=>norm(cityName(s)).replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const ufOf=c=>{const m=c.match(/\(([A-Za-z]{2,3})\)\s*$/);if(!m)return"";const u=m[1].toUpperCase();return ALIAS[u]||u};
const initials=n=>{const w=n.replace(/[^\p{L}\p{N} ]/gu,"").trim().split(/\s+/).filter(x=>!/^(do|da|de|dos|das|e|em|o|a|que|por)$/i.test(x));return((w[0]||"?")[0]+((w[1]||"")[0]||"")).toUpperCase()};
const dateOf=s=>{const t=norm(s).trim();let m=t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);if(m)return new Date(+(m[3].length==2?"20"+m[3]:m[3]),+m[2]-1,+m[1]);m=t.match(/^([a-z]{3})[a-z]*\.?\s*[\/ -]\s*(\d{2,4})$/);if(m&&m[1]in MES)return new Date(+(m[2].length==2?"20"+m[2]:m[2]),MES[m[1]],1);m=t.match(/^(\d{1,2})\/(\d{4})$/);if(m)return new Date(+m[2],+m[1]-1,1);return null};
const isNew=s=>{const d=dateOf(s);return!!d&&(Date.now()-d.getTime())<45*864e5&&d.getTime()<=Date.now()};
const yes=s=>/^(s|sim|x|yes|y|1|true|verdadeiro)$/i.test(String(s).trim());
const no=s=>/^(n|nao|não|no|0|false|falso)$/i.test(String(s).trim());
const epTag=s=>{const t=String(s).trim();if(!t||/^o ano todo$|^ano todo$/i.test(norm(t)))return"";return t[0].toUpperCase()+t.slice(1)};
const vibesOf=x=>{const own=x.v?x.v.split(/[,;]/).map(s=>s.trim()).filter(Boolean):[];const txt=norm(x.n+" "+x.c+" "+x.d);const auto=VIBES.filter(([,re])=>re.test(txt)).map(([n])=>n);const ep=epTag(x.ep||"");return[...new Set([...own,...auto,...(ep?[ep]:[])])]};
let regs=[],reg="Todas",q="",city="",uf="",vibe="";
const $=id=>document.getElementById(id);
const mapEl=$("map"),regEl=$("regions"),citEl=$("cities"),vibEl=$("vibes"),list=$("list");
const toast=m=>{const t=$("toast");t.textContent=m;t.classList.add("on");clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove("on"),1800)};
const setHash=v=>{try{history.replaceState(null,"",v?"#"+v:location.pathname+location.search)}catch(e){}};
const curHash=()=>city?slug(city):uf?"estado-"+uf.toLowerCase():vibe?"vibe-"+slug(vibe):reg!=="Todas"?slug(reg):"";
const filtered=()=>{const t=norm(q.trim());return D.filter(x=>(reg==="Todas"||x.r===reg)&&(!uf||x.u===uf)&&(!city||x.c===city)&&(!vibe||x.vs.includes(vibe))&&(!t||norm(x.r+" "+x.c+" "+x.n+" "+x.h+" "+x.d+" "+x.vs.join(" ")+" "+x.t).includes(t)))};
const drawMap=()=>{const cnt={};D.forEach(x=>{if(x.u)cnt[x.u]=(cnt[x.u]||0)+1});
mapEl.innerHTML=STATES.map(([s,c,r])=>{const n=cnt[s]||0;return`<button type="button" style="grid-column:${c+1};grid-row:${r+1}" class="${n?"on":""}" ${n?`data-u="${s}"`:"disabled"} aria-pressed="${uf===s}" aria-label="${UFNAME[s]}${n?`, ${n} perfis`:", sem perfis ainda"}">${s}${n?`<small>${n}</small>`:""}</button>`}).join("")};
const drawChips=()=>{
regEl.innerHTML=["Todas",...regs].map(r=>`<button type="button" data-r="${esc(r)}" aria-pressed="${r===reg&&!uf}">${esc(r)}</button>`).join("");
const allV=[...new Set(D.flatMap(x=>x.vs))];const order=VIBES.map(v=>v[0]);allV.sort((a,b)=>(order.indexOf(a)+1||99)-(order.indexOf(b)+1||99));
vibEl.innerHTML=allV.map(v=>`<button type="button" data-v="${esc(v)}" aria-pressed="${v===vibe}">${esc(v)}</button>`).join("");
const showC=reg!=="Todas"||uf||city;
const cs=showC?[...new Set(D.filter(x=>(reg==="Todas"||x.r===reg)&&(!uf||x.u===uf)).map(x=>x.c))]:[];
citEl.innerHTML=cs.length>1||city?[["","Todas as cidades"],...cs.map(c=>[c,cityName(c)])].map(([v,l])=>`<button type="button" data-c="${esc(v)}" aria-pressed="${v===city}">${esc(l)}</button>`).join(""):"";
};
const BADGE="display:inline-block;margin-left:6px;padding:1px 7px;border-radius:999px;font-size:11px;font-weight:700;vertical-align:middle;";
const draw=()=>{
drawMap();drawChips();
const rows=filtered();
const active=reg!=="Todas"||uf||city||vibe||q.trim();
const where=city?" em "+cityName(city):uf?" em "+UFNAME[uf]:reg!=="Todas"?" no "+reg:"";
$("count").textContent=`${rows.length} ${rows.length===1?"perfil":"perfis"}${where}${vibe?" · "+vibe:""}`;
$("clear").hidden=!active;
if(!rows.length){list.innerHTML=`<p class="empty">Nada encontrado com esses filtros. Tenta outra cidade ou limpa os filtros.</p>`;return}
let out="",lr="",lc="";
for(const x of rows){
if(x.r!==lr){out+=`<h2 class="reg"><span class="hl">${esc(x.r)}</span></h2>`;lr=x.r;lc=""}
if(x.c!==lc){const n=rows.filter(y=>y.c===x.c).length,link=SITE+"#"+slug(x.c);
out+=`<div class="cityh"><h3>${esc(x.c)} <span>· ${n} ${n===1?"perfil":"perfis"}</span></h3><div class="share"><a href="https://wa.me/?text=${encodeURIComponent("Rolês em "+cityName(x.c)+" — guia do Rolês do Carmona: "+link)}" target="_blank" rel="noopener">WhatsApp</a><button type="button" data-copy="${esc(link)}">Copiar link</button></div></div>`;lc=x.c}
const bd=(x.fav?`<span style="${BADGE}background:#ec6b93;color:#fff">★ Favorito do Carmona</span>`:"")+(x.nw?`<span style="${BADGE}background:#d8f738;color:#222">Novo</span>`:"");
out+=`<a class="tk${x.r==="Em casa"?" home":""}" href="https://instagram.com/${encodeURIComponent(x.h)}" target="_blank" rel="noopener"${x.fav?' style="box-shadow:0 0 0 2px #ec6b93"':""}><span class="av" aria-hidden="true">${esc(initials(x.n))}</span><div><h4>${esc(x.n)}${bd}</h4><span class="h">@${esc(x.h)}</span>${x.d?`<p>${esc(x.d)}</p>`:""}${x.vs.length?`<div class="tags">${x.vs.map(v=>`<span>${esc(v)}</span>`).join("")}</div>`:""}${x.t?`<div class="tip"><b>Dica do Carmona:</b> ${esc(x.t)}</div>`:""}</div><span class="go"><span>Seguir</span></span></a>`;
if(x.lk){const u=/^https?:\/\//i.test(x.lk)?x.lk:"https://"+x.lk;out+=`<a href="${esc(u)}" target="_blank" rel="noopener" style="display:block;margin:-6px 0 12px 12px;font-size:13px;font-weight:700;color:#d8f738">↗ Mais de ${esc(x.n)} (site, agenda ou grupo)</a>`}
}
list.innerHTML=out;
};
const lucky=()=>{const pool=filtered().filter(x=>x.r!=="Em casa");const src=pool.length?pool:D;const x=src[Math.floor(Math.random()*src.length)];
$("spotin").innerHTML=`<button class="x" type="button" id="spotx" aria-label="Fechar">×</button><div class="k">Rolê sorteado · ${esc(x.c)}</div><h3>${esc(x.n)}</h3><div>@${esc(x.h)}</div>${x.d?`<p>${esc(x.d)}</p>`:""}<div class="row"><a class="btn" href="https://instagram.com/${encodeURIComponent(x.h)}" target="_blank" rel="noopener">Seguir no Insta</a><button class="btn alt" type="button" id="again">Sortear outro</button></div>`;
$("spot").hidden=false;$("spot").scrollIntoView({behavior:"smooth",block:"center"})};
const fromHash=()=>{const h=decodeURIComponent(location.hash.slice(1));if(!h||h==="mapa")return;
city="";uf="";vibe="";reg="Todas";
if(h.startsWith("estado-")){const u=h.slice(7).toUpperCase();if(UFNAME[u])uf=u;return}
if(h.startsWith("vibe-")){const v=[...new Set(D.flatMap(x=>x.vs))].find(v=>slug(v)===h.slice(5));if(v)vibe=v;return}
const c=D.find(x=>slug(x.c)===h);if(c){city=c.c;return}
const r=regs.find(r=>slug(r)===h);if(r)reg=r};
const setData=rows=>{
D=rows.filter(x=>!no(x.at||"")).map((x,i)=>({...x,i,u:ufOf(x.c),vs:vibesOf(x),fav:yes(x.fv||""),nw:isNew(x.en||"")}));
const first={};D.forEach((x,i)=>{if(!(x.c in first))first[x.c]=i});
D.sort((a,b)=>first[a.c]-first[b.c]||(b.fav-a.fav)||a.i-b.i);
regs=[...new Set(D.map(x=>x.r))];
$("nP").textContent=D.length;$("nC").textContent=new Set(D.map(x=>x.c)).size;$("nU").textContent=new Set(D.map(x=>x.u).filter(Boolean)).size;
if(!["Todas",...regs].includes(reg))reg="Todas";if(city&&!D.some(x=>x.c===city))city="";
fromHash();draw();
};
const toList=()=>{const b=document.querySelector(".bar");if(b.getBoundingClientRect().top>2)window.scrollTo({top:b.offsetTop,behavior:"smooth"})};
mapEl.addEventListener("click",e=>{const b=e.target.closest("button[data-u]");if(!b)return;const u=b.dataset.u;uf=uf===u?"":u;city="";reg="Todas";setHash(curHash());draw();toList()});
regEl.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;reg=b.dataset.r;uf="";city="";setHash(curHash());draw()});
citEl.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;city=b.dataset.c;setHash(curHash());draw();toList()});
vibEl.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;vibe=vibe===b.dataset.v?"":b.dataset.v;setHash(curHash());draw()});
$("q").addEventListener("input",e=>{q=e.target.value;draw()});
$("clear").addEventListener("click",()=>{reg="Todas";uf="";city="";vibe="";q="";$("q").value="";setHash("");draw()});
$("lucky").addEventListener("click",lucky);
$("spot").addEventListener("click",e=>{if(e.target.id==="spotx")$("spot").hidden=true;if(e.target.id==="again")lucky()});
list.addEventListener("click",e=>{const b=e.target.closest("button[data-copy]");if(!b)return;e.preventDefault();const t=b.dataset.copy;
(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast("Link copiado")).catch(()=>{window.prompt("Copie o link:",t)})});
window.addEventListener("hashchange",()=>{fromHash();draw()});
setData(D);
const SHEET="1l2T4CY5d5kqvvlEXf2PsFmdVQkbRwiumTgNFxVrm5bo";
const parse=t=>{const out=[];let row=[],f="",qd=false;for(let i=0;i<t.length;i++){const ch=t[i];if(qd){if(ch=='"'){if(t[i+1]=='"'){f+='"';i++}else qd=false}else f+=ch}else if(ch=='"')qd=true;else if(ch==','){row.push(f);f=""}else if(ch=='\n'||ch=='\r'){if(ch=='\r'&&t[i+1]=='\n')i++;row.push(f);out.push(row);row=[];f=""}else f+=ch}if(f||row.length){row.push(f);out.push(row)}return out};
const handle=h=>h.replace(/^@/,"").replace(/^https?:\/\/(www\.)?instagram\.com\//,"").replace(/[\/?].*$/,"");
fetch(`https://docs.google.com/spreadsheets/d/${SHEET}/gviz/tq?tqx=out:csv`,{cache:"no-store"})
.then(r=>r.ok?r.text():Promise.reject())
.then(t=>{const rows=parse(t).slice(1).map(c=>c.map(x=>(x||"").trim())).filter(c=>c[1]&&c[3]).map(([r,c,n,h,d,v,tp,fv,en,ep,at,lk])=>({r:r||"Outros",c,n:n||handle(h),h:handle(h),d:d||"",v:v||"",t:tp||"",fv:fv||"",en:en||"",ep:ep||"",at:at||"",lk:lk||""}));
if(rows.length){setData(rows);$("upd").textContent="Lista atualizada direto da planilha do Carmona"}})
.catch(()=>{});
}

;document.body.appendChild(Object.assign(document.createElement("script"),{src:"mural.js?v=1"}));

;document.body.appendChild(Object.assign(document.createElement("script"),{src:"cupons.js?v=1"}));
