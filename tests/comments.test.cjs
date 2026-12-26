const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
class Element {
  constructor(tag='div'){this.tagName=tag;this.children=[];this.dataset={};this.value='';this.textContent='';this.listeners={};this.hidden=false;this.disabled=false;}
  append(...els){this.children.push(...els);}
  replaceChildren(...els){this.children=els;if(this.tagName==='select')this.value=els[0]?.value||'';}
  setAttribute(){}
  addEventListener(event, fn){(this.listeners[event]||=[]).push(fn);}
  async fire(event='click'){if(this['on'+event])await this['on'+event]({target:this});for(const fn of this.listeners[event]||[])await fn({target:this});}
  descendants(){return this.children.flatMap(c=>[c,...c.descendants()]);}
}
const ids=new Map();
const html=fs.readFileSync('index.html','utf8').match(/<section id="cmRoot"[^>]*>[\s\S]*?<\/section>/)?.[0];
assert(html,'Comment manager markup is missing');
for(const match of html.matchAll(/<(\w+)[^>]*\bid="([\w-]+)"[^>]*>/g))ids.set(match[2],new Element(match[1]));
const by=id=>ids.get(id);
by('cmMode').value='facebook';by('cmTone').value='Natural';
const document={getElementById:id=>{assert(ids.has(id),'Missing '+id);return by(id);},createElement:t=>new Element(t),querySelectorAll:()=>by('cmList').descendants().filter(e=>['input','textarea','button'].includes(e.tagName))};
function Option(label,value){const e=new Element('option');e.textContent=label;e.value=value;return e;}
const calls=[],posted=[];let denied=false,approve=false;
const pageId='1549253728270174',postId=pageId+'_100';
async function fetch(url,options){
  const path=new URL(url).pathname;calls.push([options.method,path]);assert.equal(options.headers.Authorization,'Bearer test-token');
  const respond=data=>({ok:!data.error,status:data.error?403:200,json:async()=>data});
  if(path.endsWith('/me'))return respond({id:pageId,name:'Sabías Esto'});
  if(path.endsWith('/me/posts'))return respond({data:[{id:postId,message:'Curiosidades',permalink_url:'https://www.facebook.com/example'}]});
  if(path.endsWith(postId+'/comments')){
    if(denied)return respond({error:{code:10,message:'pages_read_user_content required'}});
    return respond({data:[{id:'100_1',message:'Qué divertido',from:{id:'1',name:'Ana'},can_comment:true,comments:{data:[]}},{id:'100_2',message:'Ya respondido',from:{id:'2'},comments:{data:[{id:'9',from:{id:pageId}}]}},{id:'100_3',message:'Me encantó',from:{id:'3'},comments:{data:[]}}]});
  }
  if(path.endsWith('/comments')&&options.method==='POST'){posted.push([path,options.body.get('message')]);return respond({id:'900'});}
  throw Error('Unexpected route '+path);
}
const c={location:{hash:''},document,Option,URL,URLSearchParams,fetch,console,confirm:()=>approve,navigator:{clipboard:{writeText:async()=>{}}},googleSession:{},gem:async()=>JSON.stringify([{n:1,respuesta:'¡Gracias por comentar!'},{n:2,respuesta:'Nos alegra que te gustara.'}]),tab(){throw Error('Unexpected navigation');}};
vm.createContext(c);vm.runInContext(fs.readFileSync('comments.js','utf8'),c);
(async()=>{
  const cards=()=>by('cmList').children;
  const inputs=()=>by('cmList').descendants().filter(e=>e.tagName==='input');
  const drafts=()=>by('cmList').descendants().filter(e=>e.tagName==='textarea');
  assert.equal(by('cmSend').disabled,true);
  by('cmMode').value='manual';await by('cmMode').fire('change');by('cmManualInput').value='Primer comentario\nSegundo comentario';await by('cmImport').fire();assert.equal(cards().length,2);await by('cmGenerate').fire();assert.equal(drafts()[0].value,'¡Gracias por comentar!');assert(by('cmSend').hidden);assert.equal(posted.length,0);
  by('cmMode').value='facebook';await by('cmMode').fire('change');by('cmToken').value='test-token';await by('cmConnect').fire();assert.equal(by('cmToken').value,'');assert.equal(by('cmPosts').value,postId);assert.equal(by('cmConnected').hidden,false);
  denied=true;await by('cmLoad').fire();assert.match(by('cmStatus').textContent,/pages_read_user_content/);assert.equal(by('cmStatus').dataset.kind,'error');
  denied=false;await by('cmLoad').fire();assert.equal(cards().length,3);assert.equal(inputs()[1].disabled,true);await by('cmSelect').fire();assert.match(by('cmCount').textContent,/2 seleccionados/);await by('cmGenerate').fire();assert.equal(drafts()[0].value,'¡Gracias por comentar!');assert.equal(posted.length,0);
  await by('cmSend').fire();assert.equal(posted.length,0);approve=true;await by('cmSend').fire();assert.equal(posted.length,2);assert.match(by('cmStatus').textContent,/2 respuestas enviadas/);assert(by('cmSend').disabled);
  await by('cmLoad').fire();await by('cmSelect').fire();assert.match(by('cmCount').textContent,/0 seleccionados/);await by('cmDisconnect').fire();assert(by('cmConnected').hidden);assert.equal(cards().length,0);
  console.log('PASS: manual mode, Gemini drafts, page token validation, permission-denied fallback, no posts until confirmation, duplicate protection, disconnect. All external requests mocked.');
})().catch(e=>{console.error(e);process.exitCode=1;});
