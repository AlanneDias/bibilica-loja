(()=>{const p=window.BIBILICA_PRODUTO;if(!p)return;
const PLANILHA='https://docs.google.com/spreadsheets/d/15rKAmNW9eVoZFP7FPq0yqrk7gFxDkbXJLgwvCbtaqow/gviz/tq?tqx=out:csv&gid=1015473785';
const ev=(n,extra={})=>window.gtag?.('event',n,{currency:'BRL',items:[{item_id:p.id,item_name:p.nome,price:p.preco}],...extra});ev('view_item',{value:p.preco});
const brl=v=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const norm=t=>String(t).trim().toLowerCase().replace(/\s+/g,' ');
document.querySelectorAll('[data-foto]').forEach(b=>b.addEventListener('click',()=>document.getElementById('principal').src=b.dataset.foto));
const size=document.getElementById('tamanho'),whats=document.getElementById('whats'),disp=document.getElementById('disponibilidade'),fb=document.getElementById('feedback');
let estoque=p.estoque||{};
const qtd=t=>{const k=Object.keys(estoque).find(x=>norm(x)===norm(t));return k===undefined?0:estoque[k];};
function pintar(){
  const livres=p.tamanhos.filter(t=>qtd(t)>0);
  [...size.options].forEach(o=>{if(!o.value&&!o.textContent.trim())return;const t=o.value||o.textContent;if(!o.value&&o.index===0)return;const ok=qtd(t)>0;o.disabled=!ok;o.value=t;o.textContent=ok?t:t+' – esgotado';});
  if(disp){const unico=livres.length===1&&norm(livres[0])==='único';disp.textContent=livres.length?'Em estoque'+(unico?'':': '+livres.join(', ')):'Esgotado no momento';}
  if(!livres.length){whats.textContent='Avisar quando chegar';}
  atualizarLink();
}
function atualizarLink(){
  const t=size.value,livres=p.tamanhos.filter(x=>qtd(x)>0);
  const msg=livres.length?('Olá! Quero comprar o '+p.nome+' ('+p.id+')'+(t?' no tamanho '+t:'')+' – '+brl(p.preco)+' no cartão ou '+brl(Math.round(p.preco*95)/100)+' no Pix.'):('Olá! Gostaria de ser avisada quando o '+p.nome+' ('+p.id+') voltar.');
  whats.href='https://wa.me/5583988325972?text='+encodeURIComponent(msg);
}
size.addEventListener('change',()=>{if(fb)fb.textContent='';atualizarLink();});
whats.addEventListener('click',e=>{const livres=p.tamanhos.filter(x=>qtd(x)>0);if(livres.length&&livres.length>1&&!size.value){e.preventDefault();if(fb)fb.textContent='Escolha um tamanho para continuar.';size.focus();return;}ev('whatsapp_intent',{value:p.preco,item_variant:size.value||'não selecionado'});});
if(size.options.length&&p.tamanhos.filter(x=>qtd(x)>0).length===1)size.value=p.tamanhos.find(x=>qtd(x)>0);
pintar();
function lerCSV(txt){const L=[];let c='',l=[],q=false;for(let i=0;i<txt.length;i++){const ch=txt[i];if(q){if(ch==='"'&&txt[i+1]==='"'){c+='"';i++;}else if(ch==='"')q=false;else c+=ch;}else if(ch==='"')q=true;else if(ch===','){l.push(c);c='';}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&txt[i+1]==='\n')i++;l.push(c);L.push(l);l=[];c='';}else c+=ch;}if(c||l.length){l.push(c);L.push(l);}return L;}
fetch(PLANILHA+'&t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.text():Promise.reject()).then(txt=>{const [h,...rows]=lerCSV(txt);const col=n=>h.findIndex(x=>norm(x).startsWith(n));const cR=col('ref'),cT=col('tamanho'),cQ=col('quantidade');if(cR<0||cT<0||cQ<0)return;const novo={};let achou=false;rows.forEach(r=>{if((r[cR]||'').trim().toUpperCase()!==p.id)return;achou=true;novo[(r[cT]||'').trim()]=Math.max(parseInt(r[cQ],10)||0,0);});if(achou){estoque=novo;const sel=size.value;pintar();if(sel&&qtd(sel)>0)size.value=sel;else size.value='';atualizarLink();}}).catch(()=>{});
document.getElementById('share').addEventListener('click',async()=>{try{if(navigator.share)await navigator.share({title:p.nome,url:p.url});else{await navigator.clipboard.writeText(p.url);fb.textContent='Link copiado.';}ev('share',{content_type:'product',item_id:p.id});}catch(e){if(e.name!=='AbortError')fb.textContent=p.url;}});
})();
