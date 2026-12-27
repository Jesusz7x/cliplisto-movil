(()=>{
 const style=document.createElement('style')
 style.textContent=`
 .networkCard{display:flex;justify-content:space-between;text-align:left;background:linear-gradient(110deg,var(--tint),#181e2b);border:1px solid #ffffff18;padding:15px;border-radius:16px;margin:9px 0;gap:12px}
 .networkCard strong{display:block;font-size:17px;color:white}
 .networkCard small{display:block;font-weight:400;margin-top:4px;color:#d4dae6}
 .networkCard b,.networkPage h1,.networkPage a{color:var(--accent)}
 .networkPage{overflow-wrap:anywhere}
 .networkPage label{display:block;margin:14px 0}
 .networkPage a{display:block;padding:12px 0;text-decoration:none}
 .networkPage h2{font-size:19px}
 .networkPage .go{background:var(--accent);color:#10131c}
 .networkPage summary{font-weight:700;cursor:pointer}
 #videos a{border-top:1px solid #ffffff20;color:white}
 #videos small{display:block;margin-top:6px;color:#b7c6d9}
 `
 document.head.append(style)
 const home=document.querySelector('section'),launcher=document.createElement('div')
 const snapshots=new Map(), cards=new Map()
 launcher.id='overview'
 launcher.innerHTML=`
 <div class="topline"><h1>Estudio</h1><button id="syncAll" class="link"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2 6M20 4v7h-7"/></svg> Actualizar</button></div>
 <div class="insight"><svg class="ribbon" viewBox="0 0 260 132" fill="none" aria-hidden="true"><path d="M0 104C98 135 120 -65 270 30" stroke="hsl(167 92% 74%)" stroke-opacity=".48" stroke-width=".85"/><path d="M0 106C98 131 120 -59 270 33" stroke="hsl(170 92% 74%)" stroke-opacity=".48" stroke-width=".85"/><path d="M0 108C98 127 120 -53 270 36" stroke="hsl(173 92% 74%)" stroke-opacity=".48" stroke-width=".85"/><path d="M0 110C98 123 120 -47 270 39" stroke="hsl(176 92% 74%)" stroke-opacity=".48" stroke-width=".85"/><path d="M0 112C98 119 120 -41 270 42" stroke="hsl(179 92% 74%)" stroke-opacity=".48" stroke-width=".85"/><path d="M0 114C98 115 120 -35 270 45" stroke="hsl(182 92% 74%)" stroke-opacity=".48" stroke-width=".85"/><path d="M0 116C98 111 120 -29 270 48" stroke="hsl(185 92% 74%)" stroke-opacity=".48" stroke-width=".85"/><path d="M0 118C98 107 120 -23 270 51" stroke="hsl(188 92% 74%)" stroke-opacity=".48" stroke-width=".85"/><path d="M0 120C98 103 120 -17 270 54" stroke="hsl(191 92% 74%)" stroke-opacity=".48" stroke-width=".85"/><path d="M0 122C98 99 120 -11 270 57" stroke="hsl(194 92% 74%)" stroke-opacity=".48" stroke-width=".85"/><path d="M0 124C98 95 120 -5 270 60" stroke="hsl(197 92% 74%)" stroke-opacity=".48" stroke-width=".85"/><path d="M0 126C98 91 120 1 270 63" stroke="hsl(200 92% 74%)" stroke-opacity=".48" stroke-width=".85"/><path d="M0 128C98 87 120 7 270 66" stroke="hsl(203 92% 74%)" stroke-opacity=".48" stroke-width=".85"/><path d="M0 130C98 83 120 13 270 69" stroke="hsl(206 92% 74%)" stroke-opacity=".48" stroke-width=".85"/><path d="M0 132C98 79 120 19 270 72" stroke="hsl(209 92% 74%)" stroke-opacity=".48" stroke-width=".85"/><path d="M0 134C98 75 120 25 270 75" stroke="hsl(212 92% 74%)" stroke-opacity=".48" stroke-width=".85"/><path d="M0 136C98 71 120 31 270 78" stroke="hsl(215 92% 74%)" stroke-opacity=".48" stroke-width=".85"/><path d="M0 138C98 67 120 37 270 81" stroke="hsl(218 92% 74%)" stroke-opacity=".48" stroke-width=".85"/><path d="M0 140C98 63 120 43 270 84" stroke="hsl(221 92% 74%)" stroke-opacity=".48" stroke-width=".85"/><path d="M0 142C98 59 120 49 270 87" stroke="hsl(224 92% 74%)" stroke-opacity=".48" stroke-width=".85"/><path d="M0 144C98 55 120 55 270 90" stroke="hsl(227 92% 74%)" stroke-opacity=".48" stroke-width=".85"/><path d="M0 146C98 51 120 61 270 93" stroke="hsl(230 92% 74%)" stroke-opacity=".48" stroke-width=".85"/><path d="M0 148C98 47 120 67 270 96" stroke="hsl(233 92% 74%)" stroke-opacity=".48" stroke-width=".85"/><path d="M0 150C98 43 120 73 270 99" stroke="hsl(236 92% 74%)" stroke-opacity=".48" stroke-width=".85"/><path d="M0 152C98 39 120 79 270 102" stroke="hsl(239 92% 74%)" stroke-opacity=".48" stroke-width=".85"/><path d="M0 154C98 35 120 85 270 105" stroke="hsl(242 92% 74%)" stroke-opacity=".48" stroke-width=".85"/><path d="M0 156C98 31 120 91 270 108" stroke="hsl(245 92% 74%)" stroke-opacity=".48" stroke-width=".85"/><path d="M0 158C98 27 120 97 270 111" stroke="hsl(248 92% 74%)" stroke-opacity=".48" stroke-width=".85"/><path d="M0 160C98 23 120 103 270 114" stroke="hsl(251 92% 74%)" stroke-opacity=".48" stroke-width=".85"/></svg><small>Audiencia total</small><strong id="audience">—</strong>
 <span id="connections">0 de 3 conectadas</span>
 <small>Seguidores y suscriptores · sin deduplicar</small></div>
 <div class="actionsGrid">
 <button class="go" id="commonVideo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v16M4 12h16"/></svg> Crear publicación</button>
 <button id="editQuick"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l4-1L21 6l-4-4L4 15Z M14 5l4 4"/></svg> Editar video</button>
 </div>
 <input type="file" id="commonFile" hidden accept="video/mp4">
 <small role="status" id="commonStatus"></small>
 <h2>Mis redes</h2><div id="accountCards"></div>
 <small id="syncNote" role="status"></small>
 <h2>Herramientas</h2>
 <div class="utilities">
 <button id="quickLink"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 15l6-6M8 10l-3 3a4 4 0 0 0 6 6l3-3M16 14l3-3a4 4 0 0 0-6-6l-3 3"/></svg>Importar</button>
 <button id="quickArt"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h18v16H3zM3 17l6-6 5 5 3-3 4 4M15 8h1"/></svg>Portadas</button>
 <button id="quickAI"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3Q10 11 2 12Q10 13 10 21Q11 13 19 12Q11 11 10 3ZM19 2v6M16 5h6"/></svg>Textos IA</button>
 <button id="quickSub"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h18v14H3zM6 12h3m3 0h6M6 15h7m3 0h2"/></svg>Subtítulos</button>
 </div>
 <div class="panel feedBox"><h2>Publicaciones</h2>
 <select id="feedFilter" aria-label="Filtrar publicaciones"><option value="">Todas las redes</option><option value="youtube">YouTube</option><option value="tiktok">TikTok</option><option value="facebook">Facebook</option></select>
 <div id="socialFeed"></div></div>`
 home.prepend(launcher)
 const number=n=>Number(n).toLocaleString('es-SV')
 const logos={"youtube":"<rect x=\"1\" y=\"4\" width=\"22\" height=\"16\" rx=\"5\" fill=\"#ff394e\"/><path fill=\"white\" d=\"M10 8v8l7-4Z\"/>","facebook":"<circle cx=\"12\" cy=\"12\" r=\"11\" fill=\"#247cff\"/><path fill=\"white\" d=\"M14 23v-9h3l.5-3.6H14V9q0-2 2-2h2V4h-3q-5 0-5 5v1.4H7V14h3v9Z\"/>","tiktok":"<path transform=\"translate(-0.8 -0.7)\" fill=\"#31e4ea\" d=\"M13 2h3q1 5 6 5v3q-4 0-6-2v8a6.5 6.5 0 1 1-7-6.5v3.4A3.1 3.1 0 1 0 13 16Z\"/><path transform=\"translate(0.8 0.7)\" fill=\"#ff2859\" d=\"M13 2h3q1 5 6 5v3q-4 0-6-2v8a6.5 6.5 0 1 1-7-6.5v3.4A3.1 3.1 0 1 0 13 16Z\"/><path transform=\"translate(0 0)\" fill=\"white\" d=\"M13 2h3q1 5 6 5v3q-4 0-6-2v8a6.5 6.5 0 1 1-7-6.5v3.4A3.1 3.1 0 1 0 13 16Z\"/>"}
 $('editQuick').onclick=()=>source?tab(1):$('openPicker').click()
 $('quickLink').onclick=()=>{$('url').scrollIntoView({block:'center'});$('url').focus()}
 function tool(id){
   tab(1)
   if(!source||$('tools').hidden){
     const input=$('file')
     window.quickTool?.abort()
     window.quickTool=new AbortController()
     input.addEventListener('change',()=>{
       if(input.files?.length)v.addEventListener('loadedmetadata',()=>{if(!$('tools').hidden)tool(id)},{once:true})
     },{once:true,capture:true,signal:window.quickTool.signal})
     input.oncancel=()=>window.quickTool.abort()
     input.click()
     return
   }
   const target=$(id),group=target.closest('details')
   if(group)group.open=true
   target.scrollIntoView({block:'center'})
 }
 $('quickArt').onclick=()=>tool('coverTitle')
 $('quickAI').onclick=()=>tool('analyzeAll')
 $('quickSub').onclick=()=>tool('sub')
 const metric=(n,label)=>n==null?'':number(n)+' '+label
 function draw(){
   states()
   let total=0,counts=0,connected=0,rows=[]
   for(const [id,card] of cards){
     const s=snapshots.get(id)
     card.querySelector('small').textContent=s?.label||card.dataset.caption
     const actionLabel=s?.active?'Activo':enabled[id]===false&&id!=='youtube'?'Configurar':'Conectar'
     card.querySelector('b').textContent=actionLabel
     const mirror=$('settings-'+id)
     if(mirror)mirror.querySelector('b').textContent=actionLabel
     if(!s?.active)continue
     connected++
     if(s.count!=null){total+=Number(s.count);counts++}
     if(!$('feedFilter').value||$('feedFilter').value===id)rows.push(...s.rows)
   }
   $('connections').textContent=connected+' de 3 conectadas'
   $('audience').textContent=counts?number(total):'—'
   const feed=$('socialFeed')
   feed.textContent=rows.length?'':connected?'Sin publicaciones para esta selección.':'Conecta una red para ver aquí tus videos y publicaciones.'
   for(const row of rows.sort((a,b)=>b.time-a.time).slice(0,28)){
     const line=document.createElement('button'),label=document.createElement('small'),title=document.createElement('strong')
     line.style.cssText='display:block;background:transparent;text-align:left;border-radius:0;border-bottom:1px solid #ffffff18;padding:14px 0;overflow-wrap:anywhere'
     label.textContent=row.network+' · '+new Date(row.time).toLocaleDateString('es-SV')
     title.textContent=(row.title||'Ver publicación').slice(0,95)
     title.style.cssText='display:block;margin:5px 0'
     line.append(label,title,row.metrics)
     line.onclick=()=>{
       try{
         const url=new URL(row.url)
         if(url.protocol==='https:'&&/(^|\.)(facebook\.com|youtube\.com|tiktok\.com)$/.test(url.hostname)){
           window.open(url.href,'_blank','noopener,noreferrer');return
         }
       }catch{}
       window.openNetwork(row.id)
     }
     feed.append(line)
   }
 }
 const join=(...values)=>values.filter(Boolean).join(' · ')
 let fbRev=0,ttRev=0,tt=null
 async function facebook(){
   const rev=++fbRev
   try{
     const data=await window.pageSummary()
     if(rev!==fbRev)return
     if(!data)snapshots.delete('facebook')
     else snapshots.set('facebook',{active:true,count:data.count,label:join(data.name,metric(data.count,'seguidores'),data.posts?'':'Sin acceso a publicaciones'),
       rows:(data.posts||[]).map(p=>({id:'facebook',network:'Facebook',title:p.message,time:Date.parse(p.created_time),url:p.permalink_url,
         metrics:join(metric(p.reactions?.summary?.total_count,'reacciones'),metric(p.comments?.summary?.total_count,'comentarios'))}))})
   }catch{if(rev===fbRev)snapshots.set('facebook',{label:'Revisar permisos de Meta'})}
   draw()
 }
 window.addEventListener('clip-page',facebook)
 async function tiktok(){
   const rev=++ttRev
   try{
     const result=await window.tiktokRequest('summary')
     if(rev!==ttRev)return
     tt=result
     const u=tt.user,label=join(u.display_name,metric(u.follower_count,'seguidores'),metric(u.likes_count,'Me gusta'),tt.videos?'':'Sin acceso a videos')
     snapshots.set('tiktok',{active:true,count:u.follower_count,label,rows:(tt.videos||[]).map(p=>({
       id:'tiktok',network:'TikTok',title:p.title,url:p.share_url,time:p.create_time*1000,
       metrics:join(metric(p.view_count,'vistas'),metric(p.like_count,'Me gusta'),metric(p.comment_count,'comentarios'))}))})
     $('ttInfo').textContent=label
   }catch(e){
     if(rev!==ttRev)return
     tt=null;snapshots.delete('tiktok');$('ttInfo').textContent=e.message
   }
   $('ttUpload').hidden=!tt?.upload;$('ttLogout').hidden=!window.connections.linked('tiktok')
   draw()
 }
 $('feedFilter').onchange=draw
 $('commonVideo').onclick=()=>$('commonFile').click()
 $('commonFile').onchange=e=>{
   const file=e.target.files[0];e.target.value=''
   if(!file)return
   if(file.type!=='video/mp4')return note('Elige un MP4 compatible con las tres redes.')
   if(!confirm('Preparar '+file.name+' en las tres redes y reemplazar sus borradores actuales. ¿Continuar?'))return
   for(const [id,d] of pages){d.file=file;d.preview();$('asset-'+id).textContent=file.name+' · '+(file.size/1048576).toFixed(1)+' MB'}
   for(const id of ['socialTitle','socialDesc','socialFB','socialTik','kids','when'])$(id).value=''
   $('privacy').value='private'
   for(const d of pages.values())d.updateCount()
   $('commonStatus').textContent=file.name+' · Abre cada tarjeta para editar y enviar. Nada publicado.'
 }
 $('syncAll').onclick=async()=>{
   $('syncAll').disabled=true;$('syncNote').textContent='Consultando las cuentas…'
   try{
     await Promise.allSettled([checkSetup(),facebook(),window.connections.linked('tiktok')?tiktok():null,token?refreshYT():null])
     $('syncNote').textContent='Consulta · '+new Date().toLocaleTimeString('es-SV')+' · Revisa las tarjetas para ver el estado.'
   }finally{$('syncAll').disabled=false}
 }

 const pages=new Map()
 const configs=[
 ['youtube','YouTube','Canal, contenido y rendimiento','#ff8889','#4b232e',`
 <div class="panel">
 <a id="studioLink" href="https://studio.youtube.com/" target="_blank" rel="noreferrer">YouTube Studio ↗</a>
 <button id="channel">Iniciar sesión con YouTube</button>
 <button class="link" id="rememberYT">Mantener YouTube conectado</button>
 <button class="link" id="leaveYT" hidden>Desconectar YouTube de este dispositivo</button><p id="stats"></p>
 <button id="analytics" hidden>Consultar últimos 28 días</button>
 <p role="status" id="report"></p></div>
 <details class="panel"><summary>Comentarios de YouTube</summary>
 <button id="readYT">Ver comentarios recientes</button><p id="commentStatus" role="status"></p><div id="threadYT"></div></details>
 <details class="panel" open><summary>Contenido reciente</summary><p id="videos">Conecta tu canal para ver tus videos.</p>
 <button id="reloadVideos" hidden>Actualizar videos</button></details>`,` <label>Título<input id="socialTitle" maxlength="100"></label>
 <label>Descripción<textarea rows="4" id="socialDesc"></textarea></label>
 <label>Visibilidad<select id="privacy"><option value="private">Privado</option><option value="unlisted">No listado</option><option value="public">Público</option></select></label>
 <label>Público infantil<select id="kids"><option value="">Seleccionar…</option><option value="yes">Creado para niños</option><option value="no">No creado para niños</option></select></label>
 <button class="go" id="uploadYT" disabled>Revisar y subir original</button>
 <progress hidden id="meter" style="width:100%"></progress>
 <p role="status" id="ytMsg"></p><div id="receipt"></div>
`,['ytTitle','ytDesc'],['socialTitle','socialDesc']],
 ['tiktok','TikTok','Video, hashtags y TikTok Studio','#65f1e6','#124044',`
 <div class="panel">
 <button id="ttLogin">Iniciar sesión con TikTok</button>
 <p id="ttInfo" role="status">La conexión se recuerda en este dispositivo.</p>
 <button id="ttReload">Actualizar cuenta</button><button hidden id="ttLogout">Desconectar de este dispositivo</button>
 <a href="https://www.tiktok.com/tiktokstudio" target="_blank" rel="noreferrer">TikTok Studio ↗</a>
 <p>Finaliza la publicación y responde los comentarios desde TikTok Studio.</p></div>`,` <label>Texto y hashtags<textarea rows="4" id="socialTik"></textarea></label>
 <button id="copyTik">Copiar texto</button>
 <button class="go" hidden id="ttUpload">Enviar borrador por API</button><button id="shareTik">Compartir original</button>
 <p id="tikMsg" role="status">Elige TikTok en Compartir y termina la publicación en la app.</p>
 <a href="https://www.tiktok.com/tiktokstudio/upload" target="_blank" rel="noreferrer">Abrir TikTok Studio ↗</a>
`,['ttText'],['socialTik']],
 ['facebook','Facebook','Página, Reels y comentarios','#85baff','#16365c',`
 <div class="panel"><button id="goComments">Gestionar comentarios</button>
 <a href="https://business.facebook.com/latest/insights" target="_blank" rel="noreferrer">Estadísticas en Meta ↗</a></div>`,`
 <label>Texto del Reel<textarea rows="4" id="socialFB"></textarea></label>`,['topic'],['socialFB']]
 ]
 for(const [key,name,caption,color,tint,overview,form,from,to] of configs){
   const page=document.createElement('div'),card=document.createElement('button')
   card.className='networkCard';page.className='networkPage'
   card.style.cssText=page.style.cssText='--accent:'+color+';--tint:'+tint
   card.innerHTML='<i><svg aria-hidden="true" viewBox="0 0 24 24">'+logos[key]+'</svg></i><span><strong>'+name+'</strong><small></small></span><b>›</b>'
   card.dataset.caption=caption
   card.onclick=()=>window.openNetwork(key)
   $('accountCards').append(card);cards.set(key,card)
   const mirror=card.cloneNode(true);mirror.id='settings-'+key
   mirror.querySelector('small').textContent=caption
   mirror.onclick=()=>{window.openNetwork(key);pages.get(key).setup()};$('settingsNetworks').append(mirror)
   page.hidden=true;page.id='page-'+key
   page.innerHTML=`<button class="link" id="back-${key}">← Mis canales</button>
   <h1>${name}</h1>${overview}
   <div class="panel"><h2>${key==='facebook'?'Nuevo Reel':'Subir video'}</h2>
   <p id="asset-${key}">Sin video seleccionado</p>
   <input hidden type="file" accept="video/*" id="file-${key}">
   <button id="pick-${key}">Elegir video</button>
   <button class="link" id="use-${key}">Usar video y textos del editor</button>
   ${form}</div>`
   home.before(page)
   const draft={page,file:null}
   pages.set(key,draft)
   if(key==='facebook'){window.fbDraft=draft;page.append($('metaPublisher'))}
   const paint=()=>{draft.preview();$('asset-'+key).textContent=draft.file.name+' · '+(draft.file.size/1048576).toFixed(1)+' MB'}
   $('back-'+key).onclick=()=>tab(0)
   $('pick-'+key).onclick=()=>$('file-'+key).click()
   $('file-'+key).onchange=e=>{
     const file=e.target.files[0]
     if(!file)return
     draft.file=file;e.target.value='';paint()
     if(key==='youtube'){$('privacy').value='private';$('kids').value=''}
     if(key==='facebook')$('when').value=''
   }
   draft.import=()=>{
     if(!source)return note('Elige un video en el editor primero.')
     if((draft.file||to.some(id=>$(id).value))&&!confirm('¿Reemplazar este borrador con el video y los textos del editor?'))return
     draft.file=source;paint()
     to.forEach((id,i)=>$(id).value=$(from[i]).value);draft.updateCount()
     if(key==='youtube'){$('privacy').value='private';$('kids').value=''}
     if(key==='facebook')$('when').value=''
   }
   $('use-'+key).onclick=draft.import
 }
 // Desktop and mobile share the same controls and user state.
 const studioIcons={
  upload:'M12 16V3M7 8l5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
  link:'M9 15l6-6M8 10l-3 3a4 4 0 0 0 6 6l3-3M16 14l3-3a4 4 0 0 0-6-6l-3 3',
  film:'M4 4h16v16H4zM7 4v16M17 4v16M4 9h3M4 15h3M17 9h3M17 15h3',
  back:'M14 5l-7 7 7 7',arrow:'M5 19 19 5M6 5h13v13'
 }
 const glyph=id=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+studioIcons[id]+'"/></svg>'
 const directories={
   youtube:['Google Cloud','https://console.cloud.google.com/auth/clients','YOUTUBE_CLIENT_ID','YOUTUBE_CLIENT_SECRET','YouTube Data API v3 y YouTube Analytics API. Crea un cliente OAuth de aplicación web.'],
   tiktok:['TikTok for Developers','https://developers.tiktok.com/apps/','TIKTOK_CLIENT_KEY','TIKTOK_CLIENT_SECRET','Activa Login Kit para web, Display API y Content Posting API para enviar borradores.'],
   facebook:['Meta for Developers','https://developers.facebook.com/apps/','META_APP_ID','META_APP_SECRET','Configura Facebook Login para web y los permisos de la página.']
 }
 function decorate(){
   for(const [key,name] of configs){
     const {page}=pages.get(key)
     const [provider,portal,client,secret,help]=directories[key]
     const back=$('back-'+key), heading=page.querySelector('h1'), composer=$('pick-'+key).closest('.panel')
     const overview=page.querySelector('.panel')
     const extras=Array.from(page.querySelectorAll(':scope > details'))
     const banner=document.createElement('div')
     banner.className='brandScene'
     banner.innerHTML=`<div class="orbits" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><div class="brandName"><i><svg viewBox="0 0 24 24">${logos[key]}</svg></i><div><h1>${name}</h1><span id="state-${key}">Sin conectar</span></div></div><div class="signin"></div><div class="response" id="response-${key}" role="status"></div>`
     heading.replaceWith(banner)
     back.innerHTML=glyph('back')+' Mis redes'
     const statusLine=document.createElement('button')
     statusLine.className='link configLink'
     statusLine.hidden=true
     statusLine.id='config-'+key
     statusLine.textContent='Cómo activar esta conexión →'
     statusLine.onclick=()=>pages.get(key).setup()
     banner.querySelector('.response').append(statusLine)
     const sign=banner.querySelector('.signin')
     const primary=key==='youtube'?$('channel'):key==='tiktok'?$('ttLogin'):$('connectMeta')
     sign.append(primary)
     const tabs=document.createElement('div')
     tabs.className='studioTabs';tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Secciones de '+name)
     const activity=document.createElement('div'),account=document.createElement('div')
     activity.className='activity';account.className='account'
     activity.append(overview,...extras)
     if(key==='facebook'){
       const meta=$('metaPublisher')
       composer.append(meta)
       activity.append($('checkPage'),$('posts'));$('checkPage').hidden=true
       account.append($('disconnect'),$('dropPage'))
       banner.querySelector('.response').append($('feedback'))
     }else if(key==='tiktok'){
       account.append($('ttLogout'))
       banner.querySelector('.response').append($('ttInfo'))
       $('ttInfo').textContent=''
       $('ttReload').hidden=true
       $('ttUpload').textContent='Enviar borrador a TikTok'
       $('shareTik').textContent='Compartir video'
       $('copyTik').className='quiet'
     }else{
       account.append($('leaveYT'));sign.append($('rememberYT'))
       banner.querySelector('.response').append($('ytMsg'))
       $('rememberYT').textContent='Autorizar acceso duradero'
     }
     const accountHelp=document.createElement('details')
     accountHelp.className='setup panel'
     accountHelp.innerHTML=`<summary>Configuración de ${name}</summary><p>${help}</p><a target="_blank" rel="noreferrer" href="${portal}">Abrir ${provider} ↗</a><label>Dirección de retorno<input readonly value="https://cliplisto-videos-9c2e.onrender.com/oauth/${key}/callback"></label><button>Copiar dirección</button><p>Variables de Render</p><code>${client}</code><code>${secret}</code><a href="https://dashboard.render.com/web/srv-dco47vcipgvc73e8ipng/env" target="_blank" rel="noreferrer">Configurar en Render ↗</a>`
     accountHelp.querySelector('button').onclick=async e=>{
       const input=accountHelp.querySelector('input'),btn=e.currentTarget
       try{await navigator.clipboard.writeText(input.value);btn.textContent='Dirección copiada'}catch{input.select();btn.textContent='Copia el texto seleccionado'}
     }
     const hint=document.createElement('p')
     hint.textContent='El permiso se guarda cifrado en este navegador. Para revocarlo por completo, retira el acceso en '+name+'.'
     account.prepend(hint);account.append(accountHelp)
     banner.after(tabs,composer,activity,account)
     const sections=[composer,activity,account]
     function select(n){
       sections.forEach((el,i)=>{el.hidden=i!==n;tabs.children[i].setAttribute('aria-pressed',String(i===n))})
       if(n!==0)$('preview-'+key).pause()
     }
     for(const [i,label] of ['Publicar','Actividad','Cuenta'].entries()){
       const btn=document.createElement('button')
       btn.textContent=label;btn.onclick=()=>select(i);tabs.append(btn)
     }
     composer.classList.add('compose')
     const picker=$('pick-'+key)
     picker.innerHTML=glyph('upload')+'<span>Elegir video<small>Fotos o archivos del dispositivo</small></span><b>＋</b>'
     const preview=document.createElement('video')
     preview.id='preview-'+key;preview.hidden=true;preview.controls=true;preview.playsInline=true;preview.preload='metadata'
     picker.before(preview)
     const use=$('use-'+key)
     use.innerHTML=glyph('film')+' Traer del editor'
     const title=composer.querySelector('h2')
     title.textContent=key==='facebook'?'Nuevo Reel':key==='tiktok'?'Nuevo borrador':'Nuevo video'
     title.after(use)
     const asset=$('asset-'+key)
     asset.hidden=true;picker.after(asset)
     pages.get(key).preview=()=>{
       if(preview.src)URL.revokeObjectURL(preview.src)
       preview.src=URL.createObjectURL(pages.get(key).file)
       preview.hidden=asset.hidden=false
       picker.querySelector('span').textContent='Cambiar video'
       picker.classList.add('replaceFile')
       select(0)
     }
     const label=composer.querySelector('textarea')
     label.placeholder=key==='youtube'?'Describe el video…':'Escribe el texto y añade hashtags…'
     const count=document.createElement('small')
     count.className='charCount'
     const update=()=>count.textContent=label.value.length+' caracteres'
     label.addEventListener('input',update);label.after(count);update()
     pages.get(key).updateCount=update
     pages.get(key).setup=()=>{select(2);accountHelp.open=true}
     pages.get(key).select=select
     select(0)
   }
 }
 decorate()

 let enabled={}
 function states(){
   for(const [key] of configs){
     const status=$('state-'+key)
     const active=!!snapshots.get(key)?.active
     const absent=enabled[key]===false
     status.dataset.active=String(active)
     status.textContent=active?'Cuenta conectada':absent?(key==='youtube'?'Sesión temporal disponible':'Configuración pendiente'):'Sin conectar'
     $('config-'+key).hidden=!absent||active
     if(key==='facebook'){
       $('checkPage').hidden=$('admin').hidden
       $('connectMeta').disabled=absent
       $('connectMeta').hidden=absent||!$('admin').hidden
     }
     if(key==='tiktok'){
       $('ttLogin').hidden=active||absent
       $('ttReload').hidden=!active
     }
     if(key==='youtube'){
       $('rememberYT').hidden=absent||(active&&window.connections.linked(key))
       $('rememberYT').textContent='Conectar con YouTube'
       $('channel').textContent=active?'Cambiar canal':enabled.youtube?'Usar solo esta sesión':'Iniciar sesión con YouTube'
       $('channel').classList.toggle('secondary',!!enabled.youtube&&!active)
     }
   }
 }
 async function checkSetup(){
   try{enabled=await window.connections.status();draw()}
   catch{ $('syncNote').textContent='No pudimos verificar las conexiones. Pulsa Actualizar para reintentar.' }
 }
 $('ttLogin').onclick=async()=>{
   try{await window.connections.start('tiktok')}catch(e){$('ttInfo').textContent=e.message}
 }
 $('ttReload').onclick=tiktok
 $('ttLogout').onclick=()=>{
   window.connections.drop('tiktok');ttRev++;tt=null;snapshots.delete('tiktok')
   $('ttLogout').hidden=$('ttUpload').hidden=true;$('ttInfo').textContent='Cuenta desconectada de este dispositivo.';draw()
 }
 $('ttUpload').onclick=async()=>{
   const file=pages.get('tiktok').file,msg=$('tikMsg')
   if(!tt?.upload||!file||file.type!=='video/mp4'||file.size>33554432)return msg.textContent='Actualiza la cuenta y elige un MP4 de hasta 32 MiB.'
   if(!confirm('¿Enviar '+file.name+' a la bandeja de '+tt.user.display_name+' por Render? El texto se pega al finalizar en TikTok.'))return
   $('ttUpload').disabled=true;msg.textContent='Enviando el borrador…'
   try{
     await window.tiktokRequest('upload?account='+encodeURIComponent(tt.account),file)
     msg.textContent='Video recibido. Copia el texto y revisa las notificaciones de TikTok para finalizar.'
   }catch(e){msg.textContent=e.message+' Revisa TikTok antes de repetir.'}
   finally{$('ttUpload').disabled=false}
 }
 const shortcuts=document.createElement('div')
 $('saveOriginal').after(shortcuts)
 for(const [key,name] of configs){
   const b=document.createElement('button')
   b.className='link';b.textContent='Preparar en '+name+' →'
   b.onclick=()=>window.openNetwork(key,true);shortcuts.append(b)
 }
 window.closeNetwork=()=>{
   for(const [id,draft] of pages){$('preview-'+id).pause();draft.page.hidden=true}
   if(pages.has(location.hash.slice(1)))history.replaceState(null,'',location.pathname+location.search)
 }
 function show(key){
   v.pause();$('out').pause()
   document.querySelectorAll('section').forEach(s=>s.hidden=true)
   buttons.forEach(b=>b.classList.remove('on'))
   for(const [id,draft] of pages){$('preview-'+id).pause();draft.page.hidden=id!==key}
   pages.get(key).select(0)
   window.scrollTo(0,0)
 }
 window.openNetwork=(key,copy=false)=>{
   if(location.hash!=='#'+key)history.pushState(null,'','#'+key)
   show(key)
   if(copy)pages.get(key).import()
 }
 function route(){
   const key=location.hash.slice(1)
   if(pages.has(key))show(key)
   else tab(key==='comentarios'?4:0)
 }
 window.addEventListener('popstate',route)

 draw()
 if(pages.has(location.hash.slice(1)))route()
  $('goComments').onclick=()=>tab(4)
 $('copyTik').onclick=async()=>{
   try{await navigator.clipboard.writeText($('socialTik').value);$('tikMsg').textContent='Texto copiado. Pégalo en TikTok.'}
   catch{$('socialTik').select();$('tikMsg').textContent='Copia el texto seleccionado.'}
 }
 $('shareTik').onclick=async()=>{
   const file=pages.get("tiktok").file
   if(!file)return $('tikMsg').textContent='Elige un video primero.'
   try{
     if(navigator.canShare?.({files:[file]})){
       await navigator.share({files:[file]})
       $('tikMsg').textContent='Verifica en TikTok si completaste la publicación.'
     }else{
       const a=document.createElement('a')
       a.download=file.name;a.href=URL.createObjectURL(file);a.click()
       setTimeout(()=>URL.revokeObjectURL(a.href),60000)
       $('tikMsg').textContent='Sube el archivo descargado desde TikTok Studio.'
     }
   }catch{$('tikMsg').textContent='No se completó el envío.'}
 }
 let channelId,playlist
 async function queryYT(path,key){
   const r=await fetch(path,{headers:{Authorization:'Bearer '+key}})
   if(!r.ok)throw Error()
   return r.json()
 }
 const api='https://www.googleapis.com/youtube/v3/'

 async function recent(){
   const key=token,list=$('videos')
   list.textContent='Cargando videos…'
   try{
     const data=await queryYT(api+'playlistItems?part=contentDetails&maxResults=8&playlistId='+encodeURIComponent(playlist),key)
     const ids=data.items.map(x=>x.contentDetails.videoId)
     const results=ids.length?await queryYT(api+'videos?part=snippet,statistics,status&id='+encodeURIComponent(ids.join(',')),key):{items:[]}
     if(key!==token)return
     list.textContent=results.items.length?'':'Sin videos disponibles.'
     const summary=snapshots.get('youtube')
     if(summary){
       summary.rows=results.items.map(v=>({id:'youtube',network:'YouTube',time:Date.parse(v.snippet.publishedAt),title:v.snippet.title,
         url:'https://studio.youtube.com/video/'+encodeURIComponent(v.id)+'/edit',
         metrics:join(metric(v.statistics?.viewCount,'vistas'),metric(v.statistics?.likeCount,'Me gusta'),metric(v.statistics?.commentCount,'comentarios'))}))
       draw()
     }
     for(const video of results.items){
       const a=document.createElement('a'),small=document.createElement('small')
       a.textContent=video.snippet.title
       const views=video.statistics?.viewCount
       small.textContent=(views==null?'':number(views)+' vistas · ')+({private:'Privado',unlisted:'No listado',public:'Público'}[video.status.privacyStatus]||'')+' · Editar en Studio ↗'
       a.href='https://studio.youtube.com/video/'+encodeURIComponent(video.id)+'/edit'
       a.target='_blank';a.rel='noreferrer';a.append(small);list.append(a)
     }
   }catch{if(key===token){list.textContent='No se pudo leer el contenido. Renueva la conexión.';const s=snapshots.get('youtube');if(s){s.rows=[];s.label=$('stats').textContent+' · Sin acceso a videos';draw()}}}
 }
 $('reloadVideos').onclick=recent
 $('analytics').onclick=async()=>{
   const out=$('report'),id=channelId
   $('analytics').disabled=true;out.textContent='Consultando YouTube Analytics…'
   try{
     const key=window.connections.linked('youtube')?token:await window.authorizeChannel(true)
     if(!key)throw Error()
     const day=n=>new Date(Date.now()-n*86400000).toISOString().slice(0,10)
     const params=new URLSearchParams({ids:'channel=='+id,startDate:day(28),endDate:day(1),metrics:'views,estimatedMinutesWatched,subscribersGained,subscribersLost'})
     const result=await queryYT('https://youtubeanalytics.googleapis.com/v2/reports?'+params,key)
     if(id!==channelId)return
     const row=result.rows?.[0]
     out.textContent=row?number(row[0])+' vistas · '+number(Math.round(row[1]/60*10)/10)+' h de reproducción · '+number(row[2]-row[3])+' suscriptores netos. Los datos recientes pueden tardar.':'Sin datos para este período.'
   }catch{out.textContent='No se pudo consultar el informe. Revisa el permiso de lectura y YouTube Analytics API.'}
   finally{$('analytics').disabled=false}
 }
 let token,name
 const connect=$('channel'),upload=$('uploadYT'),meter=$('meter')
 const say=t=>$('ytMsg').textContent=t
 async function loadYT(key){
     const res=await fetch('https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics,contentDetails&mine=true',{headers:{Authorization:'Bearer '+key}})
     if(!res.ok)throw Error()
     const ch=(await res.json()).items?.[0]
     if(!ch)return say('Esta cuenta no tiene un canal disponible.')
     token=key;name=ch.snippet.title
     channelId=ch.id;playlist=ch.contentDetails.relatedPlaylists.uploads
     $('studioLink').href='https://studio.youtube.com/channel/'+encodeURIComponent(channelId)
     $('analytics').hidden=$('reloadVideos').hidden=false

     const st=ch.statistics
     $('stats').textContent=name+' · '+(st.hiddenSubscriberCount?'':st.subscriberCount+' suscriptores · ')+st.viewCount+' vistas · '+st.videoCount+' videos'
     snapshots.set('youtube',{active:true,count:st.hiddenSubscriberCount?null:st.subscriberCount,label:$('stats').textContent,rows:[]})
     draw()
     await recent()
     states()
     $('leaveYT').hidden=false

     upload.disabled=false;say(name)

 }
 async function refreshYT(){
   if(connect.disabled||upload.disabled)return
   connect.disabled=upload.disabled=true
   try{await loadYT(token)}catch{token=null;snapshots.set('youtube',{label:'Renueva el acceso de Google'});draw();say('Renueva tu conexión.')}
   finally{connect.disabled=false;upload.disabled=!token}
 }
 connect.onclick=()=>window.connections.linked('youtube')?$('rememberYT').onclick():window.clipStartYouTube()
 window.clipStartYouTube=async(supplied)=>{
   snapshots.delete('youtube');draw()
   connect.disabled=upload.disabled=true
   token=null;channelId=null;$('threadYT').replaceChildren();$('commentStatus').textContent='';$('stats').textContent=$('videos').textContent=$('report').textContent='';$('analytics').hidden=$('reloadVideos').hidden=true;$('studioLink').href='https://studio.youtube.com/'
   try{
     const key=supplied||await window.authorizeChannel()
     if(!key)throw Error()
     await loadYT(key)
   }catch{say('No se pudo conectar. Revisa los permisos de Google y las ventanas emergentes de Safari.')}
   finally{connect.disabled=false}
 }
 upload.onclick=async()=>{
   const file=pages.get("youtube").file,title=$('socialTitle').value.trim(),description=$('socialDesc').value,privacyStatus=$('privacy').value,kids=$('kids').value
   if(!file?.size||!token||!title||!kids)return say('Selecciona el video, completa el título e indica si es para niños.')
   if(!confirm([name,file.name,title,$('privacy').selectedOptions[0].textContent,$('kids').selectedOptions[0].textContent,'¿Subir el original a YouTube?'].join('\n')))return
   upload.disabled=connect.disabled=true
   say('Preparando envío. Mantén abierta la app.')
   try{
     const type=file.type||'application/octet-stream'
     const res=await fetch('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',{
       method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json','X-Upload-Content-Type':type,'X-Upload-Content-Length':String(file.size)},
       body:JSON.stringify({snippet:{title,description},status:{privacyStatus,selfDeclaredMadeForKids:kids==='yes'}})
     })
     if(res.status===401){token=null;return say('Renueva la conexión con YouTube.')}
     if(!res.ok)return say('YouTube rechazó el inicio de carga ('+res.status+'). Revisa los permisos, el texto y la cuota.')
     const url=new URL(res.headers.get('Location'))
     if(url.protocol!=='https:'||!url.hostname.endsWith('.googleapis.com'))throw Error()
     meter.hidden=false;meter.value=0
     const video=await new Promise((resolve,reject)=>{
       const req=new XMLHttpRequest()
       req.open('PUT',url.href);req.responseType='json'
       req.setRequestHeader('Content-Type',type)
       req.upload.onprogress=e=>{meter.value=e.loaded/file.size;say('Enviando '+file.name+' · '+Math.round(meter.value*100)+' %')}
       req.onload=()=>req.status>=200&&req.status<300&&req.response?.id?resolve(req.response):reject()
       req.onerror=req.onabort=reject
       req.send(file)
     })
     const a=document.createElement('a')
     a.textContent=title+' · '+(video.status?.privacyStatus||'revisar visibilidad')
     a.href='https://youtu.be/'+encodeURIComponent(video.id);a.target='_blank';a.rel='noreferrer'
     $('receipt').prepend(a,document.createElement('br'))
     say('YouTube recibió el video. Revisa el procesamiento en Studio.')
   }catch{say('Sin confirmación. Comprueba YouTube Studio antes de repetir.')}
   finally{meter.hidden=true;connect.disabled=false;upload.disabled=!token}
 }
 let refreshTimer
 async function restoreYouTube(){
   clearTimeout(refreshTimer)
   try{
     const data=await window.connections.restore('youtube')
     await window.clipStartYouTube(data.access)
     if(token===data.access&&window.connections.linked('youtube'))refreshTimer=setTimeout(restoreYouTube,Math.max(60000,data.expires*1000-Date.now()-90000))
   }catch(e){$('rememberYT').hidden=false;say(e.message)}
 }
 $('rememberYT').onclick=async()=>{
   try{await window.connections.start('youtube')}catch(e){say(e.message+' Puedes usar Iniciar sesión con YouTube para esta sesión.')}
 }
 $('leaveYT').onclick=()=>{
   window.connections.drop('youtube');clearTimeout(refreshTimer)
   token=channelId=playlist=name=null;snapshots.delete('youtube');draw()
   $('threadYT').replaceChildren();$('receipt').replaceChildren()
   for(const id of ['commentStatus','stats','report','videos'])$(id).textContent=''
   $('leaveYT').hidden=$('analytics').hidden=$('reloadVideos').hidden=true
   $('rememberYT').hidden=false;upload.disabled=true;connect.textContent='Iniciar sesión con YouTube'
   say('Conexión eliminada de este dispositivo. Puedes revocar el permiso en Google.')
 }
 $('readYT').onclick=async()=>{
   const channel=channelId,area=$('threadYT'),status=$('commentStatus')
   if(!channel)return status.textContent='Conecta un canal primero.'
   $('readYT').disabled=true;area.replaceChildren();status.textContent='Cargando…'
   try{
     const key=window.connections.linked('youtube')?token:await window.authorizeChannel(false,true)
     const me=await queryYT(api+'channels?part=id&mine=true',key)
     if(channel!==channelId||!me.items?.some(i=>i.id===channel))throw Error()
     const result=await queryYT(api+'commentThreads?part=snippet&order=time&textFormat=plainText&maxResults=15&allThreadsRelatedToChannelId='+encodeURIComponent(channel),key)
     if(channelId!==channel)return
     status.textContent=result.items.length?'Revisa cada respuesta antes de enviarla.':'Sin comentarios recientes.'
     for(const row of result.items){
       const c=row.snippet.topLevelComment,box=document.createElement('div'),author=document.createElement('strong'),body=document.createElement('p')
       box.className='panel';author.textContent=c.snippet.authorDisplayName;body.textContent=c.snippet.textDisplay
       box.append(author,body);area.append(box)
       if(!row.snippet.canReply)continue
       const input=document.createElement('textarea'),send=document.createElement('button'),msg=document.createElement('small')
       input.placeholder='Tu respuesta';input.maxLength=10000;send.textContent='Responder'
       box.append(input,send,msg)
       send.onclick=async()=>{
         const text=input.value.trim()
         if(!text||channel!==channelId||!confirm('¿Responder desde '+name+' a '+author.textContent+'?\\n'+text))return
         send.disabled=true
         try{
           const r=await fetch(api+'comments?part=snippet',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({snippet:{parentId:c.id,textOriginal:text}})})
           if(!r.ok)throw Error()
           msg.textContent='Respuesta enviada.';input.disabled=true
         }catch{msg.textContent='Sin confirmación. Comprueba YouTube antes de volver a intentarlo.'}
       }
     }
   }catch{status.textContent='Revisa los permisos de comentarios y el canal autorizado.'}
   finally{$('readYT').disabled=false}
 }
 async function reconnect(){
   if(!window.clipAccount||!window.connections)return
   checkSetup()
   const {netBack,linked,restore}=window.connections
   if(netBack)show(netBack)
   if(linked('youtube'))$('leaveYT').hidden=false
   if(linked('facebook'))$('dropPage').hidden=false
   if(linked('tiktok'))$('ttLogout').hidden=false
   if(netBack==='facebook'||linked('facebook'))window.restoreFacebook()
   if(netBack==='youtube'||linked('youtube'))restoreYouTube()
   if(netBack==='tiktok'){
     try{await restore('tiktok')}catch(e){$('ttInfo').textContent=e.message;return}
   }
   if(linked('tiktok'))tiktok()
 }
 window.addEventListener('clip-account',reconnect)
 reconnect()
})()
