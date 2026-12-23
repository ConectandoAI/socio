'use strict'
const $=i=>document.getElementById(i),E=EXEMPLOS,calmo=matchMedia('(prefers-reduced-motion:reduce)').matches
const h=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')
const falta=s=>h(s).replace(/\[[^\]]+\]/g,'<mark>$&</mark>')
const toca=v=>{const p=v.play();if(p)p.catch(()=>{})}
const prende=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),suave=t=>t*t*(3-2*t)
const PECAS=[['m','Mensagem'],['i','Carrossel'],['p','Página'],['v','Vídeo'],['d','Plano da semana']]
let x=E.find(e=>e.id==='bolo')||E[0]

/* Abertura: a cena 3D anda com a rolagem. Os quadros chegam dos mais espaçados para os vizinhos. */
const N=110,DUR=10,palcoAbertura=$('abertura'),tela=$('filme3d'),ctx=tela.getContext('2d',{alpha:false}),deitado=matchMedia('(orientation:landscape)')
let quadros=[],lote=0,feito=-1,suaveT=0
function carregar(){
 const eu=++lote,letra=deitado.matches?'d':'p',passo=navigator.connection?.saveData?4:1,ordem=[];quadros=Array(N).fill(null);feito=-1
 for(const p of [16,8,4,2,1])if(p>=passo)for(let i=0;i<N;i+=p)if(!ordem.includes(i))ordem.push(i)
 if(!ordem.includes(N-1))ordem.splice(1,0,N-1)
 const proximo=()=>{if(eu!==lote||!ordem.length)return;const i=ordem.shift(),im=new Image;im.src=`a/${letra}${String(i).padStart(3,'0')}.webp`
  im.decode().then(()=>{if(eu===lote){quadros[i]=im;feito=-1;pedir()}}).catch(()=>{}).finally(proximo)}
 for(let k=0;k<6;k++)proximo()
}
function achar(i,d){for(let k=i;k>=0&&k<N;k+=d)if(quadros[k])return k;return -1}
function pintarCena(f){
 const a=achar(Math.floor(f),-1),b=achar(Math.ceil(f),1);if(a<0&&b<0)return
 const q=Math.min(devicePixelRatio||1,1.6),W=Math.round(tela.clientWidth*q),H=Math.round(tela.clientHeight*q);if(tela.width!==W||tela.height!==H){tela.width=W;tela.height=H}
 const por=(i,o)=>{const m=quadros[i],k=Math.max(W/m.naturalWidth,H/m.naturalHeight),w=m.naturalWidth*k,l=m.naturalHeight*k;ctx.globalAlpha=o;ctx.drawImage(m,(W-w)/2,(H-l)/2,w,l)}
 por(a<0?b:a,1);if(a>=0&&b>a)por(b,(f-a)/(b-a));ctx.globalAlpha=1
}
const passos=[...document.querySelectorAll('.passo')].map(e=>({e,de:+e.dataset.de,ate:+e.dataset.ate}))
function legendas(t){
 const meio=innerWidth>innerHeight
 for(const {e,de,ate} of passos){const ent=prende((t-de)/.45),sai=prende((ate-t)/.4),o=suave(Math.min(ent,sai)),y=(1-suave(ent))*60-(1-suave(sai))*60,fim=e.classList.contains('fim')
  e.style.opacity=o;e.style.visibility=o>.02?'visible':'hidden';e.style.transform=`translateY(${meio&&!fim?`calc(-50% + ${y.toFixed(1)}px)`:y.toFixed(1)+'px'})`}
 palcoAbertura.style.setProperty('--esc',(1-suave(prende((t-6.4)/1.4))).toFixed(3));$('desce').style.opacity=t<.5?1:0
}

/* Tudo que depende da rolagem passa por um só quadro por vez. */
const equipe=$('equipe'),fila=$('fila'),cartoes=[...fila.querySelectorAll('article')],notebook=$('notebook'),secoes=[...document.querySelectorAll('[data-luz]')].filter(s=>s!==document.body),barra=document.querySelector('.barra'),valor=$('valor')
let pedido=0,ultimoY=scrollY,filaX=0
const pedir=()=>{if(!pedido)pedido=requestAnimationFrame(rolar)}
function rolar(){
 pedido=0;const y=scrollY,vh=innerHeight;let continua=false
 if(!calmo){
  const r=palcoAbertura.getBoundingClientRect()
  if(r.bottom>0){const alvo=prende(-r.top/(r.height-vh)*1.06)*DUR;suaveT+=(alvo-suaveT)*.2;if(Math.abs(alvo-suaveT)>.004)continua=true;else suaveT=alvo
   const f=suaveT/DUR*(N-1);if(Math.abs(f-feito)>.02){pintarCena(f);feito=f}legendas(suaveT)}
  const q=equipe.getBoundingClientRect()
  if(q.top<vh&&q.bottom>0){const alvo=prende(-q.top/(q.height-vh))*Math.max(0,fila.scrollWidth-innerWidth);filaX+=(alvo-filaX)*.22;if(Math.abs(alvo-filaX)>.3)continua=true;else filaX=alvo
   fila.style.transform=`translate3d(${-filaX.toFixed(2)}px,0,0)`;for(const c of cartoes){const m=c.offsetLeft+c.offsetWidth/2-filaX;c.style.setProperty('--v',prende((m-innerWidth/2)/innerWidth,-1,1).toFixed(3))}}
  const n=notebook.parentElement.getBoundingClientRect(),topo=n.top+notebook.offsetTop-notebook.parentElement.offsetTop;if(n.top<vh*1.3&&n.bottom>0)notebook.style.setProperty('--v',suave(prende((vh-topo)/(vh*.75))).toFixed(3))
  const p=valor.getBoundingClientRect();if(p.top<vh&&p.bottom>0)valor.style.fontWeight=Math.round(400+500*suave(prende((vh-p.top)/(vh*.62))))
 }
 const meio=vh*.55,atual=secoes.find(s=>{const r=s.getBoundingClientRect();return r.top<=meio&&r.bottom>meio}),luz=atual?atual.dataset.luz:y<vh?'noite':document.body.dataset.luz
 const usar=palcoAbertura.getBoundingClientRect().bottom>meio?'noite':luz;if(document.body.dataset.luz!==usar)document.body.dataset.luz=usar
 barra.classList.toggle('solta',y>60&&palcoAbertura.getBoundingClientRect().bottom<80);if(Math.abs(y-ultimoY)>6){barra.classList.toggle('some',y>ultimoY&&y>vh*.5&&!barra.contains(document.activeElement));ultimoY=y}
 if(continua)pedir()
}
addEventListener('scroll',pedir,{passive:true});addEventListener('resize',()=>{feito=-1;pedir()})
if(!calmo){carregar();deitado.addEventListener('change',carregar)}

/* Mesa: abrir, ler e aprovar cada peça. */
let aba='m',ok=new Set
$('abas').innerHTML=PECAS.map(([t,n])=>`<button type="button" role="tab" id="aba-${t}" aria-controls="visor" data-t="${t}"><i aria-hidden="true"></i>${n}</button>`).join('')
const cena={
 m:e=>`<div><div class="balao">${falta(e.mensagem)}</div><p class="legenda">${h(e.destino)}. ${/\[/.test(e.mensagem)?'O que está em <mark>amarelo</mark> só você sabe, então ele deixa marcado.':'É uma pergunta, para descobrir se alguém quer antes de você gastar.'}</p></div>`,
 i:e=>`<div class="folhas" tabindex="0" role="region" aria-label="Carrossel. Role para o lado.">${Array.from({length:e.n},(_,i)=>`<img src="ex/${e.id}-${i+1}.webp" width="540" height="675" alt="Imagem ${i+1} de ${e.n} do carrossel de ${h(e.nome)}">`).join('')}</div>`,
 p:e=>`<div class="janela" tabindex="0" role="region" aria-label="Página de ${h(e.nome)}. Role para ver inteira."><img src="ex/${e.id}-pagina.webp" width="720" height="${e.h}" alt="Página de venda de exemplo de ${h(e.nome)}"></div>`,
 v:e=>`<div class="fone"><video src="v/${e.video}.mp4" poster="v/${e.video}.webp" controls playsinline preload="none" aria-label="Vídeo de exemplo, com música e sem voz"></video></div>`,
 d:e=>`<div class="semana"><div><h3>Próximos 7 dias</h3><ol>${e.dias.map(d=>{const [q,...r]=d.replace('régua abaixo','régua').split(': ');return r.length?`<li><b>${h(q)}</b>${h(r.join(': ').replace(/^./,c=>c.toUpperCase()))}</li>`:`<li>${h(d)}</li>`}).join('')}</ol></div><div><h3>A régua para decidir</h3><ul>${e.regua.map(p=>`<li>${h(p)}</li>`).join('')}</ul></div></div>`}
function pintarAbas(){for(const b of $('abas').children){const t=b.dataset.t,sel=t===aba;b.setAttribute('aria-selected',sel);b.tabIndex=sel?0:-1;b.classList.toggle('ok',ok.has(t));b.setAttribute('aria-label',PECAS.find(p=>p[0]===t)[1]+(ok.has(t)?', aprovada':', falta aprovar'))}}
const recado=()=>ok.size===5?'Tudo aprovado, e nada saiu daqui. Quem envia e publica é você.':ok.has(aba)?`Aprovada. ${5-ok.size===1?'Falta 1 peça.':'Faltam '+(5-ok.size)+' peças.'}`:'Leia como se fosse o seu cliente. Dá para mudar o texto antes de aprovar.'
function abrir(t,entra=true){aba=t;pintarAbas();const v=$('visor');v.classList.remove('entra');v.setAttribute('aria-labelledby','aba-'+t)
 v.innerHTML=`<div class="cena">${cena[t](x)}</div><div class="rodape"><p aria-live="polite">${recado()}</p><button class="botao" type="button" id="aprovar"></button></div>${ok.has(t)?'<span class="carimbo" aria-hidden="true">pode</span>':''}`
 const b=$('aprovar'),pinta=()=>{b.textContent=ok.has(aba)?'Desfazer':'Pode';b.toggleAttribute('data-ok',ok.has(aba))};pinta()
 b.onclick=()=>{const tem=ok.has(aba);v.querySelector('.carimbo')?.remove();tem?ok.delete(aba):(ok.add(aba),v.insertAdjacentHTML('beforeend','<span class="carimbo" aria-hidden="true">pode</span>'));pinta();pintarAbas();v.querySelector('.rodape p').textContent=recado()}
 const l=$('abas'),n=$('aba-'+t);if(l.scrollWidth>l.clientWidth)l.scrollTo({left:n.offsetLeft-l.offsetLeft-24,behavior:calmo?'auto':'smooth'})
 if(entra&&!calmo){void v.offsetWidth;v.classList.add('entra')}}
$('abas').onclick=e=>{const b=e.target.closest('button');if(b)abrir(b.dataset.t)}
$('abas').onkeydown=e=>{const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();const i=(PECAS.findIndex(p=>p[0]===aba)+d+5)%5;abrir(PECAS[i][0]);$('aba-'+aba).focus()}

/* Escolha do negócio. */
$('negocio').innerHTML=E.map(e=>`<option value="${e.id}"${e===x?' selected':''}>${h(e.eu)}</option>`).join('')
const trocar=(id,entra)=>{x=E.find(e=>e.id===id);ok=new Set;$('mesaFrase').textContent='E ele devolve cinco peças para '+x.nome.replace(' (exemplo)','')+'. Abra, leia e diga “pode”.';abrir(aba,entra)}
$('negocio').onchange=e=>trocar(e.target.value,true);trocar(x.id,false)

/* As cinco edições do mesmo vídeo: ao trocar, a fala continua do mesmo ponto. */
const ESTILOS=[['cru','Sem edição','Como saiu do celular'],['torre','Torre','A frase cresce em volta de quem fala'],['radar','Radar','O vídeo mede e aponta o que você diz'],['feira','Feira','Cartaz, etiqueta e carimbo'],['janela','Janela','Você sai de dentro da moldura'],['revista','Revista','Página editorial em movimento']]
const pilha=$('pilhaVideo'),tocar=$('tocar');let estilo='torre',vivo=null,comSom=false,vendo=false
$('estilos').innerHTML=ESTILOS.map(([i,n,d])=>`<button type="button" data-e="${i}" aria-pressed="${i===estilo}"><b>${n}</b><span>${d}</span></button>`).join('')
const rotulo=()=>tocar.textContent=vivo&&!vivo.paused&&comSom?'Pausar':'Tocar com som'
// vivo = o que está na tela. Se a pessoa tocar em outro antes de o vídeo chegar, só o último pedido entra.
let chegando=null
function porEstilo(id,anima){
 estilo=id;for(const b of $('estilos').children)b.setAttribute('aria-pressed',b.dataset.e===id)
 if(chegando){chegando.onseeked=chegando.onloadeddata=null;chegando.removeAttribute('src');chegando.load();chegando=null}
 const v=document.createElement('video'),velho=vivo;v.playsInline=true;v.loop=true;v.muted=true;v.poster=velho?'':`v/ed-${id}.webp`;v.preload=vendo||velho?'auto':'none';v.src=`v/ed-${id}.mp4`;v.setAttribute('aria-label','Vídeo da Neide, estilo '+ESTILOS.find(e=>e[0]===id)[1]);v.onplay=v.onpause=rotulo
 const entrar=()=>{chegando=null;vivo=v;v.muted=!comSom;$('aparelho').removeAttribute('aria-busy');if(anima&&!calmo)v.classList.add('novo');pilha.append(v);if(vendo&&(!calmo||comSom))toca(v);if(velho){velho.muted=true;setTimeout(()=>{velho.pause();velho.remove()},anima&&!calmo?720:0)}rotulo()}
 if(!velho)return entrar()
 chegando=v;$('aparelho').setAttribute('aria-busy','true');v.onloadeddata=()=>{v.onloadeddata=null;v.onseeked=()=>{v.onseeked=null;entrar()};v.currentTime=Math.min(velho.currentTime+.15,v.duration-.1)};v.load()
}
porEstilo(estilo,false);$('estilos').onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.e!==estilo){vendo=true;b.scrollIntoView({block:'nearest',inline:'center',behavior:calmo?'auto':'smooth'});porEstilo(b.dataset.e,true)}}
tocar.onclick=()=>{if(!vivo.paused&&comSom){vivo.pause();comSom=false}else{if(!comSom)vivo.currentTime=0;comSom=true;vivo.muted=false;toca(vivo)}rotulo()}
new IntersectionObserver(([e])=>{vendo=e.isIntersecting;if(vendo){if(!calmo)toca(vivo)}else vivo.pause()},{threshold:.3}).observe(pilha)

/* Vídeo de apresentação: ponha o arquivo em v/ e escreva o nome aqui. */
const APRESENTACAO=''
if(APRESENTACAO){$('falo').src='v/'+APRESENTACAO+'.mp4';$('falo').poster='v/'+APRESENTACAO+'.webp';$('apresenta').hidden=false;new IntersectionObserver(([e])=>{if(!e.isIntersecting)$('falo').pause()}).observe($('falo'))}

/* Obra em 3D: a régua é a obra. Ela anda sozinha uma vez e depois obedece à mão. */
const monta=$('monta'),regua=$('regua'),FASES=[[0,'A planta no papel'],[145,'As paredes sobem'],[350,'O telhado'],[530,'As janelas e a pintura'],[630,'O jardim'],[765,'A noite chega']]
const CASAS=[['a','Térrea, areia, porta verde'],['b','Dois andares, branca, com piscina'],['c','Dois andares, terracota, porta azul']]
let naMao=false,somObra=false,alvo=0,indo=false
$('casas').innerHTML=CASAS.map(([i,t])=>`<button type="button" data-i="${i}" aria-pressed="false"><img src="v/casa-${i}.webp" alt="" width="270" height="480" loading="lazy"><span>${t}</span></button>`).join('')
const fase=()=>{const f=FASES.findLast(x=>+regua.value>=x[0])[1];$('fase').textContent=naMao?f:'Arraste para construir';regua.setAttribute('aria-valuetext',f);regua.style.setProperty('--p',regua.value/10+'%')}
const casa=i=>{$('casaFoto').hidden=!i;if(i)$('casaFoto').src=`v/casa-${i}.webp`,$('casaFoto').alt=CASAS.find(c=>c[0]===i)[1];for(const b of $('casas').children)b.setAttribute('aria-pressed',b.dataset.i===i)}
const irPara=()=>{if(indo||!monta.duration)return;indo=true;monta.currentTime=alvo}
monta.onseeked=()=>{indo=false;if(!somObra&&Math.abs(monta.currentTime-alvo)>.05)irPara()}
const paraMontar=()=>{if(somObra||!monta.src){somObra=false;monta.pause();monta.controls=false;monta.muted=true;indo=false;monta.src='v/obra-monta.mp4';monta.preload='auto';monta.load();monta.onloadedmetadata=irPara;$('verObra').textContent='Assistir com som'}}
regua.oninput=()=>{naMao=true;casa();paraMontar();monta.pause();alvo=Math.min(regua.value/1000*(monta.duration||14),(monta.duration||14)-.04);irPara();fase()}
monta.ontimeupdate=()=>{if(!naMao&&!somObra&&monta.duration){regua.value=monta.currentTime/monta.duration*1000;fase()}}
$('casas').onclick=e=>{const b=e.target.closest('button');if(!b)return;naMao=true;if(somObra)paraMontar();monta.pause();casa(b.dataset.i)}
$('verObra').onclick=()=>{casa();naMao=true;if(somObra){monta.currentTime=0}else{somObra=true;monta.onloadedmetadata=null;monta.src='v/filme-obra.mp4';monta.muted=false;monta.controls=true;$('verObra').textContent='Ver do começo'}toca(monta)}
new IntersectionObserver(([e])=>{if(e.isIntersecting){if(!monta.src)paraMontar();if(!naMao&&!calmo)toca(monta)}else monta.pause()},{threshold:.35}).observe(monta)

/* Filmes inteiros: um aberto por vez. */
const FILMES=[['bia','Era pra ser só você?','A equipe que trabalha enquanto a Bia dorme'],['terreno','Você só tem o terreno?','A casa aparece antes de existir'],['pao','De onde veio o pão francês?','Documentário feito só com imagens livres']]
$('sala').innerHTML=FILMES.map(([i,t,d],k)=>`<figure class="${k?'':'abre'}"><video src="v/filme-${i}.mp4" poster="v/filme-${i}.webp" playsinline preload="none" ${k?'':'controls'} aria-label="${t}"></video><button class="cobre" type="button"><b>${t}</b><span>${d}</span></button></figure>`).join('')
$('sala').onclick=e=>{const b=e.target.closest('.cobre');if(!b)return;for(const f of $('sala').children){const v=f.querySelector('video'),eu=f===b.parentElement;f.classList.toggle('abre',eu);v.controls=eu;if(eu){toca(v);v.focus({preventScroll:true})}else v.pause()}}
new IntersectionObserver(([e])=>{if(!e.isIntersecting)$('sala').querySelectorAll('video').forEach(v=>v.pause())}).observe($('sala'))

/* Gravação do programa: toca quando aparece, e a lista leva ao momento. */
const filme=$('filme'),cel=matchMedia('(max-width:640px)').matches,TEMPOS=cel?[0,8,16,29,33,37]:[0,7,15,26,30,34]
const CENAS=['A frase é escrita','A mensagem sai na hora','Você completa a oferta','Uma peça é aprovada','O preço muda','A aprovação antiga cai'].map((t,i)=>[TEMPOS[i],t])
// No celular, a mesma sequência gravada com a janela estreita, para dar para ler.
if(cel){filme.width=600;filme.height=924;filme.poster='v/programa-cel.webp'}filme.src=cel?'v/programa-cel.mp4':'v/programa.mp4'
$('cenas').innerHTML=CENAS.map(([s,t])=>`<li><button type="button" data-s="${s}"><b>0:${String(s).padStart(2,'0')}</b><span>${t}</span></button></li>`).join('')
const marcar=()=>{const n=CENAS.findLastIndex(c=>filme.currentTime>=c[0]-.2);document.querySelectorAll('#cenas button').forEach((b,i)=>i===n?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'))}
filme.ontimeupdate=marcar
$('cenas').onclick=e=>{const b=e.target.closest('button');if(!b)return;const ir=()=>{filme.currentTime=+b.dataset.s+.05;toca(filme)};mexeu=true;const r=filme.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)filme.scrollIntoView({block:'center'});if(filme.readyState)ir();else{filme.addEventListener('loadedmetadata',ir,{once:true});filme.preload='auto';filme.load()}}
let mexeu=calmo,peloSite=false;filme.onpause=()=>{if(!peloSite&&!filme.ended&&!filme.seeking)mexeu=true;peloSite=false}
new IntersectionObserver(([e])=>{if(e.isIntersecting){if(!mexeu&&!filme.ended)toca(filme)}else if(!filme.paused){peloSite=true;filme.pause()}},{threshold:.55}).observe(filme)


pedir()
