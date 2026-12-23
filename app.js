'use strict'
const $=i=>document.getElementById(i),E=EXEMPLOS,calmo=matchMedia('(prefers-reduced-motion:reduce)').matches
const h=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')
const falta=s=>h(s).replace(/\[[^\]]+\]/g,'<mark>$&</mark>')
const toca=v=>{const p=v.play();if(p)p.catch(()=>{})}
const espera=ms=>new Promise(r=>setTimeout(r,ms))
const PECAS=[['m','Mensagem'],['i','Carrossel'],['p','Página'],['v','Vídeo'],['d','Plano da semana']]
let x=E.find(e=>e.id==='aula')||E[0]

/* Abertura: as peças giram em volta do Pontinho. */
const giro=$('giro'),ponto=$('ponto'),pupilas=$('pupilas'),RX=.385,RY=.29,INCL=-.2
const arco=(a,b)=>{const p=[];for(let i=0;i<=48;i++){const t=a+(b-a)*i/48,u=Math.cos(t)*RX*1000,v=Math.sin(t)*RY*1000;p.push((u*Math.cos(INCL)-v*Math.sin(INCL)).toFixed(1)+' '+(u*Math.sin(INCL)+v*Math.cos(INCL)).toFixed(1))}return 'M'+p.join('L')}
document.querySelector('.anel.tras path').setAttribute('d',arco(Math.PI,2*Math.PI))
document.querySelector('.anel.frente path').setAttribute('d',arco(0,Math.PI))
const conteudo={
 m:e=>`<span aria-hidden="true">${falta(e.mensagem)}</span>`,
 i:e=>`<img src="ex/${e.id}-1.webp" alt="" width="540" height="675">`,
 p:e=>`<img src="ex/${e.id}-pagina.webp" alt="" width="720" height="${e.h}">`,
 v:e=>`<video src="v/${e.video}-mini.mp4" poster="v/${e.video}.webp" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>`,
 d:e=>`<span aria-hidden="true"><b>Próximos 7 dias</b>${h(e.dias[0])}</span>`}
const pecas=PECAS.map(([t,nome],i)=>{const b=document.createElement('button');b.type='button';b.className='peca '+t;b.setAttribute('aria-label','Abrir: '+nome)
 b.onclick=()=>{abrir(t);$('mesa').scrollIntoView({behavior:calmo?'auto':'smooth'})};giro.insertBefore(b,giro.querySelector('.frente'));return {t,b,i,saiu:0,alvo:0}})
let ang=1.2,visivel=true,parado=calmo,sobre=false,olho=[0,0],mira=[0,0],largura=0,altura=0,rodada=0,antes=0
const medir=()=>{largura=giro.clientWidth;altura=giro.clientHeight};medir();new ResizeObserver(()=>{medir();desenhar()}).observe(giro)
function desenhar(){
 for(const p of pecas){
  const t=ang+p.i*2*Math.PI/pecas.length,c=Math.cos(t),s=Math.sin(t),r=p.saiu,u=c*RX*largura,v=s*RY*largura
  const px=(u*Math.cos(INCL)-v*Math.sin(INCL))*r,py=(u*Math.sin(INCL)+v*Math.cos(INCL))*r,k=(.8+.24*s)*(.12+.88*r)
  p.b.style.transform=`translate(-50%,-50%) translate(${px.toFixed(1)}px,${py.toFixed(1)}px) rotate(${(c*5).toFixed(2)}deg) scale(${k.toFixed(3)})`
  p.b.style.zIndex=s>-.5?Math.round(36+s*8):Math.round(10+s*8)
  p.b.style.visibility=r<.03?'hidden':'visible'
 }
 pupilas.setAttribute('transform',`translate(${olho[0].toFixed(2)} ${olho[1].toFixed(2)})`)
}
function quadro(agora){
 if(!visivel)return
 const dt=Math.min(.05,(agora-antes)/1000||0);antes=agora
 if(!parado&&!sobre)ang+=dt*.23
 for(const p of pecas)p.saiu+=(p.alvo-p.saiu)*Math.min(1,dt*(p.alvo?5.5:9))
 olho[0]+=(mira[0]-olho[0])*Math.min(1,dt*9);olho[1]+=(mira[1]-olho[1])*Math.min(1,dt*9)
 desenhar();requestAnimationFrame(quadro)
}
const olhar=(dx,dy)=>{const n=Math.hypot(dx,dy)||1,f=Math.min(1,n/120);mira=[dx/n*4.6*f,dy/n*8*f]}
addEventListener('pointermove',e=>{if(!visivel||calmo)return;const r=ponto.getBoundingClientRect();olhar(e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2)},{passive:true})
giro.addEventListener('pointerover',e=>{if(e.pointerType==='mouse')sobre=!!e.target.closest('.peca')});giro.addEventListener('pointerleave',()=>sobre=false)
giro.addEventListener('focusin',e=>{sobre=e.target.matches('.peca:focus-visible')});giro.addEventListener('focusout',()=>sobre=false)
const filmeGiro=()=>giro.querySelector('.peca.v video')
new IntersectionObserver(([e])=>{const era=visivel;visivel=e.isIntersecting;const v=filmeGiro();if(visivel){if(!era&&!calmo){antes=performance.now();requestAnimationFrame(quadro)}if(v&&!parado)toca(v)}else if(v)v.pause()}).observe(giro)
$('parar').onclick=()=>{parado=!parado;pintarParar();const v=filmeGiro();if(v)parado?v.pause():toca(v)}
const pintarParar=()=>{$('parar').textContent=parado?'Girar':'Parar o giro';$('parar').setAttribute('aria-pressed',parado)};if(calmo)$('parar').hidden=true
const dizer=(t,anuncia)=>{$('andamento').setAttribute('aria-live',anuncia?'polite':'off');$('andamento').textContent=t}
async function trabalhar(){
 const eu=++rodada,fim=`Cinco peças de exemplo para ${x.nome}. Toque em uma para abrir.`
 const encher=()=>{for(const p of pecas)p.b.innerHTML=conteudo[p.t](x)}
 if(calmo){encher();for(const p of pecas)p.saiu=p.alvo=1;desenhar();dizer(fim,true);return}
 for(const p of pecas)p.alvo=0
 ponto.classList.add('trabalha');dizer('Lendo: “'+x.frase+'”')
 await espera(620);if(eu!==rodada)return
 encher();await espera(500)
 const feito={m:'Mensagem pronta.',i:'Carrossel montado.',p:'Página montada.',v:'Vídeo desenhado.',d:'Plano da semana pronto.'}
 for(const p of pecas){if(eu!==rodada)return;p.alvo=1;dizer(feito[p.t]);if(p.t==='v'&&!parado&&visivel)toca(filmeGiro());const t=ang+p.i*2*Math.PI/5;mira=[Math.cos(t)*4.6,Math.sin(t)*8];await espera(430)}
 if(eu!==rodada)return
 ponto.classList.remove('trabalha');mira=[0,0];dizer(fim,true)
}
ponto.onclick=trabalhar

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
 v.innerHTML=`<div class="cena">${cena[t](x)}</div><div class="rodape"><p aria-live="polite">${recado()}</p><button class="botao" type="button" id="aprovar"></button></div>`
 const b=$('aprovar'),pinta=()=>{b.textContent=ok.has(aba)?'Desfazer aprovação':'Aprovar esta peça';b.toggleAttribute('data-ok',ok.has(aba))};pinta()
 b.onclick=()=>{ok.has(aba)?ok.delete(aba):ok.add(aba);pinta();pintarAbas();v.querySelector('.rodape p').textContent=recado()}
 const l=$('abas'),n=$('aba-'+t);if(l.scrollWidth>l.clientWidth)l.scrollTo({left:n.offsetLeft-l.offsetLeft-24,behavior:calmo?'auto':'smooth'})
 if(entra&&!calmo){void v.offsetWidth;v.classList.add('entra')}}
$('abas').onclick=e=>{const b=e.target.closest('button');if(b)abrir(b.dataset.t)}
$('abas').onkeydown=e=>{const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();const i=(PECAS.findIndex(p=>p[0]===aba)+d+5)%5;abrir(PECAS[i][0]);$('aba-'+aba).focus()}

/* Escolha do negócio. */
$('negocio').innerHTML=E.map(e=>`<option value="${e.id}"${e===x?' selected':''}>${h(e.eu)}</option>`).join('')
const trocar=id=>{x=E.find(e=>e.id===id);ok=new Set;$('mesaFrase').textContent='A frase foi: “'+x.frase+'”. '+x.nome.replace(' (exemplo)','')+' é um negócio inventado.';abrir(aba,false);trabalhar()}
$('negocio').onchange=e=>trocar(e.target.value)
trocar(x.id);if(!calmo)requestAnimationFrame(quadro)

/* Gravação do programa: toca quando aparece, e a lista leva ao momento. */
const filme=$('filme'),cel=matchMedia('(max-width:640px)').matches,TEMPOS=cel?[0,8,16,29,33,37]:[0,7,15,26,30,34]
const CENAS=['A frase é escrita','A mensagem sai na hora','Você completa a oferta','Uma peça é aprovada','O preço muda','A aprovação antiga cai'].map((t,i)=>[TEMPOS[i],t])
// No celular, a mesma sequência gravada com a janela estreita, para dar para ler.
if(cel){filme.width=600;filme.height=924;filme.poster='v/programa-cel.webp'}filme.src=cel?'v/programa-cel.mp4':'v/programa.mp4'
$('cenas').innerHTML=CENAS.map(([s,t])=>`<li><button type="button" data-s="${s}"><b>0:${String(s).padStart(2,'0')}</b><span>${t}</span></button></li>`).join('')
const marcar=()=>{const n=CENAS.findLastIndex(c=>filme.currentTime>=c[0]-.2);document.querySelectorAll('#cenas button').forEach((b,i)=>i===n?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'))}
filme.ontimeupdate=marcar
$('cenas').onclick=e=>{const b=e.target.closest('button');if(!b)return;const ir=()=>{filme.currentTime=+b.dataset.s+.05;toca(filme)};mexeu=true;if(filme.readyState)ir();else{filme.addEventListener('loadedmetadata',ir,{once:true});filme.preload='auto';filme.load()}}
let mexeu=calmo,peloSite=false;filme.onpause=()=>{if(!peloSite&&!filme.ended&&!filme.seeking)mexeu=true;peloSite=false}
new IntersectionObserver(([e])=>{if(e.isIntersecting){if(!mexeu&&!filme.ended)toca(filme)}else if(!filme.paused){peloSite=true;filme.pause()}},{threshold:.55}).observe(filme)

/* Fita de estilos: só toca o que está na tela. */
const FITA=[['apresentador','Sócio apresentador'],['neon','Neon'],['transforma','Transforma'],['adesivo','Adesivo'],['cidade','Cidade em blocos'],['recorte','Recorte de papel'],['vitrine','Vitrine'],['camera','Câmera solta']]
$('fita').innerHTML=FITA.map(([i,n])=>`<figure><div class="quadro"><img src="v/${i}.webp" alt="Quadro do estilo ${n}" width="480" height="853" loading="lazy"><video muted loop playsinline preload="none" data-src="v/${i}-mini.mp4" aria-hidden="true" tabindex="-1"></video></div><figcaption>${n}</figcaption></figure>`).join('')
if(!calmo){const o=new IntersectionObserver(es=>es.forEach(({target:v,isIntersecting:s})=>{if(s){if(!v.src){v.src=v.dataset.src;v.onplaying=()=>v.classList.add('toca')}toca(v)}else v.pause()}),{threshold:.35});document.querySelectorAll('#fita video').forEach(v=>o.observe(v))}

/* Preço: os mesmos três textos que o programa monta. */
const moeda=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'}),trio={
 WhatsApp:v=>`Oi! Ofereço Aula particular de matemática para alunos do ensino médio. Uma aula de 1 hora, que começa pela sua dúvida. Valor: ${v}. Quer que eu te mande os detalhes?`,
 Post:v=>`Aula particular de matemática\n\nPara alunos do ensino médio.\nUma aula de 1 hora, que começa pela sua dúvida. Valor: ${v}.\n\nQuer que eu te mande os detalhes?`,
 Página:v=>`Aula particular de matemática\nUma aula de 1 hora, que começa pela sua dúvida.\n\nPara quem\nalunos do ensino médio\n\nValor: ${v}.\n\nQuer que eu te mande os detalhes?`}
let aprovadas=true
$('trio').innerHTML=Object.keys(trio).map(k=>`<article><h3>${k}</h3><span class="selo">Aprovada</span><p></p></article>`).join('')
function pintarTrio(){const v=moeda(+$('valor').value);$('valorTexto').textContent=v;Object.values(trio).forEach((f,i)=>{const a=$('trio').children[i];a.querySelector('p').innerHTML=h(f('§')).replace('§','<mark>'+v+'</mark>');const s=a.querySelector('.selo');s.classList.toggle('caiu',!aprovadas);s.textContent='Aprovada';s.setAttribute('aria-hidden',!aprovadas);s.style.transitionDelay=aprovadas?'0s':i*.09+'s'})}
$('valor').oninput=()=>{const era=aprovadas;aprovadas=false;pintarTrio();if(era)$('trioDiz').textContent='O preço mudou. As três peças esperam a sua aprovação de novo.'}
$('aprovarTrio').onclick=()=>{aprovadas=true;pintarTrio();$('trioDiz').textContent='Três peças aprovadas com '+$('valorTexto').textContent+'.'}
pintarTrio();$('trioDiz').textContent='As três estão aprovadas com R$ 80,00. Mude o preço e veja.'
