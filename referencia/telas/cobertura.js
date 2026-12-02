/*
 * Tela: Cobertura
 * Rota sugerida: /cobertura
 * Status: a confirmar: tela própria?
 * Dados (dados/): telas_referencia
 * Origem: js/app.js, funções de entrada: tabCobertura4
 *
 * Este arquivo é referência de comportamento e conteúdo.
 * Recrie a tela como componente React, seguindo docs/diretrizes_desenvolvimento.md.
 * Não copie a estrutura do protótipo.
 *
 * Dependências (ler em referencia/compartilhado.js):
//   - stepCount (compartilhado.js, linha 202)
//   - G (compartilhado.js, linha 8)
//   - tt (compartilhado.js, linha 8)
//   - F (compartilhado.js, linha 8)
//   - at (compartilhado.js, linha 8)
//   - et (compartilhado.js, linha 8)
//   - I (compartilhado.js, linha 8)
//   - L (compartilhado.js, linha 8)
//   - De (compartilhado.js, linha 8)
//   - X (compartilhado.js, linha 8)
//   - hd4 (compartilhado.js, linha 193)
//   - donut (compartilhado.js, linha 221)
//   - Ge (compartilhado.js, linha 8)
//   - legend4 (compartilhado.js, linha 196)
//   - esc (compartilhado.js, linha 23)
//   - K (compartilhado.js, linha 41)
//   - chaptersOf (compartilhado.js, linha 56)
//   - Fe (compartilhado.js, linha 29)
//   - Ne (compartilhado.js, linha 8)
//   - je (compartilhado.js, linha 8)
//   - R (compartilhado.js, linha 8)
//   - Oe (compartilhado.js, linha 8)
//   - Pe (compartilhado.js, linha 8)
//   - Ke (compartilhado.js, linha 8)
//   - qe (compartilhado.js, linha 8)
//   - Je (compartilhado.js, linha 8)
//   - Ze (compartilhado.js, linha 8)
//   - Ae (compartilhado.js, linha 8)
//   - V (compartilhado.js, linha 8)
//   - Xe (compartilhado.js, linha 8)
//   - ot (compartilhado.js, linha 8)
//   - ke (compartilhado.js, linha 8)
//   - D (compartilhado.js, linha 5)
 * Não incluído: manipuladores de evento e roteamento (render, nav). Implemente as interações pelo comportamento descrito.
 */

// [tabCobertura4] linha original 484
function tabCobertura4(){const c=stepCount(G),t=c.CONFIRMADO+c.INFERIDO+c.PENDENTE;const imgs=Object.values(tt).filter(e=>!!e.image).length+F.filter(f=>f.status==='publicada').length;
const bySys=at.map(e=>({e,c:stepCount(G.filter(p=>p.system===e.id))})).map(x=>({...x,t:x.c.CONFIRMADO+x.c.INFERIDO+x.c.PENDENTE})).filter(x=>x.t).sort((a,b)=>b.t-a.t);const mx=Math.max(...bySys.map(x=>x.t));
const kp=[['Procedimentos',G.length],['Telas observadas',et.length],['Intervalos',I.length],['Capturas publicadas',imgs],['Relações de dados',L.length],['Papéis',De.length],['Gravações',X.length],['Capítulos',X.reduce((a,r)=>a+r.chapters.length,0)]];
return hd4('Inventário','Cobertura do conhecimento','Calculado sobre o catálogo completo. É uma amostragem visual (F-06/F-07) e de fala e tela (F-08), não um registro completo de cliques.')+
`<div class="cv4"><section class="cv-d"><h2>Passos por validação</h2>${donut(c)}<ul class="cv-lg">${[['CONFIRMADO','ok'],['INFERIDO','warn'],['PENDENTE','bad']].map(([k,cl])=>`<li><i class="sw ${cl}"></i><span>${Ge[k]}</span><b>${c[k]}</b><small>${Math.round(c[k]/t*100)}%</small></li>`).join('')}</ul><p class="cap3">${t} passos em ${G.length} procedimentos.</p></section>
<section class="cv-k"><h2>Acervo</h2><dl class="kp4 grid">${kp.map(([l,v])=>`<div><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl></section></div>
<section class="sec4"><div class="sx-sh"><h2>Validação por sistema</h2>${legend4()}</div><ul class="hb4">${bySys.map(x=>`<li><a href="#/caderno?aba=sistemas&sis=${encodeURIComponent(x.e.id)}"><span class="hb-n">${esc(x.e.name)}</span><span class="hb-t"><span class="hb-b" style="width:${x.t/mx*100}%">${[['CONFIRMADO','ok'],['INFERIDO','warn'],['PENDENTE','bad']].map(([k,cl])=>x.c[k]?`<span class="${cl}" style="flex:${x.c[k]}" title="${esc(x.e.name)}: ${x.c[k]} ${Ge[k].toLowerCase()}s"></span>`:'').join('')}</span></span><span class="hb-v">${x.t}</span></a></li>`).join('')}</ul>
<details class="tv4"><summary>Ver como tabela</summary><table><thead><tr><th>Sistema</th><th>Confirmados</th><th>Inferidos</th><th>Pendentes</th><th>Total</th></tr></thead><tbody>${bySys.map(x=>`<tr><th>${esc(x.e.name)}</th><td>${x.c.CONFIRMADO}</td><td>${x.c.INFERIDO}</td><td>${x.c.PENDENTE}</td><td>${x.t}</td></tr>`).join('')}</tbody></table></details></section>
<section class="sec4"><h2>Por gravação</h2><ul class="gr4">${X.map(r=>{const np=G.filter(p=>K(p)===r.id||chaptersOf(p.id).some(x=>x.recording===r.id)).length;return`<li><a href="#/caderno?aba=gravacoes&gravacao=${encodeURIComponent(r.id)}"><span class="lbl3">${esc(r.source)} · ${Fe(r.date)}</span><b>${esc(r.title)}</b><span class="gr-s"><span><b>${np}</b> procedimentos</span><span><b>${r.chapters.length}</b> capítulos</span><span class="b3d ${r.hasTranscript?'ok':'warn'}">${r.hasTranscript?'Com legenda':'Sem legenda'}</span></span></a></li>`}).join('')}</ul></section>
<section class="sec4"><div class="call4 warn"><b>Transcrição falada: ${esc(Ne.status.toLowerCase())}.</b> ${esc(Ne.reason)}<div class="chips4">${je.map(e=>`<span class="chip3 mono3">parte ${String(e.part).padStart(2,'0')} · ${e.start}–${e.end}</span>`).join('')}</div>${Ne.rule?`<p class="cap3">${esc(Ne.rule)}</p>`:''}</div><p class="cap3">As gravações ficam em armazenamento privado e só abrem para usuários autorizados, depois de revisão de segurança (ADR-0039). As capturas publicadas mantêm as ressalvas das ADR-0036 e ADR-0037.</p></section>`}
