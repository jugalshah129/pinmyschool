function safePush(s,t,u){try{history.pushState(s,t,u)}catch(e){try{location.hash=u&&u.indexOf('#')>=0?u.slice(u.indexOf('#')):''}catch(_){}}}
/* PinMySchool app — data lives in data/*.json, fetched at runtime. */
var DATA=[],PRESCHOOLS=[],QUIZ=null,BNAMES={},BRANCH_Q=null,SWITCH_QS=[],QCONSTRAINT={};
function initApp(){
function cleanTierText(v){return String(v==null?'':v)
 .replace(/\s*-\s*FLAGGED strong mainstream\s*(\([^)]*\))?/g,'')
 .replace(/Tier [ABCU]\s*[-—:]\s*/g,'')
 .replace(/\bnot unique\b/g,'not unique')
 .replace(/\bTier A\b/g,'unique')
 .replace(/\bTier [BCU]\b/g,'mainstream')
 .replace(/\s{2,}/g,' ').replace(/\s+([,.;:)])/g,'$1').trim()}
function schoolPedLabel(s){return s.pedagogy_audit.new_tier==='A'?'Unique pedagogy':'Mainstream'}
function schoolPedChip(s){var u=s.pedagogy_audit.new_tier==='A';
 return '<span class="chip '+(u?'ped-uniq':'main')+'">'+(u?'Unique pedagogy':'Mainstream')+'</span>'}
var BOARD={intl:'Cambridge/IB',cbse:'CBSE',icse:'ICSE/CISCE',gseb:'GSEB/State',other:'Other/conflicting'};
var GROUP={top40:'Top 40',additional:'',expansion:'',expansion100:'',expansion300:'','missing-cbse-10':'','missing-cbse-5':'',surat50:'Surat',pune50:'Pune'};
function cityOf(s){return (s&&s.city)||'Ahmedabad'}
var ZONES=['East','West','North','Central','Outskirts'];
function stdZone(z){z=String(z||'').trim();
 if(ZONES.indexOf(z)>=0)return z;
 if(/outskirt|gandhinagar|fringe|periphery/i.test(z))return 'Outskirts';
 if(/^central/i.test(z)||/west\s*\/\s*central|central-west|west-central/i.test(z))return 'Central';
 if(/north-west|south-west|^west/i.test(z))return 'West';
 if(/north-east|^north/i.test(z))return 'North';
 if(/east|south/i.test(z))return 'East';
 return 'Central'}
DATA.forEach(function(s){s.zone=stdZone(s.zone)});
function areaCat(rec){var v=rec.area_elite_score_1_to_10!=null?rec.area_elite_score_1_to_10:rec.area_elite_score;
 if(v==null)return 'Not scored yet';
 if(v>=9)return 'Premium neighbourhood';
 if(v>=7)return 'Established neighbourhood';
 if(v>=5)return 'Growing neighbourhood';
 return 'Value neighbourhood'}
function areaCatChip(rec){return '<span class="chip areacat">'+esc(areaCat(rec))+'</span>'}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var ICONS={
pin:'<path d="M12 21s-7-5.6-7-11a7 7 0 1 1 14 0c0 5.4-7 11-7 11z"/><circle cx="12" cy="10" r="3"/>',
book:'<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
rupee:'<path d="M6 3h12M6 8h12M6 13c6 0 8-2.2 8-5M6 13h3l8.5 8"/>',
star:'<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6L12 16.7 6.6 19.6l1.1-6L3.2 9.4l6.1-.8z"/>',
users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5"/><path d="M16 5.2a3.5 3.5 0 0 1 0 6.1M18.6 15.4c1.6.7 2.6 2.2 3 4.6"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
alert:'<path d="M12 3 2.5 20h19z"/><path d="M12 9.5V14M12 17.2h.01"/>',
arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
insta:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.2 6.8h.01"/>',
bus:'<rect x="4" y="3" width="16" height="14" rx="3"/><path d="M4 11h16M8 21v-4M16 21v-4"/><circle cx="8.5" cy="14" r=".6"/><circle cx="15.5" cy="14" r=".6"/>',
bookmark:'<path d="M6 3h12v18l-6-4.5L6 21z"/>'};
function ico(name,cls){return '<svg class="ico '+(cls||'sm')+'" viewBox="0 0 24 24" aria-hidden="true">'+ICONS[name]+'</svg>'}
function fact(icon,label,value){return '<div class="fact">'+ico(icon)+'<span><span class="fk">'+label+'</span><b>'+value+'</b></span></div>'}
function inr(n){return n==null?'<span class="nv">Not publicly verified</span>':'₹'+Number(n).toLocaleString('en-IN')}
function txt(s){return s?esc(cleanTierText(s)):'<span class="nv">Not publicly verified</span>'}
function rating(s){return s.google_rating==null?'<span class="nv">No rating found</span>':'★ '+Number(s.google_rating).toFixed(2).replace(/0$/,'')+' ('+s.google_review_count+' reviews)'}
function $(id){return document.getElementById(id)}
/* History writes throw in sandboxed iframes (opaque origin). Never let that
   abort navigation: the view switch and scroll must happen regardless. */
function safePushState(url){try{history.pushState(null,'',url)}catch(e){}}
function safeReplaceState(url){try{history.replaceState(null,'',url)}catch(e){}}
function scrollTopNow(){try{window.scrollTo({top:0,left:0,behavior:'instant'})}catch(e){window.scrollTo(0,0)}}
function tagsOf(s){return ((s.profile&&s.profile.tags)||[]).filter(function(t){return !/^tier [abcu]\b/i.test(t)&&!/tier-[abcu]/i.test(t)})}
function normTag(t){return String(t).toLowerCase().replace(/[-_]+/g,' ').replace(/\s+/g,' ').trim()}
/* Admissions 2027-28: status checked on official websites 2026-12-29.
   Raw statuses open/closed group directly; not_yet_announced, no_info,
   no_website and unreachable all group as not_announced (no 2027-28
   notice found on the official website - not the same as closed). */
function admOf(r){return (r&&r.admissions_2027_28)||{}}
function admGroup(r){var s=admOf(r).status;return s==='open'?'open':s==='closed'?'closed':'not_announced'}
var ADM_LABEL={open:'Admissions open 2027–28',closed:'Admissions closed 2027–28',not_announced:'Admissions not announced 2027–28'};
function admChip(r){var g=admGroup(r);return '<span class="chip adm-'+g+'">'+ADM_LABEL[g]+'</span>'}
function admDetailHTML(r){
 var a=admOf(r),g=admGroup(r);
 function row(k,v){return '<tr><th>'+k+'</th><td>'+v+'</td></tr>'}
 var scopeTxt=a.scope==='chain'?'Chain-wide announcement — branch seat availability not stated; confirm with this branch'
  :a.scope==='branch'?'This branch / campus':a.scope==='no_website'?'No official website found to check':null;
 return '<h3>Admissions 2027–28</h3><table>'
 +row('Status 2027–28',admChip(r))
 +row('Classes inviting applications',a.classes?esc(a.classes):(g==='not_announced'?'<span class="nv">No 2027–28 notice found on the official website</span>':'<span class="nv">Not publicly verified</span>'))
 +(a.dates?row('Dates',esc(a.dates)):'')
 +(g==='open'&&a.apply_url?row('Apply','<a href="'+esc(a.apply_url)+'" target="_blank" rel="noopener">Apply / admissions form ↗</a>'):'')
 +(scopeTxt?row('Announcement scope',esc(scopeTxt)):'')
 +(a.evidence?row('What the official website says',esc(a.evidence)):'')
 +row('Source',a.source_url?'<a href="'+esc(a.source_url)+'" target="_blank" rel="noopener">'+esc(a.source_url)+'</a>':'<span class="nv">No official website found</span>')
 +row('Checked',esc(a.checked_date||'2026-12-29')+' (official website)')
 +'</table><p class="small">Status can change as seats fill — confirm with the school before applying.</p>';
}
var filtered=[],places=[],mapHandle=null,mapDead=false,selectedSchool=null,shownCount=24,currentSchool=null,lastScroll=0;
var mode='schools';var nearPos=null;
function distKm(s){if(!nearPos||s.lat==null)return 1e9;var dLa=(s.lat-nearPos.lat)*Math.PI/180,dLo=(s.lng-nearPos.lng)*Math.PI/180;var a=Math.sin(dLa/2)*Math.sin(dLa/2)+Math.cos(nearPos.lat*Math.PI/180)*Math.cos(s.lat*Math.PI/180)*Math.sin(dLo/2)*Math.sin(dLo/2);return 12742*Math.asin(Math.sqrt(a))}
function distLabel(s){if(!nearPos||s.lat==null)return '';var d=distKm(s);return ' · '+(d<1?Math.round(d*1000)+' m':d.toFixed(1)+' km')+' away'}
var PED_RULES=[['Montessori',/montessori/i],['Reggio Emilia',/reggio/i],['Waldorf',/waldorf|steiner/i],['Finnish',/finnish/i],['HighScope',/highscope/i],['Multiple Intelligences',/multiple[ -]intelligence/i],['RIE',/\bRIE\b/],['Nature-based',/nature-based|forest|nature as classroom|nature-rooted/i],['Inclusive',/inclusive|neurodiverse/i],['EYFS',/eyfs/i],['Design thinking',/i can|design-thinking/i],['Play-based',/play-based|playway|play-way|play\/exploration|play experiential|play-centred|play centre|authentic play|play-led|play\/project|play & discovery|play blend/i]];
var FRANCHISE_PED=[[/heureka/i,'EuroKids Heureka'],[/pentemind/i,'Kidzee Pentemind'],[/\bsprout\b/i,'Bachpan SPROUT'],[/intelli-c/i,'FirstCry Intelli-C'],[/\bbloom\b/i,'Little Millennium BLOOM'],[/kiducation/i,'Podar Kiducation'],[/\be4\b/i,'Rangoli E4'],[/3h approach|h3 3h/i,'H3 3H'],[/shemedumax/i,'Shemrock ShemEduMAX'],[/klayedge/i,'KLAY KLAYEdge'],[/ican learning/i,'Kangaroo Kids iCan'],[/joyjumperz/i,'JoyJumperz'],[/acmes/i,'Makoons ACMES'],[/i-cube/i,'Shanti Juniors I-Cube'],[/edumeta/i,'eduMETA'],[/a-s-k/i,'Little Genius A-S-K'],[/e3 pedagogical/i,'Nurtureland E3']];
function prePedagogy(p){
 if(p._ped)return p._ped;
 var txt2=(p.pedagogy||'')+' '+(((p.curriculum_details||{}).curriculum_name)||'');
 var labels=PED_RULES.filter(function(r){return r[1].test(txt2)}).map(function(r){return r[0]});
 var fr=null;FRANCHISE_PED.forEach(function(r){if(!fr&&r[0].test(txt2))fr=r[1]});
 var cats=labels.slice();if(fr)cats.push(fr);
 if(!cats.length)cats=['Others'];
 var chips=labels.slice(0,3);if(!chips.length&&fr)chips=[fr];if(!chips.length)chips=['Others'];
 p._ped={labels:labels,cats:cats,chips:chips,franchise:fr};return p._ped}
function isUniquePre(p){return !!(p.unique_pedagogy_addition||p.pedagogy_tier==='A')}
function prePedChips(p){return prePedagogy(p).chips.map(function(c){
 return '<span class="chip ped">'+esc(c)+'</span>'}).join('')}
var PRESTATS=null;
var PRE=PRESCHOOLS.map(function(p){p.isPre=true;p.id=p._id;p.school_name=p.preschool_name;p.area=p.branch_area;
 p.campus_branch=p._chain;p.lat=p.coordinates?p.coordinates.lat:null;p.lng=p.coordinates?p.coordinates.lng:null;
 p._zone=stdZone(p._zone||p.zone);p.zone=p._zone;
 p.pedagogy_audit={new_tier:p.pedagogy_tier};p.profile={tags:p.tags||[]};return p});
/* ---- Saved shortlist (bookmarks) + recommendation engine ----
   Bookmarks persist in this browser (localStorage) so a parent can come
   back to their shortlist later. Similarity blends structured signals
   (board, pedagogy, distance, fee band, rating, neighbourhood, tags)
   with TF-IDF cosine over each profile's own text. */
var SAVED_KEY='pms-saved-v1';
var savedKeys=[];
try{var _sv=JSON.parse(window.localStorage.getItem(SAVED_KEY)||'[]');
 if(Array.isArray(_sv))savedKeys=_sv.filter(function(k){return typeof k==='string'})}catch(e){}
var savedOnly=false,returnToSaved=false,clearArmed=false;
function recKeyOf(r){return (r.isPre?'pre:':'sch:')+r.id}
function recByKey(k){var id=k.slice(4),list=k.indexOf('pre:')===0?PRE:DATA;
 for(var i=0;i<list.length;i++)if(list[i].id===id)return list[i];return null}
function savedRecs(){return savedKeys.map(recByKey).filter(Boolean)}
function isSaved(r){return savedKeys.indexOf(recKeyOf(r))>=0}
function persistSaved(){try{window.localStorage.setItem(SAVED_KEY,JSON.stringify(savedKeys))}catch(e){}}
function feeOfRec(r){if(r.isPre){var f=r.fees||{};
  if(f.annual!=null)return f.annual;if(f.monthly!=null)return f.monthly*12;return null}
 return r.fee_class_1_inr_annual}
/* Fee year: every fee shown is the latest published figure we could verify
   for that school/preschool, which is often last year's (or earlier). Always
   show which academic year the amount belongs to; where the source states
   no year, say so instead of guessing. Full source wording stays on the
   detail page's Fee year row. */
function feeYearShort(raw){
 if(!raw)return 'year not stated';
 var s=String(raw);
 if(/not stated|unspecified|no (single )?year|year (is )?unstated/i.test(s))return 'year not stated';
 var m=s.match(/(20\d\d)\s*[-\u2013\/]\s*(?:20)?(\d\d)\b/);
 if(!m)return 'year not stated';
 return m[1]+'\u2013'+m[2]+(/provisional/i.test(s)?' provisional':'')}
function feeYearOfRec(r){return feeYearShort(r.isPre?(r.fees||{}).year:r.fee_academic_year)}
function feeLabelRec(r){var f=feeOfRec(r);
 return f==null?'Fee not publicly verified':'₹'+Number(f).toLocaleString('en-IN')+' / year · '+feeYearOfRec(r)}
function boardPedLabel(r){return r.isPre?prePedagogy(r).chips.join(' · ')
 :r.boards.map(function(b){return BOARD[b]}).join(' / ')}
function bookmarkBtnHTML(r,cls){
 var on=isSaved(r);
 return '<button type="button" class="bm-btn'+(cls?' '+cls:'')+(on?' on':'')
  +'" data-bookmark="'+recKeyOf(r)+'" aria-pressed="'+(on?'true':'false')
  +'" aria-label="'+(on?'Remove ':'Save ')+esc(r.school_name)+(on?' from':' to')
  +' your shortlist" title="'+(on?'Saved — tap to remove':'Save to your shortlist')+'">'
  +ico('bookmark')+'<span class="bm-label">'+(on?'Saved':'Save')+'</span></button>'}
var toastTimer=null;
function showToast(msg){var t=$('pms-toast');
 if(!t){t=document.createElement('div');t.id='pms-toast';t.className='pms-toast';
  t.setAttribute('role','status');t.setAttribute('aria-live','polite');document.body.appendChild(t)}
 t.textContent=msg;t.hidden=false;
 clearTimeout(toastTimer);toastTimer=setTimeout(function(){t.hidden=true},2600)}
function toggleSaved(r){
 var k=recKeyOf(r),i=savedKeys.indexOf(k);
 if(i>=0){savedKeys.splice(i,1);showToast('Removed from your shortlist')}
 else{savedKeys.push(k);showToast('Saved — find it under Saved ('+savedKeys.length+')')}
 persistSaved();clearArmed=false;updateSavedUI();
 if(savedOnly&&typeof applyFilters==='function')applyFilters(true);
}
/* ---- similarity ---- */
var SIM_STOP={the:1,and:1,for:1,with:1,that:1,this:1,from:1,are:1,its:1,has:1,have:1,
 school:1,schools:1,preschool:1,preschools:1,ahmedabad:1,children:1,child:1,students:1,
 student:1,learning:1,education:1,class:1,classes:1,programme:1,programmes:1,program:1,
 not:1,publicly:1,verified:1,check:1,confirm:1,before:1,admission:1,admissions:1,
 fees:1,fee:1,area:1,branch:1,campus:1,near:1,per:1,year:1,annual:1,monthly:1};
function simTokens(text){return String(text||'').toLowerCase().replace(/[^a-z0-9 ]+/g,' ')
 .split(/\s+/).filter(function(w){return w.length>=3&&!SIM_STOP[w]&&!/^\d+$/.test(w)})}
function simProfileText(r){
 if(r.isPre){var cd=r.curriculum_details||{};
  return [r.pedagogy,r.pedagogy_evidence,cd.curriculum_name,(cd.focus_areas||[]).join(' '),
   (r.highlights||[]).join(' '),(r.pros||[]).join(' '),r.best_for,(r.tags||[]).join(' '),
   (r.programmes||[]).join(' '),r._daycare?'daycare full day working parents':'',
   isUniquePre(r)?'unique learning environment':''].join(' ')}
 var p=r.profile||{},au=r.pedagogy_audit||{};
 return [r.curriculum_pedagogy,au.pedagogy_label,au.evidence_summary,tagsOf(r).join(' '),
  p.about_school,p.vision_mission,r.sports_facilities,r.play_area_availability,
  r.classes_offered,schoolPedLabel(r)].join(' ')}
var SIM_TFIDF=null,SIM_CACHE={};
function buildSimTfidf(){
 if(SIM_TFIDF)return SIM_TFIDF;
 var docs={},df={},all=DATA.concat(PRE);
 all.forEach(function(r){var tf={};
  simTokens(simProfileText(r)).forEach(function(t){tf[t]=(tf[t]||0)+1});
  Object.keys(tf).forEach(function(t){df[t]=(df[t]||0)+1});
  docs[recKeyOf(r)]=tf});
 var n=all.length,idf={};
 Object.keys(df).forEach(function(t){idf[t]=Math.log(1+n/(1+df[t]))});
 var vec={};
 Object.keys(docs).forEach(function(k){var v={},norm=0;
  Object.keys(docs[k]).forEach(function(t){
   v[t]=(1+Math.log(docs[k][t]))*(idf[t]||1);norm+=v[t]*v[t]});
  vec[k]={v:v,norm:Math.sqrt(norm)||1}});
 SIM_TFIDF=vec;return vec}
function tfidfCosine(a,b){var vec=buildSimTfidf(),x=vec[recKeyOf(a)],y=vec[recKeyOf(b)];
 if(!x||!y)return 0;var dot=0,small=Object.keys(x.v).length<Object.keys(y.v).length?x:y,
 other=small===x?y:x;
 Object.keys(small.v).forEach(function(t){if(other.v[t])dot+=small.v[t]*other.v[t]});
 return dot/(x.norm*y.norm)}
function havKmRec(a,b){if(a.lat==null||b.lat==null)return null;
 var dLa=(b.lat-a.lat)*Math.PI/180,dLo=(b.lng-a.lng)*Math.PI/180;
 var h=Math.sin(dLa/2)*Math.sin(dLa/2)
  +Math.cos(a.lat*Math.PI/180)*Math.cos(b.lat*Math.PI/180)*Math.sin(dLo/2)*Math.sin(dLo/2);
 return 12742*Math.asin(Math.sqrt(h))}
function jaccard(a,b){if(!a.length||!b.length)return 0;
 var set={},inter=0;a.forEach(function(x){set[x]=1});
 b.forEach(function(x){if(set[x])inter++});
 return inter/(a.length+b.length-inter)}
function similarity(a,b){
 var score=0,why=[];
 if(!a.isPre&&!b.isPre){
  var sharedBoards=a.boards.filter(function(x){return b.boards.indexOf(x)>=0});
  score+=22*jaccard(a.boards,b.boards);
  if(sharedBoards.length)why.push('Same board · '
   +sharedBoards.map(function(x){return BOARD[x]}).join(' / '));
  var ua=a.pedagogy_audit.new_tier==='A',ub=b.pedagogy_audit.new_tier==='A';
  if(ua&&ub){score+=16;why.push('Also unique pedagogy')}
  else if(!ua&&!ub)score+=5;
  var pa=simTokens((a.pedagogy_audit||{}).pedagogy_label),
      pb=simTokens((b.pedagogy_audit||{}).pedagogy_label);
  score+=8*jaccard(pa,pb);
 }else if(a.isPre&&b.isPre){
  var ca=prePedagogy(a).cats,cb=prePedagogy(b).cats;
  var sharedPed=ca.filter(function(x){return cb.indexOf(x)>=0&&x!=='Others'});
  score+=24*jaccard(ca,cb);
  if(sharedPed.length)why.push('Similar pedagogy · '+sharedPed.slice(0,2).join(' · '));
  if(isUniquePre(a)&&isUniquePre(b)){score+=10;why.push('Also a unique environment')}
  if(a._daycare&&b._daycare){score+=6;why.push('Daycare listed')}
  score+=6*jaccard(a._cats||[],b._cats||[]);
 }
 var d=havKmRec(a,b);
 if(d!=null){score+=18*Math.exp(-d/6);
  if(d<=3)why.push('Nearby · '+d.toFixed(1)+' km away');
  else if(d<=7)why.push(d.toFixed(1)+' km away')}
 if(a.area&&b.area&&a.area.toLowerCase()===b.area.toLowerCase()){
  score+=8;if(!why.some(function(w){return /Nearby/.test(w)}))why.push('Same area · '+b.area)}
 else if(a.zone===b.zone){score+=5;why.push('Same zone · '+b.zone)}
 var fa=feeOfRec(a),fb=feeOfRec(b);
 if(fa!=null&&fb!=null){var lr=Math.abs(Math.log((fb+1)/(fa+1)));
  score+=14*Math.exp(-lr*1.4);
  if(lr<0.35)why.push('Similar fee band')}
 else score+=2;
 if(a.google_rating!=null&&b.google_rating!=null){
  var rd=Math.abs(a.google_rating-b.google_rating);
  score+=8*Math.max(0,1-rd);
  if(rd<=0.3)why.push('Similar Google rating')}
 else score+=1.5;
 if(areaCat(a)===areaCat(b)){score+=5;why.push(areaCat(b))}
 var ta=tagsOf(a).map(normTag),tb=tagsOf(b).map(normTag);
 score+=12*jaccard(ta,tb);
 var sharedTags=tagsOf(b).filter(function(t){return ta.indexOf(normTag(t))>=0})
  .filter(function(t){return !/^(cbse|icse|gseb|cambridge|ib)$/i.test(t)});
 if(sharedTags.length>=2)why.push('Shared: '+sharedTags.slice(0,2).join(' · '));
 score+=22*tfidfCosine(a,b);
 return {rec:b,score:score,why:why.slice(0,4)}}
function similarTo(r,n){
 var k=recKeyOf(r);
 if(!SIM_CACHE[k]){
  var pool=r.isPre?PRE:DATA.filter(function(x){return cityOf(x)===cityOf(r)});
  if(pool.length<7)pool=DATA;
  SIM_CACHE[k]=pool.filter(function(x){return x!==r})
   .map(function(x){return similarity(r,x)})
   .sort(function(x,y){return y.score-x.score}).slice(0,12)}
 return SIM_CACHE[k].slice(0,n||6)}
function becauseYouSaved(n){
 var saved=savedRecs();if(!saved.length)return [];
 var savedSet={};saved.forEach(function(r){savedSet[recKeyOf(r)]=1});
 var out=[];
 DATA.concat(PRE).forEach(function(r){
  if(savedSet[recKeyOf(r)])return;
  var sims=saved.filter(function(s){return !!s.isPre===!!r.isPre})
   .map(function(s){var sim=similarity(s,r);sim.from=s;return sim});
  if(!sims.length)return;
  sims.sort(function(x,y){return y.score-x.score});
  var avg=sims.reduce(function(t,x){return t+x.score},0)/sims.length;
  var best=sims[0];
  out.push({rec:r,score:best.score*0.7+avg*0.3,
   why:['Like '+best.from.school_name].concat(best.why).slice(0,4)})});
 return out.sort(function(x,y){return y.score-x.score}).slice(0,n||6)}
/* ---- recommendation / saved rendering ---- */
function simCardHTML(item){
 var r=item.rec;
 return '<article class="simcard"><h3><button type="button" class="cardtitle" data-sim-open="'
  +recKeyOf(r)+'">'+esc(r.school_name)+'</button>'+bookmarkBtnHTML(r)+'</h3>'
  +'<div class="sim-meta"><span class="chip typechip'+(r.isPre?' pre':'')+'">'
  +(r.isPre?'Preschool':'School')+'</span> '+esc(r.area)+' · '+esc(cityOf(r))+' · '+esc(r.zone)+' zone</div>'
  +'<div class="sim-facts">'+esc(boardPedLabel(r))+' · '+esc(feeLabelRec(r))
  +' · '+(r.google_rating!=null?'★ '+Number(r.google_rating).toFixed(1):'No Google rating found')+'</div>'
  +(item.why.length?'<div class="sim-why">'
   +item.why.map(function(w){return '<span class="chip">'+esc(w)+'</span>'}).join('')+'</div>':'')
  +'<button type="button" class="sim-go" data-sim-open="'+recKeyOf(r)+'">View '
  +(r.isPre?'preschool':'school')+' '+ico('arrow')+'</button></article>'}
function similarSectionHTML(r){
 var items=similarTo(r,6);if(!items.length)return '';
 var kind=r.isPre?'Preschools':'Schools',one=r.isPre?'preschool':'school';
 return '<section class="simsec" id="sec-similar" aria-label="'+kind+' like this">'
  +'<div class="sim-head"><div><h2>'+kind+' like this</h2>'
  +'<p class="sim-sub">Closest matches on '+(r.isPre?'pedagogy':'board and pedagogy')
  +', area, fee band, rating and profile. Swipe or use the arrows to see all '
  +items.length+'; save the ones worth comparing.</p></div>'
  +'<div class="sim-nav">'
  +'<button type="button" class="sim-arrow" data-sim-nav="-1" aria-label="Previous similar '+one+'s" disabled>\u2039</button>'
  +'<button type="button" class="sim-arrow" data-sim-nav="1" aria-label="Next similar '+one+'s">\u203a</button>'
  +'</div></div>'
  +'<div class="sim-carousel" data-sim-carousel tabindex="0" role="group" aria-label="Similar '
  +one+'s carousel — scroll sideways for more">'+items.map(simCardHTML).join('')+'</div>'
  +'<div class="sim-dots" data-sim-dots></div></section>'}
function initSimilarCarousel(root){
 var track=root.querySelector('[data-sim-carousel]');if(!track)return;
 var sec=track.closest('.simsec');if(!sec)return;
 var prev=sec.querySelector('[data-sim-nav="-1"]'),
     next=sec.querySelector('[data-sim-nav="1"]'),
     dotsBox=sec.querySelector('[data-sim-dots]'),
     cards=track.children,dots=[];
 var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function step(){if(!cards.length)return track.clientWidth;
  var gap=parseFloat(window.getComputedStyle(track).columnGap)||12;
  return cards[0].offsetWidth+gap}
 function goTo(i){track.scrollTo({left:i*step(),behavior:reduce?'auto':'smooth'})}
 for(var i=0;i<cards.length;i++){(function(i){
  var d=document.createElement('button');d.type='button';d.className='sim-dot';
  d.setAttribute('aria-label','Show similar option '+(i+1)+' of '+cards.length);
  d.addEventListener('click',function(){goTo(i)});
  dotsBox.appendChild(d);dots.push(d)})(i)}
 function update(){
  var max=track.scrollWidth-track.clientWidth,
      idx=max<=4?0:Math.min(cards.length-1,Math.round(track.scrollLeft/step()));
  if(track.scrollLeft>=max-4)idx=cards.length-1;
  dots.forEach(function(d,i){d.classList.toggle('on',i===idx);
   if(i===idx)d.setAttribute('aria-current','true');else d.removeAttribute('aria-current')});
  if(prev)prev.disabled=track.scrollLeft<=4;
  if(next)next.disabled=track.scrollLeft>=max-4}
 var ticking=false;
 track.addEventListener('scroll',function(){
  if(ticking)return;ticking=true;
  window.requestAnimationFrame(function(){ticking=false;update()})},{passive:true});
 [prev,next].forEach(function(btn){if(!btn)return;
  btn.addEventListener('click',function(){
   track.scrollBy({left:Number(btn.dataset.simNav)*track.clientWidth,
    behavior:reduce?'auto':'smooth'})})});
 if(window.ResizeObserver)new ResizeObserver(update).observe(track);
 update()}
function recsHTML(){
 var saved=savedRecs();if(!saved.length)return '';
 var items=becauseYouSaved(6);if(!items.length)return '';
 var latest=saved[saved.length-1];
 return '<div class="recs-card"><h2>Because you saved '+esc(latest.school_name)+'</h2>'
  +'<p class="sim-sub">More like your shortlist of '+saved.length
  +' — matched on board, pedagogy, area, fees and profile.</p>'
  +'<div class="simgrid">'+items.map(simCardHTML).join('')+'</div></div>'}
function shortlistText(){
 var saved=savedRecs();
 var lines=['My PinMySchool shortlist ('+saved.length+')',''];
 saved.forEach(function(r,i){
  lines.push((i+1)+'. '+r.school_name+' ('+(r.isPre?'Preschool':'School')+')');
  lines.push('   '+r.area+', '+r.zone+' zone · '+boardPedLabel(r));
  lines.push('   '+feeLabelRec(r)+' · '
   +(r.google_rating!=null?'Google ★ '+Number(r.google_rating).toFixed(1)
     +' ('+(r.google_review_count||0)+' reviews)':'No Google rating found'))});
 return lines.join('\n')}
function renderSavedPage(){
 var box=$('savedpage');if(!box)return;
 var saved=savedRecs(),n=saved.length;
 var head='<div class="savedpage"><p class="crumb"><button type="button" class="ghost backbtn" data-saved-nav="home">← PinMySchool</button></p>'
  +'<h1>Saved ('+n+')</h1>'
  +'<p class="lede">Your shortlist of schools and preschools to compare and decide between. '
  +'Saved on this device, in this browser.</p>';
 if(!n){
  box.innerHTML=head+'<div class="saved-empty"><h2>Nothing saved yet</h2>'
   +'<p>Tap <b>Save</b> on any school or preschool card — or on its page — and it will '
   +'wait for you here, so you never lose track of the ones you liked.</p>'
   +'<div class="saved-actions"><button type="button" class="qbtn" data-saved-nav="schools">Browse schools</button>'
   +'<button type="button" class="qbtn ghost2" data-saved-nav="preschools">Browse preschools</button></div></div></div>';
  return}
 var items=saved.map(function(r){
  return '<article class="saved-item"><h3><span class="chip typechip'+(r.isPre?' pre':'')+'">'
   +(r.isPre?'Preschool':'School')+'</span>'
   +'<button type="button" class="cardtitle" data-sim-open="'+recKeyOf(r)+'">'
   +esc(r.school_name)+'</button>'+bookmarkBtnHTML(r)+'</h3>'
   +'<div class="sim-meta">'+esc(r.isPre?r._chain:r.campus_branch)+' · '+esc(r.area)
   +' · '+esc(r.zone)+' zone · '+esc(areaCat(r))+'</div>'
   +'<div class="sim-facts">'+esc(boardPedLabel(r))+' · '+esc(feeLabelRec(r))
   +' · '+(r.google_rating!=null?'★ '+Number(r.google_rating).toFixed(1)
     +' ('+(r.google_review_count||0)+' reviews)':'No Google rating found')+'</div>'
   +'<div class="cardactions"><button type="button" class="openbtn" data-sim-open="'
   +recKeyOf(r)+'">View '+(r.isPre?'preschool':'school')+' '+ico('arrow')+'</button>'
   +'<button type="button" class="removebtn" data-saved-remove="'+recKeyOf(r)
   +'">Remove from shortlist</button></div></article>'}).join('');
 var rows=saved.map(function(r){
  return '<tr><td class="cmp-main" data-label="Name">'
   +'<button type="button" class="cmp-name" data-sim-open="'+recKeyOf(r)+'">'
   +esc(r.school_name)+'</button><br><span class="chip typechip'+(r.isPre?' pre':'')+'">'
   +(r.isPre?'Preschool':'School')+'</span></td>'
   +'<td data-label="'+(r.isPre?'Pedagogy':'Board')+'">'+esc(boardPedLabel(r))+'</td>'
   +'<td data-label="Area">'+esc(r.area)+'<br><span class="small">'+esc(r.zone)+' zone</span></td>'
   +'<td data-label="Fee (latest published)">'+esc(feeLabelRec(r))+'</td>'
   +'<td data-label="Rating">'+(r.google_rating!=null?'★ '+Number(r.google_rating).toFixed(1)
     :'<span class="nv">No rating found</span>')+'</td>'
   +'<td data-label=""><button type="button" class="removebtn" data-saved-remove="'
   +recKeyOf(r)+'" aria-label="Remove '+esc(r.school_name)+' from shortlist">Remove</button></td></tr>'}).join('');
 box.innerHTML=head
  +'<div class="saved-actions">'
  +'<button type="button" class="qbtn" id="saved-share">Share / copy shortlist</button>'
  +(clearArmed
    ?'<button type="button" class="ghost danger" id="saved-clear-confirm">Confirm — clear all '+n+'</button>'
     +'<button type="button" class="ghost" id="saved-clear-cancel">Keep my shortlist</button>'
    :'<button type="button" class="ghost danger" id="saved-clear">Clear all</button>')
  +'</div>'
  +'<div class="saved-list">'+items+'</div>'
  +'<h2>Compare your shortlist</h2>'
  +'<table class="cmp-table"><thead><tr><th>Name</th><th>Board / pedagogy</th><th>Area</th>'
  +'<th>Fee (latest published)</th><th>Rating</th><th></th></tr></thead><tbody>'+rows+'</tbody></table>'
  +'<div id="saved-recs" style="margin-top:26px">'+recsHTML()+'</div>'
  +'</div>'}
function updateSavedUI(){
 var n=savedKeys.length;
 ['tab-saved-badge','bn-saved-badge','mseg-saved-badge'].forEach(function(id){
  var el=$(id);if(el)el.textContent=n});
 Array.prototype.forEach.call(document.querySelectorAll('[data-saved-chip]'),function(el){
  el.setAttribute('aria-pressed',savedOnly?'true':'false');
  var lab=el.querySelector('.saved-chip-label');
  if(lab)lab.textContent='Saved only ('+n+')'});
 Array.prototype.forEach.call(document.querySelectorAll('[data-bookmark]'),function(el){
  var r=recByKey(el.dataset.bookmark);if(!r)return;
  var on=isSaved(r);
  el.classList.toggle('on',on);
  el.setAttribute('aria-pressed',on?'true':'false');
  el.setAttribute('aria-label',(on?'Remove ':'Save ')+r.school_name
   +(on?' from':' to')+' your shortlist');
  var lab=el.querySelector('.bm-label');if(lab)lab.textContent=on?'Saved':'Save'});
 var hr=$('home-recs');if(hr){hr.innerHTML=recsHTML();hr.hidden=!n}
 var mr=$('mhome-recs');if(mr){mr.innerHTML=recsHTML();mr.hidden=!n}
 if($('savedpage')&&!$('savedpage').hidden)renderSavedPage();
}
function goSaved(push){
 returnToSaved=false;
 if(typeof currentSchool!=='undefined')currentSchool=null;
 $('schoolpage').hidden=true;$('home').hidden=true;$('boardpage').hidden=true;
 renderSavedPage();$('savedpage').hidden=false;
 document.body.classList.remove('mhome','msearch','filters-scrolled');
 document.body.style.overflow='';
 document.body.classList.add('savedview');
 document.title='Saved ('+savedKeys.length+') — your shortlist | PinMySchool';
 ['tab-schools','tab-preschools','tab-board','tab-quiz'].forEach(function(id){
  var el=$(id);if(el)el.setAttribute('aria-selected','false')});
 var ts=$('tab-saved');if(ts)ts.setAttribute('aria-selected','true');
 ['bn-search','bn-map','bn-board','bn-quiz'].forEach(function(id){
  var el=$(id);if(el)el.setAttribute('aria-selected','false')});
 var bn=$('bn-saved');if(bn)bn.setAttribute('aria-selected','true');
 ['mseg-schools','mseg-preschools','mseg-board'].forEach(function(id){
  var el=$(id);if(el)el.setAttribute('aria-selected','false')});
 var ms=$('mseg-saved');if(ms)ms.setAttribute('aria-selected','true');
 if(push!==false&&location.hash!=='#saved')safePushState('#saved');
 scrollTopNow();
}
function hideSavedView(){
 var sp=$('savedpage');if(sp)sp.hidden=true;
 document.body.classList.remove('savedview');
 ['tab-saved','bn-saved','mseg-saved'].forEach(function(id){
  var el=$(id);if(el)el.setAttribute('aria-selected','false')});
}
function navFromSaved(which){
 hideSavedView();
 var mobile=window.matchMedia('(max-width:900px)').matches;
 if(which==='home'){var logo=$('logo-home');if(logo)logo.click();return}
 if(mobile){var seg=$(which==='preschools'?'mseg-preschools':'mseg-schools');
  if(seg){seg.click();return}}
 var tab=$(which==='preschools'?'tab-preschools':'tab-schools');
 if(tab)tab.click();
}
/* delegation: bookmarks, similar/saved open, remove, saved nav + actions */
document.addEventListener('click',function(e){
 if(!e.target.closest)return;
 var bm=e.target.closest('[data-bookmark]');
 if(bm){e.preventDefault();e.stopPropagation();
  var r=recByKey(bm.dataset.bookmark);if(r)toggleSaved(r);return}
 var rm=e.target.closest('[data-saved-remove]');
 if(rm){var r2=recByKey(rm.dataset.savedRemove);
  if(r2&&isSaved(r2))toggleSaved(r2);return}
 var chip=e.target.closest('[data-saved-chip]');
 if(chip){savedOnly=!savedOnly;updateSavedUI();
  if(typeof applyFilters==='function')applyFilters();
  if(savedOnly&&!savedKeys.length)
   showToast('Nothing saved yet — tap Save on a card first');
  return}
 var nav=e.target.closest('[data-saved-nav]');
 if(nav){navFromSaved(nav.dataset.savedNav);return}
 if(e.target.closest('#saved-clear')){clearArmed=true;renderSavedPage();return}
 if(e.target.closest('#saved-clear-cancel')){clearArmed=false;renderSavedPage();return}
 if(e.target.closest('#saved-clear-confirm')){
  savedKeys=[];persistSaved();clearArmed=false;savedOnly=false;updateSavedUI();renderSavedPage();
  showToast('Shortlist cleared');return}
 if(e.target.closest('#saved-share')){
  var text=shortlistText();
  var copied=function(){showToast('Shortlist copied — paste it anywhere to share')};
  var fallback=function(){var ta=document.createElement('textarea');ta.value=text;
   ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);
   ta.select();try{document.execCommand('copy');copied()}catch(err){}
   document.body.removeChild(ta)};
  if(navigator.share){navigator.share({title:'My PinMySchool shortlist',text:text})
   .catch(function(){})}
  else if(navigator.clipboard&&navigator.clipboard.writeText)
   navigator.clipboard.writeText(text).then(copied,fallback);
  else fallback();
  return}
 var open=e.target.closest('[data-sim-open]');
 if(open){var rec=recByKey(open.dataset.simOpen);
  if(rec){if($('savedpage')&&!$('savedpage').hidden)returnToSaved=true;
   openSchool(rec)}}
});
['tab-saved','bn-saved','mseg-saved'].forEach(function(id){
 var el=$(id);if(el)el.addEventListener('click',function(){goSaved()})});
updateSavedUI();

function searchText(s){
 if(s._search)return s._search;
 var p=s.profile||{},m=p.management||{};
 s._search=(s.school_name+' '+s.campus_branch+' '+s.area+' '+cityOf(s)+' '+s.zone+' '+GROUP[s.group]+' '
  +s.boards.map(function(b){return BOARD[b]}).join(' ')+' '+tagsOf(s).join(' ')+' '+ADM_LABEL[admGroup(s)]+' admissions 2027-28 '+admGroup(s).replace('_',' ')+' '
  +(m.principal||'')+' '+(m.trust_or_group||'')+' '+areaCat(s)).toLowerCase();
 return s._search;
}
/* Class 1 fee range slider: ₹0–₹3,00,000 in ₹5,000 steps. The top end is
   open (₹3,00,000+ = no maximum), so the few schools above it stay in. */
var FEE_CAP=300000;
function feeRange(){return {min:+$('feemin').value,max:+$('feemax').value}}
function feeRangeActive(){var r=feeRange();return r.min>0||r.max<FEE_CAP}
/* Always name both selected amounts, so the chosen range is readable at a
   glance — including the untouched Min ₹0 / Max ₹3,00,000+ state. */
function feeRangeLabel(){
 var r=feeRange();
 return 'Min '+inr(r.min)+' – Max '+(r.max<FEE_CAP?inr(r.max):inr(FEE_CAP)+'+');
}
function syncFeeSlider(){
 var r=feeRange(),box=$('feeslider');
 if(box){box.style.setProperty('--fee-lo',r.min/FEE_CAP);box.style.setProperty('--fee-hi',r.max/FEE_CAP)}
 $('feevalue').textContent=feeRangeLabel();
 $('feeminvalue').textContent=inr(r.min);
 $('feemaxvalue').textContent=r.max<FEE_CAP?inr(r.max):inr(FEE_CAP)+'+';
 $('feemin').setAttribute('aria-valuetext',r.min>0?inr(r.min):'No minimum');
 $('feemax').setAttribute('aria-valuetext',r.max<FEE_CAP?inr(r.max):'No maximum');
 /* Keep the thumb nearer its end grabbable when the two overlap. */
 $('feemin').style.zIndex=r.min>FEE_CAP/2?2:1;
 $('feemax').style.zIndex=r.min>FEE_CAP/2?1:2;
}
function setFeeRange(min,max){
 min=Math.max(0,Math.min(FEE_CAP,min));max=Math.max(0,Math.min(FEE_CAP,max));
 if(min>max){var t=min;min=max;max=t}
 $('feemin').value=min;$('feemax').value=max;syncFeeSlider();
}
function applyFilters(keepShown){
 if(mode==='preschools'){applyPreFilters(keepShown);return}
 var q=$('q').value.trim().toLowerCase(),tag=normTag($('tagq').value),p=$('ped').value,b=$('board').value,z=$('zone').value,
 ac=$('areacat').value,fr=feeRange(),rat=+$('rating').value,adm=$('adm').value,cty=$('city').value;
 filtered=DATA.filter(function(s){
  if(savedOnly&&!isSaved(s))return false;
  var t=s.pedagogy_audit.new_tier;
  if(p==='unique'&&t!=='A')return false;
  if(p==='mainstream'&&t==='A')return false;
  if(cty!=='all'&&cityOf(s)!==cty)return false;
  if(b!=='all'&&s.boards.indexOf(b)<0)return false;
  if(z!=='all'&&s.zone!==z)return false;
  if(ac!=='all'&&areaCat(s)!==ac)return false;
  if(adm!=='all'&&admGroup(s)!==adm)return false;
  if(fr.min>0||fr.max<FEE_CAP){if(s.fee_class_1_inr_annual==null){if(!$('incfee').checked)return false}
   else if(s.fee_class_1_inr_annual<fr.min||(fr.max<FEE_CAP&&s.fee_class_1_inr_annual>fr.max))return false}
  if(rat>0){if(s.google_rating==null){if(!$('incrating').checked)return false}else if(s.google_rating<rat)return false}
  if(q&&searchText(s).indexOf(q)<0)return false;
  if(tag&&tagsOf(s).map(normTag).join(' | ').indexOf(tag)<0)return false;
  return true});
 var sort=$('sort').value,order={A:0,B:1,C:1,U:1,Mainstream:1};
 filtered.sort(function(a,c){
  if(nearPos)return distKm(a)-distKm(c);
  if(sort==='name')return a.school_name.localeCompare(c.school_name);
  if(sort==='fee')return (a.fee_class_1_inr_annual==null?1e12:a.fee_class_1_inr_annual)-(c.fee_class_1_inr_annual==null?1e12:c.fee_class_1_inr_annual);
  if(sort==='rating')return (c.google_rating||0)-(a.google_rating||0);
  return order[a.pedagogy_audit.new_tier]-order[c.pedagogy_audit.new_tier]||a.school_name.localeCompare(c.school_name)});
 places=filtered.filter(function(s){return s.lat!=null});
 if(!keepShown)shownCount=24;
 $('count').textContent=filtered.length+' of '+DATA.length+' schools match · '+places.length+' pin'+(places.length===1?'':'s')+' on the map';
 renderCards();renderCharts();scheduleMap();
}


function fillPreCounts(){
 var chains={};PRE.forEach(function(p){if(p._kind==='franchise')chains[p._chain]=1});
 var st=PRESTATS={total:PRE.length,
  franchise:PRE.filter(function(p){return p._kind?p._kind==='franchise':/franchise/i.test(p.franchise_or_company_owned)}).length,
  chains:Object.keys(chains).length,
  pins:PRE.filter(function(p){return p.lat!=null}).length,
  unique:PRE.filter(function(p){return p.unique_pedagogy_addition}).length,
  uniqueUnion:PRE.filter(isUniquePre).length,
  ratio:PRE.filter(function(p){return p.teacher_student_ratio}).length,
  classStrength:PRE.filter(function(p){return p.class_strength}).length,
  fees:PRE.filter(function(p){var f=p.fees||{};return f.monthly!=null||f.annual!=null||f.admission_fee!=null}).length,
  ratings:PRE.filter(function(p){return p.google_rating!=null}).length};
 st.independent=st.total-st.franchise;
 $('tab-preschools').textContent='Preschools · '+st.total;
 $('pre-total-h').textContent=st.total;
 $('pre-stat-total').textContent=st.total;
 $('pre-stat-split').textContent='preschools in Ahmedabad · '+st.franchise+' franchise / chain + '+st.independent+' independent / local';
 $('pre-stat-chains').textContent=st.chains;
 var chainCounts={};PRE.forEach(function(p){if(p._kind==='franchise')chainCounts[p._chain]=(chainCounts[p._chain]||0)+1});
 var topChains=Object.keys(chainCounts).sort(function(a,b){return chainCounts[b]-chainCounts[a]||a.localeCompare(b)}).slice(0,3)
  .map(function(c){return c+' '+chainCounts[c]}).join(', ');
 $('pre-stat-chains-l').textContent='franchise / chain brands — '+topChains;
 $('pre-stat-pins').textContent=st.pins;
 $('pre-stat-pins-l').textContent='on the map';
 $('pre-stat-unique').textContent=st.uniqueUnion;
 var pedCats=PED_RULES.map(function(r){return r[0]}).concat(FRANCHISE_PED.map(function(r){return r[1]}),['Others']);
 $('preped').innerHTML='<option value="all">All pedagogies ('+st.total+')</option>'
  +pedCats.map(function(c){var n=PRE.filter(function(p){return prePedagogy(p).cats.indexOf(c)>=0}).length;
   return n?'<option value="'+esc(c)+'">'+esc(c)+' ('+n+')</option>':''}).join('');
 $('preunique').innerHTML='<option value="all">All preschools ('+st.total+')</option>'
  +'<option value="unique">Unique learning environment ('+st.uniqueUnion+')</option>';
}
function preSearchText(p){
 if(p._psearch)return p._psearch;
 p._psearch=(p.preschool_name+' '+p._chain+' '+p.brand_chain+' '+p.branch_area+' '+p._zone+' '+p.zone+' '
  +p.programmes.join(' ')+' '+p.pedagogy+' '+((p.curriculum_details||{}).curriculum_name||'')+' '
  +(p.tags||[]).join(' ')+' '+ADM_LABEL[admGroup(p)]+' admissions 2027-28 '+admGroup(p).replace('_',' ')+(p._daycare?' daycare':'')+(isUniquePre(p)?' unique learning environment':'')+' '+prePedagogy(p).cats.join(' ')+' '+areaCat(p)).toLowerCase();
 return p._psearch;
}
function applyPreFilters(keepShown){
 var q=$('preq').value.trim().toLowerCase(),tag=normTag($('pretag').value),ch=$('prechain').value,
 prog=$('preprog').value,ped=$('preped').value,uniq=$('preunique').value,z=$('prezone').value,day=$('preday').value,adm=$('preadm').value;
 filtered=PRE.filter(function(p){
  if(savedOnly&&!isSaved(p))return false;
  if(ch!=='all'&&p._chain!==ch)return false;
  if(prog!=='all'&&p._cats.indexOf(prog)<0)return false;
  if(ped!=='all'&&prePedagogy(p).cats.indexOf(ped)<0)return false;
  if(uniq==='unique'&&!isUniquePre(p))return false;
  if(z!=='all'&&p._zone!==z)return false;
  if(day==='yes'&&!p._daycare)return false;
  if(adm!=='all'&&admGroup(p)!==adm)return false;
  if(q&&preSearchText(p).indexOf(q)<0)return false;
  if(tag&&(p.tags||[]).map(normTag).join(' | ').indexOf(tag)<0)return false;
  return true});
 var sort=$('presort').value;
 filtered.sort(function(a,c){
  if(nearPos)return distKm(a)-distKm(c);
  if(sort==='name')return a.preschool_name.localeCompare(c.preschool_name);
  if(sort==='chain')return a._chain.localeCompare(c._chain)||a.branch_area.localeCompare(c.branch_area);
  if(sort==='area')return a.branch_area.localeCompare(c.branch_area)||a.preschool_name.localeCompare(c.preschool_name);
  if(sort==='rating')return (c.google_rating||0)-(a.google_rating||0);
  return ((isUniquePre(c)?1:0)-(isUniquePre(a)?1:0))||a.preschool_name.localeCompare(c.preschool_name)});
 places=filtered.filter(function(p){return p.lat!=null});
 if(!keepShown)shownCount=24;
 $('precount').textContent=filtered.length+' of '+PRE.length+' preschools match · '+places.length+' pin'+(places.length===1?'':'s')+' on the map';
 renderCards();scheduleMap();
}
function tagChips(s,limit){
 return tagsOf(s).slice(0,limit||99).map(function(t){
  return '<button type="button" class="tagchip" data-tag="'+esc(t)+'" title="Filter by this tag">'+esc(t)+'</button>'}).join('');
}
function setTagFilter(t){
 if(mode==='preschools'){$('pretag').value=t;applyFilters();
  var el2=$('listhead');if(el2)el2.scrollIntoView({block:'start'});return}
 $('tagq').value=t;applyFilters();
 var el=$('listhead');if(el)el.scrollIntoView({block:'start'});
}
function bindTagChips(root){
 Array.prototype.forEach.call(root.querySelectorAll('.tagchip'),function(el){
  el.addEventListener('click',function(e){e.stopPropagation();if(currentSchool)closeSchool(true);setTagFilter(el.dataset.tag)});
 });
}
function evidenceBadge(s){
 var web=s.official_website||(s.profile&&s.profile.contact&&s.profile.contact.website);
 if(!web)return '<span class="chip evlow">No official website found</span>';
 return '<span class="chip evok">Official website checked</span>';
}
function igHandle(v){if(!v)return null;var h=String(v).trim().replace(/^@/,'');
 var mm=h.match(/instagram\.com\/([A-Za-z0-9_.]+)/i);if(mm)h=mm[1];
 h=h.replace(/\/+$/,'');
 if(!/^[A-Za-z0-9_.]+$/.test(h)||/^(explore|p|reel|reels|stories|accounts)$/i.test(h))return null;
 return h}
function instagramOf(rec){
 var c=(rec.profile&&rec.profile.contact)||rec.contact||{},soc=rec.social||{};
 /* Branch handle is primary; parent/brand only when no branch handle exists. */
 var branch=rec.instagram_branch||rec.instagram_branch_handle||rec.instagram_branch_url
  ||soc.instagram_branch||soc.branch||c.instagram_branch||c.instagram_branch_handle;
 var parent=rec.instagram_parent||rec.instagram_parent_handle||rec.instagram_parent_url
  ||rec.instagram_brand||rec.instagram_brand_handle||soc.instagram_parent||soc.parent
  ||c.instagram_parent||c.instagram_parent_handle;
 var generic=rec.instagram||rec.instagram_url||rec.instagram_handle
  ||soc.instagram||soc.instagram_url||c.instagram||c.instagram_url||c.instagram_handle;
 var scope=String(rec.instagram_scope||soc.instagram_scope||c.instagram_scope||'').toLowerCase();
 var h=igHandle(branch),sc='branch';
 if(!h&&generic&&scope!=='parent'&&scope!=='brand'){h=igHandle(generic);sc=scope==='branch'?'branch':''}
 if(!h){h=igHandle(parent)||(scope==='parent'||scope==='brand'?igHandle(generic):null);sc='parent'}
 if(!h){var urls=[].concat(rec.website?[rec.website]:[],rec.official_website?[rec.official_website]:[],
   rec.all_source_urls||[],rec.sources||[]);
  var nm=String(rec.school_name||rec.preschool_name||'').toLowerCase().replace(/[^a-z0-9]/g,'');
  for(var i=0;i<urls.length;i++){var m=String(urls[i]).match(/instagram\.com\/([A-Za-z0-9_.]+)/i);
   if(m&&igHandle(m[1])){
    var core=m[1].toLowerCase().replace(/[^a-z0-9]/g,'').replace(/(preschool|school|ahmedabad|official)+$/,'');
    if(core.length>=5&&(nm.indexOf(core)>=0||core.indexOf(nm.slice(0,8))>=0)){h=m[1];sc='branch';break}}}}
 if(!h)return null;
 return {handle:h,url:'https://www.instagram.com/'+h+'/',scope:sc}}
function igScopeLabel(ig){return ig.scope==='parent'?'Parent account on Instagram'
 :ig.scope==='branch'?'Branch account on Instagram':'On Instagram'}
function instaCard(rec){var ig=instagramOf(rec);if(!ig)return '';
 return '<div class="igcard"><span class="igmark" aria-hidden="true">'+ico('insta')+'</span>'
 +'<span class="igcard-main"><a class="igcard-handle" href="'+esc(ig.url)+'" target="_blank" rel="noopener" aria-label="Instagram @'+esc(ig.handle)+(ig.scope==='parent'?' (parent account)':'')+'">@'+esc(ig.handle)+'</a>'
 +'<span class="igcard-scope">'+igScopeLabel(ig)+'</span></span>'
 +'<span class="igcard-actions"><a href="'+esc(ig.url)+'" target="_blank" rel="noopener">View profile \u2197</a>'
 +'<button type="button" data-igtoggle aria-expanded="false" aria-controls="igpanel">Recent posts <span class="igchev" aria-hidden="true">\u25be</span></button></span></div>'}
function igEmbedBlock(permalink,label){
 return '<blockquote class="instagram-media" data-instgrm-permalink="'+esc(permalink)+'" data-instgrm-version="14">'
  +'<a href="'+esc(permalink)+'" target="_blank" rel="noopener">'+esc(label||'View on Instagram')+'</a></blockquote>'}
/* Collapsed by default: the embed markup sits inert in a <template> and
   Instagram's script is only fetched when the reader asks for posts. */
function instaPanel(rec){var ig=instagramOf(rec);if(!ig)return '';
 var posts=[].concat(rec.instagram_posts||[],rec.instagram_photos||[]).slice(0,5)
  .map(function(x){return typeof x==='string'?{permalink:x}:x})
  .filter(function(x){return x&&(x.permalink||(x.url&&!/instagram|cdninstagram/i.test(x.url)))});
 var body;
 if(posts.length){
  var slides=posts.map(function(x,i){
   var inner=(x.url&&!/instagram|cdninstagram/i.test(x.url))
    ?'<a href="'+esc(x.permalink||ig.url)+'" target="_blank" rel="noopener"><img src="'+esc(x.url)+'" alt="'+esc(x.caption||('Instagram photo from @'+ig.handle))+'" loading="lazy"></a>'
    :igEmbedBlock(x.permalink,'View post '+(i+1)+' on Instagram');
   return '<figure class="igslide">'+inner+(x.caption?'<figcaption>'+esc(x.caption)+'</figcaption>':'')+'</figure>'}).join('');
  body='<div class="igcarousel" data-igcarousel>'+slides+'</div>'
   +'<div class="ignav"><button type="button" data-igprev aria-label="Previous Instagram posts">\u2039</button>'
   +posts.map(function(x,i){return '<span class="igdot'+(i===0?' on':'')+'"></span>'}).join('')
   +'<button type="button" data-ignext aria-label="Next Instagram posts">\u203a</button></div>';
 }else{
  body=igEmbedBlock(ig.url,'View @'+ig.handle+' on Instagram');
 }
 return '<section class="igpanel" id="igpanel" hidden aria-label="Recent posts from @'+esc(ig.handle)+' on Instagram">'
  +'<div class="igpanel-head"><span class="igmark" aria-hidden="true">'+ico('insta')+'</span><b>Latest from @'+esc(ig.handle)+'</b>'
  +'<button type="button" class="igclose" data-igclose aria-label="Close Instagram posts">\u2715</button></div>'
  +'<div class="igpanel-body" data-igbody><template data-igtemplate>'+body+'</template>'
  +'<p class="igpanel-note">Not loading? <a href="'+esc(ig.url)+'" target="_blank" rel="noopener">Open @'+esc(ig.handle)+' on Instagram \u2197</a></p></div></section>'}
function initInstagram(root){
 var toggle=root.querySelector('[data-igtoggle]'),panel=root.querySelector('#igpanel');
 if(!toggle||!panel)return;
 var loaded=false;
 function loadEmbed(){
  if(loaded)return;loaded=true;
  var body=panel.querySelector('[data-igbody]'),tpl=panel.querySelector('[data-igtemplate]');
  if(tpl&&body)body.insertBefore(tpl.content.cloneNode(true),body.firstChild);
  var car=panel.querySelector('[data-igcarousel]');
  if(car){var dots=panel.querySelectorAll('.igdot');
   function step(dir){var slide=car.querySelector('.igslide');car.scrollBy({left:dir*((slide?slide.offsetWidth:320)+14),behavior:'smooth'})}
   var pv=panel.querySelector('[data-igprev]'),nx=panel.querySelector('[data-ignext]');
   if(pv)pv.addEventListener('click',function(){step(-1)});
   if(nx)nx.addEventListener('click',function(){step(1)});
   car.addEventListener('scroll',function(){var slide=car.querySelector('.igslide');if(!slide)return;
    var idx=Math.round(car.scrollLeft/(slide.offsetWidth+14));
    Array.prototype.forEach.call(dots,function(d,i){d.classList.toggle('on',i===idx)})});}
  if(!panel.querySelector('blockquote.instagram-media'))return;
  function process(){if(window.instgrm&&window.instgrm.Embeds)window.instgrm.Embeds.process()}
  if(window.instgrm){process();return}
  if(document.querySelector('script[data-igembed]')){var tm=setInterval(function(){if(window.instgrm){clearInterval(tm);process()}},300);
   setTimeout(function(){clearInterval(tm)},8000);return}
  var sc=document.createElement('script');sc.src='https://www.instagram.com/embed.js';sc.async=true;
  sc.setAttribute('data-igembed','1');sc.onload=process;document.body.appendChild(sc)}
 function setOpen(open){
  panel.hidden=!open;
  toggle.setAttribute('aria-expanded',open?'true':'false');
  if(open)loadEmbed()}
 toggle.addEventListener('click',function(){setOpen(panel.hidden)});
 var close=panel.querySelector('[data-igclose]');
 if(close)close.addEventListener('click',function(){setOpen(false);toggle.focus()})}
function riskFlags(s){
 var flags=[],name=s.school_name,campus=s.campus_branch||'';
 var blob=((s.confidence_notes||'')+' '+(s.board_affiliation||'')+' '+(s.infrastructure_quality_evidence||'')).toLowerCase();
 if(/shining spiral/i.test(name))flags.push('Continuity risk: fire destroyed the Grades section on 9 Nov 2026 and a rebuilding fundraiser is under way. Verify operating status, rebuilt classrooms and board/recognition pathway in writing before considering admission.');
 if(/brighton public/i.test(name))flags.push('High risk: premises were reported sealed over BU permission and recognition was reported at risk (2025 press coverage; resolution not retrieved). Do not pay fees until BU/recognition documents are seen.');
 if(/seventh-day/i.test(name))flags.push('Regulatory dispute: a Dec 2025 state takeover order barred fresh admissions; it was later reported withdrawn, with fresh notices in 2026. Confirm current Class 1 admission availability directly with the school.');
 if(/apollo/i.test(name)&&/vasna/i.test(campus))flags.push('Two Apollo CBSE records exist in Vasna (430551 for this Narayan Nagar Road address and 430281 at the Nirman High School address). Confirm exactly which unit/campus you are applying to.');
 if(/apollo/i.test(name)&&/gota/i.test(campus))flags.push('Board conflict: aggregators claim CBSE, but the UDISE-derived listing shows State Board and no CBSE SARAS record for Gota was found. Verify the board in writing.');
 if(/doon castle/i.test(name))flags.push('Name change: this Makarba/SG Highway campus (CBSE affiliation 430140) was formerly listed as Cosmos Castle International School SG Road; it is now a single merged entry as Doon Castle International School. The separate Cosmos Castle Green Campus at Godhavi (430336) is a different campus. Verify the current legal/operating name before applying.');
 if(/geneva/i.test(name))flags.push('Affiliation status: CBSE affiliation 430609 is on record and IB PYP was authorised in Aug 2026; IB DP is candidate status (not yet authorised) and MYP authorisation is not verified. Verify exact IB authorisation per programme before relying on Grades 6-12 IB pathways.');
 if(/mahatma gandhi international/i.test(name))flags.push('Verification: Cambridge Primary plus IB MYP/DP/CP are school-stated with no IB PYP; confirm the exact Cambridge-to-MYP grade boundary and current IB register listing with the school/IB directory.');
 if(/gems genesis/i.test(name))flags.push('Verification: CBSE 430333 and the Cambridge pathway are evidenced, but the stated IB/PYP element is not confirmed in IB register/directory listings checked — ask for the IB school code/authorisation letter.');
 if(/alpha international/i.test(name))flags.push('Verification: CISCE/ICSE is school-stated but the CISCE affiliation code was not verified in the directory; classes are evidenced Nursery-X only with no ISC/Class 12 evidence. Confirm the CISCE code and Class 10 examination centre in writing.');
 if(/vasani/i.test(name)&&/sargasan/i.test(campus))flags.push('Affiliation status: Sargasan (Gandhinagar district) states a CBSE curriculum, but no CBSE SARAS affiliation number was verified for this campus; affiliation 430285 belongs to the Nava Naroda campus only. Confirm in writing.');
 if(/unitedworld/i.test(name))flags.push('New school (opened 2026): CBSE affiliation was proposed/applied for, not confirmed retrieved. Watchlist only until the affiliation grant is seen.');
 if(/advait/i.test(name))flags.push('Affiliation status: described as a proposed/upcoming CBSE institution; no CBSE affiliation number was retrieved. Obtain the affiliation letter in writing.');
 if(/ssrvm|ravishankar/i.test(name)&&/satellite/i.test(campus))flags.push('Affiliation status: the school claims CBSE at Satellite, but the CBSE SARAS record found (430205) is for the Godhavi campus; no separate Satellite affiliation record was found. Confirm in writing, including the pathway after Class 8.');
 if(/gyanhills/i.test(name))flags.push('New 2026 school with no CBSE affiliation number retrieved — affiliation and viability unverified.');
 return flags;
}
function preCardHTML(p,i){
 return '<article class="card" data-i="'+i+'"><h3><span class="mapdot'+(p.lat==null?' nopin-dot':'')+'" aria-hidden="true"></span>'
 +'<button type="button" class="cardtitle" data-open="'+i+'">'+esc(p.preschool_name)+'</button>'+bookmarkBtnHTML(p)+'</h3>'
 +'<div class="meta">'+ico('pin')+esc(p._chain)+' · '+esc(p.branch_area)+esc(distLabel(p))+'</div>'
 +'<div class="facts">'
 +fact('clock','Programmes',esc(p.programmes.slice(0,4).join(' · '))+(p.programmes.length>4?' · +'+(p.programmes.length-4)+' more':''))
 +fact('users','Teacher–student ratio',p.teacher_student_ratio?esc(String(p.teacher_student_ratio).split('(')[0].trim()):'<span class="nv">Not publicly verified</span>')
 +fact('star','Google rating',p.google_rating!=null?rating(p):'<span class="nv">No rating found</span>')
 +fact('book','Pedagogy',esc(cleanTierText(p.pedagogy||prePedagogy(p).chips.join(' · '))))
 +'</div>'
 +'<div class="kv">'+prePedChips(p)
 +(isUniquePre(p)?'<span class="chip unique">Unique learning environment</span>':'')
 +(p._daycare?'<span class="chip">Daycare listed</span>':'')+areaCatChip(p)+admChip(p)+'</div>'
 +'<div class="tagrow">'+tagChips(p,3)+((p.tags||[]).length>3?'<span class="small">+'+(p.tags.length-3)+' tags</span>':'')+'</div>'
 +'<div class="cardactions"><button type="button" class="openbtn" data-open="'+i+'">View preschool '+ico('arrow')+'</button>'
 +(p.lat!=null?'<button type="button" class="locatebtn" data-locate="'+i+'">'+ico('pin')+'Show on map</button>':'<span class="nopin-note">No verified map point</span>')+'</div></article>';
}
function cardHTML(s,i){
 if(s.isPre)return preCardHTML(s,i);
 var flags=riskFlags(s);
 return '<article class="card" data-i="'+i+'"><h3><span class="mapdot'+(s.lat==null?' nopin-dot':'')+'" aria-hidden="true"></span>'
 +'<button type="button" class="cardtitle" data-open="'+i+'">'+esc(s.school_name)+'</button>'+bookmarkBtnHTML(s)+'</h3>'
 +'<div class="meta">'+ico('pin')+esc(s.campus_branch)+' · '+esc(s.area)+' · '+esc(cityOf(s))+esc(distLabel(s))+'</div>'
 +(flags.length?'<p class="riskline">'+ico('alert')+'<span>'+esc(flags[0].split(':')[0])+' — see home page</span></p>':'')
 +'<div class="facts">'
 +fact('book','Board',s.boards.map(function(b){return BOARD[b]}).join(' / '))
 +fact('rupee','Class 1 fee / year',s.fee_class_1_inr_annual==null?inr(null):inr(s.fee_class_1_inr_annual)+' <span class="feeyear">· '+esc(feeYearOfRec(s))+'</span>')
 +fact('star','Google rating',rating(s))
 +fact('pin','Neighbourhood',esc(areaCat(s)))
 +'</div>'
 +'<div class="kv"><span class="chip citychip">'+esc(cityOf(s))+'</span>'+schoolPedChip(s)+evidenceBadge(s)+admChip(s)+'</div>'
 +'<div class="tagrow">'+tagChips(s,3)+(tagsOf(s).length>3?'<span class="small">+'+(tagsOf(s).length-3)+' tags</span>':'')+'</div>'
 +'<div class="cardactions"><button type="button" class="openbtn" data-open="'+i+'">View school '+ico('arrow')+'</button>'
 +(s.lat!=null?'<button type="button" class="locatebtn" data-locate="'+i+'">'+ico('pin')+'Show on map</button>':'<span class="nopin-note">No verified map point</span>')+'</div></article>';
}
function renderCards(){
 var slice=filtered.slice(0,shownCount);
 var quizCard='<article class="card quizcard"><h3>Confused about boards?</h3>'
  +'<p>GSEB, CBSE, CISCE, Cambridge, IB or NIOS — answer 14 questions and see which fits your child, with every point explained.</p>'
  +'<button type="button" class="qbtn quizcard-btn">Take the 2-minute board quiz →</button></article>';
 $('cards').innerHTML=filtered.length?slice.map(function(s,i){
   return cardHTML(s,filtered.indexOf(s))+((i===8&&slice.length>9)?quizCard:'')}).join('')
  :(savedOnly?'<p>No saved '+(mode==='preschools'?'preschools':'schools')+' match. Tap Save on a card to add one, or turn off “Saved only”.</p>':mode==='preschools'?'<p>No preschools match these filters. Loosen the chain, programme or tag, or reset.</p>':'<p>No schools match these filters. Loosen the fee range, rating floor or tag, or reset.</p>');
 Array.prototype.forEach.call($('cards').querySelectorAll('.quizcard-btn'),function(el){
  el.addEventListener('click',function(){goToQuiz()})});
 if(window.__pmsSync)window.__pmsSync();
 Array.prototype.forEach.call($('cards').querySelectorAll('[data-open]'),function(el){
  el.addEventListener('click',function(){openSchool(filtered[+el.dataset.open])});
 });
 Array.prototype.forEach.call($('cards').querySelectorAll('[data-locate]'),function(el){
  el.addEventListener('click',function(){locateOnMap(filtered[+el.dataset.locate])});
 });
 Array.prototype.forEach.call($('cards').querySelectorAll('.card'),function(el){
  var s=filtered[+el.dataset.i];
  el.addEventListener('mouseenter',function(){highlight(s)});
  el.addEventListener('mouseleave',function(){if(!inMobileMapView())highlight(null)});
  el.addEventListener('focusin',function(){highlight(s)});
  el.addEventListener('focusout',function(e){if(!el.contains(e.relatedTarget)&&!inMobileMapView())highlight(null)});
  el.addEventListener('click',function(e){
   if(e.target.closest&&e.target.closest('button,a'))return;
   if(s.lat!=null)locateOnMap(s)});
 });
 bindTagChips($('cards'));
 var more=$('showmore');
 if(filtered.length>shownCount){more.hidden=false;more.textContent='Show more '+(mode==='preschools'?'preschools':'schools')+' ('+shownCount+' of '+filtered.length+' shown)'}
 else more.hidden=true;
 var noPin=filtered.filter(function(s){return s.lat==null});
 var noun=mode==='preschools'?'preschool':'school';
 $('mapnote').innerHTML=noPin.length?('<details class="nopin"><summary>'+noPin.length+' matching '+noun+(noPin.length===1?' has':'s have')
  +' no map pin. Tap to list them.</summary><p class="small">'
  +noPin.map(function(s){return esc(s.school_name)+' ('+esc(s.area)+')'}).join(' · ')
  +'</p></details>'):'';
}
var panTimer=null,cardScrollTimer=null,mapZoomed=false;
function highlight(s,opts){
 opts=opts||{};
 selectedSchool=s;
 Array.prototype.forEach.call($('cards').querySelectorAll('.card'),function(el){
  el.classList.toggle('sel',!!s&&filtered[+el.dataset.i]===s)});
 Array.prototype.forEach.call(document.querySelectorAll('.fb-pin'),function(el){
  el.classList.toggle('pin--on',!!s&&places[+el.dataset.i]===s)});
 if(mapHandle&&!mapDead&&!opts.fromMap){var pi=s?places.indexOf(s):-1;
  try{mapHandle.selectPlace(pi>=0?pi:null)}catch(e){}}
 else if(!mapDead){
  Array.prototype.forEach.call(document.querySelectorAll('#map .pin'),function(el){
   el.classList.toggle('pin--on',!!s&&places[+el.dataset.i]===s)});}
 clearTimeout(panTimer);
 if(s&&s.lat!=null&&!opts.fromMap&&opts.ensure!==false){
  if(opts.immediate)ensureMapVisible(s,opts.force);
  else panTimer=setTimeout(function(){if(selectedSchool===s)ensureMapVisible(s,false)},280);
 }
}
function highlightFromMap(s){
 /* Hovering a point only highlights: the name label shows on the map and
    the card is outlined in place if rendered. Never scroll the list. */
 highlight(s,{fromMap:true});
}
function inMobileMapView(){
 return window.matchMedia('(max-width:900px)').matches&&document.body.dataset.view==='map';
}
function mapIsVisible(){
 var mb=document.querySelector('.mapbox');
 return !!mb&&mb.getBoundingClientRect().width>0&&getComputedStyle(mb).display!=='none';
}
function ensureMapVisible(s,force){
 if(!s||s.lat==null||!mapIsVisible())return false;
 return mapDead?fbEnsure(s,force):liveEnsure(s,force);
}
function liveEnsure(s,force){
 var idx=places.indexOf(s);if(idx<0)return false;
 var pin=document.querySelector('#map .pin[data-i="'+idx+'"]'),mapEl=$('map');
 if(!pin||!mapEl)return false;
 var mr=mapEl.getBoundingClientRect(),pr=pin.getBoundingClientRect();
 var cx=pr.left+pr.width/2,cy=pr.top+pr.height/2,margin=64;
 var off=cx<mr.left+margin||cx>mr.right-margin||cy<mr.top+margin||cy>mr.bottom-margin;
 var crowded=0;
 Array.prototype.forEach.call(document.querySelectorAll('#map .pin'),function(el){
  var r=el.getBoundingClientRect(),dx=r.left+r.width/2-cx,dy=r.top+r.height/2-cy;
  if(dx*dx+dy*dy<34*34)crowded++});
 if(off||(crowded>6&&(!mapZoomed||force))){
  renderMap({center:{lat:s.lat,lng:s.lng},zoom:14});
 }
 return true;
}
function locateOnMap(s){
 if(!s||s.lat==null)return;
 highlight(s,{ensure:false});
 var narrow=window.matchMedia('(max-width:900px)').matches;
 function go(){
  if(selectedSchool!==s)return;
  highlight(s,{ensure:false});
  if(!ensureMapVisible(s,true))
   setTimeout(function(){if(selectedSchool===s)ensureMapVisible(s,true)},450);
 }
 if(narrow&&document.body.dataset.view!=='map'){
  $('vt-map').click();
  requestAnimationFrame(function(){requestAnimationFrame(function(){
   go();$('listhead').scrollIntoView({block:'start'})})});
 }else{
  go();
  if(narrow)$('listhead').scrollIntoView({block:'start'});
 }
}
var mapTimer=null;
function scheduleMap(){
 clearTimeout(mapTimer);
 if(['q','tagq','preq','pretag'].indexOf(document.activeElement&&document.activeElement.id)>=0)mapTimer=setTimeout(renderMap,180);
 else renderMap();
}
function showFallback(){
 if(mapDead){renderFallback();return}
 mapDead=true;mapHandle=null;
 $('map').style.display='none';$('fallback').style.display='block';
 renderFallback();
}
function renderMap(viewOpts){
 if(mapDead){renderFallback();return}
 if(mapHandle){try{mapHandle.destroy()}catch(e){} mapHandle=null}
 if(!places.length){
  $('map-fit').hidden=true;mapZoomed=false;
  $('map').innerHTML='<p style="padding:20px" class="sans">No pinned '+(mode==='preschools'?'preschools':'schools')+' match these filters.</p>';return}
 $('map').innerHTML='';
 var pts=places.map(function(s){return{lat:s.lat,lng:s.lng,label:s.school_name,school:s}});
 try{
 mapHandle=MapHelpers.mountMap($('map'),{places:pts,baseStyle:'light',
  center:viewOpts&&viewOpts.center?viewOpts.center:undefined,
  zoom:viewOpts&&viewOpts.zoom?viewOpts.zoom:undefined,
  marker:function(place,i,sel){
   return '<div class="pin'+(sel?' pin--on':'')+'" data-i="'+i+'" title="'+esc(place.label)+'"><span class="pin-dot"></span><span class="pin-label">'+esc(place.label)+'</span></div>'},
  onSelectPlace:function(i){
   if(i==null){highlight(null);return}
   var s=places[i];if(!s)return;
   highlight(s,{ensure:false});openSchool(s)}
 },showFallback);
 if(!mapHandle)showFallback();
 else{
  mapZoomed=!!viewOpts;
  $('map-fit').hidden=!viewOpts;
  var si=selectedSchool?places.indexOf(selectedSchool):-1;
  if(si>=0){try{mapHandle.selectPlace(si)}catch(e){}}
 }
 }catch(e){showFallback()}
}
(function(){
 var mapEl=$('map');
 $('map-fit').addEventListener('click',function(){renderMap()});
 mapEl.addEventListener('mouseover',function(e){
  var pin=e.target.closest?e.target.closest('.pin'):null;if(!pin)return;
  var s=places[+pin.dataset.i];
  if(!s||(s===selectedSchool&&pin.classList.contains('pin--on')))return;
  highlightFromMap(s)});
 mapEl.addEventListener('mouseout',function(e){
  var pin=e.target.closest?e.target.closest('.pin'):null;if(!pin)return;
  if(e.relatedTarget&&pin.contains(e.relatedTarget))return;
  if(selectedSchool===places[+pin.dataset.i])highlight(null)});
})();
var FB={lat:23.09,lng:72.56,zoom:11,w:900,h:620};
var fbView={k:1,tx:0,ty:0},fbStageW=900,fbStageH=620,fbDragMoved=false;
function fbProject(lat,lng){
 var world=256*Math.pow(2,FB.zoom);
 function wx(v){return (v+180)/360*world}
 function wy(v){var r=v*Math.PI/180;return (1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*world}
 return {fx:(wx(lng)-wx(FB.lng)+FB.w/2)/FB.w, fy:(wy(lat)-wy(FB.lat)+FB.h/2)/FB.h};
}
function fbSizeStage(){
 var v=$('fb-view'),vw=v.clientWidth,vh=v.clientHeight,aspect=FB.w/FB.h;
 fbStageW=Math.max(vw,vh*aspect);fbStageH=fbStageW/aspect;
 var st=$('fb-stage');st.style.width=fbStageW+'px';st.style.height=fbStageH+'px';
}
var fbAnimTimer=null;
function fbApply(anim){
 var v=$('fb-view'),vw=v.clientWidth,vh=v.clientHeight,st=$('fb-stage');
 if(anim){st.classList.add('anim');clearTimeout(fbAnimTimer);
  fbAnimTimer=setTimeout(function(){st.classList.remove('anim')},550)}
 var sw=fbStageW*fbView.k,sh=fbStageH*fbView.k;
 fbView.tx=sw<=vw?(vw-sw)/2:Math.min(0,Math.max(vw-sw,fbView.tx));
 fbView.ty=sh<=vh?(vh-sh)/2:Math.min(0,Math.max(vh-sh,fbView.ty));
 st.style.transform='translate('+fbView.tx+'px,'+fbView.ty+'px) scale('+fbView.k+')';
 st.style.setProperty('--inv',1/fbView.k);
}
function fbFit(anim){
 var v=$('fb-view'),vw=v.clientWidth,vh=v.clientHeight;
 if(!places.length){fbView={k:1,tx:0,ty:0};fbApply(anim);return}
 var xs=[],ys=[];
 places.forEach(function(s){var p=fbProject(s.lat,s.lng);xs.push(p.fx*fbStageW);ys.push(p.fy*fbStageH)});
 var minX=Math.min.apply(null,xs),maxX=Math.max.apply(null,xs),
     minY=Math.min.apply(null,ys),maxY=Math.max.apply(null,ys);
 var pad=44,bw=Math.max(maxX-minX,1),bh=Math.max(maxY-minY,1);
 var k=places.length===1?2.6:Math.min((vw-pad*2)/bw,(vh-pad*2)/bh);
 fbView.k=Math.max(0.85,Math.min(4,k));
 fbView.tx=vw/2-fbView.k*(minX+maxX)/2;
 fbView.ty=vh/2-fbView.k*(minY+maxY)/2;
 fbApply(anim);
}
function fbEnsure(s,force){
 var v=$('fb-view');if(!v.clientWidth||places.indexOf(s)<0)return false;
 var p=fbProject(s.lat,s.lng),sx=p.fx*fbStageW,sy=p.fy*fbStageH;
 var cx=fbView.tx+fbView.k*sx,cy=fbView.ty+fbView.k*sy,margin=64;
 var off=cx<margin||cx>v.clientWidth-margin||cy<margin||cy>v.clientHeight-margin;
 var crowded=0;
 places.forEach(function(o){var q=fbProject(o.lat,o.lng);
  var dx=fbView.tx+fbView.k*q.fx*fbStageW-cx,dy=fbView.ty+fbView.k*q.fy*fbStageH-cy;
  if(dx*dx+dy*dy<34*34)crowded++});
 if(!off&&crowded<=6&&(!force||fbView.k>=1.4))return true;
 if(!force&&!off&&fbView.k>=1.9)return true;
 var k2=fbView.k;
 if(crowded>6||force)k2=Math.max(k2,2.1);
 fbView.k=Math.min(3.4,k2);
 fbView.tx=v.clientWidth/2-fbView.k*sx;
 fbView.ty=v.clientHeight/2-fbView.k*sy;
 fbApply(true);
 return true;
}
function renderFallback(){
 fbSizeStage();
 $('fb-empty').hidden=places.length>0;$('fb-empty').textContent='No pinned '+(mode==='preschools'?'preschools':'schools')+' match these filters.';
 $('fb-pins').innerHTML=places.map(function(s,i){
  var p=fbProject(s.lat,s.lng);
  return '<button type="button" class="fb-pin'+(s===selectedSchool?' pin--on':'')+'" data-i="'+i
   +'" style="left:'+(p.fx*100)+'%;top:'+(p.fy*100)+'%'
   +'" title="'+esc(s.school_name)+'" aria-label="'+esc(s.school_name)+' — open home page"><span class="pin-dot"></span><span class="pin-label">'+esc(s.school_name)+'</span></button>';
 }).join('');
 Array.prototype.forEach.call($('fb-pins').querySelectorAll('.fb-pin'),function(el){
  var s=places[+el.dataset.i];
  el.addEventListener('pointerdown',function(e){e.stopPropagation()});
  el.addEventListener('click',function(){highlight(s,{ensure:false});openSchool(s)});
  el.addEventListener('mouseenter',function(){highlightFromMap(s)});
  el.addEventListener('mouseleave',function(){if(selectedSchool===s)highlight(null)});
  el.addEventListener('focus',function(){highlightFromMap(s)});
  el.addEventListener('blur',function(){if(selectedSchool===s)highlight(null)});
 });
 fbFit(true);
}
function fbZoom(factor,cx,cy){
 var v=$('fb-view');
 if(cx==null){cx=v.clientWidth/2;cy=v.clientHeight/2}
 var k2=Math.max(0.85,Math.min(4.5,fbView.k*factor)),r=k2/fbView.k;
 fbView.tx=cx-(cx-fbView.tx)*r;fbView.ty=cy-(cy-fbView.ty)*r;fbView.k=k2;
 fbApply(false);
}
(function(){
 var view=$('fb-view'),pointers={},lastPinch=0,startX=0,startY=0,startTx=0,startTy=0;
 $('fb-in').addEventListener('click',function(){fbZoom(1.4)});
 $('fb-out').addEventListener('click',function(){fbZoom(1/1.4)});
 $('fb-fit').addEventListener('click',function(){fbFit(true)});
 view.addEventListener('pointerdown',function(e){
  if(e.target.closest&&e.target.closest('.mapctl'))return;
  pointers[e.pointerId]={x:e.clientX,y:e.clientY};
  var ids=Object.keys(pointers);
  if(ids.length===1){startX=e.clientX;startY=e.clientY;startTx=fbView.tx;startTy=fbView.ty;fbDragMoved=false}
  if(ids.length===2){var a=pointers[ids[0]],b=pointers[ids[1]];
   lastPinch=Math.hypot(a.x-b.x,a.y-b.y)}
  view.classList.add('dragging');
 });
 view.addEventListener('pointermove',function(e){
  if(!pointers[e.pointerId])return;
  pointers[e.pointerId]={x:e.clientX,y:e.clientY};
  var ids=Object.keys(pointers),rect=view.getBoundingClientRect();
  if(ids.length===2){
   var a=pointers[ids[0]],b=pointers[ids[1]],d=Math.hypot(a.x-b.x,a.y-b.y);
   if(lastPinch>0&&d>0)fbZoom(d/lastPinch,(a.x+b.x)/2-rect.left,(a.y+b.y)/2-rect.top);
   lastPinch=d;fbDragMoved=true;return;
  }
  var dx=e.clientX-startX,dy=e.clientY-startY;
  if(Math.abs(dx)+Math.abs(dy)>6)fbDragMoved=true;
  if(fbDragMoved){fbView.tx=startTx+dx;fbView.ty=startTy+dy;fbApply(false)}
 });
 function endPointer(e){
  delete pointers[e.pointerId];
  if(!Object.keys(pointers).length){
   view.classList.remove('dragging');
   setTimeout(function(){fbDragMoved=false},60);
  }
 }
 view.addEventListener('click',function(e){
  if(fbDragMoved)return;
  if(e.target.closest&&(e.target.closest('.fb-pin')||e.target.closest('.mapctl')))return;
  highlight(null)});
 view.addEventListener('pointerup',endPointer);
 view.addEventListener('pointercancel',endPointer);
 view.addEventListener('wheel',function(e){
  if(!e.ctrlKey)return;
  e.preventDefault();
  var rect=view.getBoundingClientRect();
  fbZoom(e.deltaY<0?1.15:1/1.15,e.clientX-rect.left,e.clientY-rect.top);
 },{passive:false});
 var resizeTimer=null;
 window.addEventListener('resize',function(){
  if(!mapDead)return;
  clearTimeout(resizeTimer);
  resizeTimer=setTimeout(renderFallback,150);
 });
})();
function srcLink(url,label){return url?' <a href="'+esc(url)+'" target="_blank" rel="noopener">'+esc(label||'source')+'</a>':''}
/* "Open in maps" / Directions links, built inline so they never depend on
   data:application/javascript;base64,dmFyIE1hcEhlbHBlcnMgPSAoKCkgPT4gewogIHZhciBfX2RlZlByb3AgPSBPYmplY3QuZGVmaW5lUHJvcGVydHk7CiAgdmFyIF9fZ2V0T3duUHJvcERlc2MgPSBPYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yOwogIHZhciBfX2dldE93blByb3BOYW1lcyA9IE9iamVjdC5nZXRPd25Qcm9wZXJ0eU5hbWVzOwogIHZhciBfX2hhc093blByb3AgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5OwogIHZhciBfX2V4cG9ydCA9ICh0YXJnZXQsIGFsbCkgPT4gewogICAgZm9yICh2YXIgbmFtZSBpbiBhbGwpCiAgICAgIF9fZGVmUHJvcCh0YXJnZXQsIG5hbWUsIHsgZ2V0OiBhbGxbbmFtZV0sIGVudW1lcmFibGU6IHRydWUgfSk7CiAgfTsKICB2YXIgX19jb3B5UHJvcHMgPSAodG8sIGZyb20sIGV4Y2VwdCwgZGVzYykgPT4gewogICAgaWYgKGZyb20gJiYgdHlwZW9mIGZyb20gPT09ICJvYmplY3QiIHx8IHR5cGVvZiBmcm9tID09PSAiZnVuY3Rpb24iKSB7CiAgICAgIGZvciAobGV0IGtleSBvZiBfX2dldE93blByb3BOYW1lcyhmcm9tKSkKICAgICAgICBpZiAoIV9faGFzT3duUHJvcC5jYWxsKHRvLCBrZXkpICYmIGtleSAhPT0gZXhjZXB0KQogICAgICAgICAgX19kZWZQcm9wKHRvLCBrZXksIHsgZ2V0OiAoKSA9PiBmcm9tW2tleV0sIGVudW1lcmFibGU6ICEoZGVzYyA9IF9fZ2V0T3duUHJvcERlc2MoZnJvbSwga2V5KSkgfHwgZGVzYy5lbnVtZXJhYmxlIH0pOwogICAgfQogICAgcmV0dXJuIHRvOwogIH07CiAgdmFyIF9fdG9Db21tb25KUyA9IChtb2QpID0+IF9fY29weVByb3BzKF9fZGVmUHJvcCh7fSwgIl9fZXNNb2R1bGUiLCB7IHZhbHVlOiB0cnVlIH0pLCBtb2QpOwoKICAvLyAuLi9zY3JpcHRzL21hcF9oZWxwZXJzLm1qcwogIHZhciBtYXBfaGVscGVyc19leHBvcnRzID0ge307CiAgX19leHBvcnQobWFwX2hlbHBlcnNfZXhwb3J0cywgewogICAgYnVpbGRTdGF0aWNNYXBVcmw6ICgpID0+IGJ1aWxkU3RhdGljTWFwVXJsLAogICAgaGVhdG1hcE92ZXJsYXk6ICgpID0+IGhlYXRtYXBPdmVybGF5LAogICAgbWFwc0RpcmVjdGlvbnNVcmw6ICgpID0+IG1hcHNEaXJlY3Rpb25zVXJsLAogICAgbWFwc1NlYXJjaFVybDogKCkgPT4gbWFwc1NlYXJjaFVybCwKICAgIG1vdW50Q2hvcm9wbGV0aDogKCkgPT4gbW91bnRDaG9yb3BsZXRoLAogICAgbW91bnRNYXA6ICgpID0+IG1vdW50TWFwLAogICAgbW91bnRQbGFjZUxpc3RNYXA6ICgpID0+IG1vdW50UGxhY2VMaXN0TWFwCiAgfSk7CiAgdmFyIFNUQVRJQ19NQVBfQkFTRSA9ICJodHRwczovL2V4dGVybmFsLnh4LmZiY2RuLm5ldC9zdGF0aWNfbWFwLnBocCI7CiAgZnVuY3Rpb24gYnVpbGRTdGF0aWNNYXBVcmwob3B0cykgewogICAgY29uc3QgcGFyYW1zID0gbmV3IFVSTFNlYXJjaFBhcmFtcygpOwogICAgcGFyYW1zLnNldCgidiIsICIyMDY3Iik7CiAgICBwYXJhbXMuc2V0KCJjY2IiLCAiNC00Iik7CiAgICBwYXJhbXMuc2V0KCJjZW50ZXIiLCBgJHtvcHRzLmNlbnRlclswXX0sJHtvcHRzLmNlbnRlclsxXX1gKTsKICAgIHBhcmFtcy5zZXQoInpvb20iLCBTdHJpbmcob3B0cy56b29tKSk7CiAgICBwYXJhbXMuc2V0KCJzaXplIiwgYCR7b3B0cy53aWR0aCA/PyA0MDB9eCR7b3B0cy5oZWlnaHQgPz8gNDAwfWApOwogICAgaWYgKG9wdHMuc2NhbGUgIT0gbnVsbCkgcGFyYW1zLnNldCgic2NhbGUiLCBTdHJpbmcob3B0cy5zY2FsZSkpOwogICAgaWYgKG9wdHMuZm9ybWF0KSBwYXJhbXMuc2V0KCJmb3JtYXQiLCBvcHRzLmZvcm1hdCk7CiAgICBpZiAob3B0cy50aGVtZSkgcGFyYW1zLnNldCgidGhlbWUiLCBvcHRzLnRoZW1lKTsKICAgIGlmIChvcHRzLmxhbmd1YWdlKSBwYXJhbXMuc2V0KCJsYW5ndWFnZSIsIG9wdHMubGFuZ3VhZ2UpOwogICAgaWYgKG9wdHMucmVnaW9uKSBwYXJhbXMuc2V0KCJyZWdpb24iLCBvcHRzLnJlZ2lvbik7CiAgICBwYXJhbXMuc2V0KCJzaG93X2F0dHJpYnV0aW9uIiwgIjEiKTsKICAgIHBhcmFtcy5zZXQoIl9uY19jbGllbnRfY2FsbGVyIiwgIk11c2VfQXJ0aWZhY3QiKTsKICAgIHBhcmFtcy5zZXQoIl9uY19jbGllbnRfaWQiLCAiYXJ0aWZhY3Rfc3RhdGljIik7CiAgICBpZiAob3B0cy5tYXJrZXJzPy5sZW5ndGgpIHsKICAgICAgcGFyYW1zLnNldCgibWFya2VycyIsIG9wdHMubWFya2Vycy5tYXAoKG0pID0+IFsKICAgICAgICAuLi5tLnNjYWxlICYmIG0uc2NhbGUgIT09IDEgPyBbYHNjYWxlOiR7bS5zY2FsZX1gXSA6IFtdLAogICAgICAgIGAke20ucG9zaXRpb25bMF19LCR7bS5wb3NpdGlvblsxXX1gCiAgICAgIF0uam9pbigifCIpKS5qb2luKCJ8IikpOwogICAgfQogICAgcmV0dXJuIGAke1NUQVRJQ19NQVBfQkFTRX0/JHtwYXJhbXMudG9TdHJpbmcoKX1gOwogIH0KICBmdW5jdGlvbiBwbGFjZVF1ZXJ5KHBsYWNlKSB7CiAgICBjb25zdCBwYXJ0cyA9IFtdOwogICAgY29uc3QgYWxyZWFkeVNhaWQgPSAoaGF5c3RhY2ssIG5lZWRsZSkgPT4gewogICAgICBjb25zdCBlc2NhcGVkID0gbmVlZGxlLnJlcGxhY2UoL1suKis/XiR7fSgpfFtcXVxcXS9nLCAiXFwkJiIpOwogICAgICByZXR1cm4gbmV3IFJlZ0V4cChgKF58W15hLXowLTldKSR7ZXNjYXBlZH0oW15hLXowLTldfCQpYCwgImkiKS50ZXN0KGhheXN0YWNrKTsKICAgIH07CiAgICBmb3IgKGNvbnN0IHJhdyBvZiBbCiAgICAgIHBsYWNlLnZlbnVlIHx8IHBsYWNlLmxhYmVsLAogICAgICBwbGFjZS5hZGRyZXNzLAogICAgICBwbGFjZS5sb2NhbGl0eSwKICAgICAgcGxhY2UucmVnaW9uLAogICAgICBwbGFjZS5jb3VudHJ5CiAgICBdKSB7CiAgICAgIGNvbnN0IHZhbHVlID0gKHJhdyB8fCAiIikudHJpbSgpOwogICAgICBpZiAoIXZhbHVlKSBjb250aW51ZTsKICAgICAgaWYgKGFscmVhZHlTYWlkKHBhcnRzLmpvaW4oIiwgIiksIHZhbHVlKSkgY29udGludWU7CiAgICAgIHBhcnRzLnB1c2godmFsdWUpOwogICAgfQogICAgcmV0dXJuIHBhcnRzLmpvaW4oIiwgIik7CiAgfQogIGZ1bmN0aW9uIHBsYWNlVGFyZ2V0KHBsYWNlKSB7CiAgICBjb25zdCBuYW1lID0gKHBsYWNlLnZlbnVlIHx8IHBsYWNlLmxhYmVsIHx8ICIiKS50cmltKCk7CiAgICBjb25zdCBoYXNMb2NhdG9yID0gQm9vbGVhbigKICAgICAgcGxhY2UuYWRkcmVzcyAmJiBwbGFjZS5hZGRyZXNzLnRyaW0oKSB8fCBwbGFjZS5sb2NhbGl0eSAmJiBwbGFjZS5sb2NhbGl0eS50cmltKCkKICAgICk7CiAgICBpZiAobmFtZSAmJiBoYXNMb2NhdG9yKSByZXR1cm4gcGxhY2VRdWVyeShwbGFjZSk7CiAgICBpZiAodHlwZW9mIHBsYWNlLmxhdCA9PT0gIm51bWJlciIgJiYgdHlwZW9mIHBsYWNlLmxuZyA9PT0gIm51bWJlciIpIHsKICAgICAgcmV0dXJuIGAke3BsYWNlLmxhdH0sJHtwbGFjZS5sbmd9YDsKICAgIH0KICAgIHJldHVybiBwbGFjZVF1ZXJ5KHBsYWNlKTsKICB9CiAgZnVuY3Rpb24gaXNDb29yZGluYXRlUGFpcih2YWx1ZSkgewogICAgcmV0dXJuIC9eLT9cZCsoPzpcLlxkKyk/LC0/XGQrKD86XC5cZCspPyQvLnRlc3QodmFsdWUudHJpbSgpKTsKICB9CiAgZnVuY3Rpb24gZW5jb2RlTWFwc1ZhbHVlKHZhbHVlKSB7CiAgICBjb25zdCB0cmltbWVkID0gdmFsdWUudHJpbSgpOwogICAgaWYgKGlzQ29vcmRpbmF0ZVBhaXIodHJpbW1lZCkpIHJldHVybiB0cmltbWVkOwogICAgcmV0dXJuIGVuY29kZVVSSUNvbXBvbmVudCh0cmltbWVkKTsKICB9CiAgZnVuY3Rpb24gbWFwc1VybChiYXNlLCBwYXJhbXMpIHsKICAgIGNvbnN0IHF1ZXJ5ID0gT2JqZWN0LmVudHJpZXMocGFyYW1zKS5maWx0ZXIoKGVudHJ5KSA9PiBCb29sZWFuKGVudHJ5WzFdKSkubWFwKChba2V5LCB2YWx1ZV0pID0+IGAke2VuY29kZVVSSUNvbXBvbmVudChrZXkpfT0ke2VuY29kZU1hcHNWYWx1ZSh2YWx1ZSl9YCkuam9pbigiJiIpOwogICAgcmV0dXJuIGAke2Jhc2V9PyR7cXVlcnl9YDsKICB9CiAgZnVuY3Rpb24gbWFwc1NlYXJjaFVybChwbGFjZSkgewogICAgY29uc3QgcXVlcnkgPSBwbGFjZVRhcmdldChwbGFjZSk7CiAgICBpZiAoIXF1ZXJ5KSByZXR1cm4gbnVsbDsKICAgIHJldHVybiBtYXBzVXJsKCJodHRwczovL3d3dy5nb29nbGUuY29tL21hcHMvc2VhcmNoLyIsIHsKICAgICAgYXBpOiAiMSIsCiAgICAgIHF1ZXJ5CiAgICB9KTsKICB9CiAgZnVuY3Rpb24gbWFwc0RpcmVjdGlvbnNVcmwoZGVzdGluYXRpb24sIG9wdGlvbnMgPSB7fSkgewogICAgY29uc3QgZGVzdGluYXRpb25WYWx1ZSA9IHBsYWNlVGFyZ2V0KGRlc3RpbmF0aW9uKTsKICAgIGlmICghZGVzdGluYXRpb25WYWx1ZSkgcmV0dXJuIG51bGw7CiAgICByZXR1cm4gbWFwc1VybCgiaHR0cHM6Ly93d3cuZ29vZ2xlLmNvbS9tYXBzL2Rpci8iLCB7CiAgICAgIGFwaTogIjEiLAogICAgICBkZXN0aW5hdGlvbjogZGVzdGluYXRpb25WYWx1ZSwKICAgICAgb3JpZ2luOiBvcHRpb25zLm9yaWdpbiA/IGAke29wdGlvbnMub3JpZ2luLmxhdH0sJHtvcHRpb25zLm9yaWdpbi5sbmd9YCA6IHZvaWQgMCwKICAgICAgdHJhdmVsbW9kZTogb3B0aW9ucy50cmF2ZWxtb2RlCiAgICB9KTsKICB9CiAgZnVuY3Rpb24gbW91bnRNYXAoY29udGFpbmVyLCBvcHRpb25zLCBvblVuYXZhaWxhYmxlKSB7CiAgICBjb25zdCB7IHN1cHBvcnRlZCB9ID0gZ2xvYmFsVGhpcy5IYXRjaE1hcHMuaXNNZXRhTWFwU3VwcG9ydGVkKCk7CiAgICBpZiAoIXN1cHBvcnRlZCkgewogICAgICBvblVuYXZhaWxhYmxlKCk7CiAgICAgIHJldHVybiBudWxsOwogICAgfQogICAgcmV0dXJuIGdsb2JhbFRoaXMuSGF0Y2hNYXBzLm1vdW50TWFwKGNvbnRhaW5lciwgewogICAgICAuLi5vcHRpb25zLAogICAgICBjbGllbnRJZDogImFydGlmYWN0X3dlYiIsCiAgICAgIG9uRmF0YWxFcnJvcjogb25VbmF2YWlsYWJsZQogICAgfSk7CiAgfQogIGZ1bmN0aW9uIG1vdW50UGxhY2VMaXN0TWFwKGNvbnRhaW5lciwgb3B0aW9ucywgb25VbmF2YWlsYWJsZSkgewogICAgY29uc3QgeyByb3dzLCBzZWxlY3RlZENsYXNzID0gIm1hcC1zZWxlY3RlZCIsIC4uLm1hcE9wdGlvbnMgfSA9IG9wdGlvbnM7CiAgICBjb25zdCBoaWdobGlnaHQgPSAoaW5kZXgsIHNjcm9sbCkgPT4gewogICAgICByb3dzLmZvckVhY2goKHJvdywgaSkgPT4gcm93LmNsYXNzTGlzdC50b2dnbGUoc2VsZWN0ZWRDbGFzcywgaSA9PT0gaW5kZXgpKTsKICAgICAgaWYgKHNjcm9sbCAmJiBpbmRleCAhPT0gbnVsbCkgewogICAgICAgIHJvd3NbaW5kZXhdLnNjcm9sbEludG9WaWV3KHsgYmxvY2s6ICJuZWFyZXN0IiB9KTsKICAgICAgfQogICAgfTsKICAgIGNvbnN0IG1hcCA9IG1vdW50TWFwKGNvbnRhaW5lciwgewogICAgICAuLi5tYXBPcHRpb25zLAogICAgICBtYXJrZXI6IChfcGxhY2UsIGluZGV4LCBzZWxlY3RlZCkgPT4gYDxkaXYgY2xhc3M9InBpbiR7c2VsZWN0ZWQgPyAiIHBpbi0tb24iIDogIiJ9Ij4ke2luZGV4ICsgMX08L2Rpdj5gLAogICAgICBvblNlbGVjdFBsYWNlOiAoaW5kZXgpID0+IGhpZ2hsaWdodChpbmRleCwgdHJ1ZSkKICAgIH0sIG9uVW5hdmFpbGFibGUpOwogICAgaWYgKG1hcCA9PT0gbnVsbCkgcmV0dXJuIG51bGw7CiAgICByb3dzLmZvckVhY2goKHJvdywgaW5kZXgpID0+IHsKICAgICAgcm93LmFkZEV2ZW50TGlzdGVuZXIoImNsaWNrIiwgKCkgPT4gewogICAgICAgIG1hcC5zZWxlY3RQbGFjZShpbmRleCk7CiAgICAgICAgaGlnaGxpZ2h0KGluZGV4LCBmYWxzZSk7CiAgICAgIH0pOwogICAgfSk7CiAgICByZXR1cm4gbWFwOwogIH0KICBmdW5jdGlvbiBoZWF0bWFwT3ZlcmxheShpZCwgZGF0YSwgY29sb3JTdG9wcywgcmFkaXVzID0gMjApIHsKICAgIHJldHVybiB7CiAgICAgIGlkLAogICAgICBkYXRhLAogICAgICBsYXllcnM6IFt7CiAgICAgICAgaWQ6IGAke2lkfS1kZW5zaXR5YCwKICAgICAgICB0eXBlOiAiaGVhdG1hcCIsCiAgICAgICAgc291cmNlOiBpZCwKICAgICAgICBwYWludDogewogICAgICAgICAgImhlYXRtYXAtcmFkaXVzIjogcmFkaXVzLAogICAgICAgICAgImhlYXRtYXAtY29sb3IiOiBbImludGVycG9sYXRlIiwgWyJsaW5lYXIiXSwgWyJoZWF0bWFwLWRlbnNpdHkiXSwgLi4uY29sb3JTdG9wc10KICAgICAgICB9CiAgICAgIH1dCiAgICB9OwogIH0KICBhc3luYyBmdW5jdGlvbiBtb3VudENob3JvcGxldGgoY29udGFpbmVyLCBvcHRpb25zLCBvblVuYXZhaWxhYmxlKSB7CiAgICBjb25zdCB7CiAgICAgIGJvdW5kYXJ5VXJsLAogICAgICByb3dzLAogICAgICBmZWF0dXJlS2V5LAogICAgICByb3dLZXksCiAgICAgIHZhbHVlS2V5LAogICAgICBjb2xvclN0b3BzLAogICAgICBvdXRsaW5lQ29sb3IsCiAgICAgIG1pc3NpbmdMYWJlbCA9ICJubyBkYXRhIiwKICAgICAgdG9vbHRpcCwKICAgICAgLi4ubWFwT3B0aW9ucwogICAgfSA9IG9wdGlvbnM7CiAgICBjb25zdCB7IHN1cHBvcnRlZCB9ID0gZ2xvYmFsVGhpcy5IYXRjaE1hcHMuaXNNZXRhTWFwU3VwcG9ydGVkKCk7CiAgICBpZiAoIXN1cHBvcnRlZCkgewogICAgICBvblVuYXZhaWxhYmxlKCk7CiAgICAgIHJldHVybiBudWxsOwogICAgfQogICAgbGV0IGdlb21ldHJ5OwogICAgdHJ5IHsKICAgICAgY29uc3QgcmVzcG9uc2UgPSBhd2FpdCBmZXRjaChib3VuZGFyeVVybCk7CiAgICAgIGlmICghcmVzcG9uc2Uub2spIHRocm93IG5ldyBFcnJvcihgQm91bmRhcnkgZmV0Y2ggZmFpbGVkOiAke3Jlc3BvbnNlLnN0YXR1c31gKTsKICAgICAgZ2VvbWV0cnkgPSBhd2FpdCByZXNwb25zZS5qc29uKCk7CiAgICB9IGNhdGNoIHsKICAgICAgb25VbmF2YWlsYWJsZSgpOwogICAgICByZXR1cm4gbnVsbDsKICAgIH0KICAgIGNvbnN0IHZhbHVlcyA9IG5ldyBNYXAocm93cy5tYXAoKHJvdykgPT4gW3Jvd1tyb3dLZXldLCByb3dbdmFsdWVLZXldXSkpOwogICAgZm9yIChjb25zdCBmZWF0dXJlIG9mIGdlb21ldHJ5LmZlYXR1cmVzKSB7CiAgICAgIGZlYXR1cmUucHJvcGVydGllcy52YWx1ZSA9IHZhbHVlcy5nZXQoZmVhdHVyZS5wcm9wZXJ0aWVzW2ZlYXR1cmVLZXldKSA/PyBudWxsOwogICAgfQogICAgcmV0dXJuIG1vdW50TWFwKGNvbnRhaW5lciwgewogICAgICAuLi5tYXBPcHRpb25zLAogICAgICBiYXNlU3R5bGU6ICJncmF5c2NhbGUiLAogICAgICB0b29sdGlwOiB0b29sdGlwID8/ICgoZmVhdHVyZSkgPT4gYCR7ZmVhdHVyZS5wcm9wZXJ0aWVzLm5hbWV9OiAke2ZlYXR1cmUucHJvcGVydGllcy52YWx1ZSA/PyBtaXNzaW5nTGFiZWx9YCksCiAgICAgIG92ZXJsYXlzOiBbewogICAgICAgIGlkOiAicmVnaW9ucyIsCiAgICAgICAgZGF0YTogZ2VvbWV0cnksCiAgICAgICAgbGF5ZXJzOiBbCiAgICAgICAgICB7CiAgICAgICAgICAgIGlkOiAicmVnaW9ucy1maWxsIiwKICAgICAgICAgICAgdHlwZTogImZpbGwiLAogICAgICAgICAgICBzb3VyY2U6ICJyZWdpb25zIiwKICAgICAgICAgICAgZmlsdGVyOiBbIiE9IiwgWyJnZXQiLCAidmFsdWUiXSwgbnVsbF0sCiAgICAgICAgICAgIHBhaW50OiB7CiAgICAgICAgICAgICAgImZpbGwtY29sb3IiOiBbImludGVycG9sYXRlIiwgWyJsaW5lYXIiXSwgWyJnZXQiLCAidmFsdWUiXSwgLi4uY29sb3JTdG9wc10sCiAgICAgICAgICAgICAgImZpbGwtb3BhY2l0eSI6IDAuNDUKICAgICAgICAgICAgfQogICAgICAgICAgfSwKICAgICAgICAgIHsKICAgICAgICAgICAgaWQ6ICJyZWdpb25zLW91dGxpbmUiLAogICAgICAgICAgICB0eXBlOiAibGluZSIsCiAgICAgICAgICAgIHNvdXJjZTogInJlZ2lvbnMiLAogICAgICAgICAgICBwYWludDogeyAibGluZS1jb2xvciI6IG91dGxpbmVDb2xvciwgImxpbmUtd2lkdGgiOiAxIH0KICAgICAgICAgIH0KICAgICAgICBdCiAgICAgIH1dCiAgICB9LCBvblVuYXZhaWxhYmxlKTsKICB9CiAgcmV0dXJuIF9fdG9Db21tb25KUyhtYXBfaGVscGVyc19leHBvcnRzKTsKfSkoKTsK having loaded (previously the button silently
   vanished when it had not). The query is name + area + city only: the
   stored addresses carry research notes ("official site; verify which is
   current", school codes, alternate listings) that Google Maps cannot
   match, so name+full-address searches landed on no result. */
function cleanMapsPart(v){return String(v||'').replace(/\([^)]*\)/g,' ')
 .replace(/;.*$/,'').replace(/\s+/g,' ').replace(/[\s,\/-]+$/,'').trim()}
function mapsQueryFor(rec){
 var name=cleanMapsPart(rec.school_name||rec.preschool_name);
 var area=cleanMapsPart(rec.area||rec.branch_area).split(' - ')[0].trim();
 var addr=rec.full_address||rec.address||'';
 var city=rec.city||(/gandhinagar/i.test(area+' '+addr)?'Gandhinagar':'Ahmedabad');
 var parts=[name];
 if(area&&name.toLowerCase().indexOf(area.toLowerCase())<0)parts.push(area);
 if(parts.join(', ').toLowerCase().indexOf(city.toLowerCase())<0)parts.push(city);
 return parts.filter(Boolean).join(', ');
}
function mapsSearchUrlFor(rec){
 return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(mapsQueryFor(rec));
}
function mapsDirectionsUrlFor(rec){
 return 'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(mapsQueryFor(rec));
}
function trunc(s,n){s=String(s||'');return s.length>n?s.slice(0,n-1).replace(/\s+\S*$/,'')+'…':s}
function bullets(arr,cls){arr=(arr||[]).filter(Boolean);return arr.length?'<ul class="'+(cls||'tight')+'">'+arr.map(function(x){return '<li>'+esc(cleanTierText(x))+'</li>'}).join('')+'</ul>':'<p class="nv">Not publicly verified</p>'}
function feeChart(s){
 var cls=[1,3,6,10],vals=cls.map(function(c){return s['fee_class_'+c+'_inr_annual']});
 var pts=vals.map(function(v,i){return v==null?null:{c:cls[i],v:v,i:i}}).filter(Boolean);
 if(pts.length<2)return '';
 var W=560,H=210,L=64,R=18,T=26,B=36,max=Math.max.apply(null,pts.map(function(p){return p.v}))*1.18;
 function X(i){return L+(W-L-R)*i/3} function Y(v){return H-B-(H-T-B)*v/max}
 var seg='';
 for(var i=0;i<3;i++){if(vals[i]!=null&&vals[i+1]!=null)
  seg+='<line x1="'+X(i)+'" y1="'+Y(vals[i])+'" x2="'+X(i+1)+'" y2="'+Y(vals[i+1])+'" stroke="var(--acc)" stroke-width="2.5"/>'}
 var dots=pts.map(function(p){return '<circle cx="'+X(p.i)+'" cy="'+Y(p.v)+'" r="5" fill="var(--acc2)"/>'
  +'<text x="'+X(p.i)+'" y="'+(Y(p.v)-11)+'" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">₹'+Math.round(p.v/1000)+'k</text>'}).join('');
 var axis=cls.map(function(c,i){return '<text x="'+X(i)+'" y="'+(H-12)+'" text-anchor="middle" font-size="13" fill="var(--mut)">Class '+c+(vals[i]==null?' (n/v)':'')+'</text>'}).join('');
 return '<svg class="feechart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Fee progression chart ('+feeYearOfRec(s)+') plotting only verified fees: '+pts.map(function(p){return 'Class '+p.c+' ₹'+p.v.toLocaleString('en-IN')}).join(', ')+'">'
  +'<line x1="'+L+'" y1="'+(H-B)+'" x2="'+(W-R)+'" y2="'+(H-B)+'" stroke="var(--line)"/>'
  +'<text x="6" y="'+(T+4)+'" font-size="12" fill="var(--mut)">₹'+Math.round(max/1000)+'k</text>'+seg+dots+axis+'</svg>'
  ;
}
function statRows(s){
 var k=s.key_stats||{};
 function v(x){if(x===true)return 'Yes';if(x===false)return 'No';return x==null||x===''?'<span class="nv">Not publicly verified</span>':esc(x)}
 var rows=[['Board / affiliation',txt(s.board_affiliation)],['Classes offered',txt(s.classes_offered)],
 ['Campus',esc(s.campus_branch)],['City',esc(cityOf(s))],['Area',esc(s.area)+' ('+esc(s.zone)+' zone)'],
 ['Neighbourhood',esc(areaCat(s))],
 ['Google / Places rating',rating(s)+(s.google_rating_checked_date?' (checked '+esc(s.google_rating_checked_date)+')':'')+srcLink(s.google_rating_source_url,'rating source')],
 ['Student–teacher ratio',v(k.student_teacher_ratio)],
 ['Campus size',k.campus_size_acres==null?v(null):esc(k.campus_size_acres)+' acres'],
 ['Established',v(k.established_year)],['Medium of instruction',v(k.medium_of_instruction)],
 ['School timings',v(k.school_timings)],['Transport',v(k.transport_available)],
 ['Meals',v(k.meals_available)],['Day / boarding',v(k.day_or_boarding)],['Gender',v(k.gender)]];
 return '<table>'+rows.map(function(r){return '<tr><th>'+r[0]+'</th><td>'+r[1]+'</td></tr>'}).join('')+'</table>';
}
function derived(s){
 if(s.highlights)return {highlights:s.highlights,pros:s.pros,cons:s.cons_or_watchouts,best:s.best_for,verify:s.verify_before_admission};
 var a=s.pedagogy_audit;
 var hl=[cleanTierText(a.pedagogy_label)+' ('+schoolPedLabel(s)+')',
  'Board: '+trunc(s.board_affiliation,150)+' · Classes: '+trunc(s.classes_offered,80),
  s.area+' · '+areaCat(s).toLowerCase()+(s.google_rating!=null?' · ★ '+s.google_rating+' from '+s.google_review_count+' reviews':' · no rating found'),
  s.fee_class_1_inr_annual!=null?'Class 1 fee ₹'+s.fee_class_1_inr_annual.toLocaleString('en-IN')+' ('+feeYearOfRec(s)+')':'Class 1 fee not publicly verified — ask for the written fee card'];
 if(s.awards_or_rankings)hl.push('Recognition: '+trunc(s.awards_or_rankings,170));
 return {highlights:hl,
  pros:[s.parent_review_positive_paraphrase?('Parents (paraphrased): '+trunc(s.parent_review_positive_paraphrase,230)):null,
        s.play_area_availability?('Play: '+trunc(s.play_area_availability,200)):null,
        s.teacher_feedback_summary?('Teachers: '+trunc(s.teacher_feedback_summary,200)):null].filter(Boolean),
  cons:[s.parent_review_concern_paraphrase?('Parent concerns (paraphrased): '+trunc(s.parent_review_concern_paraphrase,230)):null,
        a.why_not_unique_or_caveat?('Pedagogy caveat: '+trunc(a.why_not_unique_or_caveat,200)):null,
        s.data_gaps?('Data gaps: '+trunc(s.data_gaps,200)):null].filter(Boolean),
  best:'Inference: families near '+s.area+', '+cityOf(s)+' wanting '+(s.boards.map(function(b){return BOARD[b]}).join(' / '))+' schooling'
    +(a.new_tier==='A'?' with a unique pedagogy':' in a mainstream model')+'.',
  verify:['Written current Class 1 fee card with all inclusions/exclusions and refund terms',
    'Board affiliation/authorisation for the exact pathway your child would join',
    'Class 1 class size, play-area time and teacher stability on a visit',
    s.data_gaps?('Close the recorded data gaps: '+trunc(s.data_gaps,180)):null].filter(Boolean)};
}
function yesNo(v){return v===true?'Yes':v===false?'No':'<span class="nv">Not publicly verified</span>'}
function schoolPageHTML(s){
 var a=s.pedagogy_audit,t=a.new_tier,d=derived(s),p=s.profile||{},m=p.management||{},ad=p.admissions||{},ct=p.contact||{};
 var fy=feeYearOfRec(s),hasFee=[1,3,6,10].some(function(c){return s['fee_class_'+c+'_inr_annual']!=null});
 var searchUrl=mapsSearchUrlFor(s);
 var dirUrl=mapsDirectionsUrlFor(s);
 var website=ct.website||s.official_website;
 var flags=riskFlags(s);
 var sources=Array.from(new Set([].concat(s.all_source_urls||[],a.source_urls||[],p.profile_source_urls||[],ad.source_url?[ad.source_url]:[],admOf(s).source_url?[admOf(s).source_url]:[])));
 function row(k,v){return '<tr><th>'+k+'</th><td>'+v+'</td></tr>'}
 return '<div class="hero"><p class="crumb"><button type="button" class="ghost backbtn">← PinMySchool · All 412 schools</button></p>'
 +'<div class="titlerow"><h1>'+esc(s.school_name)+'</h1>'+instaCard(s)+'</div>'+instaPanel(s)
 +'<p class="herometa">'+ico('pin')+esc(s.campus_branch)+' · '+esc(s.area)+' · '+esc(cityOf(s))+' · '+esc(s.zone)+' zone</p>'
 +'<p><span class="chip citychip">'+esc(cityOf(s))+'</span>'+schoolPedChip(s)
 +s.boards.map(function(b){return '<span class="chip">'+BOARD[b]+'</span>'}).join('')+evidenceBadge(s)+admChip(s)+'</p>'
 +'<div class="bigstats"><div><div class="n">'+(s.google_rating==null?'—':'★ '+Number(s.google_rating).toFixed(2).replace(/0$/,''))+'</div><div class="l">'+(s.google_rating==null?'No Google/Places rating found':s.google_review_count+' reviews')+'</div></div>'
 +'<div><div class="n">'+(s.fee_class_1_inr_annual==null?'—':'₹'+Math.round(s.fee_class_1_inr_annual/1000)+'k')+'</div><div class="l">Class 1 fee '+(s.fee_class_1_inr_annual==null?'not publicly verified':'per year · '+esc(fy))+'</div></div>'
 +'<div><div class="n">'+(ad.nursery_available===true?'Yes':ad.nursery_available===false?'No':'—')+'</div><div class="l">Nursery '+(ad.nursery_available==null?'not publicly verified':'available')+'</div></div>'
 +'<div><div class="n" style="font-size:20px;line-height:1.25">'+esc(areaCat(s))+'</div><div class="l">Neighbourhood · '+esc(s.zone)+' zone</div></div></div>'
 +'<div class="tagrow">'+tagChips(s)+'</div>'
 +'<p class="herocta">'+bookmarkBtnHTML(s,'lg')+(website?'<a class="btnlink" href="'+esc(website)+'" target="_blank" rel="noopener">Official website ↗</a>':'')
   +(ct.phone?' <a class="btnlink ghostlink" href="tel:'+esc(String(ct.phone).replace(/[^+\d]/g,''))+'">Call '+esc(ct.phone)+'</a>':'')
   +' <a class="btnlink ghostlink" href="'+esc(searchUrl)+'" target="_blank" rel="noopener">Open in maps ↗</a>'
   +'</p>'
 +'</div>'
 +flags.map(function(f){return '<div class="alert risk"><b>⚠ '+esc(f)+'</b></div>'}).join('')
 +'<nav class="subnav sans" aria-label="School page sections">'
 +[['Overview','sec-about'],['Admissions','sec-admissions'],['Fees','sec-fees'],['Pedagogy','sec-pedagogy'],['Facilities','sec-facilities'],['Management','sec-management'],['Strengths','sec-awards'],['Feedback','sec-feedback'],['Contact','sec-contact'],['Similar','sec-similar'],['Sources','sec-sources']].map(function(x){
   return '<button type="button" class="subnavbtn" data-sec="'+x[1]+'">'+x[0]+'</button>'}).join('')+'</nav>'
 +'<section class="summarysec"><h2>Overview</h2>'+bullets(d.highlights)+'<p><b>Best for:</b> '+esc(d.best)+'</p>'
 +'<div class="proscons"><div class="pc-good"><h4>Strengths</h4>'+bullets(d.pros)+'</div>'
 +'<div class="pc-watch"><h4>Watch-outs</h4>'+bullets(d.cons)+'</div></div>'
 +'<h3>Verify before admission</h3>'+bullets(d.verify,'checklist')+'</section>'
 +'<details id="sec-about"><summary>About the school</summary><p>'+txt(p.about_school)+'</p>'
 +'<h3>Vision / mission</h3><p>'+txt(p.vision_mission)+'</p>'
 +'<div class="hl"><h3>Highlights</h3>'+bullets(d.highlights)+'</div>'
 +'<h3>Key stats</h3>'+statRows(s)+'</details>'
 +'<details id="sec-management"><summary>Management</summary><table>'
 +row('Trust / group',txt(m.trust_or_group))+row('Chairman / founder',txt(m.chairman_or_founder))
 +row('Principal',txt(m.principal))+row('Director / CEO',txt(m.director_or_ceo))
 +row('Management notes',txt(m.management_notes))+'</table>'
 +'</details>'
 +'<details id="sec-admissions" open><summary>Admissions — next year, including nursery</summary>'
 +admDetailHTML(s)
 +'<table>'
 +row('Academic year (as stated by school)',txt(ad.academic_year))
 +row('Admission status',txt(ad.status_note))
 +row('Nursery available',yesNo(ad.nursery_available))
 +row('Nursery age criteria',txt(ad.nursery_age_criteria))
 +row('Class 1 age criteria',txt(ad.class1_age_criteria))
 +row('Timeline / dates',txt(ad.admission_timeline_or_dates))
 +row('Application mode',txt(ad.application_mode))
 +row('Admission contact',txt(ad.admission_contact))
 +row('Admissions source',ad.source_url?'<a href="'+esc(ad.source_url)+'" target="_blank" rel="noopener">'+esc(ad.source_url)+'</a>':'<span class="nv">Not publicly verified</span>')
 +'</table>'
 +'<h3>Admission steps</h3>'+bullets(ad.admission_steps)
 +'<h3>Documents required</h3>'+bullets(ad.documents_required)+'</details>'
 +'<details id="sec-fees"><summary>Fees (annual, INR'+(hasFee?' · '+esc(fy):'')+')</summary><table><tr><th>Class</th><th>Annual fee'+(hasFee?' ('+esc(fy)+')':'')+'</th></tr>'
 +[1,3,6,10].map(function(c){return '<tr><td>Class '+c+'</td><td>'+inr(s['fee_class_'+c+'_inr_annual'])+'</td></tr>'}).join('')+'</table>'
 +feeChart(s)
 +'<p><b>Fee year:</b> '+(s.fee_academic_year?txt(s.fee_academic_year):hasFee?'<span class="nv">Year not stated by source</span>':txt(null))
 +(s.fee_source_label?'<br><b>Source:</b> '+esc(s.fee_source_label):'')
 +(function(){if(!s.fee_board_frc)return '';var m={'GSHSEB':'gseb','CBSE':'cbse','ICSE / CISCE':'icse','IB':'intl','Cambrige':'intl','Cambridge':'intl'}[s.fee_board_frc];return (m&&(s.boards||[]).indexOf(m)>=0)?'':'<br><b>Board as per FRC:</b> '+esc(s.fee_board_frc)})()
 +'<br><b>Includes/excludes:</b> '+txt(s.fee_includes_excludes)
 +'<br><b>Confidence:</b> '+txt(s.fee_confidence)+srcLink(s.fee_source_url,'fee source')
 +(s.fee_trend_note?'<br><b>Fee note:</b> '+esc(s.fee_trend_note):'')+'</p></details>'
 +'<details id="sec-pedagogy"><summary>Curriculum &amp; pedagogy</summary><p>'+txt(s.curriculum_pedagogy)+'</p>'
 +'<div class="alert"><b>'+esc(cleanTierText(a.pedagogy_label))+' — '+schoolPedLabel(s)+'</b><br>'+esc(cleanTierText(a.evidence_summary))
 +(a.why_not_unique_or_caveat?'<br><b>Note:</b> '+esc(cleanTierText(a.why_not_unique_or_caveat)):'')+'</div></details>'
 +'<details id="sec-facilities"><summary>Facilities</summary><table>'
 +row('Play area',txt(s.play_area_availability))+row('Sports facilities',txt(s.sports_facilities))
 +row('Infrastructure evidence',txt(s.infrastructure_quality_evidence))+'</table></details>'
 +'<details id="sec-awards"><summary>Awards, strengths &amp; watch-outs</summary><table>'
 +row('Award / ranking',txt(s.awards_or_rankings))+row('Awarding authority',txt(s.awarding_authority))
 +row('Year',txt(s.award_year))
 +row('Source',s.award_source_url?'<a href="'+esc(s.award_source_url)+'" target="_blank" rel="noopener">'+esc(s.award_source_url)+'</a>':'<span class="nv">Not publicly verified</span>')
 +'</table>'
 +'</details>'
 +'<details id="sec-feedback"><summary>Teachers, parents &amp; fit</summary>'
 +'<p><b>Teacher feedback:</b> '+txt(s.teacher_feedback_summary)+srcLink(s.teacher_feedback_source_url,'source')
 +'<br><b>Parent reviews — positives (paraphrased):</b> '+txt(s.parent_review_positive_paraphrase)
 +'<br><b>Parent reviews — concerns (paraphrased):</b> '+txt(s.parent_review_concern_paraphrase)+srcLink(s.parent_review_source_url,'review source')+'</p>'
 +'<h3>Best for</h3><p>'+esc(d.best)+'</p></details>'
 +'<details id="sec-contact" open><summary>Contact</summary><table>'
 +row('Website',website?'<a href="'+esc(website)+'" target="_blank" rel="noopener">'+esc(website)+'</a>':'<span class="nv">Not publicly verified</span>')
 +row('Email',ct.email?'<a href="mailto:'+esc(ct.email)+'">'+esc(ct.email)+'</a>':'<span class="nv">Not publicly verified</span>')
 +row('Phone',ct.phone?'<a href="tel:'+esc(String(ct.phone).replace(/[^+\d]/g,''))+'">'+esc(ct.phone)+'</a>':'<span class="nv">Not publicly verified</span>')
 +row('Alternate phone',txt(ct.alternate_phone))
 +row('City',esc(cityOf(s)))+row('Address',esc(ct.address||s.full_address))
 +row('Map','<a href="'+esc(searchUrl)+'" target="_blank" rel="noopener">Open in maps</a> · <a href="'+esc(dirUrl)+'" target="_blank" rel="noopener">Directions</a>')
 +'</table><p class="small">'+esc(s.pin_note||'')+'</p></details>'
 +similarSectionHTML(s)
 +'<details id="sec-sources"><summary>Sources</summary>'
 +'<h3>All sources</h3><ul class="src">'+sources.map(function(u){return '<li><a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(u)+'</a></li>'}).join('')+'</ul>'
 +'<p><button type="button" class="ghost backbtn">← Back to all 412 schools</button></p></details>';
}

function listOrText(v){
 if(Array.isArray(v))return bullets(v);
 if(v)return '<p>'+esc(v)+'</p>';
 return '<p class="nv">Not publicly verified</p>';
}
function prePageHTML(p){
 var cd=p.curriculum_details||{},f=p.fees||{},fac=p.facilities||{},
     mg=p.management||{},ad=p.admissions||{};
 var searchUrl=mapsSearchUrlFor(p);
 var dirUrl=mapsDirectionsUrlFor(p);
 var ratioShort=p.teacher_student_ratio?String(p.teacher_student_ratio).split('(')[0].trim():null;
 var ratioKind=p.teacher_student_ratio&&/chain claim/i.test(p.teacher_student_ratio)
   ?'Chain claim — not branch-verified':(p.teacher_student_ratio?'As published — verify at branch':'Not publicly verified');
 function row(k,v){return '<tr><th>'+k+'</th><td>'+v+'</td></tr>'}
 var feeVal=function(v){return v==null?'<span class="nv">Not publicly verified</span>':'₹'+Number(v).toLocaleString('en-IN')};
 var preHasFee=f.monthly!=null||f.annual!=null||f.admission_fee!=null;
 return '<div class="hero"><p class="crumb"><button type="button" class="ghost backbtn">← PinMySchool · All '+PRE.length+' preschools</button></p>'
 +'<div class="titlerow"><h1>'+esc(p.preschool_name)+'</h1>'+instaCard(p)+'</div>'+instaPanel(p)
 +'<p class="herometa">'+ico('pin')+esc(p._chain)+' · '+esc(p.branch_area)+' · '+esc(p._zone)+' zone</p>'
 +'<p>'+prePedChips(p)
 +(isUniquePre(p)?'<span class="chip unique">Unique learning environment</span>':'')
 +'<span class="chip add">'+esc(p.franchise_or_company_owned)+'</span>'
 +(p._daycare?'<span class="chip">Daycare listed</span>':'')+admChip(p)+'</p>'
 +'<div class="bigstats"><div><div class="n">'+(p.google_rating==null?'—':'★ '+Number(p.google_rating).toFixed(2).replace(/0$/,''))+'</div><div class="l">'+(p.google_rating==null?'No Google rating found':p.google_review_count+' reviews')+'</div></div>'
 +'<div><div class="n">'+(ratioShort?esc(ratioShort):'—')+'</div><div class="l">Teacher–student ratio · '+esc(ratioKind)+'</div></div>'
 +'<div><div class="n">'+(p.class_strength?esc(String(p.class_strength).split('(')[0].trim()):'—')+'</div><div class="l">Class strength '+(p.class_strength?'as published':'not publicly verified')+'</div></div>'
 +'<div><div class="n" style="font-size:20px;line-height:1.25">'+esc(areaCat(p))+'</div><div class="l">Neighbourhood · '+esc(p._zone)+' zone</div></div></div>'
 +'<div class="tagrow">'+tagChips(p)+'</div>'
 +'<p class="herocta">'+bookmarkBtnHTML(p,'lg')+(p.website?'<a class="btnlink" href="'+esc(p.website)+'" target="_blank" rel="noopener">Official website ↗</a> ':'')
 +(p.phone?' <a class="btnlink ghostlink" href="tel:'+esc(String(p.phone).replace(/[^+\d]/g,''))+'">Call '+esc(p.phone)+'</a>':'')
 +' <a class="btnlink ghostlink" href="'+esc(searchUrl)+'" target="_blank" rel="noopener">Open in maps ↗</a>'
 +'</p>'
 +'</div>'
 +'<nav class="subnav sans" aria-label="Preschool page sections">'
 +[['Overview','sec-pre-programmes'],['Pedagogy','sec-pre-pedagogy'],['Class & ratio','sec-pre-ratio'],['Fees','sec-pre-fees'],['Admissions','sec-pre-admissions'],['Timings & safety','sec-pre-facilities'],['Class 1 pathway','sec-pre-pathway'],['Management','sec-pre-management'],['Contact','sec-pre-contact'],['Similar','sec-similar'],['Sources','sec-pre-sources']].map(function(x){
   return '<button type="button" class="subnavbtn" data-sec="'+x[1]+'">'+x[0]+'</button>'}).join('')+'</nav>'
 +'<section class="summarysec"><h2>Overview</h2>'+bullets(p.highlights)
 +'<p><b>Best for:</b> '+esc(p.best_for)+'</p>'
 +'<div class="proscons"><div class="pc-good"><h4>Strengths</h4>'+bullets(p.pros)+'</div>'
 +'<div class="pc-watch"><h4>Watch-outs</h4>'+bullets(p.cons_or_watchouts)+'</div></div>'
 +'<h3>Verify before admission</h3>'+bullets(p.verify_before_admission,'checklist')+'</section>'
 +'<details id="sec-pre-programmes" open><summary>Programmes &amp; age criteria</summary><table>'
 +row('Age groups served',txt(p.age_groups_served))
 +row('Admission age criteria',txt(p.admission_age_criteria))+'</table>'
 +'<h3>Programmes</h3>'+bullets(p.programmes)+'</details>'
 +'<details id="sec-pre-pedagogy"><summary>Pedagogy &amp; curriculum</summary>'
 +'<div class="alert"><b>'+esc(cleanTierText(p.pedagogy))+'</b><br>'+esc(cleanTierText(p.pedagogy_evidence))+'</div><table>'
 +row('Curriculum name',txt(cd.curriculum_name))
 +row('Focus areas',(cd.focus_areas&&cd.focus_areas.length)?esc(cd.focus_areas.join(' · ')):'<span class="nv">Not publicly verified</span>')
 +row('Language of instruction',txt(cd.language_of_instruction))
 +row('Assessment approach',txt(cd.assessment_approach))+'</table></details>'
 +'<details id="sec-pre-ratio"><summary>Class strength, ratio &amp; teachers</summary><table>'
 +row('Class strength',txt(p.class_strength))
 +row('Teacher–student ratio',p.teacher_student_ratio?esc(p.teacher_student_ratio)+' <span class="chip">'+esc(ratioKind)+'</span>':'<span class="nv">Not publicly verified</span>')
 +row('Teacher qualification',txt(p.teacher_qualification))
 +row('Total capacity',txt(p.total_capacity))+'</table>'
 +'</details>'
 +'<details id="sec-pre-facilities"><summary>Timings, daycare, facilities &amp; safety</summary><table>'
 +row('Session timings',txt(p.session_timings))
 +row('Daycare hours',txt(p.daycare_hours))
 +row('Play area',txt(fac.play_area))
 +row('CCTV',txt(fac.cctv))
 +row('Parent app / updates',txt(fac.parent_app_updates))
 +row('Meals',txt(fac.meals))
 +row('Transport',txt(fac.transport))
 +row('Safety / medical',txt(fac.safety_medical))
 +row('Hygiene',txt(fac.hygiene))
 +row('AC classrooms',txt(fac.ac_classrooms))+'</table></details>'
 +'<details id="sec-pre-fees"><summary>Fees'+(preHasFee?' · '+esc(feeYearShort(f.year)):'')+'</summary><table>'
 +row('Monthly fee',feeVal(f.monthly))
 +row('Annual fee',feeVal(f.annual))
 +row('Admission fee',feeVal(f.admission_fee))
 +row('Fee year',f.year?txt(f.year):preHasFee?'<span class="nv">Year not stated by source</span>':txt(null))
 +row('Inclusions',txt(f.inclusions))+'</table>'
 +(f.notes?'<p><b>Fee note:</b> '+esc(f.notes)+'</p>':'')
 +'<p class="small">Ask for the written fee card with inclusions, refund terms and annual escalation.</p></details>'
 +'<details id="sec-pre-admissions" open><summary>Admissions &amp; trial class</summary>'
 +admDetailHTML(p)
 +'<h3>Admission steps</h3>'+listOrText(ad.steps)
 +'<h3>Documents required</h3>'+listOrText(ad.documents)
 +'<table>'+row('Timeline',txt(ad.timeline))+row('Trial class',txt(ad.trial_class))+'</table></details>'
 +'<details id="sec-pre-pathway"><summary>Pathway to Class 1</summary><p>'+txt(p.pathway_to_class1)+'</p></details>'
 +'<details id="sec-pre-management"><summary>Management</summary><table>'
 +row('Brand / chain (as researched)',txt(p.brand_chain))
 +row('Franchise or company-owned',txt(p.franchise_or_company_owned))
 +row('Centre head / owner',txt(mg.centre_head_or_owner))
 +row('Brand HQ',txt(mg.brand_hq))+'</table>'
 +'<p class="small">Franchise execution varies branch to branch — judge this centre, its head and its teachers, not the brand brochure.</p></details>'
 +'<details id="sec-pre-fit"><summary>Fit — who this suits</summary>'
 +'<p><b>Best for:</b> '+esc(p.best_for)+'</p></details>'
 +'<details id="sec-pre-contact"><summary>Contact</summary><table>'
 +row('Address',txt(p.address))
 +row('Phone',p.phone?'<a href="tel:'+esc(String(p.phone).replace(/[^+\d]/g,''))+'">'+esc(p.phone)+'</a>':'<span class="nv">Not publicly verified</span>')
 +row('Email',p.email?'<a href="mailto:'+esc(p.email)+'">'+esc(p.email)+'</a>':'<span class="nv">Not publicly verified</span>')
 +row('Website',p.website?'<a href="'+esc(p.website)+'" target="_blank" rel="noopener">'+esc(p.website)+'</a>':'<span class="nv">Not publicly verified</span>')
 +row('Map','<a href="'+esc(searchUrl)+'" target="_blank" rel="noopener">Open in maps</a> · <a href="'+esc(dirUrl)+'" target="_blank" rel="noopener">Directions</a>')
 +'</table></details>'
 +similarSectionHTML(p)
 +'<details id="sec-pre-sources"><summary>Sources</summary>'
 +'<h3>Sources</h3>'+(((p.sources&&p.sources.length)||admOf(p).source_url)?'<ul class="tight">'+Array.from(new Set([].concat(p.sources||[],admOf(p).source_url?[admOf(p).source_url]:[]))).map(function(u){return '<li><a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(u)+'</a></li>'}).join('')+'</ul>':'<p class="nv">Not publicly verified</p>')
 +'</details>';
}
function openSchool(s,push){
 if(!s)return;
 /* Build the page first: if rendering ever fails, the current view (list or
    Saved) stays on screen instead of a blank page. */
 var pageHTML;
 try{pageHTML=s.isPre?prePageHTML(s):schoolPageHTML(s)}
 catch(err){if(typeof showToast==='function')showToast('Could not open that page — please try again');return}
 if(!currentSchool)lastScroll=window.scrollY;
 currentSchool=s;mode=s.isPre?'preschools':'schools';
 $('tab-schools').setAttribute('aria-selected',s.isPre?'false':'true');
 $('tab-preschools').setAttribute('aria-selected',s.isPre?'true':'false');
 $('tab-board').setAttribute('aria-selected','false');
 $('schoolpage').innerHTML=pageHTML;
 $('schoolpage').hidden=false;
 $('home').hidden=true;$('boardpage').hidden=true;
 var savedEl=$('savedpage');if(savedEl)savedEl.hidden=true;
 var insEl=$('insights');if(insEl)insEl.hidden=true;
 document.body.classList.remove('savedview','mhome','msearch','filters-scrolled');
 document.body.style.overflow='';
 document.title=s.school_name+' — '+s.area+' | PinMySchool';
 var hash=(s.isPre?'#preschool/':'#school/')+s.id;
 if(push!==false&&location.hash!==hash)safePushState(hash);
 scrollTopNow();
 Array.prototype.forEach.call($('schoolpage').querySelectorAll('.backbtn'),function(el){
  el.addEventListener('click',function(){closeSchool()})});
 try{bindTagChips($('schoolpage'));initInstagram($('schoolpage'));initSimilarCarousel($('schoolpage'))}catch(err){}
 Array.prototype.forEach.call($('schoolpage').querySelectorAll('.subnavbtn'),function(el){
  el.addEventListener('click',function(){var t=$(el.dataset.sec);if(t){if(t.tagName==='DETAILS')t.open=true;t.scrollIntoView({block:'start'})}})});
 scrollTopNow();
 /* Scroll anchoring can re-jump after the Saved/list view is swapped for the
    school page (heights differ a lot), leaving a blank-looking viewport
    part-way down an empty stretch. Re-assert the top on the next frame. */
 if(window.requestAnimationFrame)requestAnimationFrame(scrollTopNow);
}
function closeSchool(skipHash){
 currentSchool=null;
 $('schoolpage').hidden=true;$('schoolpage').innerHTML='';
 $('home').hidden=false;setTab(mode);
 if(!skipHash&&location.hash)safePushState(location.pathname+location.search);
 window.scrollTo(0,lastScroll||0);
 if(mapDead)renderFallback();
}
window.addEventListener('popstate',function(){routeFromHash()});
function routeFromHash(){
 if(/^#sec-/.test(location.hash))return;
 var m=location.hash.match(/^#school\/(.+)$/);
 if(m){mode='schools';var s=DATA.filter(function(x){return x.id===decodeURIComponent(m[1])})[0];
  if(s){openSchool(s,false);return}}
 var mp=location.hash.match(/^#preschool\/(.+)$/);
 if(mp){mode='preschools';var p=PRE.filter(function(x){return x.id===decodeURIComponent(mp[1])})[0];
  if(p){openSchool(p,false);return}}
 if(location.hash==='#preschools'){if(currentSchool){currentSchool=null;$('schoolpage').hidden=true}setTab('preschools');return}
 if(location.hash==='#board'){if(currentSchool){currentSchool=null;$('schoolpage').hidden=true}setTab('board');return}
 if(currentSchool)closeSchool(true);
}
function barRows(pairs,colors){
 var max=Math.max.apply(null,pairs.map(function(p){return p[1]}).concat([1]));
 return pairs.map(function(p,i){return '<div class="bar-row"><span>'+esc(p[0])+'</span>'
  +'<span class="bar-track"><span class="bar-fill" style="display:block;width:'+Math.round(100*p[1]/max)+'%;background:'+(colors&&colors[i]?colors[i]:'var(--acc)')+'"></span></span>'
  +'<b>'+p[1]+'</b></div>'}).join('');
}
function renderCharts(){
 var n=filtered.length;
 $('chartnote').textContent='Showing '+n+' of '+DATA.length+' schools.';
 var boardPairs=Object.keys(BOARD).map(function(b){return [BOARD[b],filtered.filter(function(s){return s.boards.indexOf(b)>=0}).length]});
 var uniqN=filtered.filter(function(s){return s.pedagogy_audit.new_tier==='A'}).length;
 var pedPairs=[['Unique pedagogy',uniqN],['Mainstream',n-uniqN]];
 var fees=filtered.filter(function(s){return s.fee_class_1_inr_annual!=null});
 var bins=[['Under ₹50k',0,50000],['₹50–75k',50000,75000],['₹75k–1L',75000,100000],['₹1–1.5L',100000,150000],['₹1.5–2L',150000,200000],['₹2L+',200000,Infinity]];
 var binPairs=bins.map(function(b){return [b[0],fees.filter(function(s){return s.fee_class_1_inr_annual>=b[1]&&s.fee_class_1_inr_annual<b[2]}).length]});
 var both=filtered.filter(function(s){return s.fee_class_1_inr_annual!=null&&s.google_rating!=null});
 var scatter;
 if(both.length<2){scatter='<p class="small">Not enough schools with both a fee and a rating to plot.</p>'}
 else{
  var W=520,H=250,L=44,R=14,T=14,B=38;
  var fmax=Math.max.apply(null,both.map(function(s){return s.fee_class_1_inr_annual}))*1.08;
  function X(v){return L+(W-L-R)*v/fmax} function Y(v){return H-B-(H-T-B)*(v-3.4)/1.7}
  scatter='<svg class="feechart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Scatter of Google rating against Class 1 fee for '+both.length+' schools">'
   +[3.5,4,4.5,5].map(function(r){return '<line x1="'+L+'" y1="'+Y(r)+'" x2="'+(W-R)+'" y2="'+Y(r)+'" stroke="var(--line)"/><text x="4" y="'+(Y(r)+4)+'" font-size="12" fill="var(--mut)">'+r.toFixed(1)+'</text>'}).join('')
   +both.map(function(s){var small=(s.google_review_count||0)<20;
     return '<circle cx="'+X(s.fee_class_1_inr_annual)+'" cy="'+Y(Math.min(5,Math.max(3.4,s.google_rating)))+'" r="'+(small?4:6)+'" fill="'+(s.pedagogy_audit.new_tier==='A'?'#0f7a4d':'#8a8378')+'" fill-opacity="'+(small?0.45:0.85)+'"><title>'+esc(s.school_name)+' — ★'+s.google_rating+' ('+s.google_review_count+' reviews), Class 1 ₹'+s.fee_class_1_inr_annual.toLocaleString('en-IN')+' ('+feeYearOfRec(s)+')</title></circle>'}).join('')
   +'<text x="'+L+'" y="'+(H-10)+'" font-size="12" fill="var(--mut)">Class 1 fee → (max ₹'+Math.round(fmax/1000)+'k)</text>'
   +'<text x="'+(W-R)+'" y="'+(H-10)+'" text-anchor="end" font-size="12" fill="var(--mut)">★ rating</text></svg>'
   +'<p class="small">Faded dots rest on fewer than 20 reviews. Fees are each school\'s latest published figure; hover a dot for its fee year.</p>';
 }
 $('chartgrid').innerHTML=
  '<div class="chartcard"><h3>Board mix</h3>'+barRows(boardPairs)+'</div>'
  +'<div class="chartcard"><h3>Pedagogy mix</h3>'+barRows(pedPairs,['#0f7a4d','#8a8378'])+'</div>'
  +'<div class="chartcard"><h3>Class 1 fee distribution</h3>'+barRows(binPairs)
  +'<p class="small">'+fees.length+' of '+n+' schools with a published Class 1 fee. Latest published fee per school, so fee years differ — each card shows its year.</p></div>'
  +'<div class="chartcard"><h3>Rating vs Class 1 fee</h3>'+scatter
  +'<p class="small">'+both.length+' of '+n+' schools with both values.</p></div>';
}
['q','tagq','city','ped','board','adm','zone','areacat','rating','sort','incfee','incrating'].forEach(function(id){
 $(id).addEventListener('input',function(){applyFilters()});$(id).addEventListener('change',function(){applyFilters()})});
/* Fee thumbs clamp against each other instead of crossing. */
['feemin','feemax'].forEach(function(id){
 $(id).addEventListener('input',function(){
  var r=feeRange();
  if(id==='feemin'&&r.min>r.max)$('feemin').value=r.max;
  if(id==='feemax'&&r.max<r.min)$('feemax').value=r.min;
  syncFeeSlider();applyFilters()});
 $(id).addEventListener('change',function(){syncFeeSlider();applyFilters()})});
syncFeeSlider();
$('reset').addEventListener('click',function(){
 $('q').value='';$('tagq').value='';$('city').value='all';$('ped').value='all';$('board').value='all';$('adm').value='all';$('zone').value='all';
 $('areacat').value='all';setFeeRange(0,FEE_CAP);$('rating').value='0';$('sort').value='ped';
 $('incfee').checked=true;$('incrating').checked=true;applyFilters()});
$('showmore').addEventListener('click',function(){shownCount+=24;renderCards()});

/* Preschool filter wiring */
['preq','pretag','prechain','preprog','preped','preunique','preadm','prezone','preday','presort'].forEach(function(id){
 $(id).addEventListener('input',function(){applyFilters()});$(id).addEventListener('change',function(){applyFilters()})});
$('prereset').addEventListener('click',function(){
 $('preq').value='';$('pretag').value='';$('prechain').value='all';$('preprog').value='all';
 $('preped').value='all';$('preunique').value='all';$('preadm').value='all';$('prezone').value='all';$('preday').value='all';$('presort').value='ped';applyFilters()});
(function(){
 fillPreCounts();
 var chains={},zones={},tc={};
 PRE.forEach(function(p){chains[p._chain]=(chains[p._chain]||0)+1;zones[p._zone]=(zones[p._zone]||0)+1;
  (p.tags||[]).forEach(function(t){var k=normTag(t);tc[k]=(tc[k]||0)+1})});
 $('prechain').innerHTML='<option value="all">All chains + independent ('+PRE.length+')</option>'
  +Object.keys(chains).sort(function(a,b){return chains[b]-chains[a]||a.localeCompare(b)})
   .map(function(c){return '<option value="'+esc(c)+'">'+esc(c)+' ('+chains[c]+')</option>'}).join('');
 $('prezone').innerHTML='<option value="all">All zones ('+PRE.length+')</option>'
  +ZONES.map(function(z){return '<option value="'+z+'">'+z+' ('+(zones[z]||0)+')</option>'}).join('');
 var szones={},acats={};
 DATA.forEach(function(x){szones[x.zone]=(szones[x.zone]||0)+1;acats[areaCat(x)]=(acats[areaCat(x)]||0)+1});
 $('zone').innerHTML='<option value="all">All zones ('+DATA.length+')</option>'
  +ZONES.map(function(z){return '<option value="'+z+'">'+z+' ('+(szones[z]||0)+')</option>'}).join('');
 $('areacat').innerHTML='<option value="all">All neighbourhoods ('+DATA.length+')</option>'
  +['Premium neighbourhood','Established neighbourhood','Growing neighbourhood','Value neighbourhood']
   .map(function(c){return '<option value="'+c+'">'+c+' ('+(acats[c]||0)+')</option>'}).join('');
 var top=Object.keys(tc).sort(function(a,b){return tc[b]-tc[a]});
 $('pretaglist').innerHTML=top.slice(0,120).map(function(t){return '<option value="'+esc(t)+'">'}).join('');
 var picks=['admissions-open-2027-28','admissions-closed-2027-28','daycare','montessori','waldorf','franchise','playgroup','nursery','cctv','transport','meals','eurokids','kidzee'];
 $('prepopulartags').innerHTML='<span class="small">Popular tags:</span> '+picks.filter(function(t){return tc[normTag(t)]}).map(function(t){
  return '<button type="button" class="tagchip" data-tag="'+esc(t)+'">'+esc(t)+' ('+tc[normTag(t)]+')</button>'}).join('');
 bindTagChips($('prepopulartags'));
})();
/* Popular-tag shortcuts + datalist from the real tag inventory */
(function(){
 var counts={};
 DATA.forEach(function(s){tagsOf(s).forEach(function(t){var k=normTag(t);counts[k]=(counts[k]||0)+1})});
 var top=Object.keys(counts).sort(function(a,b){return counts[b]-counts[a]});
 $('taglist').innerHTML=top.slice(0,120).map(function(t){return '<option value="'+esc(t)+'">'}).join('');
 var picks=['Ahmedabad','Surat','Pune','admissions-open-2027-28','admissions-closed-2027-28','nursery-available','CBSE','GSEB','Cambridge','Montessori','Gujarati medium','English medium','gandhinagar-corridor','transport','playground','library','sports','girls','boys','boarding'];
 $('populartags').innerHTML='<span class="small">Popular tags:</span> '+picks.filter(function(t){return counts[normTag(t)]}).map(function(t){
  return '<button type="button" class="tagchip" data-tag="'+esc(t)+'">'+esc(t)+' ('+counts[normTag(t)]+')</button>'}).join('');
 bindTagChips($('populartags'));
})();
function uqCard(s){
 var a=s.pedagogy_audit;
 return '<article class="card"><h3><button type="button" class="cardtitle">'+esc(s.school_name)+'</button>'+bookmarkBtnHTML(s)+'</h3><div class="meta">'+esc(s.area)+'</div>'
 +'<p style="margin:8px 0 4px"><b>'+esc(cleanTierText(a.pedagogy_label))+'</b></p><p class="small" style="margin:0">'+esc(cleanTierText(a.evidence_summary))+'</p>'
 +riskFlags(s).map(function(f){return '<p class="alert" style="margin:8px 0 0"><b>⚠ '+esc(f)+'</b></p>'}).join('')
 +'</article>';
}
(function(){
 var list=DATA.filter(function(s){return s.pedagogy_audit.new_tier==='A'});
 var el=$('unique-schools');
 el.innerHTML=list.map(uqCard).join('');
 Array.prototype.forEach.call(el.querySelectorAll('.cardtitle'),function(c,i){c.addEventListener('click',function(){openSchool(list[i])})});
})();
applyFilters();
routeFromHash();


/* ---- Tabs: Schools / Which board? ---- */
function setTab(which){
 var board=which==='board';
 if(!board)mode=which;
 $('tab-schools').setAttribute('aria-selected',which==='schools'?'true':'false');
 $('tab-preschools').setAttribute('aria-selected',which==='preschools'?'true':'false');
 $('tab-board').setAttribute('aria-selected',board?'true':'false');
 if(board){$('home').hidden=true;$('schoolpage').hidden=true;$('boardpage').hidden=false;
  document.title='Which board? — GSEB, CBSE, CISCE, Cambridge, IB, NIOS | PinMySchool';return}
 $('boardpage').hidden=true;
 var pre=mode==='preschools';
 $('schoolhead').hidden=pre;$('prehead').hidden=!pre;
 $('schoolfilters').hidden=pre;$('prefilters').hidden=!pre;
 $('schoollegend').hidden=pre;$('prelegend').hidden=!pre;
 $('charts').hidden=pre;$('unique').hidden=pre;$('schoolmethod').hidden=pre;
 $('listhead').textContent=pre?'Map & preschools':'Map & schools';
 document.title=pre?(PRE.length+' Ahmedabad preschools — franchise branches listed separately | PinMySchool'):'PinMySchool — Find the right school near you.';
 if(!currentSchool){$('home').hidden=false;applyFilters(true)}
}
$('tab-schools').addEventListener('click',function(){if(currentSchool){currentSchool=null;$('schoolpage').hidden=true}setTab('schools');safePushState(location.pathname+location.search);window.scrollTo(0,0)});
$('tab-preschools').addEventListener('click',function(){if(currentSchool){currentSchool=null;$('schoolpage').hidden=true}setTab('preschools');safePushState('#preschools');window.scrollTo(0,0)});
$('tab-board').addEventListener('click',function(){setTab('board');safePushState('#board');window.scrollTo(0,0)});
function selectBoard(id){
 Array.prototype.forEach.call(document.querySelectorAll('.selcard'),function(el){
  var on=el.dataset.board===id;el.classList.toggle('on',on);el.setAttribute('aria-pressed',on?'true':'false')});
 Array.prototype.forEach.call(document.querySelectorAll('[data-boardchip]'),function(el){
  var on=el.dataset.boardchip===id;el.classList.toggle('on',on);el.setAttribute('aria-pressed',on?'true':'false');
  if(on&&el.scrollIntoView)el.scrollIntoView({block:'nearest',inline:'nearest'})});
 Array.prototype.forEach.call(document.querySelectorAll('[data-profile]'),function(el){
  el.hidden=el.dataset.profile!==id});}
function goBoardProfile(id){
 selectBoard(id);
 var p=$('board-'+id);
 if(p)p.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
Array.prototype.forEach.call(document.querySelectorAll('.selcard'),function(el){
 el.addEventListener('click',function(){goBoardProfile(el.dataset.board)})});
Array.prototype.forEach.call(document.querySelectorAll('[data-boardchip]'),function(el){
 el.addEventListener('click',function(){goBoardProfile(el.dataset.boardchip)})});
Array.prototype.forEach.call(document.querySelectorAll('.dimchip'),function(el){
 el.addEventListener('click',function(){
  Array.prototype.forEach.call(document.querySelectorAll('.dimchip'),function(c){
   var on=c===el;c.classList.toggle('on',on);c.setAttribute('aria-pressed',on?'true':'false')});
  Array.prototype.forEach.call(document.querySelectorAll('[data-dimpanel]'),function(p){
   p.hidden=p.dataset.dimpanel!==el.dataset.dim});});});
var _route=routeFromHash;
routeFromHash=function(){
 if(location.hash==='#board'){setTab('board');return}
 if(/^#sec-/.test(location.hash))return;
 var m=location.hash.match(/^#school\/(.+)$/);
 if(m){var s=DATA.filter(function(x){return x.id===decodeURIComponent(m[1])})[0];
  if(s){openSchool(s,false);return}}
 if(currentSchool)closeSchool(true); else setTab('schools');
};
if(location.hash==='#board')setTab('board');
/* ---- Board quiz (exact weights from research) ---- */
var QUIZ={"title": "Which board fits your child?", "disclaimer": "Guidance, not a verdict. Board is only one factor; the specific school, teachers, commute, fees over 12 years and your child's temperament matter more. Verify authorisation/affiliation and admissions directly with shortlisted schools.", "max_possible": {"gseb": 28, "cbse": 36, "cisce": 28, "cambridge": 26, "ib": 33, "nios": 27}, "questions": [{"id": "learning_style", "decision_dimension": "Learning style", "why_this_matters": "Boards differ most in daily classroom method: inquiry/projects vs textbook structure vs detailed reading.", "question": "How does your child learn best right now?", "options": [{"label": "Asking questions, exploring, making projects", "scores": {"ib": 3, "cambridge": 2, "cisce": 1, "nios": 1}}, {"label": "Clear structure, textbooks, regular tests", "scores": {"cbse": 3, "gseb": 2, "cisce": 1}}, {"label": "Reading, language and detailed study", "scores": {"cisce": 3, "ib": 1, "cambridge": 1}}, {"label": "Too young to tell — keep options open", "scores": {"cbse": 2, "cambridge": 1, "cisce": 1}}], "counterfactual_template": "If your child's learning style were '{option}' instead, {board} would gain +{gain} points."}, {"id": "homework_assessment", "decision_dimension": "Homework & assessment", "why_this_matters": "Homework load and how progress is judged affect family life every week, not just exam years.", "question": "What homework and assessment style suits your family?", "options": [{"label": "Regular homework, frequent tests, clear marks", "scores": {"cbse": 3, "gseb": 2, "cisce": 1}}, {"label": "Projects, presentations and reflection over rote homework", "scores": {"ib": 3, "cambridge": 2, "nios": 2}}, {"label": "Detailed reading and long written assignments", "scores": {"cisce": 3, "ib": 1}}, {"label": "Light homework in early years, rigour later", "scores": {"cambridge": 2, "ib": 1, "gseb": 1, "nios": 1}}], "counterfactual_template": "If your family preferred '{option}' for homework/assessment, {board} would gain +{gain} points."}, {"id": "exam_pressure", "decision_dimension": "Exam pressure & workload", "why_this_matters": "Some boards concentrate stakes in board exams; others spread assessment across coursework and internal evaluation.", "question": "How does your child handle exam pressure and workload?", "options": [{"label": "Thrives with clear exams and competition", "scores": {"cbse": 2, "cisce": 2, "gseb": 1}}, {"label": "Does better with continuous assessment and projects", "scores": {"ib": 2, "cambridge": 2, "nios": 3}}, {"label": "Needs lower pressure in the early years", "scores": {"gseb": 2, "ib": 1, "nios": 2}}, {"label": "Can handle a heavy workload when interested", "scores": {"ib": 2, "cisce": 2, "cambridge": 1}}], "counterfactual_template": "If your child handled pressure as '{option}', {board} would gain +{gain} points."}, {"id": "budget", "decision_dimension": "Budget", "why_this_matters": "Published Class 1 fee medians across our 412 schools: GSEB ~₹18k (n=83), CBSE ~₹58k (n=75), CISCE ~₹91k (n=8), Cambridge ~₹1.9L (n=2), IB ~₹2.3L (n=4), grouped by the board each fee belongs to (FRC board where FRC-sourced). Fees rise by senior classes, so budget for 12 years.", "question": "What annual fee budget can you sustain for 12 years, not just Class 1?", "options": [{"label": "Under ₹60,000 a year", "scores": {"gseb": 3, "cbse": 2, "nios": 3}}, {"label": "₹60,000–₹1.2 lakh a year", "scores": {"cbse": 3, "cisce": 2, "gseb": 1, "nios": 1}}, {"label": "₹1.2–₹2.5 lakh a year", "scores": {"cisce": 2, "cambridge": 2, "ib": 2, "cbse": 1}}, {"label": "Above ₹2.5 lakh if the value is clear", "scores": {"ib": 3, "cambridge": 3}}], "counterfactual_template": "If your sustainable budget were '{option}', {board} would gain +{gain} points. Reconsider whether the higher fee buys outcomes you actually want."}, {"id": "foreign_study", "decision_dimension": "End goal: foreign study", "why_this_matters": "IB and Cambridge are designed for international recognition; Indian boards can still lead abroad but need more bridging (subject choices, tests, predicted grades).", "question": "How likely is undergraduate study outside India after Class 12?", "options": [{"label": "Very likely / already planned", "scores": {"ib": 3, "cambridge": 3}}, {"label": "Possible — keep the door open", "scores": {"cambridge": 2, "ib": 2, "cisce": 1, "cbse": 1}}, {"label": "Unlikely — India first", "scores": {"cbse": 3, "gseb": 2, "cisce": 1, "nios": 1}}, {"label": "No idea yet", "scores": {"cbse": 2, "cambridge": 1, "cisce": 1}}], "counterfactual_template": "If foreign study after Class 12 were '{option}' instead, {board} would gain +{gain} points."}, {"id": "neet_jee", "decision_dimension": "End goal: NEET/JEE", "why_this_matters": "Eligibility is board-neutral, but syllabus alignment differs: CBSE is closest to NCERT-based NEET/JEE; IB's two-science diploma can block NEET subject requirements.", "question": "How important are NEET (medicine) or JEE (IIT/NIT engineering)?", "options": [{"label": "Primary goal", "scores": {"cbse": 4, "gseb": 2, "nios": 2}}, {"label": "Important option to keep open", "scores": {"cbse": 3, "gseb": 1, "cisce": 1, "nios": 1}}, {"label": "Possible, but not dominant", "scores": {"cisce": 2, "cbse": 1, "cambridge": 1}}, {"label": "Not a goal", "scores": {"ib": 2, "cambridge": 2, "cisce": 1}}], "counterfactual_template": "If NEET/JEE importance were '{option}', {board} would gain +{gain} points."}, {"id": "home_language_gujarati", "decision_dimension": "Language at home & Gujarati", "why_this_matters": "GSEB protects Gujarati literacy best; CBSE offers Gujarati as a subject; IB/Cambridge/CISCE are English-dominant with limited Gujarati.", "question": "What language is spoken at home, and how important is Gujarati literacy?", "options": [{"label": "Gujarati at home; strong Gujarati literacy is very important", "scores": {"gseb": 4, "cbse": 1}}, {"label": "Gujarati/Hindi at home; Gujarati as a subject is enough", "scores": {"cbse": 2, "gseb": 1, "cisce": 1}}, {"label": "English is already common at home; Gujarati is nice to have", "scores": {"cisce": 2, "cambridge": 2, "ib": 2}}, {"label": "We want English plus an additional foreign language", "scores": {"ib": 3, "cambridge": 1}}], "counterfactual_template": "If your language priority were '{option}', {board} would gain +{gain} points."}, {"id": "english_ambition", "decision_dimension": "English ambition", "why_this_matters": "CISCE, IB and Cambridge typically demand and build the most polished English writing; GSEB English-medium varies widely by school.", "question": "How important is polished English fluency and writing?", "options": [{"label": "Top priority — academic English writing matters most", "scores": {"cisce": 3, "ib": 2, "cambridge": 2}}, {"label": "Important, alongside Gujarati/Hindi", "scores": {"cbse": 2, "cisce": 1, "gseb": 1}}, {"label": "Functional English is enough", "scores": {"gseb": 2, "cbse": 1}}, {"label": "English plus global communication and presentation", "scores": {"ib": 3, "cambridge": 2}}], "counterfactual_template": "If your English ambition were '{option}', {board} would gain +{gain} points."}, {"id": "relocation_mobility", "decision_dimension": "Relocation & mobility", "why_this_matters": "CBSE transfers easiest within India; IB/Cambridge transfer best internationally; GSEB is Gujarat-bound; NIOS is location-flexible.", "question": "How likely is your family to relocate in the next 10 years?", "options": [{"label": "Outside India is possible", "scores": {"ib": 3, "cambridge": 2}}, {"label": "Within India is likely", "scores": {"cbse": 3, "cisce": 1}}, {"label": "Staying in Gujarat / Ahmedabad", "scores": {"gseb": 2, "cbse": 1, "cisce": 1}}, {"label": "Uncertain — flexibility matters most", "scores": {"cbse": 2, "nios": 2, "ib": 1}}], "counterfactual_template": "If your relocation outlook were '{option}', {board} would gain +{gain} points."}, {"id": "subject_breadth", "decision_dimension": "Subject breadth & choice", "why_this_matters": "IB keeps six subject groups to 18; CISCE is broad and detailed; CBSE/GSEB stream earlier into Science/Commerce/Arts; NIOS allows unusual combinations.", "question": "Which subject path do you want for Classes 9–12?", "options": [{"label": "Broad subjects kept open till 18, no early streaming", "scores": {"ib": 3, "cisce": 1, "cambridge": 1}}, {"label": "Science depth for competitive exams", "scores": {"cbse": 3, "gseb": 2}}, {"label": "Broad humanities, languages and commerce options", "scores": {"cisce": 3, "cbse": 1}}, {"label": "Flexible/unusual subject combinations, self-paced", "scores": {"nios": 3, "cambridge": 1}}], "counterfactual_template": "If your preferred subject path were '{option}', {board} would gain +{gain} points."}, {"id": "extracurricular", "decision_dimension": "Extracurricular breadth", "why_this_matters": "IB/Cambridge build CAS/creativity and research into the programme; CISCE schools often have strong co-curriculars; CBSE/GSEB vary by school; homeschool families arrange their own.", "question": "What extracurricular life do you want built into schooling?", "options": [{"label": "Sports, arts, service and research built into the programme", "scores": {"ib": 3, "cambridge": 2, "cisce": 1}}, {"label": "Strong school clubs, sports and cultural activities", "scores": {"cisce": 2, "cbse": 2, "cambridge": 1}}, {"label": "Olympiads and academic competitions first", "scores": {"cbse": 3, "gseb": 1}}, {"label": "We will arrange activities outside school ourselves", "scores": {"nios": 3, "gseb": 1}, "homeschool_signal": 2}], "counterfactual_template": "If your extracurricular preference were '{option}', {board} would gain +{gain} points."}, {"id": "commute_availability", "decision_dimension": "Commute & availability", "why_this_matters": "A theoretically better board loses to a good nearby school: long commutes cost sleep, play and family time for 12 years. Verified authorisation matters for IB/Cambridge.", "question": "What commute and school availability is realistic for your family?", "options": [{"label": "Only schools within ~30 minutes; mostly GSEB/CBSE nearby", "scores": {"gseb": 2, "cbse": 2}}, {"label": "Up to ~45 minutes; good CBSE/CISCE options nearby", "scores": {"cbse": 2, "cisce": 2}}, {"label": "A verified Cambridge/IB school is nearby and reachable", "scores": {"cambridge": 2, "ib": 2}}, {"label": "We would move home or accept a long commute for the right school", "scores": {"ib": 1, "cambridge": 1, "cisce": 1, "nios": 1}}], "counterfactual_template": "If your commute/availability reality were '{option}', {board} would gain +{gain} points. Reconsider commute before board prestige."}, {"id": "parent_time", "decision_dimension": "Parent time", "why_this_matters": "Homeschooling/NIOS only works with sustained parent teaching and organising time; school boards differ less here, so this mainly tests the homeschool path.", "question": "Can a parent give focused teaching/organising time most days, for years?", "options": [{"label": "Yes — 2+ hours daily; we want to teach at home", "scores": {"nios": 3}, "homeschool_signal": 3}, {"label": "Some time, with tutors/classes helping", "scores": {"nios": 2}, "homeschool_signal": 2}, {"label": "Limited time — school must do the teaching", "scores": {"cbse": 1, "gseb": 1, "cisce": 1}, "homeschool_signal": 0}, {"label": "No — both parents fully occupied", "scores": {"cbse": 1, "cisce": 1}, "homeschool_signal": -2}], "counterfactual_template": "If parent time available were '{option}', {board} would gain +{gain} points."}, {"id": "child_social", "decision_dimension": "Child temperament & social needs", "why_this_matters": "Daily peers and routine suit most children; a smaller/self-arranged social world suits some and harms others. This also tests homeschool fit.", "question": "How does your child do with peers and external structure?", "options": [{"label": "Needs daily peers, routine and teachers", "scores": {"cbse": 2, "cisce": 1, "gseb": 1}, "homeschool_signal": -2}, {"label": "Happy with smaller groups and activities we arrange", "scores": {"nios": 2}, "homeschool_signal": 2}, {"label": "School environment is currently harming learning or health", "scores": {"nios": 3}, "homeschool_signal": 3}, {"label": "Too young to tell", "scores": {"cbse": 1, "cambridge": 1}, "homeschool_signal": 0}], "counterfactual_template": "If your child's social/structure needs were '{option}', {board} would gain +{gain} points."}]};
var BNAMES={gseb:'GSEB',cbse:'CBSE',cisce:'CISCE (ICSE/ISC)',cambridge:'Cambridge',ib:'IB',nios:'NIOS'};
var BRANCH_Q={question:'Are you open to switching boards mid-education?',note:'Many families start in one board and move later — for NEET/JEE alignment, foreign study, cost, relocation or fit. If you are open to it, five extra questions at the end build a switch plan with the right class to move. If not, the quiz stays exactly as it was.',options:['Yes — a planned switch is likely','Maybe — if it clearly helps','No — one board throughout','Not sure yet']};
var SWITCH_QS=[
{id:'switch_reason',question:'What is the main reason you would switch?',options:['Foreign education later','NEET / JEE preparation','Lower cost, or better value','Child struggling — or ready for more challenge','Relocation (city or country move)','Language — e.g. Gujarati / English balance','School availability near home','Curriculum fit / learning style']},
{id:'switch_when',question:'When would you consider switching?',options:['Early primary (Classes 1–5)','Middle school (Classes 6–8)','Before Class 9','After Class 10, into Class 11','Whenever needed — no fixed plan']},
{id:'switch_disruption',question:'How much disruption can your child handle?',options:['Adapts easily to new places and routines','Needs about a term to settle','Sensitive to change — minimise disruption']},
{id:'switch_budget',question:'What happens to the budget at the switch?',options:['Can increase significantly','Similar budget','Need lower fees after switching']},
{id:'switch_goal',question:'What is the end goal after Class 12?',options:['India professional courses — NEET / JEE','Indian university (other degrees)','Foreign university','Undecided']}];
var qStep=0,qAns=new Array(QUIZ.questions.length).fill(null),qBranch=null,qSwitchAns=new Array(SWITCH_QS.length).fill(null);
function switchOpen(){return qBranch!=null&&qBranch!==2}
function quizFlow(){var f=[{kind:'branch'}];
 QUIZ.questions.forEach(function(q,i){f.push({kind:'base',i:i})});
 if(switchOpen())SWITCH_QS.forEach(function(q,i){f.push({kind:'switch',i:i})});
 return f}
function flowQ(step){var s=quizFlow()[step];
 if(s.kind==='branch')return{question:BRANCH_Q.question,note:BRANCH_Q.note,labels:BRANCH_Q.options,section:'Switching?',get:function(){return qBranch},set:function(v){qBranch=v}};
 if(s.kind==='switch'){var q=SWITCH_QS[s.i];return{question:q.question,note:'Switching question '+(s.i+1)+' of '+SWITCH_QS.length+' — these shape your switch plan, not the board scores.',labels:q.options,section:'Switching plan',get:function(){return qSwitchAns[s.i]},set:function(v){qSwitchAns[s.i]=v}}}
 var b=QUIZ.questions[s.i];return{question:b.question,why:b.why_this_matters,labels:b.options.map(function(o){return o.label}),section:b.decision_dimension,get:function(){return qAns[s.i]},set:function(v){qAns[s.i]=v}}}
function quizRender(){
 var box=$('quizbox'),flow=quizFlow(),total=flow.length;
 if(qStep>=total){quizResult();return}
 var q=flowQ(qStep),sel=q.get();
 var totalLabel=qBranch==null?'15–20':total;
 box.innerHTML='<div class="qhead"><span>PinMySchool quiz · Question '+(qStep+1)+' of '+totalLabel+'</span><span>'+esc(q.section)+'</span></div>'
 +'<div class="qprog"><i style="width:'+Math.round(100*(qStep+1)/total)+'%"></i></div>'
 +'<h3 class="qtitle">'+esc(q.question)+'</h3>'
 +(q.why?'<p class="qwhy"><b>Why this matters:</b> '+esc(q.why)+'</p>':'')
 +(q.note?'<p class="qnote">'+esc(q.note)+'</p>':'')
 +'<div class="qopts" role="radiogroup" aria-label="'+esc(q.question)+'">'
 +q.labels.map(function(l,i){return '<button type="button" class="qopt" role="radio" aria-checked="'+(sel===i)+'" data-i="'+i+'"><span class="qdot" aria-hidden="true"></span><span>'+esc(l)+'</span></button>'}).join('')
 +'</div><div class="qnav"><button type="button" class="qbtn ghost2" id="qback"'+(qStep===0?' disabled':'')+'>← Back</button>'
 +'<button type="button" class="qbtn" id="qnext"'+(sel==null?' disabled':'')+'>'+(qStep===total-1?'See my result':'Next →')+'</button></div>';
 Array.prototype.forEach.call(box.querySelectorAll('.qopt'),function(el){
  el.addEventListener('click',function(){flowQ(qStep).set(+el.dataset.i);quizRender()})});
 $('qback').addEventListener('click',function(){if(qStep>0){qStep--;quizRender()}});
 $('qnext').addEventListener('click',function(){if(flowQ(qStep).get()!=null){qStep++;quizRender();
  $('quizbox').scrollIntoView({block:'start'})}});
}
function quizScores(){
 var sc={gseb:0,cbse:0,cisce:0,cambridge:0,ib:0,nios:0},home=0,contrib={};
 QUIZ.questions.forEach(function(q,i){
  if(qAns[i]==null)return;var o=q.options[qAns[i]];
  Object.keys(o.scores||{}).forEach(function(k){sc[k]+=o.scores[k];
   (contrib[k]=contrib[k]||[]).push({q:q.question,a:o.label,pts:o.scores[k],dim:q.decision_dimension})});
  home+=o.homeschool_signal||0;});
 return {sc:sc,home:home,contrib:contrib};
}
function switchPlanHtml(r,ranked){
 if(!switchOpen())return '';
 var top=ranked[0],second=ranked[1];
 var reason=qSwitchAns[0],when=qSwitchAns[1],disrupt=qSwitchAns[2],bud=qSwitchAns[3],goal=qSwitchAns[4];
 var reasonL=SWITCH_QS[0].options[reason],whenL=SWITCH_QS[1].options[when],disruptL=SWITCH_QS[2].options[disrupt],budL=SWITCH_QS[3].options[bud],goalL=SWITCH_QS[4].options[goal];
 function bestOf(keys){return keys.slice().sort(function(a,b){return r.sc[b]-r.sc[a]})[0]}
 var homePath=r.home>=4&&ranked.slice(0,3).indexOf('nios')>=0;
 var foreignGoal=goal===2||(reason===0&&goal===3);
 var neetGoal=goal===0||(reason===1&&goal!==2);
 var plan={why:[],prep:[],risks:[]};
 plan.avoid=['<b>Class 10</b> — board-exam year; a move then costs marks and confidence.','<b>Mid-Class 11 or 12</b> — two-year courses (CBSE/ISC, Cambridge A Level, IB Diploma) are already under way; move only if unavoidable.','<b>Mid-year moves</b> — prefer the start of an academic year, when admissions and subject sequencing are cleanest.'];
 if(foreignGoal){
  var startK=bestOf(['cbse','cisce']);
  plan.startT=(top==='nios'?'Homeschool + NIOS':BNAMES[startK])+' — Nursery to Class 10';
  plan.startP=top==='nios'?'Keep a strong portfolio and documented maths/science/English progress so a Class 11 international entry stays open.':('A strong, lower-cost foundation in maths, science and English.'+((top==='ib'||top==='cambridge')?' Your strongest overall fit was '+BNAMES[top]+' — starting there throughout also works if the budget allows; this route saves the international fees for the years where the credential counts most.':''));
  plan.winT=disrupt===2?'Class 9 or Class 11 — decide by Class 8':'Start of Class 11';
  plan.winP=disrupt===2?'Because your child is sensitive to change, entering IGCSE/MYP at Class 9 (decided by Class 8) gives a gentler two-stage transition than jumping straight into the Diploma/A Level workload at 11.':'Apply during Class 10. Class 11 is the natural fresh-start point: everyone is new to the two-year IB Diploma / A Level course.';
  plan.targetT='IB Diploma or Cambridge A Level — Classes 11–12';
  plan.targetP=(r.sc.ib>=r.sc.cambridge?'IB Diploma looks the closer fit on your answers (breadth, research writing); Cambridge A Level suits a child who wants to specialise in 3–4 subjects.':'Cambridge A Level looks the closer fit on your answers (specialise in 3–4 subjects); IB Diploma suits a child who wants breadth plus research writing.');
  plan.goalT='Foreign university after Class 12';plan.goalP='The international credential is earned in Classes 11–12 — that is where it carries weight with foreign admissions.';
  plan.why=['Paying international-board fees for all 12 years is rarely necessary: a strong CBSE/CISCE base to Class 10, then IB DP / A Level, is the common cost-effective route.','Subject prerequisites are decided in Class 10 — the switch must be planned before subject choices close doors.'];
  plan.prep=['Academic English writing and research skills from Class 8 — the biggest jump into IB DP / A Level.','Maths at the right level: check IB Maths (AA/AI) or A Level Maths prerequisites against Class 10 performance.','Science prerequisites for the intended degree (e.g. Physics + Maths for engineering abroad).','A second language if IB Diploma is likely.','Verify the school is authorised for the exact stage (IB DP / Cambridge A Level), not just PYP/IGCSE, and confirm application deadlines and total Class 11–12 fees.'];
  plan.risks=['Workload jump at Class 11 is real — writing, research and internal assessment, not just exams.','Fee jump: IB/Cambridge Class 11–12 fees are the highest in our Ahmedabad research; budget for two full years plus exam fees.'];
  if(bud===2)plan.risks.push('<b>Budget conflict:</b> you said fees need to fall at the switch, but IB/Cambridge at 11 raises them. If the budget cannot rise, staying in CBSE/CISCE to Class 12 and applying abroad from there is a valid route — foreign universities do admit CBSE/ISC students; the profile and scores then matter more.');
  if(bud===1)plan.risks.push('You said the budget stays similar — get written Class 11–12 fee quotes early; the jump from an Indian board is usually significant, not similar.');
  if(reason===1||goal===0)plan.risks.push('<b>Tension in your answers:</b> NEET/JEE and foreign study pull in opposite directions at Class 11. Standard IB Diploma allows only two sciences, but NEET needs Physics + Chemistry + Biology + English — choosing IB DP can quietly close the NEET door. Decide which goal is primary by Class 10.');
 }else if(neetGoal){
  var early=(top==='ib'||top==='cambridge'||top==='cisce');
  plan.startT=BNAMES[top]+(early?' — Nursery to Class 7/8':' — from the start');
  plan.startP=early?('Use '+BNAMES[top]+' for its early-years strengths, then align to the Indian board pattern well before the board years.'):'No switch is required for NEET/JEE if you start here. The window below is the deadline that applies if you start in IB, Cambridge or CISCE instead.';
  plan.winT='Entering Class 8 (ideal) · start of Class 9 (latest)';
  plan.winP=disrupt===2?'Because your child is sensitive to change, move at a natural break — entering Class 6 or Class 8 — rather than at the Class 9 deadline.':'Class 8 gives a full year to absorb NCERT sequencing and board answer-writing before the Class 9–10 board course begins.';
  plan.targetT=bud===2?'CBSE — or GSEB Science — Classes 9–12':'CBSE — Classes 9–12';
  plan.targetP=bud===2?'CBSE is closest to the NCERT pattern NEET/JEE are built on; GSEB Science is the lower-cost alternative with the same subject route.':'CBSE is closest to the NCERT pattern NEET/JEE are built on, and the easiest board to switch into within India.';
  plan.goalT='NEET / JEE after Class 12';plan.goalP='Eligibility is board-neutral — no board is barred. What differs is syllabus alignment, and that is what the switch buys.';
  plan.why=['Alignment order for NEET/JEE: CBSE closest to NCERT, then GSEB Science, CISCE, Cambridge, IB. Switching by Class 8/9 closes the pattern gap before it matters.','Joining after Class 9 has started is hard: CBSE/ICSE run a two-year board course (Classes 9–10) with registration in Class 9, so decide by Class 8.'];
  plan.prep=['NCERT maths and science from Class 8, alongside the current board — do not wait for the switch.','Board answer-writing pattern: structured, mark-scheme answers differ from project/continuous assessment.','Language subject check: confirm Hindi/Gujarati requirements at the target school and bridge grammar if needed.','Class 11 subject combination locked in advance: Physics + Chemistry + Biology (+ English) for NEET, Physics + Chemistry + Maths for JEE.','If coming from IB/Cambridge, bridge maths/grammar sequencing — topics are ordered differently, not necessarily harder.'];
  plan.risks=['Do not start the IB Diploma if NEET is primary: standard DP allows only two sciences, but NEET needs Physics + Chemistry + Biology + English.','Switching board is not a substitute for preparation — coaching/self-study alignment matters more than the board name from Class 11.'];
  if(when===3)plan.risks.push('<b>Your preferred timing (after Class 10) is late for this goal.</b> Entering CBSE Science at Class 11 is possible if subjects continue, but NCERT bridging is heavy and Class 11 is already the hardest jump. Entering by Class 8/9 is the safer plan.');
 }else if(reason===2||bud===2){
  var targetK=homePath?'nios':bestOf(['gseb','cbse']);
  plan.startT=BNAMES[top]+' — early years';
  plan.startP='Take the early-years benefit of your strongest-fit board while fees are lowest.';
  plan.winT='Classes 6–8 — entering Class 6 or Class 8';
  plan.winP='Middle school is the cleanest cost switch: before board-course registration, after the early-years foundation is set. Early-primary moves (Classes 1–5) are easier still if fees bite sooner.';
  plan.targetT=BNAMES[targetK]+' — to Class 12';
  plan.targetP=targetK==='nios'?'NIOS certification is far cheaper than any school — the real cost is parent time, books, tutors and activities.':'Lower annual fees for the long stretch to Class 12, where fee differences compound most.';
  plan.goalT=goalL;plan.goalP='The saving is the point — protect it by comparing total cost, not headline tuition.';
  plan.why=['Fee gaps between boards widen in secondary school; switching at 6–8 captures most of the saving without touching the board years.','Around Class 6, moves to CBSE/CISCE/GSEB are usually easy with English/maths bridging if needed.'];
  plan.prep=['Compare total cost: tuition + transport + books + exam/activity fees, over the remaining years.','Language bridging: Gujarati/Hindi level at the target school, especially into GSEB.','Maths sequencing check with a short assessment before admission.','Confirm a seat actually exists at the target school for the switch class — good low-fee schools fill early.'];
  plan.risks=['A cheaper board with a weaker specific school is not a saving — judge the school, not just the board.','Do not switch in Class 9/10 just to save one or two years of fees; the disruption costs more than it saves.'];
 }else if(reason===4){
  plan.startT='CBSE (or '+BNAMES[top]+') — until the move';
  plan.startP='CBSE is the most portable board within India; IB/Cambridge travel best internationally.';
  plan.winT='At the move — ideally entering Class 6, start of Class 9, or Class 11';
  plan.winP='Align the board change with the relocation so your child changes school once, not twice. Avoid landing mid-Class 10 or mid-11/12 if the move timing is flexible.';
  plan.targetT='CBSE if moving within India · IB/Cambridge if moving abroad';
  plan.targetP='Match the target board to the destination system, not to habit.';
  plan.goalT=goalL;plan.goalP='Continuity of subjects and language matters more than the board label during a move.';
  plan.why=['One combined change (city + school + board) is easier than staggered changes.','Natural breaks — Class 6, start of 9, Class 11 — are when new admissions and subject choices open up.'];
  plan.prep=['Keep report cards, transfer certificate and a small portfolio of work ready.','Check language requirements at the destination (state language / Hindi / foreign language).','Confirm subject continuity, especially maths and sciences, before accepting a seat.'];
  plan.risks=['Seat availability at the destination in Classes 9–12 is the usual bottleneck — apply as soon as the move is likely.','State-language requirements can surprise families moving into or out of Gujarat.'];
 }else if(goal===1){
  plan.startT=BNAMES[top]+' — Nursery to Class 10';
  plan.startP='Your strongest-fit board carries the school years; the decision that matters is the Class 11 stream.';
  plan.winT='After Class 10, into Class 11 (stream choice)';
  plan.winP='For Indian universities, subject combination at Class 11 matters more than board. Switch board at 11 only if the stream or school you want requires it; if a board change is needed earlier, do it by Class 8.';
  plan.targetT='CBSE / CISCE (ISC) — Classes 11–12, or stay in '+BNAMES[top];
  plan.targetP='Choose by stream strength and teachers at the specific school.';
  plan.goalT='Indian university after Class 12';plan.goalP='Degree prerequisites (e.g. Maths for economics/commerce, sciences for BSc) are set by Class 11 subjects.';
  plan.why=['Indian universities accept all recognised boards; marks, subjects and entrance tests decide admission.','Keeping maths and English strong to Class 10 keeps the most degree doors open.'];
  plan.prep=['Check degree prerequisites before Class 11 subject selection.','Keep maths going to Class 10 even if it is not a favourite — it gates many degrees.','English writing for entrance tests and interviews.'];
  plan.risks=['Dropping maths/science at Class 11 closes degrees quietly — decide with the end degree in mind.','Switching board at Class 11 without a stream reason adds disruption for little gain.'];
 }else if(reason===3||reason===5||reason===6||reason===7){
  var altK=second;
  if(reason===5||reason===6)altK=bestOf(['gseb','cbse']);
  if(altK===top)altK=ranked.filter(function(k){return k!==top})[0];
  plan.startT=BNAMES[top]+' — start here';
  plan.startP='Start with your strongest overall fit and watch how your child actually responds — the switch is the correction, not the plan A.';
  plan.winT='Classes 1–5 (easiest) · entering Class 6 at the latest for a clean move';
  plan.winP=disrupt===2?'Because your child is sensitive to change, move once, early, at the start of a school year — and only after a term of evidence that the current fit is wrong.':'Early-primary switches are the easiest of all: curricula have not yet diverged much and friendships reform quickly.';
  plan.targetT=BNAMES[altK]+' — if the fit problem is the board';
  plan.targetP=reason===5?'Language balance is a board-level issue: GSEB gives the strongest Gujarati literacy; CBSE keeps Hindi/Gujarati as subjects with English medium.':reason===6?'Availability is a practical constraint — a good nearby CBSE/GSEB school beats a distant ideal board.':'Your second-ranked board on the core questions — the natural correction if the first fit is wrong.';
  plan.goalT=goalL;plan.goalP='Revisit the end goal at Class 8, when the next decision point (board course / IGCSE / MYP) arrives.';
  plan.why=['First check whether the problem is the school or the board: a better school in the same board often fixes fit without a curriculum change.','If it is the board, earlier is easier — every year of delay widens the sequencing gap.'];
  plan.prep=['A term of evidence: teacher feedback, work samples, and how your child talks about school.','Short assessment in English and maths at the target school before deciding.','Bridging plan for the first term: language, maths sequencing, homework routine.','Social transition: one familiar activity or friend group carried across the move.'];
  plan.risks=['Repeated switching is worse than one imperfect fit — move once, decisively.','Switching for a struggling child without diagnosing why (teaching, language, pace, peers) just relocates the problem.'];
 }else{
  plan.startT='CBSE (or '+BNAMES[top]+') — Nursery to Class 8';
  plan.startP='With the end goal undecided, start where the most doors stay open and fees stay sane.';
  plan.winT='Decide by Class 8 · second decision after Class 10';
  plan.winP='Class 8 is the fork: IGCSE/MYP or the CBSE/ICSE board course from Class 9. Class 11 is the second fork: IB DP / A Level for foreign study, or an Indian-board stream.';
  plan.targetT='CBSE by Class 8/9 if NEET/JEE · IB/Cambridge at Class 11 if foreign';
  plan.targetP='You do not have to choose the target board now — you have to keep both reachable.';
  plan.goalT='Undecided — keep both doors open';plan.goalP='Revisit after Class 8 and again after Class 10 results, with your child in the conversation.';
  plan.why=['Keeping maths, science and English strong to Class 10 keeps NEET/JEE, Indian university and foreign routes all reachable.','The expensive mistake is drifting past Class 8 without deciding — after that, switches get hard.'];
  plan.prep=['Strong maths/science/English foundation, whichever board you start in.','Watch for signals by Class 7–8: subject loves, exam temperament, foreign-study talk.','Budget honestly for the Class 11 international option before promising it.'];
  plan.risks=['Undecided is fine at nursery; undecided at Class 9 is a decision by default.','Do not pay international fees for 12 years just to keep an option open — the Class 11 switch keeps it open cheaper.'];
 }
 if(homePath&&top!=='nios')plan.risks.push('<b>NIOS flexibility point:</b> your answers also signal homeschooling could work. NIOS Open Basic Education documents progress in primary years, Secondary runs from age 14, and Senior Secondary follows Class 10 — re-entering mainstream is easiest before Class 9, with a portfolio and report cards kept.');
 if(qBranch===1)plan.why.push('You said you would switch only if it clearly helps — treat this plan as the trigger to watch for, not a commitment. If the trigger never fires, staying put is the right answer.');
 if(qBranch===3)plan.why.push('You are not sure yet — that is normal at nursery/Class 1. The practical takeaway is the decision date, not the decision: know your Class 8 fork before you reach it.');
 plan.why.push('Your timing preference: <b>'+esc(whenL)+'</b>. '+(when===4?'A flexible stance works if you respect the avoid-list below — “whenever needed” still should not mean Class 10.':'The window above is where that preference lands safely; if it differs from your preference, the risks section says why.'));
 plan.why.push('Disruption: <b>'+esc(disruptL)+'</b> · Budget at switch: <b>'+esc(budL)+'</b> — both are factored into the window and target above.');
 function li(a){return a.map(function(x){return '<li>'+x+'</li>'}).join('')}
 return '<section class="switchplan" aria-label="Your switch plan"><h3>Your switch plan</h3>'
 +'<p>You said: <b>'+esc(BRANCH_Q.options[qBranch])+'</b> — mainly for <b>'+esc(reasonL.toLowerCase())+'</b>, with the end goal <b>'+esc(goalL.toLowerCase())+'</b>. Switching answers do not change the board scores above; they shape the timing plan below.</p>'
 +'<div class="timeline">'
 +'<div class="tstep"><span class="tk">1 · Start</span><b>'+esc(plan.startT)+'</b><p>'+esc(plan.startP)+'</p></div>'
 +'<div class="tstep"><span class="tk">2 · Switch window</span><b>'+esc(plan.winT)+'</b><p>'+esc(plan.winP)+'</p></div>'
 +'<div class="tstep"><span class="tk">3 · Target board</span><b>'+esc(plan.targetT)+'</b><p>'+esc(plan.targetP)+'</p></div>'
 +'<div class="tstep"><span class="tk">4 · End goal</span><b>'+esc(plan.goalT)+'</b><p>'+esc(plan.goalP)+'</p></div>'
 +'</div><div class="switchgrid">'
 +'<div class="sblock"><h4>Why this timing</h4><ul class="tight">'+li(plan.why)+'</ul></div>'
 +'<div class="sblock"><h4>Classes to avoid switching at</h4><ul class="tight">'+li(plan.avoid)+'</ul></div>'
 +'<div class="sblock"><h4>Prepare before the switch</h4><ul class="checklist">'+li(plan.prep)+'</ul></div>'
 +'<div class="sblock"><h4>Risks and checks</h4><ul class="tight">'+li(plan.risks)+'</ul></div>'
 +'</div></section>';
}
var QCONSTRAINT={
 budget:'Budget is a real constraint, not a preference to flip — only reconsider it if the money genuinely changes, sustained over 12 years.',
 parent_time:'Parent time is a real constraint, not a preference to flip — only reconsider it if an adult can truly give that time for years.',
 child_social:'Your child’s temperament and social needs are a constraint to respect, not a preference to flip.'};
function qPts(q,oi,k){return (q.options[oi].scores||{})[k]||0}
function qMax(q,k){return Math.max.apply(null,q.options.map(function(o){return (o.scores||{})[k]||0}))}
function breakdownHtml(k,score){
 var rows=QUIZ.questions.map(function(q,i){
  var pts=qPts(q,qAns[i],k),mx=qMax(q,k);
  return '<div class="brow"><div><div class="bdim">'+esc(q.decision_dimension)+'</div>'
  +'<div class="bq">'+esc(q.question)+'</div>'
  +'<div class="bans">You answered: “'+esc(q.options[qAns[i]].label)+'”</div></div>'
  +'<div class="bpts">'+pts+' <span class="of">/ '+mx+' pts</span></div></div>'}).join('');
 return '<details class="qdetails"><summary>'+BNAMES[k]+' — '+score+' of '+QUIZ.max_possible[k]+' pts: question-by-question</summary>'
 +'<p class="small">Each dimension has one question, so the points shown are also the dimension subtotal. The right-hand number is the most '+BNAMES[k]+' could have earned on that question.</p>'
 +rows
 +'<div class="btotal"><span>Total for '+BNAMES[k]+'</span><span>'+score+' / '+QUIZ.max_possible[k]+' pts</span></div></details>';
}
function counterfactualHtml(k,r,top){
 var gap=r.sc[top]-r.sc[k],changes=[];
 QUIZ.questions.forEach(function(q,i){
  var cur=qAns[i],curB=qPts(q,cur,k),curW=qPts(q,cur,top),best=null;
  q.options.forEach(function(o,oi){
   if(oi===cur)return;
   var b=qPts(q,oi,k),w=qPts(q,oi,top),gain=b-curB,swing=gain-(w-curW);
   if(!best||b>best.b||(b===best.b&&swing>best.swing))
    best={oi:oi,b:b,w:w,gain:gain,swing:swing};
  });
  if(best&&best.gain>0)changes.push({q:q,curLabel:q.options[cur].label,
   altLabel:q.options[best.oi].label,gain:best.gain,swing:best.swing,
   newB:r.sc[k]+best.gain,newW:r.sc[top]+(best.w-curW)});
 });
 changes.sort(function(a,b){return b.gain-a.gain||b.swing-a.swing});
 var top3=changes.slice(0,3);
 var html='<div class="cfblock"><h4>'+BNAMES[k]+' — '+r.sc[k]+' of '+QUIZ.max_possible[k]+' pts</h4>';
 if(gap===0)html+='<p>'+BNAMES[k]+' is <b>tied</b> with '+BNAMES[top]+' on points. These are the answer changes that would pull it ahead:</p>';
 else html+='<p>'+BNAMES[k]+' is <b>'+gap+' point'+(gap===1?'':'s')+' behind</b> '+BNAMES[top]+'. It needs a net swing of '+gap+' to tie and '+(gap+1)+' to overtake. The biggest levers, as decisions to reconsider:</p>';
 if(!top3.length){
  html+='<p>No single answer change would give '+BNAMES[k]+' more points — your answers already favour it as much as this quiz allows on every question.</p></div>';
  return html;
 }
 html+='<ol class="cflist">'+top3.map(function(c){
  var sentence=esc(c.q.counterfactual_template)
   .replace('{option}',esc(c.altLabel))
   .replace('{board}',esc(BNAMES[k]))
   .replace('{gain}',String(c.gain));
  var outcome=c.newB>c.newW
   ?'That single change would put '+BNAMES[k]+' ahead of '+BNAMES[top]+' ('+c.newB+' vs '+c.newW+' pts).'
   :c.newB===c.newW
   ?'That single change would tie '+BNAMES[k]+' with '+BNAMES[top]+' ('+c.newB+' pts each).'
   :'That single change alone still leaves '+BNAMES[k]+' behind '+BNAMES[top]+' ('+c.newB+' vs '+c.newW+' pts).';
  return '<li><b>'+esc(c.q.decision_dimension)+'</b><span class="gainchip">+'+c.gain+' pts for '+BNAMES[k]+'</span>'
  +(QCONSTRAINT[c.q.id]?'<span class="constraintchip">Constraint, not a preference</span>':'')
  +'<br>'+sentence
  +'<br><span class="cfnow">You answered: “'+esc(c.curLabel)+'”</span>'
  +'<br>'+outcome
  +(QCONSTRAINT[c.q.id]?'<br><span class="cfnow">'+esc(QCONSTRAINT[c.q.id])+'</span>':'')
  +'</li>'}).join('')+'</ol>';
 var oneFlips=top3.some(function(c){return c.newB>c.newW});
 var oneTies=top3.some(function(c){return c.newB===c.newW});
 if(gap>0&&oneFlips)html+='<p><b>One changed decision is enough to flip this</b> — the call between '+BNAMES[top]+' and '+BNAMES[k]+' is that close.</p>';
 else if(gap>0&&oneTies)html+='<p>One changed decision can at best <b>tie</b> '+BNAMES[top]+'; overtaking needs a second change as well.</p>';
 else if(gap>0){
  var combB=r.sc[k]+top3.reduce(function(a,c){return a+c.gain},0);
  var combW=r.sc[top]+top3.reduce(function(a,c){return a+(c.newW-r.sc[top])},0);
  html+='<p><b>No single answer change puts '+BNAMES[k]+' ahead.</b> Changing all '+top3.length+' answers above together would give '+BNAMES[k]+' '+combB+' pts against '+BNAMES[top]+'’s '+combW+' — several decisions would need to change together, not one.</p>';
 }
 return html+'</div>';
}
function quizResult(){
 var r=quizScores(),ranked=Object.keys(r.sc).sort(function(a,b){return r.sc[b]-r.sc[a]});
 var top=ranked[0],second=ranked[1];
 var tied=ranked.filter(function(k){return r.sc[k]===r.sc[top]});
 var topContrib=(r.contrib[top]||[]).slice().sort(function(a,b){return b.pts-a.pts}).slice(0,5);
 var zeroDims=QUIZ.questions.filter(function(q,i){return qPts(q,qAns[i],top)===0})
  .map(function(q){return q.decision_dimension});
 var alsoConsider=r.sc[second]>=0.85*r.sc[top]&&r.sc[top]>0;
 var homePath=r.home>=4&&ranked.slice(0,3).indexOf('nios')>=0;
 var html='<p class="small" style="margin:0">Your PinMySchool result</p>'
 +'<h3 class="qresulttitle">Strongest fit: '+BNAMES[top]+'</h3>'
 +'<p>'+BNAMES[top]+' earned <b>'+r.sc[top]+' of '+QUIZ.max_possible[top]+' possible points</b> from your 14 answers. '
 +'Maximum possible differs by board, because some answers award more points to some boards than others; boards are ranked by points earned.</p>'
 +(tied.length>1?'<p><b>Tie:</b> '+tied.map(function(k){return BNAMES[k]}).join(' and ')+' scored equally. Prefer the board with more good schools near home and the lower sustainable cost.</p>':'')
 +(alsoConsider&&tied.length===1?'<p><b>Also consider '+BNAMES[second]+'</b> ('+r.sc[second]+' of '+QUIZ.max_possible[second]+' pts, within 15% of the top score). The counterfactuals below show exactly which decisions would put it ahead.</p>':'')
 +ranked.map(function(k){
   var gap=r.sc[top]-r.sc[k];
   return '<div class="rankrow'+(k===top?' ranktop':'')+'"><span class="rankname">'+BNAMES[k]
   +(k!==top&&gap>0?' <span class="rankgap">('+gap+' behind)</span>':'')
   +(k!==top&&gap===0?' <span class="rankgap">(tied)</span>':'')
   +'</span><span class="rankpts">'+r.sc[k]+' / '+QUIZ.max_possible[k]+' pts</span>'
   +'<span class="bar-track"><span class="bar-fill" style="display:block;width:'+Math.round(100*r.sc[k]/QUIZ.max_possible[k])+'%"></span></span></div>'}).join('')
 +'<h3>Why '+BNAMES[top]+' scored '+r.sc[top]+' points</h3><p>Your answers that contributed most:</p><ul class="tight">'
 +topContrib.map(function(c){return '<li>Your answer “'+esc(c.a)+'” gave '+BNAMES[top]+' <b>+'+c.pts+'</b> <span class="small">('+esc(c.dim)+')</span></li>'}).join('')+'</ul>'
 +(zeroDims.length
   ?'<p><b>The trade-off:</b> '+BNAMES[top]+' scored <b>0</b> on '+zeroDims.map(esc).join(', ')+'. Choosing it means accepting that those priorities are not what this board is strongest at — check the breakdown below before deciding.</p>'
   :'<p><b>No zero dimensions:</b> '+BNAMES[top]+' earned at least some points on every dimension you answered.</p>')
 +'<p><b>Hard constraints to check separately:</b> budget over 12 years, verified IB/Cambridge authorisation for the exact stages, commute, and — if NEET matters — the IB two-science trap (Physics+Chemistry+Biology needs a special arrangement).</p>';
 if(homePath)html+='<div class="alert"><b>Distinct path: Homeschool + NIOS certification.</b> Your parent-time and child-structure answers signal homeschooling could work (signal '+r.home+'), and NIOS scored in your top 3. Read the homeschooling guidance above — especially parent time, socialisation and the certification route — before deciding.</div>';
 if(r.home<=-2)html+='<div class="alert"><b>Against homeschooling:</b> your answers (parent time / need for daily peers and structure, signal '+r.home+') point away from homeschooling regardless of board score. A school should do the teaching.</div>';
 html+='<h3>Where every point came from</h3>'
 +'<p>Open any board to see all 14 questions: the dimension, your answer, and the points it earned out of the most it could have earned on that question.</p>'
 +ranked.map(function(k){return breakdownHtml(k,r.sc[k])}).join('');
 var challengers=ranked.slice(1);
 html+='<h3>What would have to change for another board to win?</h3>'
 +'<p>For each board below: how far behind it is, and the three answer changes that would give it the most extra points — phrased as decisions to reconsider, not instructions to change your values. Budget, parent time and your child’s temperament are labelled as constraints. Switching-branch answers do not affect board scores, so they are not used here.</p>'
 +challengers.slice(0,3).map(function(k){return counterfactualHtml(k,r,top)}).join('')
 +'<details class="qdetails"><summary>Counterfactuals for the remaining boards ('+challengers.slice(3).map(function(k){return BNAMES[k]}).join(', ')+')</summary>'
 +challengers.slice(3).map(function(k){return counterfactualHtml(k,r,top)}).join('')
 +'</details>';
 html+=switchPlanHtml(r,ranked);
 var filterMap={gseb:'gseb',cbse:'cbse',cisce:'icse',cambridge:'intl',ib:'intl'};
 html+='<div class="qnav qnavresult"><button type="button" class="qbtn ghost2" id="qback2">← Change answers</button>'
 +(filterMap[top]?'<button type="button" class="qbtn" id="qsee">See '+BNAMES[top]+' schools in the 412 →</button>'
   :'<button type="button" class="qbtn" id="qsee">Read homeschooling guidance ↑</button>')
 +'<button type="button" class="qbtn ghost2" id="qrestart">Restart quiz</button></div>'
 +'<p class="small" style="margin-top:18px">'+esc(QUIZ.disclaimer)+'</p>';
 $('quizbox').innerHTML=html;
 $('qback2').addEventListener('click',function(){qStep=quizFlow().length-1;quizRender()});
 $('qrestart').addEventListener('click',function(){qStep=0;qAns=new Array(QUIZ.questions.length).fill(null);qBranch=null;qSwitchAns=new Array(SWITCH_QS.length).fill(null);quizRender()});
 $('qsee').addEventListener('click',function(){
  if(filterMap[top]){setTab('schools');$('board').value=filterMap[top];
   if(top==='cambridge')$('tagq').value='Cambridge';else if(top==='ib')$('tagq').value='IB';else $('tagq').value='';
   applyFilters();safePushState(location.pathname+location.search);
   $('listhead').scrollIntoView({block:'start'});}
  else{$('homeschool').scrollIntoView({block:'start'})}});
}
function goToQuiz(){
 setTab('board');
 safePushState('#board');
 $('quizbox').scrollIntoView({block:'start'});
}
Array.prototype.forEach.call(document.querySelectorAll('.quizcta-btn'),function(el){
 el.addEventListener('click',goToQuiz)});
quizRender();


/* ---- PinMySchool redesign: navigation, hub, filter chips ---- */
(function(){
 var view='home';
 function syncNav(){
  var on='bn-search';
  if(view==='quiz')on='bn-quiz';
  else if(view==='board')on='bn-board';
  else if(document.body.dataset.view==='map'&&(view==='schools'||view==='preschools'))on='bn-map';
  ['bn-search','bn-map','bn-board','bn-quiz'].forEach(function(id){
   var el=$(id);if(el)el.setAttribute('aria-selected',on===id?'true':'false')});
  var tq=$('tab-quiz');if(tq)tq.setAttribute('aria-selected',view==='quiz'?'true':'false');
  var hub=$('hub');if(hub)hub.hidden=!(view==='home'||view==='schools');
  var segS=$('mseg-schools'),segP=$('mseg-preschools');
  if(segS)segS.setAttribute('aria-selected',mode==='schools'?'true':'false');
  if(segP)segP.setAttribute('aria-selected',mode==='preschools'?'true':'false');
  var fl=$('mfablabel');if(fl)fl.textContent=document.body.dataset.view==='map'?'List':'Map';
 }
 var _setTab=setTab;
 setTab=function(which){
  _setTab(which);
  if(which==='board'){if(view!=='quiz')view='board'}
  else view=(which==='preschools')?'preschools':(view==='home'?'home':'schools');
  syncNav();
 };
 var _open=openSchool;
 openSchool=function(s,push){_open(s,push);view='detail';setMScreen(null);syncNav()};
 var _close=closeSchool;
 closeSchool=function(skip){_close(skip);view=(mode==='preschools')?'preschools':'schools';if(isMobile())setMScreen('search');syncNav()};
 function goSchools(scroll){if(isMobile()){enterSearch('schools');return}
  view='schools';if(currentSchool){currentSchool=null;$('schoolpage').hidden=true}
  setTab('schools');view='schools';syncNav();
  if(scroll!==false)$('schoolfilters').scrollIntoView({block:'start'})}
 function goPreschools(scroll){if(isMobile()){enterSearch('preschools');return}
  view='preschools';if(currentSchool){currentSchool=null;$('schoolpage').hidden=true}
  setTab('preschools');safePushState('#preschools');
  if(scroll!==false)$('prefilters').scrollIntoView({block:'start'})}
 function goHome(){view='home';if(currentSchool){currentSchool=null;$('schoolpage').hidden=true}
  setTab('schools');view='home';document.body.dataset.view='list';syncToggle();
  setMScreen(isMobile()?'home':null);syncNav();
  safePushState(location.pathname+location.search);window.scrollTo(0,0)}
 function goBoard(){view='board';setMScreen(null);setTab('board');view='board';syncNav();
  safePushState('#board');window.scrollTo(0,0)}
 function goQuiz(){view='quiz';setMScreen(null);setTab('board');view='quiz';syncNav();safePushState('#board');
  $('quizbox').scrollIntoView({block:'start'})}
 goToQuiz=goQuiz;
 Array.prototype.forEach.call(document.querySelectorAll('.quizcta-btn'),function(el){
  el.addEventListener('click',goQuiz)});
 $('logo-home').addEventListener('click',goHome);
 $('tab-quiz').addEventListener('click',goQuiz);
 /* Original tab listeners switch the view; these run after them to land on the list, not the hero. */
 $('tab-schools').addEventListener('click',function(){view='schools';syncNav();$('schoolfilters').scrollIntoView({block:'start'})});
 $('tab-preschools').addEventListener('click',function(){view='preschools';syncNav();$('prefilters').scrollIntoView({block:'start'})});
 $('tab-board').addEventListener('click',function(){view='board';syncNav()});
 $('bn-search').addEventListener('click',function(){
   document.body.dataset.view='list';syncToggle();enterSearch(mode);syncNav()});
 $('bn-map').addEventListener('click',function(){
   enterSearch(mode);document.body.dataset.view='map';syncToggle();scheduleMap();syncNav()});
 $('bn-board').addEventListener('click',goBoard);
 $('bn-quiz').addEventListener('click',goQuiz);
 Array.prototype.forEach.call(document.querySelectorAll('[data-go]'),function(el){
  el.addEventListener('click',function(){
   var g=el.dataset.go;
   if(g==='schools')goSchools();
   else if(g==='preschools')goPreschools();
   else if(g==='quiz')goQuiz();
   else if(g==='board')goBoard();
   else if(g==='map'){if(isMobile()){enterSearch('schools');document.body.dataset.view='map';syncToggle();scheduleMap();syncNav()}
    else{goSchools(false);document.body.dataset.view='map';syncToggle();
    $('listhead').scrollIntoView({block:'start'});scheduleMap()}}
  })});
 /* Search: hub + app bar feed the active list's search box */
 function landOnList(m){
  if(isMobile()){enterSearch(m||mode);return}
  $((m||mode)==='preschools'?'prefilters':'schoolfilters').scrollIntoView({block:'start'});
 }
 function doSearch(q){
  q=(q||'').trim();
  if(mode==='preschools'&&view==='preschools'){$('preq').value=q;applyFilters();landOnList('preschools')}
  else{view='schools';setTab('schools');view='schools';syncNav();$('q').value=q;applyFilters();landOnList('schools')}
  renderActiveChips();
 }
 $('hubsearch').addEventListener('submit',function(e){e.preventDefault();doSearch($('hubq').value)});
 $('topsearch').addEventListener('submit',function(e){e.preventDefault();doSearch($('topq').value)});
 Array.prototype.forEach.call(document.querySelectorAll('[data-quick]'),function(el){
  el.addEventListener('click',function(){$('hubq').value=el.dataset.quick;doSearch(el.dataset.quick)})});
 Array.prototype.forEach.call(document.querySelectorAll('[data-quick-board]'),function(el){
  el.addEventListener('click',function(){view='schools';setTab('schools');view='schools';syncNav();
   $('board').value=el.dataset.quickBoard;applyFilters();renderActiveChips();landOnList('schools')})});
 Array.prototype.forEach.call(document.querySelectorAll('[data-quick-pre]'),function(el){
  el.addEventListener('click',function(){goPreschools(false);$('pretag').value=el.dataset.quickPre;
   applyFilters();renderActiveChips();landOnList('preschools')})});
 Array.prototype.forEach.call(document.querySelectorAll('[data-quick-adm]'),function(el){
  el.addEventListener('click',function(){view='schools';setTab('schools');view='schools';syncNav();
   $('adm').value=el.dataset.quickAdm;applyFilters();renderActiveChips();landOnList('schools')})});
 Array.prototype.forEach.call(document.querySelectorAll('[data-quick-unique]'),function(el){
  el.addEventListener('click',function(){goPreschools(false);$('preunique').value='unique';
   applyFilters();renderActiveChips();landOnList('preschools')})});
 /* Hub: unique pedagogy highlights + pin count, from the real data */
 var tierA=DATA.filter(function(s){return s.pedagogy_audit.new_tier==='A'});
 $('hub-unique').innerHTML=tierA.map(function(s,i){
  return '<button type="button" data-uq="'+i+'"><span class="um-dot"></span><span><span class="um-t">'
   +esc(s.school_name)+'</span><br><span class="um-s">'+esc(cleanTierText(s.pedagogy_audit.pedagogy_label))+' · '+esc(s.area)
   +'</span></span>'+ico('arrow')+'</button>'}).join('');
 Array.prototype.forEach.call($('hub-unique').querySelectorAll('[data-uq]'),function(el){
  el.addEventListener('click',function(){openSchool(tierA[+el.dataset.uq])})});
 $('hub-pins').textContent=DATA.filter(function(s){return s.lat!=null}).length;
 /* Map / list toggle (mobile) */
 document.body.dataset.view='list';
 function syncToggle(){
  var v=document.body.dataset.view;
  $('vt-list').setAttribute('aria-pressed',v==='list'?'true':'false');
  $('vt-map').setAttribute('aria-pressed',v==='map'?'true':'false');
 }
 $('vt-list').addEventListener('click',function(){document.body.dataset.view='list';syncToggle();syncNav()});
 $('vt-map').addEventListener('click',function(){document.body.dataset.view='map';syncToggle();scheduleMap();syncNav()});
 syncToggle();
 /* Active-filter chips with per-chip clear + clear all */
 var SCHOOL_F=[['q','Search',''],['tagq','Tag',''],['city','City','all'],['ped','Pedagogy','all'],
  ['board','Board','all'],['adm','Admissions 2027–28','all'],['zone','Zone','all'],['areacat','Neighbourhood','all'],['feerange','Class 1 fee',''],
  ['rating','Rating ≥','0']];
 var PRE_F=[['preq','Search',''],['pretag','Tag',''],['prechain','Chain','all'],['preprog','Programme','all'],
  ['preped','Pedagogy','all'],['preunique','Environment','all'],['preadm','Admissions 2027–28','all'],['prezone','Zone','all'],['preday','Daycare','all']];
 function chipLabel(id,label){
  if(id==='feerange')return label+': '+feeRangeLabel();
  var el=$(id);
  if(el.tagName==='SELECT'){var o=el.options[el.selectedIndex];return label+': '+(o?o.textContent:el.value)}
  return label+': '+el.value.trim();
 }
 function filterIsActive(d){
  if(d[0]==='feerange')return feeRangeActive();
  return $(d[0]).value!==d[2]&&$(d[0]).value.trim()!=='';
 }
 function renderChipsInto(boxId,defs,resetId){
  var box=$(boxId);if(!box)return;
  var active=defs.filter(filterIsActive);
  box.innerHTML=active.map(function(d){
   return '<button type="button" class="achip" data-clear="'+d[0]+'" aria-label="Clear filter '+esc(chipLabel(d[0],d[1]))+'">'
    +esc(chipLabel(d[0],d[1]))+'<span class="x" aria-hidden="true">×</span></button>'}).join('')
   +(active.length>1?'<button type="button" class="clearall" data-clearall="'+resetId+'">Clear all</button>':'');
  Array.prototype.forEach.call(box.querySelectorAll('[data-clear]'),function(el){
   el.addEventListener('click',function(){
    var def=defs.filter(function(d){return d[0]===el.dataset.clear})[0];
    if(def[0]==='feerange')setFeeRange(0,FEE_CAP);else $(def[0]).value=def[2];
    applyFilters();renderActiveChips()})});
  var ca=box.querySelector('[data-clearall]');
  if(ca)ca.addEventListener('click',function(){$(resetId).click();renderActiveChips()});
 }
 function renderActiveChips(){
  renderChipsInto('schoolchips',SCHOOL_F,'reset');
  renderChipsInto('prechips',PRE_F,'prereset');
  updateFilterBars();
 }
 window.renderActiveChips=renderActiveChips;
 SCHOOL_F.concat(PRE_F).forEach(function(d){
  if(d[0]==='feerange')return;
  $(d[0]).addEventListener('change',renderActiveChips);
  $(d[0]).addEventListener('input',renderActiveChips)});
 ['feemin','feemax'].forEach(function(id){
  $(id).addEventListener('change',renderActiveChips);
  $(id).addEventListener('input',renderActiveChips)});
 $('reset').addEventListener('click',function(){setTimeout(renderActiveChips,0)});
 $('prereset').addEventListener('click',function(){setTimeout(renderActiveChips,0)});
 renderActiveChips();
 /* Footer nav */
 Array.prototype.forEach.call(document.querySelectorAll('[data-foot]'),function(el){
  el.addEventListener('click',function(){
   var g=el.dataset.foot;
   if(g==='home')goHome();else if(g==='schools')goSchools();
   else if(g==='preschools')goPreschools();else if(g==='board')goBoard();else if(g==='quiz')goQuiz()})});
 /* ---- Mobile-first home + Screen 1 search ---- */
 function isMobile(){return window.matchMedia('(max-width:900px)').matches}
 function setMScreen(which){
  document.body.classList.toggle('mhome',which==='home');
  document.body.classList.toggle('msearch',which==='search');
 }
 function enterSearch(m,focus){
  if(currentSchool){currentSchool=null;$('schoolpage').hidden=true}
  view=m;setTab(m);view=m;setMScreen('search');
  $('mq').value=$(m==='preschools'?'preq':'q').value;
  $('mqclear').hidden=!$('mq').value;
  $('mchips-schools').hidden=m!=='schools';
  $('mchips-preschools').hidden=m!=='preschools';
  window.scrollTo(0,0);syncNav();syncMobile();
  if(focus)setTimeout(function(){$('mq').focus()},60);
 }
 function activeFilterCount(){
  var defs=mode==='preschools'?PRE_F:SCHOOL_F;
  return defs.filter(filterIsActive).length;
 }
 function syncMobile(){
  var noun=mode==='preschools'?'preschools':'schools';
  var countText=filtered.length+' '+noun+(nearPos?' · nearest first':'')+' · '+places.length+' pins';
  Array.prototype.forEach.call(document.querySelectorAll('.js-mcount'),function(el){el.textContent=countText});
  var n=activeFilterCount();
  Array.prototype.forEach.call(document.querySelectorAll('.js-mfilterslabel'),function(el){
   el.textContent='Filters'+(n?' ('+n+')':'')});
  $('fs-show').textContent='Show '+filtered.length+' '+noun;
  updateFilterBars();
  $('fs-title').textContent=(mode==='preschools'?'Preschool':'School')+' filters';
  var states={
   near:!!nearPos,
   cbse:$('board').value==='cbse',icse:$('board').value==='icse',intl:$('board').value==='intl',
   unique:$('ped').value==='unique',fee1l:feeRange().min===0&&feeRange().max===100000,
   'city-ahmedabad':$('city').value==='Ahmedabad','city-surat':$('city').value==='Surat','city-pune':$('city').value==='Pune',
   montessori:$('preq').value.trim().toLowerCase()==='montessori',
   reggio:$('preq').value.trim().toLowerCase()==='reggio',
   daycare:$('preday').value==='yes',preunique:$('preunique').value==='unique',
   admopen:(mode==='preschools'?$('preadm'):$('adm')).value==='open'};
  Array.prototype.forEach.call(document.querySelectorAll('[data-mchip]'),function(el){
   el.setAttribute('aria-pressed',states[el.dataset.mchip]?'true':'false')});
 }
 window.__pmsSync=syncMobile;
 /* Home search bar tap -> Screen 1 with the search input active */
 $('mhomeq').addEventListener('focus',function(){enterSearch(mode,true)});
 $('mhomeform').addEventListener('submit',function(e){e.preventDefault();
  var q=$('mhomeq').value;enterSearch(mode,false);$('mq').value=q;
  $(mode==='preschools'?'preq':'q').value=q;applyFilters();renderActiveChips()});
 /* Screen 1 search input drives the active list */
 $('mq').addEventListener('input',function(){
  $(mode==='preschools'?'preq':'q').value=$('mq').value;
  $('mqclear').hidden=!$('mq').value;applyFilters();renderActiveChips()});
 $('msearchform').addEventListener('submit',function(e){e.preventDefault();$('mq').blur()});
 $('mqclear').addEventListener('click',function(){
  $('mq').value='';$(mode==='preschools'?'preq':'q').value='';
  $('mqclear').hidden=true;applyFilters();renderActiveChips();$('mq').focus()});
 /* Segmented: Schools | Preschools | Choose Board */
 $('mseg-schools').addEventListener('click',function(){
  if(mode!=='schools'){$('q').value=$('mq').value}enterSearch('schools')});
 $('mseg-preschools').addEventListener('click',function(){
  if(mode!=='preschools'){$('preq').value=$('mq').value}enterSearch('preschools')});
 $('mseg-board').addEventListener('click',goBoard);
 /* Quick chips */
 function mnote(msg){var el=$('mnote');el.textContent=msg||'';el.hidden=!msg}
 function nearMe(){
  if(nearPos){nearPos=null;mnote('');applyFilters();syncMobile();return}
  if(!navigator.geolocation){mnote('Location is not available here — search by area instead, e.g. Bopal.');return}
  mnote('Finding your location…');
  navigator.geolocation.getCurrentPosition(function(pos){
   nearPos={lat:pos.coords.latitude,lng:pos.coords.longitude};
   mnote('');applyFilters();syncMobile();
  },function(){
   mnote('Could not get your location — search by area instead, e.g. Bopal.');
  },{timeout:8000,maximumAge:300000});
 }
 Array.prototype.forEach.call(document.querySelectorAll('[data-mchip]'),function(el){
  el.addEventListener('click',function(){
   var c=el.dataset.mchip;
   if(c==='near'){nearMe();return}
   if(c.indexOf('city-')===0){var _cn=c==='city-surat'?'Surat':c==='city-pune'?'Pune':'Ahmedabad';$('city').value=$('city').value===_cn?'all':_cn}
   else if(c==='cbse'||c==='icse'||c==='intl')$('board').value=$('board').value===c?'all':c;
   else if(c==='unique')$('ped').value=$('ped').value==='unique'?'all':'unique';
   else if(c==='fee1l'){var _fr=feeRange();
    if(_fr.min===0&&_fr.max===100000)setFeeRange(0,FEE_CAP);else setFeeRange(0,100000)}
   else if(c==='montessori'||c==='reggio'){
    var v=c==='montessori'?'Montessori':'Reggio';
    $('preq').value=$('preq').value.trim()===v?'':v;$('mq').value=$('preq').value;
    $('mqclear').hidden=!$('mq').value}
   else if(c==='daycare')$('preday').value=$('preday').value==='yes'?'all':'yes';
   else if(c==='preunique')$('preunique').value=$('preunique').value==='unique'?'all':'unique';
   else if(c==='admopen'){var _ae=$(mode==='preschools'?'preadm':'adm');_ae.value=_ae.value==='open'?'all':'open'}
   applyFilters();renderActiveChips();syncMobile();
  })});
 /* Floating Map / List button */
 $('mfab').addEventListener('click',function(){
  var toMap=document.body.dataset.view!=='map';
  document.body.dataset.view=toMap?'map':'list';syncToggle();syncNav();
  if(toMap)scheduleMap();
  window.scrollTo(0,0);
 });
 /* Filters bottom sheet: the real filter panel moves in, then back */
 var sheetNode=null,sheetHome=null;
 function openSheet(){
  sheetNode=$(mode==='preschools'?'prefilters':'schoolfilters');
  sheetHome={parent:sheetNode.parentNode,next:sheetNode.nextSibling};
  $('fs-body').appendChild(sheetNode);sheetNode.hidden=false;
  $('fsheet').hidden=false;document.body.style.overflow='hidden';syncMobile();
  $('fs-close').focus();
 }
 function closeSheet(){
  if(sheetNode&&sheetHome){
   if(sheetHome.next)sheetHome.parent.insertBefore(sheetNode,sheetHome.next);
   else sheetHome.parent.appendChild(sheetNode);
   sheetNode=null;sheetHome=null;
  }
  $('schoolfilters').hidden=mode!=='schools';
  $('prefilters').hidden=mode!=='preschools';
  $('fsheet').hidden=true;document.body.style.overflow='';
  $('mq').value=$(mode==='preschools'?'preq':'q').value;$('mqclear').hidden=!$('mq').value;
  syncMobile();
 }
 $('mfiltersbtn').addEventListener('click',openSheet);
 $('mfiltersbtn-sticky').addEventListener('click',openSheet);
 $('fs-close').addEventListener('click',closeSheet);
 $('fs-scrim').addEventListener('click',closeSheet);
 $('fs-show').addEventListener('click',closeSheet);
 $('fs-reset').addEventListener('click',function(){
  $(mode==='preschools'?'prereset':'reset').click();
  setTimeout(function(){renderActiveChips();syncMobile()},0)});
 document.addEventListener('keydown',function(e){
  if(e.key==='Escape'&&!$('fsheet').hidden)closeSheet()});
 /* Sticky filters: on desktop the panel contracts to a slim summary bar
    once it reaches the app bar (Show filters reopens it, capped in height,
    and choosing a filter contracts it again); on mobile the sticky header
    swaps its segmented row for count + Filters once the list is scrolled
    well down, so filters stay at the top. */
 /* Each panel keeps its own last result count: `filtered` only ever holds
    the current mode's list, so reusing it for both summaries showed the
    school count (412) on the preschool bar. */
 var filterCounts={schools:DATA.length,preschools:PRE.length};
 function updateFilterBars(){
  if(!filterCounts)filterCounts={schools:DATA.length,preschools:PRE.length};
  filterCounts[mode]=filtered.length;
  var s=$('school-filter-summary'),p=$('pre-filter-summary');
  if(s)s.innerHTML=filterCounts.schools+' schools match · Class 1 fee <b>'+esc(feeRangeLabel())+'</b>'
   +(SCHOOL_F.filter(filterIsActive).length?' · '+SCHOOL_F.filter(filterIsActive).length+' filter(s) on':'');
  if(p)p.textContent=filterCounts.preschools+' preschools match'
   +(PRE_F.filter(filterIsActive).length?' · '+PRE_F.filter(filterIsActive).length+' filter(s) on':'');
 }
 function filterContentsVisible(panel){
  return !panel.classList.contains('is-contracted')
   &&(!panel.classList.contains('is-stuck')||panel.classList.contains('is-expanded'));
 }
 function syncFilterToggle(panel){
  var btn=panel.querySelector('[data-filter-toggle]');
  if(!btn)return;
  var open=filterContentsVisible(panel);
  btn.textContent=open?'Hide filters':'Show filters';
  btn.setAttribute('aria-expanded',open?'true':'false');
 }
 function contractFilters(panel){
  panel._userExpanded=false;
  panel.classList.add('is-contracted');
  panel.classList.remove('is-expanded');panel.scrollTop=0;syncFilterToggle(panel);
  var btn=panel.querySelector('[data-filter-toggle]');
  if(btn&&panel.contains(document.activeElement)&&document.activeElement!==btn)
   btn.focus({preventScroll:true});
 }
 Array.prototype.forEach.call(document.querySelectorAll('[data-filter-toggle]'),function(btn){
  btn.addEventListener('click',function(){
   var panel=$(btn.dataset.filterToggle);
   if(filterContentsVisible(panel))contractFilters(panel);
   else{
    /* Mark the explicit expansion: growing the panel shifts the list down
       and scroll anchoring can push the panel into its sticky position,
       which would otherwise re-contract it instantly and make Show filters
       appear dead. Align the panel under the app bar so it opens capped
       (62dvh, internal scroll) instead of covering the page. */
    panel._userExpanded=true;
    setTimeout(function(){panel._userExpanded=false},600);
    panel.classList.remove('is-contracted');
    panel.classList.add('is-expanded');
    panel.scrollTop=0;syncFilterToggle(panel);
    var r=panel.getBoundingClientRect();
    if(r.top<74||r.bottom>window.innerHeight)
     window.scrollTo(0,r.top+window.scrollY-74);
   }
   updateFilterBars();
  })});
 ['schoolfilters','prefilters'].forEach(function(id){
  var panel=$(id);
  panel.addEventListener('pointerdown',function(){panel._pointerAt=Date.now()});
  panel.addEventListener('keydown',function(e){
   if(/^(Arrow| )/.test(e.key))panel._keyAt=Date.now()});
  /* After a selection the panel contracts to the summary bar so the results
     get the page back — at its home position too, where the full panel is
     most of a desktop viewport. Only pointer-made selections contract:
     keyboard arrowing through a select or the fee slider fires 'change'
     repeatedly and must not hide the control mid-use, and search typing
     fires 'input', never contracting mid-word. */
  panel.addEventListener('change',function(e){
   var el=e.target;
   var selectable=el.tagName==='SELECT'
    ||(el.tagName==='INPUT'&&(el.type==='range'||el.type==='checkbox'));
   var keyboardBrowsing=panel._keyAt&&Date.now()-panel._keyAt<800
    &&(!panel._pointerAt||panel._keyAt>panel._pointerAt);
   if(!isMobile()&&selectable&&!keyboardBrowsing)contractFilters(panel);
   updateFilterBars();
  });
  panel.addEventListener('click',function(e){
   if(e.target.id==='reset'||e.target.id==='prereset'
    ||e.target.closest('[data-saved-chip],.tagchip,.achip,.clearall')){
    if(!isMobile())contractFilters(panel);
    setTimeout(updateFilterBars,0);
   }});
 });
 function syncStickyFilters(){
  var stuck=false;
  ['schoolfilters','prefilters'].forEach(function(id){
   var panel=$(id),sentinel=document.querySelector('[data-filter-sentinel="'+id+'"]');
   /* Hysteresis: contract as the panel reaches the app bar, but only
      expand back well after scrolling up past it — otherwise a short
      filtered list (page height shrinks, scroll clamps) flickers the
      panel open and shut and it ends up covering the page. */
   var was=!!(panel&&panel.classList.contains('is-stuck'));
   var top=sentinel?sentinel.getBoundingClientRect().top:9999;
   /* NB: offsetParent is null for a stuck sticky element in Chrome, so it
      must not gate this check — that was why the panel never contracted
      once it stuck. getClientRects() is empty only when truly hidden. */
   var on=!!(panel&&sentinel&&!isMobile()&&!panel.hidden&&panel.getClientRects().length
    &&$('fsheet').hidden&&top<(was?150:74));
   if(panel){
    panel.classList.toggle('is-stuck',on);
    if(!on){panel.classList.remove('is-expanded');panel._userExpanded=false}
    else if(!was){
     if(panel._userExpanded)panel.classList.add('is-expanded');
     else panel.classList.remove('is-expanded');
    }
    syncFilterToggle(panel);
   }
   if(on)stuck=true;
  });
  document.body.classList.toggle('filters-stuck',stuck);
  document.body.classList.toggle('filters-scrolled',
   isMobile()&&document.body.classList.contains('msearch')&&window.scrollY>520);
 }
 var stickyTick=false;
 window.addEventListener('scroll',function(){
  if(stickyTick)return;stickyTick=true;
  requestAnimationFrame(function(){stickyTick=false;syncStickyFilters()});
 },{passive:true});
 window.addEventListener('resize',syncStickyFilters);
 syncStickyFilters();
 /* Crossing the breakpoint keeps the right screen */
 var wasMobile=isMobile();
 window.addEventListener('resize',function(){
  var now=isMobile();if(now===wasMobile)return;wasMobile=now;
  if(now){
   if(view==='home')setMScreen('home');
   else if(view==='schools'||view==='preschools')enterSearch(mode);
  }else{
   if(!$('fsheet').hidden)closeSheet();
   setMScreen(null);
  }
  syncNav();
 });
 /* Initial view from hash */
 if(location.hash==='#preschools')view='preschools';
 else if(location.hash==='#board')view='board';
 else if(/^#(school|preschool)\//.test(location.hash))view='detail';
 else view='home';
 syncNav();
 if(isMobile()){
  if(view==='home')setMScreen('home');
  else if(view==='schools'||view==='preschools')enterSearch(mode);
 }
 syncMobile();
})();



/* Saved view integration with the existing navigation wrappers. */
(function(){
 var _setTab=setTab;
 setTab=function(which){hideSavedView();_setTab(which)};
 var _open=openSchool;
 openSchool=function(s,push){_open(s,push)};
 var _close=closeSchool;
 closeSchool=function(skip){var back=returnToSaved;returnToSaved=false;
  _close(skip);if(back)goSaved()};
 var _route=routeFromHash;
 routeFromHash=function(){
  if(location.hash==='#saved'){goSaved(false);return}
  var wasSaved=$('savedpage')&&!$('savedpage').hidden;
  hideSavedView();
  if(wasSaved&&!/^#(school|preschool)\//.test(location.hash)
   &&location.hash!=='#board'&&location.hash!=='#preschools'
   &&!currentSchool){setTab(mode);return}
  _route()};
 if(location.hash==='#saved')goSaved(false);
})();


/* =====================================================================
   Help / Report JSON store
   ---------------------------------------------------------------------
   Every Help / Report submission becomes one JSON record:
     {id, created_at, email, category, school, details, source, status}
   category: "correction" | "request" | "suggestion"
   status:   "new" | "done" | "no_action"   (triaged in Insights > Reports)

   CONFIGURE: set REPORTS_ENDPOINT to a JSON collection URL to collect
   submissions from every visitor. Contract when set:
     POST   REPORTS_ENDPOINT          body: one report record (JSON)
     GET    REPORTS_ENDPOINT          returns [record, ...] or {"reports":[...]}
     PATCH  REPORTS_ENDPOINT/{id}     body: {"status":"done"} (triage),
                                      or the full record (edited resubmit)

   While REPORTS_ENDPOINT is empty the site is in LOCAL-ONLY mode: the
   record is saved as JSON in the submitter's own browser
   (localStorage "pms-reports-v1") and the visitor is asked to also send
   it by email (mailto fallback). Insights > Reports then shows only
   records saved or imported in the owner's browser. That is not global
   storage and the UI says so; do not present it as an inbox.
   ===================================================================== */
var REPORTS_ENDPOINT='';
window.PMSReports=(function(){
 'use strict';
 var KEY='pms-reports-v1';
 var STATUSES=['new','done','no_action'];
 var CATEGORIES=['correction','request','suggestion'];
 function endpoint(){return String(window.REPORTS_ENDPOINT||'').trim().replace(/\/+$/,'')}
 function isEndpoint(){return !!endpoint()}
 function makeId(){
  if(window.crypto&&crypto.randomUUID)return crypto.randomUUID();
  return 'rpt-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);
 }
 function normalize(raw){
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;
  var rec={
   id:String(raw.id||makeId()),
   created_at:String(raw.created_at||raw.createdAt||new Date().toISOString()),
   email:String(raw.email||''),
   category:CATEGORIES.indexOf(raw.category)>=0?raw.category:'suggestion',
   school:String(raw.school||''),
   details:(raw.details!=null?raw.details:(raw.message||'')),
   source:String(raw.source||'import'),
   status:STATUSES.indexOf(raw.status)>=0?raw.status:'new'
  };
  if(raw._localOnly)rec._localOnly=true;
  if(raw._syncPending)rec._syncPending=true;
  return rec;
 }
 function sortDesc(list){
  return list.slice().sort(function(a,b){
   return String(b.created_at).localeCompare(String(a.created_at))});
 }
 function loadLocal(){
  try{
   var v=JSON.parse(window.localStorage.getItem(KEY)||'[]');
   if(!Array.isArray(v))return [];
   return sortDesc(v.map(normalize).filter(Boolean));
  }catch(e){return []}
 }
 function saveLocal(list){
  try{
   window.localStorage.setItem(KEY,JSON.stringify(
    sortDesc((list||[]).map(normalize).filter(Boolean))));
   return true;
  }catch(e){return false}
 }
 function upsertLocal(record,allowReopen){
  var rec=normalize(record);if(!rec)return null;
  var found=false;
  var list=loadLocal().map(function(r){
   if(r.id!==rec.id)return r;
   found=true;
   /* A triaged status is never silently reopened by a resubmit/import;
      only an explicit Reopen in Insights (allowReopen) may do that. */
   if(!allowReopen&&r.status!=='new'&&rec.status==='new')rec.status=r.status;
   return rec;
  });
  if(!found)list.push(rec);
  return saveLocal(list)?rec:null;
 }
 function clean(record){
  var r=normalize(record);if(!r)return null;
  delete r._localOnly;delete r._syncPending;
  return r;
 }
 function cleanList(list){return sortDesc((list||[]).map(clean).filter(Boolean))}
 function parseList(data){
  var arr=Array.isArray(data)?data:(data&&(data.reports||data.data||data.items));
  if(!Array.isArray(arr))throw new Error('Endpoint did not return a JSON list of reports');
  return sortDesc(arr.map(normalize).filter(Boolean));
 }
 function fetchRemote(){
  return fetch(endpoint(),{headers:{'Accept':'application/json'}})
   .then(function(res){
    if(!res.ok)throw new Error('Reports endpoint returned '+res.status);
    return res.json();
   }).then(parseList);
 }
 /* Endpoint records plus anything only this browser holds (failed posts,
    imports, unsynced triage), so nothing silently disappears. */
 function mergeForDisplay(remote){
  var byId={},out=[];
  (remote||[]).forEach(function(r){
   var rec=normalize(r);
   if(rec){byId[rec.id]=rec;out.push(rec)}
  });
  loadLocal().forEach(function(local){
   var existing=byId[local.id];
   if(!existing){local._localOnly=true;out.push(local)}
   else if(local._syncPending){
    existing.status=local.status;existing._syncPending=true;
   }
  });
  return sortDesc(out);
 }
 function submit(record,isUpdate){
  var rec=normalize(record);
  if(!rec)return Promise.resolve({ok:false,mode:isEndpoint()?'endpoint':'local',
   savedLocal:false,error:'Invalid report'});
  /* Always keep the JSON copy in this browser first, so nothing is lost
     if the endpoint is unreachable or not configured. */
  var saved=upsertLocal(rec);if(saved)rec=saved;
  if(!isEndpoint())
   return Promise.resolve({ok:!!saved,mode:'local',savedLocal:!!saved,record:rec});
  var url=isUpdate?endpoint()+'/'+encodeURIComponent(rec.id):endpoint();
  return fetch(url,{method:isUpdate?'PATCH':'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify(clean(rec)),keepalive:true})
   .then(function(res){
    if(!res.ok)throw new Error('Reports endpoint returned '+res.status);
    delete rec._localOnly;delete rec._syncPending;upsertLocal(rec);
    return {ok:true,mode:'endpoint',savedLocal:true,record:rec};
   })
   .catch(function(err){
    rec._localOnly=true;upsertLocal(rec);
    return {ok:false,mode:'endpoint',savedLocal:true,record:rec,
     error:String((err&&err.message)||err)};
   });
 }
 function updateStatus(record,status){
  var rec=normalize(record);
  if(!rec||STATUSES.indexOf(status)<0)
   return Promise.resolve({ok:false,error:'Invalid status'});
  rec.status=status;
  if(!isEndpoint()||rec._localOnly){
   delete rec._syncPending;upsertLocal(rec,true);
   return Promise.resolve({ok:true,mode:'local',record:rec});
  }
  return fetch(endpoint()+'/'+encodeURIComponent(rec.id),{method:'PATCH',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({status:status})})
   .then(function(res){
    if(!res.ok)throw new Error('Reports endpoint returned '+res.status);
    delete rec._syncPending;upsertLocal(rec,true);
    return {ok:true,mode:'endpoint',record:rec};
   })
   .catch(function(err){
    rec._syncPending=true;upsertLocal(rec,true);
    return {ok:false,mode:'endpoint',record:rec,
     error:String((err&&err.message)||err)};
   });
 }
 function importLocal(list){
  var incoming=(list||[]).map(normalize).filter(Boolean);
  var existing={},added=0,updated=0;
  loadLocal().forEach(function(r){existing[r.id]=1});
  incoming.forEach(function(rec){
   if(existing[rec.id])updated++;else{added++;existing[rec.id]=1}
   upsertLocal(rec);
  });
  return {added:added,updated:updated,total:incoming.length};
 }
 function detailsText(record){
  var d=record?record.details:'';
  if(d==null)return '';
  if(typeof d==='string')return d;
  if(typeof d==='object'){
   if(d.summary)return String(d.summary);
   return Object.keys(d).filter(function(k){return d[k]!=null&&d[k]!==''})
    .map(function(k){
     var v=d[k];
     return k.replace(/_/g,' ')+': '+(typeof v==='object'?JSON.stringify(v):String(v));
    }).join('\n');
  }
  return String(d);
 }
 return {endpoint:endpoint,isEndpoint:isEndpoint,makeId:makeId,normalize:normalize,
  loadLocal:loadLocal,saveLocal:saveLocal,upsertLocal:upsertLocal,cleanList:cleanList,
  parseList:parseList,fetchRemote:fetchRemote,mergeForDisplay:mergeForDisplay,
  submit:submit,updateStatus:updateStatus,importLocal:importLocal,
  detailsText:detailsText,STATUSES:STATUSES,CATEGORIES:CATEGORIES,LOCAL_KEY:KEY};
})();


/* Ask / Help chat: one panel, two modes.
   Ask = plain-English search parsed in the browser over DATA + PRE (no external service).
   Help / Report = email-first correction / request-a-school / suggestion flow.
   Submitting saves one JSON record via window.PMSReports (see the store above:
   POST to REPORTS_ENDPOINT when configured, otherwise localStorage in this
   browser only), with the visitor's email app (mailto) and Copy as fallbacks. */
(function(){
"use strict";
/* CONFIGURE: set this to the PinMySchool inbox that should receive reports,
   e.g. 'hello@example.com'. While it is empty the email app opens with the
   subject and message ready and the recipient left for the sender to fill in. */
var PINMYSCHOOL_HELP_EMAIL='';
function $(id){return document.getElementById(id)}
var chat=$('pms-chat'),body=$('pms-body'),foot=$('pms-foot');
if(!chat||typeof DATA==='undefined'||typeof PRE==='undefined')return;
var mode='ask',lastFocus=null,askStarted=false,helpStarted=false;
var askHTML='',helpHTML='';
var resultReg={},resultSeq=0,lastCriteria=null,lastQuery='';

/* ---------------- shared helpers ---------------- */
function norm(s){return String(s==null?'':s).toLowerCase()
 .replace(/ghatlodiya/g,'ghatlodia').replace(/prahlad nagar/g,'prahladnagar')
 .replace(/chand kheda/g,'chandkheda').replace(/bodak dev/g,'bodakdev')
 .replace(/navrang pura/g,'navrangpura').replace(/manek baug/g,'manekbaug')
 .replace(/[^a-z0-9₹.+ ]+/g,' ').replace(/\s+/g,' ').trim()}
function inrFmt(n){return '₹'+Number(n).toLocaleString('en-IN')}
function scrollBody(){body.scrollTop=body.scrollHeight}
function botMsg(html){return '<div class="pms-msg bot">'+html+'</div>'}
function userMsg(text){return '<div class="pms-msg user">'+esc(text)+'</div>'}
function suggBtns(list){return '<div class="pms-sugg">'+list.map(function(s){
 return '<button type="button" data-sugg="'+esc(s.q)+'">'+esc(s.label)+'</button>'}).join('')+'</div>'}
var EXAMPLES=[
 {label:'CBSE schools in Bopal under 1 lakh',q:'CBSE schools in Bopal under 1 lakh'},
 {label:'Holistic, low-pressure, nature-based school',q:'holistic low pressure nature based school'},
 {label:'Affordable English-medium schools for my daughter',q:'affordable english medium schools for my daughter'},
 {label:'Strict, disciplined CBSE schools',q:'strict disciplined CBSE schools'},
 {label:'Montessori preschools near Satellite with daycare',q:'Montessori preschools near Satellite with daycare'},
 {label:'Not CBSE — ICSE or Cambridge near Thaltej',q:'not CBSE, ICSE or Cambridge schools near Thaltej'},
 {label:'Schools with admissions open for 2027-28',q:'schools with admissions open for 2027-28'}];

/* ---------------- Ask: plain-English parser ---------------- */
var AREA_ALIAS={'south bopal':'bopal','sterling city':'bopal','science city':'sola'};
var AREAS=['prahladnagar','chandkheda','bodakdev','navrangpura','maninagar','ghatlodia',
 'ambawadi','memnagar','naranpura','shahibaug','bapunagar','juhapura','vejalpur','kubernagar',
 'sardarnagar','amraiwadi','danilimda','gomtipur','hathijan','khokhra','kankaria','satellite',
 'thaltej','bopal','gota','nikol','vastral','naroda','motera','sabarmati','isanpur','vatva',
 'odhav','makarba','ambli','ghuma','shela','sola','jagatpur','chharodi','tragad','kudasan',
 'gandhinagar','adalaj','hansol','jodhpur','anandnagar','shilaj','sarkhej','vasna','ellisbridge',
 'mithakhali','gurukul','usmanpura','wadaj','dariyapur','kalupur','behrampura','ramol','narol',
 'lambha','chiloda','zundal','vaishnodevi','koba','raysan','sargasan','paldi','ranip','new ranip',
 'sg highway','cg road','ashram road','drive in road','science city','south bopal','hebatpur',
 'godhavi','bhadaj','ambapur','karnavati','shyamal','shivranjani','prernatirth','jivraj park',
 'manekbaug','nana chiloda','new naroda','chandlodiya','sola science city','isanpur maninagar'];
/* Extend with area segments actually present in the data, longest first. */
(function(){
 var seen={},stop={'ahmedabad':1,'gujarat':1,'india':1,'east':1,'west':1,'north':1,'central':1,
  'south':1,'area to confirm':1,'near':1,'off':1,'edge':1,'corridor':1,'side':1,'ward':1};
 AREAS.forEach(function(a){seen[a]=1});
 function add(raw){String(raw||'').split(/[/(),\-–]/).forEach(function(seg){
  seg=norm(seg).replace(/\b(near|off|behind|opposite|via|road|nagar road)\b/g,'').replace(/\s+/g,' ').trim();
  if(seg.length>=5&&seg.length<=26&&!/^\d/.test(seg)&&!stop[seg]&&!seen[seg]){seen[seg]=1;AREAS.push(seg)}})}
 DATA.forEach(function(s){add(s.area)});
 PRE.forEach(function(p){add(p.branch_area)});
 AREAS.sort(function(a,b){return b.length-a.length});
})();
var PEDS=[
 ['Montessori',/montessori/],['Reggio Emilia',/reggio/],['Waldorf',/waldorf|steiner/],
 ['Finnish',/finnish/],['HighScope',/highscope/],['Play-based',/play[ -]?based|playway/],
 ['Nature-based',/nature[ -]?based|forest school/],['Inclusive',/inclusive|special needs|neurodiverse/],
 ['EYFS',/\beyfs\b/],['Multiple Intelligences',/multiple intelligence/]];
var CHAINS=[];
PRE.forEach(function(p){var c=norm(p._chain);if(c&&c.length>3&&CHAINS.indexOf(c)<0)CHAINS.push(c)});
CHAINS.sort(function(a,b){return b.length-a.length});

function amount(num,unit){
 var n=parseFloat(String(num).replace(/,/g,''));
 if(!isFinite(n))return null;
 if(/lakh|lac|^l$/.test(unit||''))return Math.round(n*100000);
 if(/crore/.test(unit||''))return Math.round(n*10000000);
 if(/k|thousand/.test(unit||''))return Math.round(n*1000);
 if(n>0&&n<=300)return Math.round(n*1000); /* "under 80" means ₹80,000 */
 return Math.round(n);
}
/* ---- spelling tolerance + synonym concepts (smart search) ---- */
function canonical(q){
 return q.replace(/\bsatelite\b/g,'satellite').replace(/\bsattellite\b/g,'satellite')
  .replace(/\bbopall?\b/g,'bopal').replace(/\bmaninagr\b/g,'maninagar')
  .replace(/\bthalte?j\b/g,'thaltej').replace(/\bghatlodiya\b/g,'ghatlodia')
  .replace(/\bchandkheda\b/g,'chandkheda').replace(/\bchand kheda\b/g,'chandkheda')
  .replace(/\bprescool\b/g,'preschool').replace(/\bpre school\b/g,'preschool')
  .replace(/\bplay school\b/g,'playschool').replace(/\bkindergarden\b/g,'kindergarten')
  .replace(/\bmontes+ori\b/g,'montessori').replace(/\bregio\b/g,'reggio')
  .replace(/\bcambrige\b/g,'cambridge').replace(/\bcbsc\b/g,'cbse')
  .replace(/\bicsc\b/g,'icse').replace(/\bgscb\b/g,'gseb')
  .replace(/\bahmedbad\b/g,'ahmedabad').replace(/\bamdavad\b/g,'ahmedabad')
  .replace(/\bco ed\b/g,'coed').replace(/\bco educational\b/g,'coed')
  .replace(/\bday care\b/g,'daycare').replace(/\bcreche\b/g,'daycare')
  .replace(/\b(one|two|three|four|five) lakh\b/g,function(m,n){
   return {one:'1',two:'2',three:'3',four:'4',five:'5'}[n]+' lakh'})
  .replace(/\bfifty thousand\b/g,'50000').replace(/\bseventy five thousand\b/g,'75000');
}
function editDist(a,b){
 if(Math.abs(a.length-b.length)>2)return 99;
 var prev=[],i,j;
 for(j=0;j<=b.length;j++)prev[j]=j;
 for(i=1;i<=a.length;i++){var cur=[i];
  for(j=1;j<=b.length;j++)cur[j]=Math.min(prev[j]+1,cur[j-1]+1,
   prev[j-1]+(a.charAt(i-1)===b.charAt(j-1)?0:1));
  prev=cur}
 return prev[b.length];
}
var CONCEPTS=[
 {label:'holistic',re:/holistic|whole child|all[ -]?round|well[ -]?being|balanced development/,
  terms:'holistic whole child wellbeing well being balanced all round development physical emotional social spiritual'},
 {label:'low-pressure',re:/low[ -]?pressure|no pressure|stress[ -]?free|relaxed|gentle pace|child[ -]?centred|child[ -]?centered|no stress/,
  terms:'low pressure stress free gentle relaxed child centred pace play based wellbeing no homework pressure'},
 {label:'nature-based',re:/nature|outdoor|green campus|forest|garden|environment/,
  terms:'nature outdoor garden green forest environment trees farm animals open spaces'},
 {label:'strict / disciplined',re:/strict|disciplin|structured|rigorous|rigour|rules/,
  terms:'discipline disciplined strict structured rules academic rigour uniform punctuality values'},
 {label:'sports',re:/sports?|athletics|cricket|football|swimming|physical education/,
  terms:'sports games athletics cricket football swimming playground physical education yoga karate skating'},
 {label:'affordable',re:/affordable|cheap|sasta|low fees?|budget|value for money|not too expensive|reasonable fees?/,
  terms:'affordable low fee budget value reasonable economical'},
 {label:'premium',re:/premium|luxury|elite|high[ -]?end|world[ -]?class|best facilities/,
  terms:'premium luxury elite world class facilities infrastructure campus swimming auditorium'},
 {label:'international',re:/international|global|foreign|world school/,
  terms:'international global ib cambridge igcse foreign exchange multicultural world'},
 {label:'traditional / values',re:/traditional|values|sanskar|cultural|heritage|indian culture|spiritual/,
  terms:'traditional values sanskar culture heritage indian spiritual moral character gurukul'},
 {label:'creativity',re:/creative|creativity|artistic|imagination|design thinking|innovative/,
  terms:'creative creativity art music drama design imagination inquiry project innovative maker'},
 {label:'academic excellence',re:/academic|results|board results|merit|topper|studies focused|study focused/,
  terms:'academic excellence results merit board examination achievement olympiad scholarship'},
 {label:'personal attention',re:/personal attention|individual attention|small class|low ratio|mentor|every child known/,
  terms:'personal individual attention small class ratio mentor caring teacher student ratio'},
 {label:'technology / STEM',re:/technology|stem|robotics|coding|digital|smart class|computer/,
  terms:'technology stem robotics coding digital smart classroom computer science lab innovation'},
 {label:'inclusive / support',re:/inclusive|special needs|learning support|neurodiverse|counsell/,
  terms:'inclusive special needs learning support counsellor remedial differentiated'},
 {label:'safe',re:/safe|safety|secure|cctv|hygien/,
  terms:'safety safe secure cctv hygiene medical supervised verified staff'},
 {label:'play-based',re:/play[ -]?based|playway|learning through play|activity[ -]?based|hands[ -]?on/,
  terms:'play based playway activity based hands on experiential learning through play toys blocks'},
 {label:'caring teachers',re:/caring|good teachers|teacher quality|loving|nurturing/,
  terms:'caring nurturing loving teachers trained qualified experienced warm supportive'}];
var FACILITIES={
 swimming:{label:'Swimming pool',re:/swimming|pool/},
 sports:{label:'Sports',re:/sports|athletics|cricket|football|basketball|skating|karate|yoga/},
 playground:{label:'Playground / play area',re:/playground|play area|turf|ground/},
 library:{label:'Library',re:/library|reading room/},
 labs:{label:'Labs',re:/science lab|laborator|computer lab|labs\b/},
 smart:{label:'Smart / digital classrooms',re:/smart class|digital|interactive panel|audio visual/},
 meals:{label:'Meals / food',re:/meals|food|lunch|snacks|nutrition|kitchen/},
 cctv:{label:'CCTV / safety',re:/cctv|safety|security|gps/},
 parentapp:{label:'Parent app / updates',re:/parent app|app updates|homebuddy|parent communication/},
 ac:{label:'AC classrooms',re:/ac classrooms|air conditioned|air conditioning/},
 stem:{label:'STEM / robotics / coding',re:/stem|robotics|coding|maker|atal tinkering/}};
function newCriteria(raw){
 return {raw:raw,kind:null,kindExplicit:false,boards:[],boardsMode:'any',excludeBoards:[],
  area:null,areaCorrectedFrom:null,nearArea:null,nearMe:false,radiusKm:null,zone:null,
  feeMax:null,feeMin:null,feeKnownOnly:false,ratingMin:null,pedagogy:null,excludePedagogy:null,
  unique:false,mainstream:false,daycare:false,excludeDaycare:false,programme:null,chain:null,
  sort:null,neighbourhood:null,transport:false,excludeTransport:false,medium:null,excludeMedium:null,
  gender:null,boarding:false,facilities:[],stream:null,levelGrade:null,nurseryAdmission:false,adm:null,
  age:null,concepts:[],unsupported:[],offset:0,refined:false,hasCriteria:false,_explicit:{}};
}
function cloneCriteria(c){
 var d=newCriteria(c.raw);
 for(var k in c){if(Array.isArray(c[k]))d[k]=c[k].slice();
  else if(k==='_explicit'){d[k]={};for(var j in c[k])d[k][j]=c[k][j]}
  else d[k]=c[k]}
 return d;
}
function parseQuery(raw){
 var q=' '+canonical(norm(raw))+' ';
 var c=newCriteria(raw),ex=c._explicit;
 function mark(k){ex[k]=true}
 /* unsupported-but-asked: say so instead of faking a filter */
 if(/no homework|without homework|homework free/.test(q)){
  c.unsupported.push('“No homework” is not verified in our data, so I did not filter on it — ask the school directly, and note the low-pressure / play-based matches below.');
  q=q.replace(/no homework|without homework|homework free/g,' low pressure play based ');mark('unsupported')}
 if(/small class|class size|low ratio|student teacher ratio/.test(q)){
  c.unsupported.push('Class size / student-teacher ratio is published for only a minority of schools, so I ranked by profile mentions of personal attention instead of filtering on ratio.');
  mark('unsupported')}
 /* negation first, so "not CBSE" never also counts as CBSE */
 var boardAlias={cbse:'cbse|central board',icse:'icse|cisce|isc',gseb:'gseb|state board|gujarat board',
  cambridge:'cambridge|igcse',ib:'ib|international baccalaureate|pyp|myp',nios:'nios|open schooling'};
 Object.keys(boardAlias).forEach(function(b){
  var re=new RegExp('\\b(not|no|without|except|excluding|avoid|anything but|other than|non)[ -]?(a |an |the )?('+boardAlias[b]+')\\b','g');
  if(re.test(q)){c.excludeBoards.push(b);mark('boards');q=q.replace(re,' ')}});
 [['english',/english/],['gujarati',/gujarati/],['hindi',/hindi/]].forEach(function(m){
  var re=new RegExp('\\b(not|no|without|except|non)[ -]?'+m[0]+'( medium)?\\b');
  if(re.test(q)){c.excludeMedium=m[0];mark('medium');q=q.replace(re,' ')}});
 if(/\b(not|no|without|except) (daycare|creche)\b/.test(q)){c.excludeDaycare=true;mark('daycare');
  q=q.replace(/\b(not|no|without|except) (daycare|creche)\b/g,' ')}
 if(/\b(not|no|without|except) (transport|bus)\b/.test(q)){c.excludeTransport=true;mark('transport');
  q=q.replace(/\b(not|no|without|except) (transport|bus)\b/g,' ')}
 PEDS.forEach(function(p){
  var re=new RegExp('\\b(not|no|without|except) [a-z ]{0,12}'+p[1].source);
  if(re.test(q)){c.excludePedagogy=p[0];mark('pedagogy');q=q.replace(re,' ')}});
 if(/\bnot (unique|alternative)\b|mainstream only|only mainstream/.test(q)){c.mainstream=true;mark('mainstream')}
 /* admissions 2027-28 status */
 if(/admissions? (are |is )?(not (yet )?(announced|open)|yet to (be )?announced)|not announced/.test(q)){c.adm='not_announced';mark('adm')}
 else if(/admissions? (are |is )?(closed|stopped|completed|over)|stopped (inviting|accepting)|no longer (inviting|accepting)/.test(q)){c.adm='closed';mark('adm')}
 else if(/admissions? (are |is )?open|inviting applications|applications (are )?open|accepting applications|admission open/.test(q)){c.adm='open';mark('adm')}
 /* kind, age, class level */
 var ageM=q.match(/\b(\d{1,2}) ?(year old|years old|yr old|yrs old)\b/)
  ||q.match(/\bage (of )?(\d{1,2})\b/)
  ||q.match(/\b(son|daughter|child|kid) is (\d{1,2})\b/);
 if(ageM){c.age=parseInt(ageM.slice(1).filter(function(x){return /^\d+$/.test(x||'')})[0],10);mark('age')}
 var classM=q.match(/\b(class|grade|std|standard) ?(\d{1,2})\b/);
 if(classM){c.levelGrade=parseInt(classM[2],10);mark('level')}
 if(/senior secondary|class 11|class 12|grade 11|grade 12|11th|12th|plus two/.test(q)){c.levelGrade=Math.max(c.levelGrade||0,11);mark('level')}
 else if(/secondary school|class 10|grade 10|10th/.test(q)){c.levelGrade=Math.max(c.levelGrade||0,10);mark('level')}
 var bothKind=/schools? and (preschools?|playschools?|kindergarten)|(preschools?|playschools?) and schools?|both schools and preschools/.test(q);
 var preTerm=/preschools?|playschools?|kindergarten|\bkg\b|toddler|daycare|childcare/.test(q);
 var nurseryAdm=/nursery admission|admission (in|to|for) nursery|nursery class/.test(q);
 if(bothKind){c.kind='both';c.kindExplicit=true}
 else if(nurseryAdm&&!/preschool|playschool/.test(q)){
  c.nurseryAdmission=true;c.programme='nursery';mark('programme');
  c.kind=/in a school|school nursery|formal school/.test(q)?'schools':'both';c.kindExplicit=true}
 else if(preTerm){c.kind='preschools';c.kindExplicit=true}
 else if(/\bnursery\b/.test(q)){c.kind='preschools';c.kindExplicit=true;c.programme='nursery';mark('programme')}
 else if(/class ?1|grade ?1|primary school|secondary|high school|\bschools?\b/.test(q)){c.kind='schools';c.kindExplicit=true}
 if(c.age!=null&&c.age<=5&&c.kind==='schools'&&c.levelGrade==null&&!c.boards.length){
  c.kind=null;c.kindExplicit=false}
 if(c.age!=null&&!c.kindExplicit){
  if(c.age<=2){c.kind='preschools';c.programme='playgroup'}
  else if(c.age===3){c.kind='preschools';c.programme='nursery'}
  else if(c.age===4){c.kind='preschools';c.programme='jrkg'}
  else if(c.age===5){c.kind='preschools';c.programme='srkg'}
  else c.kind='schools';
  c.kindExplicit=true;if(c.programme)mark('programme')}
 if(c.levelGrade!=null&&c.levelGrade>=1&&!preTerm){c.kind='schools';c.kindExplicit=true}
 mark('kind');
 /* boards (positive) */
 if(/cambridge|igcse|a levels?/.test(q))c.boards.push('cambridge');
 if(/\bib\b|international baccalaureate|\bpyp\b|\bmyp\b/.test(q))c.boards.push('ib');
 if(/\bcbse\b|central board/.test(q))c.boards.push('cbse');
 if(/\bicse\b|\bcisce\b|\bisc\b/.test(q))c.boards.push('icse');
 if(/\bgseb\b|state board|gujarat board/.test(q))c.boards.push('gseb');
 if(/\bnios\b|open schooling/.test(q))c.boards.push('nios');
 c.boards=c.boards.filter(function(b){return c.excludeBoards.indexOf(b)<0});
 if(!c.boards.length&&/international (schools?|board|curriculum)|global curriculum|world school/.test(q))
  c.boards.push('intl');
 if(c.boards.length)mark('boards');
 if(c.boards.length>1&&/\bboth\b|dual board/.test(q))c.boardsMode='all';
 /* medium + gender */
 [['english',/english[ -]?medium|medium english/],['gujarati',/gujarati[ -]?medium|medium gujarati/],
  ['hindi',/hindi[ -]?medium|medium hindi/]].forEach(function(m){
  if(m[1].test(q)&&c.excludeMedium!==m[0]){c.medium=m[0];mark('medium')}});
 if(/girls only|only girls|girls school|all girls/.test(q))c.gender='girls-only';
 else if(/boys only|only boys|boys school|all boys/.test(q))c.gender='boys-only';
 else if(/\bcoed\b|co educational|mixed gender/.test(q))c.gender='coed';
 else if(/for my daughter|for a girl|girl child|\bladki\b|daughter/.test(q))c.gender='accepts-girls';
 else if(/for my son|for a boy|boy child|\bladka\b|\bson\b/.test(q))c.gender='accepts-boys';
 if(c.gender)mark('gender');
 /* zone + area (exact, then spelling-tolerant) */
 var zm=q.match(/\b(east|west|north|central)(ern)? (ahmedabad|zone|side)\b/)||q.match(/\bin the (east|west|north|central)\b/);
 if(zm){c.zone=zm[1].charAt(0).toUpperCase()+zm[1].slice(1);mark('zone')}
 if(/outskirts/.test(q)){c.zone='Outskirts';mark('zone')}
 for(var i=0;i<AREAS.length;i++){
  if(q.indexOf(' '+AREAS[i]+' ')>=0||q.indexOf(' '+AREAS[i]+'s ')>=0){c.area=AREAS[i];break}}
 if(!c.area){
  var stopW={school:1,schools:1,preschool:1,preschools:1,near:1,close:1,best:1,good:1,top:1,
   affordable:1,cheap:1,premium:1,holistic:1,creative:1,strict:1,english:1,gujarati:1,
   medium:1,girls:1,boys:1,daycare:1,admission:1,nursery:1,class:1,fees:1,fee:1,rating:1,
   rated:1,under:1,lakh:1,international:1,unique:1,mainstream:1,transport:1,ahmedabad:1,
   show:1,find:1,only:1,with:1,without:1,play:1,based:1,nature:1,pressure:1,discipline:1,
   science:1,commerce:1,stream:1,boarding:1,hostel:1,swimming:1,sports:1,library:1,
   traditional:1,values:1,creative:1,working:1,parents:1,daughter:1,son:1,within:1,
   around:1,focused:1,modern:1,smart:1,digital:1,safety:1,secure:1,global:1};
  var toks=q.trim().split(' '),bestArea=null,bestScore=9999,bestTok=null;
  toks.forEach(function(t){
   if(t.length<5||stopW[t]||/^\d/.test(t))return;
   AREAS.forEach(function(a){
    a.split(' ').forEach(function(w){
     if(w.length<5)return;
     var d=editDist(t,w),lim=w.length>=8?2:1,key=d*100+a.length;
     if(d<=lim&&key<bestScore){bestScore=key;bestArea=a;bestTok=t}})})});
  if(bestArea){c.area=bestArea;c.areaCorrectedFrom=bestTok}}
 if(c.area&&AREA_ALIAS[c.area])c.area=AREA_ALIAS[c.area];
 if(c.area)mark('area');
 if(c.area==='gandhinagar'&&c.zone==='Outskirts')c.zone=null;
 var radM=q.match(/within (\d+(?:\.\d+)?) ?km/)||q.match(/(\d+(?:\.\d+)?) ?km (of|from|around)/);
 if(radM){c.radiusKm=parseFloat(radM[1]);mark('near')}
 if(/walking distance/.test(q)){c.radiusKm=1.5;mark('near')}
 if(c.area&&/near|close to|around|nearby|nazdeek|paas|walking distance|within \d/.test(q)
  &&!/highway|road/.test(c.area)){
  c.nearArea=c.area;if(c.radiusKm==null)c.radiusKm=6;mark('near')}
 if(/near me|near my home|close to me|nearby schools?|schools? near|my location|current location/.test(q)&&!c.area){
  c.nearMe=true;if(c.radiusKm==null)c.radiusKm=6;mark('near')}
 /* fees */
 var monthlyM=q.match(/(?:under|below|up ?to|max)? ?₹? ?([\d,]+(?:\.\d+)?) ?(k|thousand)? ?(per month|monthly|\/month)/);
 var range=q.match(/between ₹? ?([\d,]+(?:\.\d+)?) ?(lakh|lac|l|k|thousand)? and ₹? ?([\d,]+(?:\.\d+)?) ?(lakh|lac|l|k|thousand)?/);
 var around=q.match(/(?:around|approx(?:imately)?|about|nearly) ₹? ?([\d,]+(?:\.\d+)?) ?(lakh|lac|l|k|thousand)\b/);
 if(monthlyM){c.feeMax=amount(monthlyM[1],monthlyM[2])*12;mark('fee')}
 else if(range){c.feeMin=amount(range[1],range[2]||range[4]);c.feeMax=amount(range[3],range[4]||range[2]);mark('fee')}
 else if(around){var av=amount(around[1],around[2]);
  c.feeMin=Math.round(av*0.8);c.feeMax=Math.round(av*1.2);mark('fee')}
 else{
  var cap=q.match(/(?:under|below|less than|cheaper than|up ?to|max(?:imum)?|within|not more than|budget of|fees? of|<=?) ₹? ?([\d,]+(?:\.\d+)?) ?(lakh|lac|l|k|thousand|crore)?\b/);
  if(cap&&!/^ ?km\b/.test(q.slice(cap.index+cap[0].length,cap.index+cap[0].length+4))
   &&!/above|over|at least/.test(q.slice(Math.max(0,cap.index-14),cap.index))){
   c.feeMax=amount(cap[1],cap[2]);mark('fee')}
  else{var bud=q.match(/₹? ?([\d,]+(?:\.\d+)?) ?(lakh|lac|k|thousand) (budget|fees?)\b/);
   if(bud){c.feeMax=amount(bud[1],bud[2]);mark('fee')}}
  var floor=q.match(/(?:above|over|more than|at least|minimum) ₹? ?([\d,]+(?:\.\d+)?) ?(lakh|lac|k|thousand) (fees?|budget)?\b/);
  if(floor&&c.feeMax==null){c.feeMin=amount(floor[1],floor[2]);mark('fee')}
 }
 /* rating + sort synonyms */
 var rat=q.match(/(?:above|over|at least|minimum|min|rated|rating of|better than|>=?) ?([0-5](?:\.\d)?)\b/)
  ||q.match(/\b([0-5]\.\d) ?\+? ?(rating|stars?|rated|plus)\b/);
 if(rat){c.ratingMin=parseFloat(rat[1]);mark('rating')}
 if(/sort by fees?|cheapest|lowest fees?|least expensive/.test(q))c.sort='fee';
 if(/sort by rating|best rated|top rated|highest rated|highly rated|good rating/.test(q))c.sort='rating';
 if(/\bbest\b|\btop\b|accha|acha|recommended/.test(q)&&!c.sort)c.sort='best';
 if(/cheap|affordable|sasta|low fees?|budget friendly|value for money|not too expensive|reasonable fees?/.test(q)){
  if(!c.sort||c.sort==='best')c.sort='fee';c.feeKnownOnly=true;mark('fee')}
 if(/premium|luxury|elite|high[ -]?end|most expensive/.test(q)&&!/premium (area|neighbourhood|neighborhood|locality)/.test(q)){
  c.sort='fee-desc';c.feeKnownOnly=true;mark('fee')}
 if(/nearest|closest|sort by distance/.test(q))c.sort='distance';
 if(c.sort)mark('sort');
 PEDS.forEach(function(p){
  if(c.pedagogy||p[0]===c.excludePedagogy||!p[1].test(q))return;
  if(['Nature-based','Play-based','Inclusive'].indexOf(p[0])>=0
   &&!/pedagogy|approach|method/.test(q))return;
  c.pedagogy=p[0];mark('pedagogy')});
 if(/unique|different pedagogy|alternative (school|education)|experimental/.test(q)&&!c.mainstream){
  c.unique=true;mark('unique')}
 if(/mainstream/.test(q)){c.mainstream=true;mark('mainstream')}
 if(/daycare|childcare|after ?school care|full day|working parents/.test(q)&&!c.excludeDaycare){
  c.daycare=true;mark('daycare');
  if(!c.kindExplicit||c.kind==='schools'){c.kind='preschools';c.kindExplicit=true}}
 if(/play ?group/.test(q)){c.programme='playgroup';mark('programme')}
 else if(/jr ?kg|junior kg|\blkg\b|lower kg/.test(q)){c.programme='jrkg';mark('programme')}
 else if(/sr ?kg|senior kg|\bukg\b|upper kg/.test(q)){c.programme='srkg';mark('programme')}
 else if(/\bnursery\b/.test(q)&&c.kind!=='schools'){c.programme='nursery';mark('programme')}
 if(c.programme&&c.kind==='schools'&&!c.nurseryAdmission){c.kind='preschools';c.kindExplicit=true}
 for(var j=0;j<CHAINS.length;j++){if(q.indexOf(' '+CHAINS[j]+' ')>=0){c.chain=CHAINS[j];c.kind='preschools';c.kindExplicit=true;mark('chain');break}}
 if(!c.chain){ /* spelling-tolerant brand, e.g. eurokid / kidze */
  q.trim().split(' ').forEach(function(t){
   if(c.chain||t.length<5)return;
   CHAINS.forEach(function(ch){
    if(!c.chain&&ch.indexOf(' ')<0&&editDist(t,ch)<=1){c.chain=ch;c.kind='preschools';c.kindExplicit=true;mark('chain')}})})}
 if(/premium (area|neighbourhood|neighborhood|locality)/.test(q)){c.neighbourhood='Premium neighbourhood';mark('neighbourhood')}
 if(/value (area|neighbourhood|neighborhood)/.test(q)){c.neighbourhood='Value neighbourhood';mark('neighbourhood')}
 if(/\btransport\b|school bus|bus facility/.test(q)&&!c.excludeTransport){c.transport=true;mark('transport')}
 if(/boarding|hostel|residential/.test(q)){c.boarding=true;mark('boarding')}
 Object.keys(FACILITIES).forEach(function(k){
  if(k==='sports'){if(/sports facilit|with sports|good sports|sports ground/.test(q)){
   c.facilities.push(k);mark('facilities')}return}
  if(k==='cctv'&&!/cctv/.test(q))return;
  if(FACILITIES[k].re.test(q)&&!(k==='swimming'&&c.facilities.indexOf('sports')>=0&&!/pool/.test(q))){
   if(c.facilities.indexOf(k)<0){c.facilities.push(k);mark('facilities')}}});
 if(c.transport&&c.facilities.indexOf('cctv')>=0&&!/cctv|safety|secure/.test(q))
  c.facilities=c.facilities.filter(function(k){return k!=='cctv'});
 var streamM=q.match(/\b(science|commerce|humanities|arts) stream\b/);
 if(streamM){c.stream=streamM[1];mark('stream');c.kind='schools';c.kindExplicit=true}
 CONCEPTS.forEach(function(con){if(con.re.test(q))c.concepts.push(con.label)});
 if(c.concepts.length)mark('concepts');
 if(!c.kind)c.kind='schools';
 c.hasCriteria=!!(c.boards.length||c.excludeBoards.length||c.area||c.zone||c.feeMax!=null||c.feeMin!=null||
  c.ratingMin!=null||c.pedagogy||c.excludePedagogy||c.unique||c.mainstream||c.daycare||c.excludeDaycare||
  c.programme||c.chain||c.neighbourhood||c.transport||c.excludeTransport||c.sort||c.medium||c.excludeMedium||
  c.gender||c.boarding||c.facilities.length||c.stream||c.levelGrade!=null||c.nurseryAdmission||
  c.concepts.length||c.nearMe||c.unsupported.length||c.kindExplicit);
 return c;
}
function boardLabel(b){return {cbse:'CBSE',icse:'ICSE / CISCE',gseb:'GSEB / State',cambridge:'Cambridge',
 ib:'IB',nios:'NIOS',intl:'Cambridge / IB'}[b]||b}
function boardMatch(s,b){
 var aff=(s.board_affiliation||'')+' '+(s.curriculum_pedagogy||'');
 if(b==='cambridge')return /cambridge|igcse/i.test(aff);
 if(b==='ib')return /\bIB\b|international baccalaureate/i.test(aff);
 if(b==='nios')return /\bNIOS\b/i.test(aff);
 if(b==='intl')return s.boards.indexOf('intl')>=0;
 return s.boards.indexOf(b)>=0;
}
function recHay(r){return norm(r.school_name+' '+r.area+' '+cityOf(r))}
function feeOf(r){
 if(r.isPre){var f=r.fees||{};if(f.annual!=null)return f.annual;
  if(f.monthly!=null)return f.monthly*12;return null}
 return r.fee_class_1_inr_annual;
}
function pedMatch(r,label){
 var re=null;PEDS.forEach(function(p){if(p[0]===label)re=p[1]});
 if(!re)return false;
 var text=r.isPre?((r.pedagogy||'')+' '+prePedagogy(r).cats.join(' ')+' '+(r.tags||[]).join(' '))
  :((r.curriculum_pedagogy||'')+' '+((r.pedagogy_audit||{}).pedagogy_label||'')+' '+tagsOf(r).join(' '));
 return re.test(norm(text));
}
/* ---- record matchers for the newer criteria ---- */
function keyStats(r){return r.key_stats||{}}
function mediumOf(r){
 if(r.isPre)return String((r.curriculum_details||{}).language_of_instruction||'');
 return String(keyStats(r).medium_of_instruction||'')+' '+tagsOf(r).join(' ');
}
function mediumMatch(r,m){
 var t=mediumOf(r).toLowerCase();
 if(!t.trim()||/not publicly verified/.test(t)&&!/english|gujarati|hindi/.test(t))return null;
 return t.indexOf(m)>=0;
}
function genderOf(r){
 if(r.isPre)return '';
 return (String(keyStats(r).gender||'')+' '+tagsOf(r).join(' ')).toLowerCase();
}
function genderMatch(r,g){
 if(r.isPre)return null;
 var t=genderOf(r),co=/co-?educational/.test(t),
  girls=/girls only|only girls/.test(t),boys=/boys only|only boys/.test(t);
 if(!co&&!girls&&!boys)return null;
 if(g==='girls-only')return girls;
 if(g==='boys-only')return boys;
 if(g==='coed')return co;
 if(g==='accepts-girls')return co||girls;
 if(g==='accepts-boys')return co||boys;
 return null;
}
function transportMatch(r){
 if(r.isPre){
  var t=String((r.facilities||{}).transport||'').toLowerCase();
  if(!t||/not publicly verified|not verified|not confirmed|template error|select branches/.test(t))return null;
  return /bus|van|transport|pick/.test(t)?true:null;
 }
 var v=keyStats(r).transport_available;
 if(v===true)return true;
 if(v===false)return false;
 var s=String(v||'').toLowerCase();
 if(/does not provide|no transport/.test(s))return false;
 if(/yes|gps|claimed|listed|route|buses/.test(s))return true;
 if(tagsOf(r).some(function(t){return /transport/i.test(t)}))return true;
 return null;
}
function boardingMatch(r){
 if(r.isPre)return null;
 var t=(String(keyStats(r).day_or_boarding||'')+' '+tagsOf(r).join(' ')).toLowerCase();
 if(!t.trim())return null;
 return /boarding|hostel|residential/.test(t);
}
function facilityText(r){
 if(r.isPre){
  var f=r.facilities||{};
  return [f.play_area,f.cctv,f.parent_app_updates,f.meals,f.transport,f.safety_medical,
   f.hygiene,f.ac_classrooms,(r.highlights||[]).join(' '),(r.tags||[]).join(' '),
   r.pedagogy||''].join(' ').toLowerCase();
 }
 return [r.sports_facilities||'',r.infrastructure_quality_evidence||'',
  r.play_area_availability||'',tagsOf(r).join(' '),
  (r.profile||{}).about_school||''].join(' ').toLowerCase();
}
function facilityMatch(r,key){
 var text=facilityText(r),re=FACILITIES[key].re,m;
 var g=new RegExp(re.source,'g');
 while((m=g.exec(text))!==null){
  var before=text.slice(Math.max(0,m.index-28),m.index);
  if(!/\b(no|not|without|unavailable|never)\b[^.]*$/.test(before))return true;
 }
 return false;
}
function maxGrade(r){
 if(r.isPre)return 0;
 var t=String(r.classes_offered||'');
 if(/xii|12/.test(t))return 12;
 if(/\bxi\b|11/.test(t))return 11;
 if(/\bx\b|10/.test(t))return 10;
 var nums=t.match(/\d+/g);
 return nums?Math.max.apply(null,nums.map(Number)):0;
}
function nurseryAvailable(r){
 if(r.isPre)return (r._cats||[]).indexOf('nursery')>=0;
 var a=(r.profile||{}).admissions||{};
 if(a.nursery_available===true)return true;
 if(a.nursery_available===false)return false;
 return /nursery|pre-?k|pre-?primary|balvatika|kindergarten/i.test(String(r.classes_offered||''));
}
function recLatLng(r){
 if(r.lat!=null&&r.lng!=null)return {lat:r.lat,lng:r.lng};
 if(r.coordinates&&r.coordinates.lat!=null)return r.coordinates;
 return null;
}
function havKm(a,b){
 var dLa=(b.lat-a.lat)*Math.PI/180,dLo=(b.lng-a.lng)*Math.PI/180;
 var x=Math.sin(dLa/2)*Math.sin(dLa/2)
  +Math.cos(a.lat*Math.PI/180)*Math.cos(b.lat*Math.PI/180)*Math.sin(dLo/2)*Math.sin(dLo/2);
 return 12742*Math.asin(Math.sqrt(x));
}
function areaCentre(area){
 var pts=DATA.concat(PRE).filter(function(r){
  return recHay(r).indexOf(area)>=0&&recLatLng(r)}).map(recLatLng);
 if(!pts.length)return null;
 return {lat:pts.reduce(function(s,p){return s+p.lat},0)/pts.length,
         lng:pts.reduce(function(s,p){return s+p.lng},0)/pts.length};
}
/* ---- TF-IDF semantic matching over profile text (smart search) ----
   Precomputed in the browser on first use: each school/preschool profile
   becomes a TF-IDF vector; a query's concepts (holistic, strict, creative…)
   are expanded with synonyms and ranked by cosine similarity. No external
   service, no invented facts — it only ranks what profiles actually say. */
var SEM=null;
var SEM_STOP={the:1,and:1,for:1,with:1,school:1,schools:1,preschool:1,preschools:1,
 ahmedabad:1,area:1,near:1,class:1,grade:1,students:1,student:1,children:1,child:1,
 education:1,learning:1,offers:1,offer:1,provides:1,provide:1,known:1,located:1,
 campus:1,branch:1,verify:1,verified:1,publicly:1,claim:1,claimed:1,claims:1};
function semStem(w){
 return w.replace(/(ing|edly|edly|ed|es|s)$/,'').replace(/ies$/,'y');
}
function semTokens(text){
 return norm(text).split(' ').filter(function(w){
  return w.length>=3&&!SEM_STOP[w]&&!/^\d+$/.test(w)}).map(semStem);
}
function profileText(r){
 if(r.isPre){
  var cd=r.curriculum_details||{};
  return [r.school_name,r._chain,r.area,r.pedagogy,r.pedagogy_evidence,
   cd.curriculum_name,(cd.focus_areas||[]).join(' '),
   (r.highlights||[]).join(' '),(r.pros||[]).join(' '),r.best_for,
   (r.tags||[]).join(' '),(r.programmes||[]).join(' '),
   r._daycare?'daycare full day working parents':''].join(' ');
 }
 var p=r.profile||{},au=r.pedagogy_audit||{};
 return [r.school_name,r.campus_branch,r.area,r.zone,
  r.boards.map(function(b){return BOARD[b]}).join(' '),r.board_affiliation,
  r.curriculum_pedagogy,au.pedagogy_label,au.evidence_summary,
  tagsOf(r).join(' '),p.about_school,p.vision_mission,
  r.sports_facilities,r.infrastructure_quality_evidence,r.classes_offered,
  mediumOf(r),genderOf(r)].join(' ');
}
function buildSemantic(){
 if(SEM)return SEM;
 var docs={},df={};
 DATA.concat(PRE).forEach(function(r){
  var key=(r.isPre?'pre:':'sch:')+r.id,toks=semTokens(profileText(r)),tf={};
  toks.forEach(function(t){tf[t]=(tf[t]||0)+1});
  Object.keys(tf).forEach(function(t){df[t]=(df[t]||0)+1});
  docs[key]={tf:tf,len:toks.length||1};
 });
 var n=DATA.length+PRE.length,idf={};
 Object.keys(df).forEach(function(t){idf[t]=Math.log(1+n/(1+df[t]))});
 SEM={docs:docs,idf:idf};
 return SEM;
}
function semanticScores(c,list){
 var sem=buildSemantic(),qw={};
 c.concepts.forEach(function(label){
  CONCEPTS.forEach(function(con){
   if(con.label!==label)return;
   semTokens(label).forEach(function(t){qw[t]=(qw[t]||0)+2});
   semTokens(con.terms).forEach(function(t){qw[t]=(qw[t]||0)+1});
  })});
 var qnorm=0;
 Object.keys(qw).forEach(function(t){
  qw[t]*=(sem.idf[t]||1);qnorm+=qw[t]*qw[t]});
 qnorm=Math.sqrt(qnorm)||1;
 var scores={},why={};
 list.forEach(function(r){
  var key=(r.isPre?'pre:':'sch:')+r.id,doc=sem.docs[key];
  if(!doc){scores[key]=0;return}
  var dot=0,dnorm=0,matched=[];
  Object.keys(doc.tf).forEach(function(t){
   var w=(1+Math.log(doc.tf[t]))*(sem.idf[t]||1);dnorm+=w*w});
  Object.keys(qw).forEach(function(t){
   if(doc.tf[t]){dot+=qw[t]*(1+Math.log(doc.tf[t]))*(sem.idf[t]||1);
    matched.push(t)}});
  scores[key]=dot/(qnorm*(Math.sqrt(dnorm)||1));
  var labels=c.concepts.filter(function(label){
   var con=null;CONCEPTS.forEach(function(x){if(x.label===label)con=x});
   return con&&semTokens(con.terms+' '+label).some(function(t){return doc.tf[t]})});
  why[key]={concepts:labels,terms:matched.slice(0,5)};
 });
 return {scores:scores,why:why};
}
function recKey(r){return (r.isPre?'pre:':'sch:')+r.id}
function hasHardFilters(c){
 return !!(c.boards.length||c.excludeBoards.length||c.area||c.zone||c.feeMax!=null||
  c.feeMin!=null||c.ratingMin!=null||c.pedagogy||c.unique||c.mainstream||c.daycare||
  c.programme||c.chain||c.medium||c.gender||c.transport||c.boarding||c.facilities.length||
  c.stream||c.levelGrade!=null||c.nurseryAdmission||c.neighbourhood||c.adm);
}
function runCriteria(c){
 var list=c.kind==='both'?DATA.concat(PRE)
  :(c.kind==='preschools'?PRE:DATA).slice();
 var feeExcluded=0,ratingExcluded=0,unknownExcluded=0,nearExcluded=0;
 if(c.chain)list=list.filter(function(r){return norm(r._chain)===c.chain});
 if(c.adm)list=list.filter(function(r){var st=(r.admissions_2027_28||{}).status;
  var g=st==='open'?'open':st==='closed'?'closed':'not_announced';return g===c.adm});
 if(c.boards.length)
  list=list.filter(function(r){
   if(r.isPre)return c.kind==='both'?true:false;
   return c.boardsMode==='all'
    ?c.boards.every(function(b){return boardMatch(r,b)})
    :c.boards.some(function(b){return boardMatch(r,b)})});
 if(c.excludeBoards.length)
  list=list.filter(function(r){
   if(r.isPre)return true;
   return !c.excludeBoards.some(function(b){return boardMatch(r,b)})});
 var centre=null;
 if(c.nearArea)centre=areaCentre(c.nearArea);
 else if(c.nearMe&&typeof nearPos!=='undefined'&&nearPos)centre=nearPos;
 var dist={};
 if(c.area&&!centre){
  var exact=list.filter(function(r){return recHay(r).indexOf(c.area)>=0});
  if(!exact.length&&c.area.indexOf(' ')>=0){
   var last=c.area.split(' ').pop();
   exact=list.filter(function(r){return recHay(r).indexOf(last)>=0});
  }
  list=exact;
 }
 if(centre){
  var radius=c.radiusKm||6;
  list=list.filter(function(r){
   var ll=recLatLng(r),exactArea=c.nearArea&&recHay(r).indexOf(c.nearArea)>=0;
   if(!ll){if(exactArea){dist[recKey(r)]=null;return true}nearExcluded++;return false}
   var d=havKm(centre,ll);dist[recKey(r)]=d;
   if(d<=radius||exactArea)return true;
   nearExcluded++;return false});
 }
 if(c.zone)list=list.filter(function(r){return r.zone===c.zone});
 if(c.unique)list=list.filter(function(r){return r.isPre?isUniquePre(r):r.pedagogy_audit.new_tier==='A'});
 if(c.mainstream)list=list.filter(function(r){return r.isPre?!isUniquePre(r):r.pedagogy_audit.new_tier!=='A'});
 if(c.pedagogy)list=list.filter(function(r){return pedMatch(r,c.pedagogy)});
 if(c.excludePedagogy)list=list.filter(function(r){return !pedMatch(r,c.excludePedagogy)});
 if(c.daycare)list=list.filter(function(r){return !!r._daycare});
 if(c.excludeDaycare)list=list.filter(function(r){return !r._daycare});
 if(c.programme)list=list.filter(function(r){
  if(r.isPre)return (r._cats||[]).indexOf(c.programme)>=0;
  return c.nurseryAdmission?nurseryAvailable(r):false});
 if(c.nurseryAdmission&&!c.programme)
  list=list.filter(function(r){return nurseryAvailable(r)});
 if(c.neighbourhood)list=list.filter(function(r){return areaCat(r)===c.neighbourhood});
 if(c.medium)list=list.filter(function(r){
  var m=mediumMatch(r,c.medium);
  if(m===null){unknownExcluded++;return false}return m});
 if(c.excludeMedium)list=list.filter(function(r){return mediumMatch(r,c.excludeMedium)!==true});
 if(c.gender)list=list.filter(function(r){
  if(r.isPre)return true;
  var g=genderMatch(r,c.gender);
  if(g===null){unknownExcluded++;return false}return g});
 if(c.transport)list=list.filter(function(r){
  var t=transportMatch(r);
  if(t===null){unknownExcluded++;return false}return t});
 if(c.excludeTransport)list=list.filter(function(r){return transportMatch(r)===false});
 if(c.boarding)list=list.filter(function(r){
  var b=boardingMatch(r);
  if(b===null){unknownExcluded++;return false}return b});
 c.facilities.forEach(function(k){
  list=list.filter(function(r){return facilityMatch(r,k)})});
 if(c.stream)list=list.filter(function(r){
  return !r.isPre&&new RegExp(c.stream,'i').test(
   String(r.classes_offered||'')+' '+tagsOf(r).join(' ')+' '+((r.profile||{}).about_school||''))});
 if(c.levelGrade!=null&&c.levelGrade>=6)
  list=list.filter(function(r){return !r.isPre&&maxGrade(r)>=c.levelGrade});
 var feeMostlyUnknown=false;
 if(c.feeMax!=null||c.feeMin!=null||c.feeKnownOnly){
  var publishedWithin=list.filter(function(r){var f=feeOf(r);
   return f!=null&&(c.feeMax==null||f<=c.feeMax)&&(c.feeMin==null||f>=c.feeMin)}).length;
  var unknownFees=list.filter(function(r){return feeOf(r)==null}).length;
  if(c.kind==='preschools'&&unknownFees>publishedWithin*3){
   feeMostlyUnknown=true;
   list=list.filter(function(r){var f=feeOf(r);
    if(f==null)return true;
    if(c.feeMax!=null&&f>c.feeMax)return false;
    if(c.feeMin!=null&&f<c.feeMin)return false;
    return true});
  }else{
   list=list.filter(function(r){var f=feeOf(r);
    if(f==null){feeExcluded++;return false}
    if(c.feeMax!=null&&f>c.feeMax)return false;
    if(c.feeMin!=null&&f<c.feeMin)return false;
    return true});
  }
 }
 if(c.ratingMin!=null){
  list=list.filter(function(r){
   if(r.google_rating==null){ratingExcluded++;return false}
   return r.google_rating>=c.ratingMin});
 }
 var sem={scores:{},why:{}};
 if(c.concepts.length){
  sem=semanticScores(c,list);
  if(!hasHardFilters(c)&&list.length){
   var topScore=Math.max.apply(null,list.map(function(r){return sem.scores[recKey(r)]||0}));
   var threshold=Math.max(0.015,topScore*0.25);
   list=list.filter(function(r){return (sem.scores[recKey(r)]||0)>=threshold});
  }
 }
 var fees=list.map(feeOf).filter(function(f){return f!=null});
 var feeLo=fees.length?Math.min.apply(null,fees):0,
     feeHi=fees.length?Math.max.apply(null,fees):1;
 function rankScore(r){
  var s=sem.scores[recKey(r)]||0;
  var rating=r.google_rating!=null?r.google_rating/5:0;
  var f=feeOf(r),feeScore=f==null?0:1-(f-feeLo)/Math.max(1,feeHi-feeLo);
  if(c.sort==='best')return rating*0.75+s*0.25
   +Math.min(2,Math.log10((r.google_review_count||0)+1))*0.02;
  if(c.concepts.length)return s*0.85+rating*0.1+feeScore*0.05;
  return rating;
 }
 list.sort(function(a,b){
  var da=dist[recKey(a)],db=dist[recKey(b)];
  if(c.sort==='distance'&&centre)
   return (da==null?1e9:da)-(db==null?1e9:db)
    ||(b.google_rating||0)-(a.google_rating||0);
  var otherConcepts=c.concepts.filter(function(x){
   return ['affordable','premium','international'].indexOf(x)<0});
  if(c.sort==='fee'&&!otherConcepts.length){
   var fa=feeOf(a),fb=feeOf(b);
   return (fa==null?1e12:fa)-(fb==null?1e12:fb)||(b.google_rating||0)-(a.google_rating||0)}
  if(c.sort==='fee-desc'&&!otherConcepts.length){
   var fa2=feeOf(a),fb2=feeOf(b);
   return (fb2==null?-1:fb2)-(fa2==null?-1:fa2)||(b.google_rating||0)-(a.google_rating||0)}
  if(c.sort==='rating')
   return (b.google_rating||0)-(a.google_rating||0)
    ||(b.google_review_count||0)-(a.google_review_count||0)
    ||rankScore(b)-rankScore(a);
  var ua=a.isPre?isUniquePre(a):a.pedagogy_audit.new_tier==='A';
  var ub=b.isPre?isUniquePre(b):b.pedagogy_audit.new_tier==='A';
  if(c.unique&&ua!==ub)return ua?-1:1;
  var byScore=rankScore(b)-rankScore(a);
  if(Math.abs(byScore)>1e-9)return byScore;
  if(centre)return (da==null?1e9:da)-(db==null?1e9:db);
  return (b.google_review_count||0)-(a.google_review_count||0)
   ||a.school_name.localeCompare(b.school_name)});
 return {list:list,feeExcluded:feeExcluded,feeMostlyUnknown:feeMostlyUnknown,ratingExcluded:ratingExcluded,
  unknownExcluded:unknownExcluded,nearExcluded:nearExcluded,dist:dist,
  scores:sem.scores,why:sem.why,centre:centre};
}
function titleCase(s){return String(s).replace(/\b\w/g,function(m){return m.toUpperCase()})}
function criteriaChips(c){
 var chips=[c.kind==='both'?'Schools + preschools':c.kind==='preschools'?'Preschools':'Schools'];
 c.boards.forEach(function(b){chips.push(boardLabel(b))});
 c.excludeBoards.forEach(function(b){chips.push('Not '+boardLabel(b))});
 if(c.chain)chips.push(titleCase(c.chain));
 if(c.nearArea)chips.push('Within ~'+(c.radiusKm||6)+' km of '+titleCase(c.nearArea));
 else if(c.nearMe)chips.push('Near you');
 else if(c.area)chips.push('In / near '+titleCase(c.area));
 if(c.zone)chips.push(c.zone+' Ahmedabad');
 if(c.medium)chips.push(titleCase(c.medium)+' medium');
 if(c.excludeMedium)chips.push('Not '+titleCase(c.excludeMedium)+' medium');
 if(c.gender)chips.push({'girls-only':'Girls only','boys-only':'Boys only',coed:'Co-ed',
  'accepts-girls':'For girls (co-ed or girls-only)','accepts-boys':'For boys (co-ed or boys-only)'}[c.gender]);
 if(c.pedagogy)chips.push(c.pedagogy);
 if(c.excludePedagogy)chips.push('Not '+c.excludePedagogy);
 if(c.unique)chips.push(c.kind==='preschools'?'Unique learning environment':'Unique pedagogy');
 if(c.mainstream)chips.push('Mainstream');
 if(c.daycare)chips.push('Daycare listed');
 if(c.excludeDaycare)chips.push('No daycare');
 if(c.programme)chips.push({playgroup:'Playgroup',nursery:'Nursery',jrkg:'Jr KG / LKG',srkg:'Sr KG / UKG'}[c.programme]);
 if(c.nurseryAdmission)chips.push('Nursery admission');
 if(c.adm)chips.push({open:'Admissions open 2027–28',closed:'Admissions closed 2027–28',not_announced:'Admissions not announced 2027–28'}[c.adm]);
 if(c.age!=null)chips.push('Age '+c.age);
 if(c.levelGrade!=null&&c.levelGrade>=6)chips.push('Up to Class '+c.levelGrade+'+');
 if(c.stream)chips.push(titleCase(c.stream)+' stream');
 if(c.boarding)chips.push('Boarding / hostel');
 if(c.transport)chips.push('Transport listed');
 c.facilities.forEach(function(k){chips.push(FACILITIES[k].label)});
 if(c.feeMax!=null)chips.push((c.feeMin!=null?inrFmt(c.feeMin)+' – ':'Fee up to ')+inrFmt(c.feeMax));
 else if(c.feeMin!=null)chips.push('Fee above '+inrFmt(c.feeMin));
 if(c.ratingMin!=null)chips.push('Rated '+c.ratingMin+'+');
 if(c.neighbourhood)chips.push(c.neighbourhood);
 c.concepts.forEach(function(x){chips.push('“'+x+'” profile match')});
 if(c.sort==='fee'&&c.feeMax==null)chips.push('Lowest published fees first');
 if(c.sort==='fee-desc')chips.push('Premium — highest published fees first');
 if(c.sort==='best')chips.push('Best rated first');
 if(c.sort==='distance')chips.push('Closest first');
 return chips;
}
function describeQuery(c,over){
 var d=cloneCriteria(c);
 if(over)for(var k in over)d[k]=over[k];
 var parts=[];
 if(d.kind==='preschools')parts.push('preschools');
 else if(d.kind==='both')parts.push('schools and preschools');
 else parts.push('schools');
 d.boards.forEach(function(b){parts.push(boardLabel(b))});
 d.excludeBoards.forEach(function(b){parts.push('not '+boardLabel(b))});
 if(d.chain)parts.push(d.chain);
 if(d.nearArea)parts.push('near '+d.nearArea+' within '+(d.radiusKm||6)+' km');
 else if(d.nearMe)parts.push('near me');
 else if(d.area)parts.push('in '+d.area);
 if(d.zone)parts.push('in '+d.zone+' Ahmedabad');
 if(d.medium)parts.push(d.medium+' medium');
 if(d.excludeMedium)parts.push('not '+d.excludeMedium+' medium');
 if(d.gender)parts.push({'girls-only':'girls only','boys-only':'boys only',coed:'coed',
  'accepts-girls':'for my daughter','accepts-boys':'for my son'}[d.gender]);
 if(d.pedagogy)parts.push(d.pedagogy);
 if(d.unique)parts.push('unique pedagogy');
 if(d.mainstream)parts.push('mainstream');
 if(d.daycare)parts.push('with daycare');
 if(d.programme)parts.push({playgroup:'playgroup',nursery:'nursery',jrkg:'jr kg',srkg:'sr kg'}[d.programme]);
 if(d.boarding)parts.push('boarding');
 if(d.transport)parts.push('with transport');
 d.facilities.forEach(function(k){parts.push(FACILITIES[k].label)});
 if(d.stream)parts.push(d.stream+' stream');
 if(d.feeMax!=null&&d.feeMin!=null)parts.push('between '+d.feeMin+' and '+d.feeMax+' fees');
 else if(d.feeMax!=null)parts.push('under '+inrFmt(d.feeMax));
 if(d.ratingMin!=null)parts.push('rated above '+d.ratingMin);
 d.concepts.forEach(function(x){parts.push(x)});
 if(d.sort==='fee'&&d.feeMax==null)parts.push('affordable');
 if(d.sort==='fee-desc')parts.push('premium');
 if(d.sort==='best')parts.push('best');
 return parts.join(' ');
}
function resultCard(r,c,res){
 var key='r'+(++resultSeq);resultReg[key]=r;
 var fee=feeOf(r),facts=[];
 if(r.isPre){
  facts.push(esc(prePedagogy(r).chips.join(' · ')));
  if(r._daycare)facts.push('Daycare listed');
  facts.push(fee!=null?'Fee '+inrFmt(fee)+' / year · '+feeYearOfRec(r):'Fee not publicly verified');
 }else{
  facts.push(esc(r.boards.map(function(b){return BOARD[b]}).join(' / ')));
  facts.push(fee!=null?'Class 1 fee '+inrFmt(fee)+' / year · '+feeYearOfRec(r):'Class 1 fee not publicly verified');
  if(r.pedagogy_audit.new_tier==='A')facts.push('Unique pedagogy');
  if(c&&c.medium)facts.push(titleCase(c.medium)+' medium');
  if(c&&c.gender==='girls-only')facts.push('Girls only');
  if(c&&c.gender==='boys-only')facts.push('Boys only');
 }
 facts.push(r.google_rating!=null?'★ '+Number(r.google_rating).toFixed(1).replace(/\.0$/,'')
  +' ('+(r.google_review_count||0)+' reviews)':'No Google rating found');
 var why='';
 if(res&&res.why&&res.why[recKey(r)]&&res.why[recKey(r)].concepts.length)
  why='<span class="pr-facts pms-why">Matches: '
   +esc(res.why[recKey(r)].concepts.join(' · '))+'</span>';
 var distLine='';
 if(res&&res.dist&&res.dist[recKey(r)]!=null)
  distLine='<span class="pr-facts">📍 '+res.dist[recKey(r)].toFixed(1)
   +' km away (straight-line)</span>';
 return '<div class="pms-result-wrap"><button type="button" class="pms-result" data-result="'+key+'">'
  +'<span class="pr-name">'+esc(r.school_name)+'</span>'
  +'<span class="pr-meta">'+esc(r.isPre?(r._chain+' · '+r.area):((r.campus_branch||'').length>42?r.area:r.campus_branch+' · '+r.area))+'</span>'
  +why+distLine
  +'<span class="pr-facts">'+facts.join(' · ')+'</span>'
  +'<span class="pr-go">View '+(r.isPre?'preschool':'school')+' →</span></button>'
  +bookmarkBtnHTML(r)+'</div>';
}
function followUps(c,total){
 var out=[];
 if(total!=null&&total>(c.offset||0)+5)
  out.push({label:'Show more',q:'show more'});
 if(c.kind!=='schools'&&!c.daycare)out.push({label:'Only with daycare',q:'only with daycare'});
 if(!c.unique)out.push({label:c.kind==='preschools'?'Unique environments only':'Unique pedagogy only',q:'unique pedagogy only'});
 if(c.feeMax==null)out.push({label:'Cheaper ones',q:'cheaper ones'});
 else out.push({label:'Remove fee limit',q:'remove fee limit'});
 if(c.ratingMin==null)out.push({label:'Better rated',q:'better rated ones'});
 if(c.kind==='schools')out.push({label:'Show preschools instead',q:'show preschools instead'});
 else if(c.kind==='preschools')out.push({label:'Show schools instead',q:'show schools instead'});
 return out.slice(0,4);
}
function nameLookup(raw){
 var stop={'school':1,'schools':1,'preschool':1,'preschools':1,'the':1,'in':1,'of':1,'what':1,
  'is':1,'fee':1,'fees':1,'rating':1,'contact':1,'phone':1,'address':1,'about':1,'tell':1,
  'me':1,'ahmedabad':1,'class':1,'admission':1,'admissions':1,'and':1,'for':1,'near':1};
 var toks=canonical(norm(raw)).split(' ').filter(function(t){return t.length>=4&&!stop[t]});
 if(!toks.length)return [];
 var scored=DATA.concat(PRE).map(function(r){
  var name=norm(r.school_name),words=name.split(' '),score=0;
  toks.forEach(function(t){
   if(name.indexOf(t)>=0)score+=t.length;
   else if(words.some(function(w){return w.length>=5&&editDist(t,w)<=1}))score+=t.length-2;
  });
  return {r:r,score:score}}).filter(function(x){return x.score>=5});
 scored.sort(function(a,b){return b.score-a.score});
 if(!scored.length)return [];
 var top=scored[0].score;
 return scored.filter(function(x){return x.score>=top-2}).slice(0,5).map(function(x){return x.r});
}
/* Follow-up refinements keep the previous search as context:
   "only in Bopal", "cheaper ones", "show preschools instead", "show more"… */
function isRefinement(q){
 return /^(only|just|now|and|also|what about|how about|show|cheaper|better|more|remove|clear|without|instead|sort|nearest|closest)\b/.test(q)
  ||/\binstead\b|\bonly\b|cheaper|better rated|show more|remove (the )?(fee|budget|board|area|rating)/.test(q);
}
function resolveCriteria(raw){
 var q=canonical(norm(raw));
 if(/^(start over|clear|reset|new search|forget that)\b/.test(q)){
  lastCriteria=null;
  var rest=q.replace(/^(start over|clear|reset|new search|forget that)\b/,'').trim();
  return rest?parseQuery(rest):null;
 }
 if(lastCriteria&&isRefinement(q)){
  var c=cloneCriteria(lastCriteria),d=parseQuery(raw),ex=d._explicit;
  c.raw=raw;c.refined=true;
  if(/show more|more results|next/.test(q)){c.offset=(c.offset||0)+5;return c}
  c.offset=0;
  if(/remove (the )?(fee|budget)|no fee limit|any budget|without (a )?fee limit/.test(q)){
   c.feeMax=null;c.feeMin=null;c.feeKnownOnly=false;
   if(c.sort==='fee')c.sort=null;
   c.concepts=c.concepts.filter(function(x){return x!=='affordable'})}
  if(/remove (the )?board|any board|all boards/.test(q)){c.boards=[];c.excludeBoards=[]}
  if(/remove (the )?area|all areas|anywhere|whole ahmedabad|across ahmedabad/.test(q)){
   c.area=null;c.nearArea=null;c.nearMe=false;c.zone=null}
  if(/remove (the )?rating|any rating/.test(q))c.ratingMin=null;
  if(/cheaper|lower fees?|less expensive|more affordable/.test(q)){
   c.sort='fee';c.feeKnownOnly=true;
   if(c.feeMax!=null)c.feeMax=Math.round(c.feeMax*0.8);
   if(c.concepts.indexOf('affordable')<0)c.concepts.push('affordable')}
  if(/better rated|higher rated|top rated/.test(q)){c.sort='rating';
   if(c.ratingMin!=null)c.ratingMin=Math.min(4.9,c.ratingMin+0.2)}
  if(/preschools? instead|show preschools/.test(q)){
   c.kind='preschools';c.boards=[];c.levelGrade=null;c.stream=null}
  else if(/schools? instead|show schools/.test(q)&&!/preschool/.test(q)){
   c.kind='schools';c.daycare=false;c.programme=null;c.chain=null}
  else if(ex.kind&&d.kindExplicit&&/instead|only|show/.test(q))c.kind=d.kind;
  if(ex.boards&&d.boards.length){c.boards=d.boards;c.excludeBoards=d.excludeBoards}
  else if(d.excludeBoards.length)c.excludeBoards=d.excludeBoards;
  if(ex.area&&d.area){c.area=d.area;c.areaCorrectedFrom=d.areaCorrectedFrom;
   c.nearArea=d.nearArea;c.radiusKm=d.radiusKm;c.zone=null}
  if(ex.zone&&d.zone)c.zone=d.zone;
  if(ex.fee&&(d.feeMax!=null||d.feeMin!=null)){
   c.feeMax=d.feeMax;c.feeMin=d.feeMin;c.feeKnownOnly=d.feeKnownOnly}
  if(ex.rating&&d.ratingMin!=null)c.ratingMin=d.ratingMin;
  if(ex.medium){c.medium=d.medium;c.excludeMedium=d.excludeMedium}
  if(ex.gender&&d.gender)c.gender=d.gender;
  if(ex.pedagogy&&d.pedagogy)c.pedagogy=d.pedagogy;
  if(d.unique){c.unique=true;c.mainstream=false}
  if(d.mainstream){c.mainstream=true;c.unique=false}
  if(d.daycare)c.daycare=true;
  if(d.excludeDaycare){c.daycare=false;c.excludeDaycare=true}
  if(d.transport)c.transport=true;
  if(d.boarding)c.boarding=true;
  if(d.programme)c.programme=d.programme;
  if(d.chain)c.chain=d.chain;
  if(d.facilities.length)c.facilities=d.facilities;
  if(d.stream)c.stream=d.stream;
  if(d.levelGrade!=null)c.levelGrade=d.levelGrade;
  if(d.nearMe){c.nearMe=true;c.nearArea=null;c.area=null;c.radiusKm=d.radiusKm}
  d.concepts.forEach(function(x){if(c.concepts.indexOf(x)<0)c.concepts.push(x)});
  if(d.sort&&!/cheaper|better rated/.test(q))c.sort=d.sort;
  c.unsupported=d.unsupported;
  c.hasCriteria=true;
  return c;
 }
 return parseQuery(raw);
}
function rankNote(c,res){
 var bits=[];
 if(c.concepts.length)
  bits.push('Ranked by smart-search profile match for “'+c.concepts.join('”, “')
   +'” — words each profile actually uses, expanded with synonyms — then rating and fee.');
 else if(c.sort==='fee')bits.push('Ranked by lowest published fee first.');
 else if(c.sort==='fee-desc')bits.push('Ranked by highest published fee first, as a premium proxy — price alone does not prove quality.');
 else if(c.sort==='rating'||c.sort==='best')
  bits.push('Ranked by Google rating, with review count as a tiebreak. Unrated schools sit below rated ones; a rating is not a quality verdict.');
 else if(c.sort==='distance'&&res.centre)
  bits.push('Ranked by straight-line distance from '+(c.nearMe?'your location':titleCase(c.nearArea||'the area centre'))+'.');
 else if(res.centre)
  bits.push('Distances are straight-line from '+(c.nearMe?'your location':'the centre of '+titleCase(c.nearArea||''))+'.');
 else bits.push('Shown highest Google rating first; unrated entries follow.');
 return '<p class="pms-note">'+esc(bits.join(' '))+'</p>';
}
function answerHTML(raw){
 var q=canonical(norm(raw));
 if(/^(hi|hello|hey|namaste)\b/.test(q)&&q.length<24)
  return botMsg('<p>Hello! Tell me what you are looking for — board, area, budget, or the feel of the school (“holistic, low-pressure”, “strict and disciplined”) — and I will search the 412 schools (Ahmedabad, Surat, Pune) and 298 preschools for you.</p>'+suggBtns(EXAMPLES));
 if(/report|correction|correct (the|this)|add (a |my )?(school|preschool)|wrong (info|information|fee|number)/.test(q))
  return botMsg('<p>That belongs in <b>Help / Report</b> — tap the tab above and I will take your email, then the correction or the school you want added.</p>'
   +'<div class="pms-sugg"><button type="button" data-goto="help">Open Help / Report</button></div>');
 var c=resolveCriteria(raw);
 if(!c){lastCriteria=null;
  return botMsg('<p>Fresh start. What are you looking for?</p>'+suggBtns(EXAMPLES))}
 if(/which board|best board|board (is|for)|neet|jee|foreign|abroad|homeschool/.test(q)&&!c.area&&c.feeMax==null&&!c.concepts.length)
  return botMsg('<p>That is a board-choice question rather than a school search. <b>Choose Board</b> compares GSEB, CBSE, CISCE, Cambridge, IB and NIOS on fees, NEET/JEE fit and studying abroad after Class 12 — and the 2-minute quiz scores them for your child.</p>'
   +'<div class="pms-sugg"><button type="button" data-goto="board">Open Choose Board</button>'
   +'<button type="button" data-goto="quiz">Take the board quiz</button></div>'
   +'<p class="pms-note">Or ask me to search, for example:</p>'+suggBtns(EXAMPLES.slice(0,3)));
 if(c.nearMe&&(typeof nearPos==='undefined'||!nearPos)){
  if(navigator.geolocation&&!c._geoTried){
   c._geoTried=true;lastCriteria=c;lastQuery=raw;
   setTimeout(function(){
    navigator.geolocation.getCurrentPosition(function(pos){
     nearPos={lat:pos.coords.latitude,lng:pos.coords.longitude};
     body.innerHTML+=answerHTML(raw);askHTML=body.innerHTML;scrollBody();
    },function(){
     body.innerHTML+=botMsg('<p>I could not get your location. Tell me an area instead — for example “CBSE schools near Satellite” — and I will search around it.</p>'+suggBtns(EXAMPLES.slice(0,3)));
     askHTML=body.innerHTML;scrollBody();
    },{timeout:8000});
   },50);
   return botMsg('<p>Asking your browser for your location so I can sort by distance…</p>');
  }
  return botMsg('<p>I do not have your location yet. Tap <b>Near me</b> in search to share it, or tell me an area — “schools near Bopal” — and I will search around that.</p>'+suggBtns(EXAMPLES.slice(0,3)));
 }
 if(!c.hasCriteria){
  var named=nameLookup(raw);
  if(named.length)
   return botMsg('<p>Here is what matches that name. Tap one for fees, admissions and contact.</p>'
    +'<div class="pms-results">'+named.map(function(r){return resultCard(r,null,null)}).join('')+'</div>');
  return botMsg('<p>I could not pick out a board, area, budget, pedagogy or feel from that. Try naming one or two of those, like these:</p>'
   +suggBtns(EXAMPLES));
 }
 /* compare two boards side by side */
 if(/compare|versus|\bvs\b|difference between/.test(q)&&c.boards.length>=2&&c.kind!=='preschools'){
  lastCriteria=c;lastQuery=raw;
  var htmlC='<p>Here is the comparison'+(c.area?' in '+esc(titleCase(c.area)):' across Ahmedabad')+':</p>';
  c.boards.slice(0,3).forEach(function(b){
   var cb=cloneCriteria(c);cb.boards=[b];cb.kind='schools';cb.concepts=[];
   var rb=runCriteria(cb);
   var feesB=rb.list.map(feeOf).filter(function(f){return f!=null}).sort(function(x,y){return x-y});
   var med=feesB.length?feesB[Math.floor(feesB.length/2)]:null;
   htmlC+='<p style="margin-top:10px"><b>'+esc(boardLabel(b))+'</b> — '+rb.list.length
    +' school'+(rb.list.length===1?'':'s')
    +(med!=null?', median published Class 1 fee '+inrFmt(med)+' ('+feesB.length+' published)'
      :', no published Class 1 fees in this set')+'</p>'
    +'<div class="pms-results">'+rb.list.slice(0,3).map(function(r){
      return resultCard(r,cb,rb)}).join('')+'</div>';
  });
  htmlC+='<p class="pms-note">Counts and fees use only what is published or verified here; unpublished fees are left out of the median, not treated as zero. Each fee is the school\'s latest published figure, so fee years differ by school — result cards show the year.</p>'
   +suggBtns(followUps(c,null));
  return botMsg(htmlC);
 }
 lastCriteria=c;lastQuery=raw;
 var res=runCriteria(c);
 var noun=c.kind==='both'?'schools and preschools':c.kind==='preschools'?'preschool':'school';
 var chips='<div class="pms-chips">'+criteriaChips(c).map(function(x){
  return '<span class="pms-chip">'+esc(x)+'</span>'}).join('')+'</div>';
 var preNotes='';
 if(c.refined)preNotes+='<p class="pms-note">Refining your previous search — say “start over” anytime for a fresh one.</p>';
 if(c.areaCorrectedFrom)preNotes+='<p class="pms-note">I read “'+esc(c.areaCorrectedFrom)
  +'” as '+esc(titleCase(c.area))+'.</p>';
 c.unsupported.forEach(function(u){preNotes+='<p class="pms-note">'+esc(u)+'</p>'});
 if(!res.list.length){
  var drops=[['daycare',{daycare:false},'without the daycare condition'],
   ['fee',{feeMax:null,feeMin:null,feeKnownOnly:false},'without the fee condition'],
   ['rating',{ratingMin:null},'without the rating floor'],
   ['pedagogy',{pedagogy:null},'without the pedagogy condition'],
   ['unique',{unique:false},'including mainstream options'],
   ['medium',{medium:null},'across all mediums'],
   ['gender',{gender:null},'without the girls/boys condition'],
   ['facilities',{facilities:[]},'without the facility condition'],
   ['transport',{transport:false},'without the transport condition'],
   ['boarding',{boarding:false},'without the boarding condition'],
   ['concepts',{concepts:[]},'without the profile-match words'],
   ['near',{nearArea:null,nearMe:false,area:null},'across Ahmedabad'],
   ['boards',{boards:[],excludeBoards:[]},'across all boards']];
  var alts=[];
  drops.forEach(function(d){
   var active=d[0]==='boards'?(c.boards.length||c.excludeBoards.length)
    :d[0]==='fee'?(c.feeMax!=null||c.feeMin!=null||c.feeKnownOnly)
    :d[0]==='rating'?c.ratingMin!=null
    :d[0]==='near'?!!(c.nearArea||c.area)
    :d[0]==='concepts'?c.concepts.length
    :d[0]==='facilities'?c.facilities.length
    :!!c[d[0]];
   if(!active)return;
   var c2=cloneCriteria(c);for(var k2 in d[1])c2[k2]=d[1][k2];
   if(d[0]==='fee'&&c2.sort==='fee')c2.sort=null;
   var r2=runCriteria(c2);
   if(r2.list.length)alts.push({label:d[2],c:c2,list:r2.list,res:r2})});
  var html='<p><b>No '+noun+' match all of that together.</b></p>'+chips+preNotes;
  if(res.feeExcluded)
   html+='<p class="pms-note">'+res.feeExcluded+' otherwise-matching '
    +(res.feeExcluded===1?'entry has':'entries have')
    +' no published fee, so a fee condition cannot include '+(res.feeExcluded===1?'it':'them')+'.</p>';
  if(res.unknownExcluded)
   html+='<p class="pms-note">'+res.unknownExcluded+' more match otherwise but that detail is not publicly verified for them, so they are left out rather than guessed.</p>';
  if(alts.length){
   var best=alts[0];
   html+='<p style="margin-top:10px">Closest match — <b>'+best.list.length+' '
    +best.label+'</b>:</p>'
    +'<div class="pms-results">'+best.list.slice(0,5).map(function(r){
      return resultCard(r,best.c,best.res)}).join('')+'</div>'
    +suggBtns(alts.slice(1,4).map(function(a){
      return {label:'Try '+a.label+' ('+a.list.length+')',q:describeQuery(a.c)}}));
  }else html+='<p style="margin-top:10px">Try a wider area or fewer conditions:</p>'+suggBtns(EXAMPLES);
  return botMsg(html);
 }
 var offset=c.offset||0;
 if(offset>=res.list.length)offset=0;
 var top=res.list.slice(offset,offset+5);
 var semanticOnly=c.concepts.length&&!hasHardFilters(c);
 var html2='<p>'+(semanticOnly
   ?'Here are the <b>closest profile matches</b> ('+res.list.length+' strong matches)'
   :'I found <b>'+res.list.length+' '+noun+(res.list.length===1?'':'s')+'</b> matching that')
  +(res.list.length>5?'. Showing '+(offset+1)+'–'+(offset+top.length)+' of '+res.list.length:'')
  +'.</p>'+chips+preNotes+rankNote(c,res);
 if(c.boards.length&&c.kind==='preschools')
  html2+='<p class="pms-note">Preschools do not run a board themselves, so I searched preschools and left the board for Class 1.</p>';
 if(c.gender&&c.kind==='preschools')
  html2+='<p class="pms-note">Preschool profiles do not list girls/boys intake separately, so I did not filter preschools on that.</p>';
 if((c.feeMax!=null||c.feeKnownOnly)&&res.feeExcluded)
  html2+='<p class="pms-note">Counted only entries with a published fee'
   +(c.feeMax!=null?' within your budget':'')+' — '+res.feeExcluded
   +' more match otherwise but publish no fee, so “affordable” cannot be claimed for them.</p>';
 if(res.feeMostlyUnknown)
  html2+='<p class="pms-note">Preschool fees are mostly not publicly verified, so I have not hidden the unpublished ones — published fees are shown where we have them, and “affordable” cannot be confirmed for the rest. Ask each preschool for its fee in writing.</p>';
 if(c.ratingMin!=null&&res.ratingExcluded)
  html2+='<p class="pms-note">'+res.ratingExcluded+' more match otherwise but have no Google rating, so they are left out.</p>';
 if(res.unknownExcluded&&(c.medium||c.gender||c.transport||c.boarding))
  html2+='<p class="pms-note">'+res.unknownExcluded+' more match otherwise but that detail is not publicly verified for them, so they are left out rather than guessed.</p>';
 if(c.facilities.length)
  html2+='<p class="pms-note">Facility matches come from profile text mentioning it; a school not listed may still have it — confirm on a visit.</p>';
 if(res.centre&&res.nearExcluded)
  html2+='<p class="pms-note">'+res.nearExcluded+' entries are farther than ~'+(c.radiusKm||6)
   +' km or have no map pin yet, so they are left out.</p>';
 html2+='<div class="pms-results">'+top.map(function(r){
   return resultCard(r,c,res)}).join('')+'</div>'+suggBtns(followUps(c,res.list.length));
 return botMsg(html2);
}

/* ---------------- Help / Report flow ---------------- */
var help={step:1,email:'',type:null,fields:{},sent:false,recordId:null,createdAt:null,saved:false,saving:false,saveState:'',saveError:''};
var HELP_TYPES={
 correction:{label:'School info edit / correction',sub:'A fee, phone number, board, address or anything else that is wrong or missing.'},
 request:{label:'Request a school',sub:'A school or preschool that should be on PinMySchool but is not.'},
 suggestion:{label:'Help / suggestion',sub:'A question, an issue with the site, or an idea to make it better.'}};
function helpTranscript(){
 var h=botMsg('<p>Hi! I can take a correction, a request to add a school, or any help or suggestion.</p>'
  +'<p>First, what is your <b>email address</b>? It is how we reply, and it goes in the message you send.</p>');
 if(help.step>1)h+=userMsg(help.email);
 if(help.step>2&&help.type){
  h+=botMsg('<p>Thanks. What would you like to report?</p>')+userMsg(HELP_TYPES[help.type].label);
 }
 if(help.step===3){
  var ask={correction:'<p>Which school or preschool is it, what needs correcting, and what is the correct information? A source link helps us verify it faster.</p>',
   request:'<p>Tell me about the school you want added — its name and area are enough to start.</p>',
   suggestion:'<p>Go ahead — what do you need help with, or what should we improve?</p>'}[help.type];
  if(help.type==='correction'&&typeof currentSchool!=='undefined'&&currentSchool)
   ask+='<p class="pms-note">You are viewing '+esc(currentSchool.school_name)+' ('+esc(currentSchool.area)
    +'), so I have filled that in — change it if you meant another one.</p>';
  h+=botMsg(ask);
 }
 if(help.step>=4){
  ensureReportIdentity();
  var endpointOn=window.PMSReports&&PMSReports.isEndpoint();
  if(help.saveState==='remote')
   h+=botMsg('<p><b>Saved — thank you.</b> Your report was saved as a JSON record '
    +'for the PinMySchool team. We will reply to '+esc(help.email)+'.</p>');
  else if(help.saveState==='local')
   h+=botMsg('<p><b>Saved as JSON in this browser only.</b> No reports inbox is '
    +'connected to this site yet, so it has <b>not</b> reached the PinMySchool team. '
    +'Please also open your email app below and press Send there'
    +(PINMYSCHOOL_HELP_EMAIL?' to '+esc(PINMYSCHOOL_HELP_EMAIL):'')+'.</p>');
  else if(help.saveState==='error')
   h+=botMsg('<p><b>We could not reach the reports inbox</b>'
    +(help.saveError?' ('+esc(help.saveError)+')':'')
    +', so a JSON backup was saved in this browser. Please also send it by email below '
    +'so the PinMySchool team receives it.</p>');
  else if(endpointOn)
   h+=botMsg('<p>Here is your report. Check it, then tap <b>Submit report</b> — '
    +'it is saved as a JSON record for the PinMySchool team. '
    +'Sending it by email as well is optional.</p>');
  else
   h+=botMsg('<p>Here is your report. Check it, then tap <b>Submit report</b> to save it '
    +'as a JSON record in this browser. No reports inbox is connected to this site yet, '
    +'so please also send it from your email app for the PinMySchool team to receive it.</p>');
  h+='<div class="pms-review">'+esc(helpBodyText())+'</div>';
  if(help.sent)h+=botMsg('<p><b>Your email app should have opened</b> with this message ready. '
   +'Press Send there and we will reply to '+esc(help.email)+'.</p>'
   +'<p class="pms-note">If it did not open, use Copy message and paste it into any email'
   +(PINMYSCHOOL_HELP_EMAIL?' to '+esc(PINMYSCHOOL_HELP_EMAIL):'')+'.</p>');
 }
 return h;
}
function helpSubject(){
 if(help.type==='correction')return '[PinMySchool] Correction: '+(help.fields.school||'school info');
 if(help.type==='request')return '[PinMySchool] Request a school: '+(help.fields.school||'new school');
 return '[PinMySchool] Help / suggestion';
}
function helpBodyText(){
 var f=help.fields,lines=[];
 lines.push(HELP_TYPES[help.type]?HELP_TYPES[help.type].label:'Help / Report');
 lines.push('From: '+help.email);lines.push('');
 if(help.type==='correction'){
  lines.push('School / preschool: '+(f.school||''));
  lines.push('What needs correcting: '+(f.field||''));
  lines.push('Correct information: '+(f.info||''));
  if(f.source)lines.push('Source link: '+f.source);
 }else if(help.type==='request'){
  lines.push('School / preschool name: '+(f.school||''));
  lines.push('Area: '+(f.area||''));
  if(f.board)lines.push('Board / type: '+f.board);
  if(f.link)lines.push('Website or link: '+f.link);
  if(f.note)lines.push('Note: '+f.note);
 }else lines.push(f.message||'');
 if(typeof currentSchool!=='undefined'&&currentSchool)
  lines.push('','Page being viewed: '+currentSchool.school_name+' ('+currentSchool.area+')');
 if(help.recordId)lines.push('','Report ID: '+help.recordId);
 lines.push('','Sent from the PinMySchool Help chat.');
 return lines.join('\n');
}
function ensureReportIdentity(){
 if(!help.recordId&&window.PMSReports)help.recordId=PMSReports.makeId();
 if(!help.createdAt)help.createdAt=new Date().toISOString();
}
function buildReportRecord(){
 ensureReportIdentity();
 var f=help.fields,details={};
 if(help.type==='correction')
  details={field:f.field||'',info:f.info||'',source:f.source||''};
 else if(help.type==='request')
  details={area:f.area||'',board:f.board||'',link:f.link||'',note:f.note||''};
 else details={message:f.message||''};
 if(typeof currentSchool!=='undefined'&&currentSchool)
  details.page_viewed=currentSchool.school_name+' ('+currentSchool.area+')';
 details.summary=helpBodyText();
 return {
  id:help.recordId,
  created_at:help.createdAt,
  email:help.email,
  category:help.type||'suggestion',
  school:f.school||((typeof currentSchool!=='undefined'&&currentSchool)
   ?currentSchool.school_name+' — '+currentSchool.area:''),
  details:details,
  source:'help-chat',
  status:'new'
 };
}
function submitHelpReport(quiet){
 if(!window.PMSReports||help.saving||help.saved)return Promise.resolve(null);
 var isUpdate=!!help.everSaved;
 help.saving=true;
 if(!quiet)renderHelp();
 return PMSReports.submit(buildReportRecord(),isUpdate).then(function(result){
  help.saving=false;
  if(result&&result.record){
   help.recordId=result.record.id;
   help.createdAt=result.record.created_at;
  }
  if(result&&result.ok){
   help.saved=true;help.everSaved=true;
   help.saveState=result.mode==='endpoint'?'remote':'local';help.saveError='';
  }else{
   /* JSON backup is in this browser; email is the delivery path now. */
   help.saved=true;help.everSaved=true;
   help.saveState='error';help.saveError=(result&&result.error)||'';
  }
  if(!quiet)renderHelp();
  return result;
 });
}
function fieldHTML(id,label,inner,err){
 return '<label for="'+id+'">'+label+inner
  +(err?'<span class="pms-err" role="alert">'+esc(err)+'</span>':'')+'</label>';
}
function renderHelpFoot(errs){
 errs=errs||{};
 if(help.step===1){
  foot.innerHTML='<form class="pms-form" id="pms-help-form" novalidate>'
   +'<div class="pms-form-scroll"><p class="pms-step" style="margin:0">Step 1 of 4 · Your email</p>'
   +fieldHTML('pms-email','Email address',
     '<input id="pms-email" type="email" autocomplete="email" inputmode="email" placeholder="you@example.com" value="'+esc(help.email)+'">',errs.email)
   +'</div><div class="pms-actions pms-actions-sticky"><button type="submit" class="qbtn">Continue →</button></div></form>';
  $('pms-help-form').addEventListener('submit',function(e){e.preventDefault();
   var v=$('pms-email').value.trim();
   if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)){help.email=v;renderHelp({email:'That email address does not look complete — check it and try again.'});return}
   help.email=v;help.step=2;renderHelp()});
  setTimeout(function(){var el=$('pms-email');if(el)el.focus()},60);
 }else if(help.step===2){
  foot.innerHTML='<div class="pms-form-scroll"><p class="pms-step" style="margin:0">Step 2 of 4 · What would you like to report?</p><div class="pms-opts">'
   +Object.keys(HELP_TYPES).map(function(k){
     return '<button type="button" class="pms-opt" data-help-type="'+k+'">'
      +'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
      +'<span><b>'+HELP_TYPES[k].label+'</b><span>'+HELP_TYPES[k].sub+'</span></span></button>'}).join('')
   +'</div></div><div class="pms-actions pms-actions-sticky"><button type="button" class="qbtn ghost2" id="pms-help-back">← Change email</button></div>';
  Array.prototype.forEach.call(foot.querySelectorAll('[data-help-type]'),function(el){
   el.addEventListener('click',function(){
    help.type=el.dataset.helpType;help.step=3;
    if(help.type==='correction'&&!help.fields.school
     &&typeof currentSchool!=='undefined'&&currentSchool)
     help.fields.school=currentSchool.school_name+' — '+currentSchool.area;
    renderHelp()})});
  $('pms-help-back').addEventListener('click',function(){help.step=1;renderHelp()});
 }else if(help.step===3){
  var f=help.fields,inner='';
  if(help.type==='correction'){
   inner=fieldHTML('pms-f-school','School or preschool name',
     '<input id="pms-f-school" list="pms-schools-list" autocomplete="off" placeholder="Start typing to search 412 schools + 298 preschools" value="'+esc(f.school||'')+'">'
     +'<datalist id="pms-schools-list"></datalist>',errs.school)
    +fieldHTML('pms-f-field','What needs correcting?',
     '<select id="pms-f-field">'+['Fees','Board / affiliation','Phone / email / contact',
       'Address / map pin','Admissions / age criteria','Pedagogy / programmes','Google rating',
       'Website / Instagram','Timings / daycare','Something else'].map(function(o){
       return '<option'+(f.field===o?' selected':'')+'>'+o+'</option>'}).join('')+'</select>')
    +fieldHTML('pms-f-info','Correct information',
     '<textarea id="pms-f-info" placeholder="What should it say instead?">'+esc(f.info||'')+'</textarea>',errs.info)
    +fieldHTML('pms-f-source','Source link (optional)',
     '<input id="pms-f-source" type="url" inputmode="url" placeholder="https://…" value="'+esc(f.source||'')+'">',errs.source);
  }else if(help.type==='request'){
   inner=fieldHTML('pms-f-school','School or preschool name',
     '<input id="pms-f-school" autocomplete="off" placeholder="e.g. Sunrise Public School" value="'+esc(f.school||'')+'">',errs.school)
    +fieldHTML('pms-f-area','Area',
     '<input id="pms-f-area" autocomplete="off" placeholder="e.g. Shela, Bopal" value="'+esc(f.area||'')+'">',errs.area)
    +fieldHTML('pms-f-board','Board / type (optional)',
     '<select id="pms-f-board">'+['Not sure','Preschool','CBSE','ICSE / CISCE','GSEB / State',
       'Cambridge','IB','NIOS'].map(function(o){
       return '<option'+(f.board===o?' selected':'')+'>'+o+'</option>'}).join('')+'</select>')
    +fieldHTML('pms-f-link','Website or link (optional)',
     '<input id="pms-f-link" type="url" inputmode="url" placeholder="https://…" value="'+esc(f.link||'')+'">',errs.link)
    +fieldHTML('pms-f-note','Anything else? (optional)',
     '<textarea id="pms-f-note" placeholder="Fees, phone, why it should be listed…">'+esc(f.note||'')+'</textarea>');
  }else{
   inner=fieldHTML('pms-f-message','Your message',
     '<textarea id="pms-f-message" placeholder="What do you need help with, or what should we improve?">'+esc(f.message||'')+'</textarea>',errs.message);
  }
  foot.innerHTML='<form class="pms-form" id="pms-help-form" novalidate>'
   +'<div class="pms-form-scroll"><p class="pms-step" style="margin:0">Step 3 of 4 · '+esc(HELP_TYPES[help.type].label)+'</p>'+inner
   +'</div><div class="pms-actions pms-actions-sticky"><button type="button" class="qbtn ghost2" id="pms-help-back">← Back</button>'
   +'<button type="submit" class="qbtn" id="pms-help-submit">Review &amp; submit →</button></div></form>';
  var dl=$('pms-schools-list');
  if(dl)dl.innerHTML=DATA.concat(PRE).map(function(r){
   return '<option value="'+esc(r.school_name+' — '+r.area)+'">'}).join('');
  $('pms-help-back').addEventListener('click',function(){saveHelpFields();help.step=2;renderHelp()});
  $('pms-help-form').addEventListener('submit',function(e){e.preventDefault();saveHelpFields();
   var er={},ff=help.fields;
   if(help.type==='correction'){
    if(!ff.school)er.school='Which school or preschool is this about?';
    if(!ff.info)er.info='Tell us the correct information.';
    if(ff.source&&!/^https?:\/\/\S+\.\S+/.test(ff.source))er.source='That link does not look complete — it should start with https://';
   }else if(help.type==='request'){
    if(!ff.school)er.school='What is the school called?';
    if(!ff.area)er.area='Which area is it in?';
    if(ff.link&&!/^https?:\/\/\S+\.\S+/.test(ff.link))er.link='That link does not look complete — it should start with https://';
   }else if(!ff.message)er.message='Write your message first.';
   if(Object.keys(er).length){renderHelp(er);return}
   help.step=4;help.sent=false;ensureReportIdentity();renderHelp()});
  setTimeout(function(){var el=foot.querySelector('input,textarea');if(el)el.focus()},60);
 }else{
  var mailto='mailto:'+encodeURIComponent(PINMYSCHOOL_HELP_EMAIL)
   +'?subject='+encodeURIComponent(helpSubject())
   +'&body='+encodeURIComponent(helpBodyText());
  ensureReportIdentity();
  foot.innerHTML='<div class="pms-form-scroll"><p class="pms-step" style="margin:0">Step 4 of 4 · Review and submit'
   +(PINMYSCHOOL_HELP_EMAIL?' · Email copy to: '+esc(PINMYSCHOOL_HELP_EMAIL):'')+'</p></div>'
   +'<div class="pms-actions-sticky"><div class="pms-actions">'
   +'<button type="button" class="qbtn" id="pms-help-save"'
   +((help.saving||help.saved)?' disabled':'')+'>'
   +(help.saving?'Saving…':help.saved?'Saved ✓':'Submit report')+'</button>'
   +'<a class="qbtn ghost2" id="pms-mailto" href="'+mailto+'" aria-label="Open email app to send" style="display:inline-flex;align-items:center;justify-content:center;text-decoration:none">Send by email</a></div>'
   +'<div class="pms-actions" style="margin-top:9px">'
   +'<button type="button" class="qbtn ghost2" id="pms-copy" aria-label="Copy message">Copy</button>'
   +'<button type="button" class="qbtn ghost2" id="pms-help-back">← Edit</button>'
   +((help.sent||help.saved)?'<button type="button" class="qbtn ghost2" id="pms-help-again" aria-label="Start another report">Another</button>'
              +'<button type="button" class="qbtn" id="pms-help-done">Done</button>':'')
   +'</div><p class="pms-step" id="pms-copy-note" role="status" style="margin:10px 0 0"></p></div>';
  $('pms-help-save').addEventListener('click',function(){submitHelpReport(false)});
  $('pms-mailto').addEventListener('click',function(){
   /* Sending by email counts as submitting: save the JSON record too,
      quietly so the mailto navigation is not disturbed. */
   submitHelpReport(true);
   setTimeout(function(){help.sent=true;renderHelp()},350)});
  $('pms-copy').addEventListener('click',function(){
   var text=helpSubject()+'\n\n'+helpBodyText(),note=$('pms-copy-note');
   function done(){note.textContent='Copied — paste it into any email to send it.'}
   if(navigator.clipboard&&navigator.clipboard.writeText)
    navigator.clipboard.writeText(text).then(done,function(){fallback()});
   else fallback();
   function fallback(){var ta=document.createElement('textarea');ta.value=text;
    ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);
    ta.select();try{document.execCommand('copy');done()}
    catch(e){note.textContent='Copy did not work here — the message above can be selected and copied manually.'}
    document.body.removeChild(ta)}});
  $('pms-help-back').addEventListener('click',function(){help.step=3;help.sent=false;help.saved=false;help.saveState='';help.saveError='';renderHelp()});
  var again=$('pms-help-again'),doneBtn=$('pms-help-done');
  if(again)again.addEventListener('click',function(){
   help={step:2,email:help.email,type:null,fields:{},sent:false,recordId:null,createdAt:null,saved:false,saving:false,saveState:'',saveError:'',everSaved:false};renderHelp()});
  if(doneBtn)doneBtn.addEventListener('click',closeChat);
 }
}
function saveHelpFields(){
 var map={school:'pms-f-school',field:'pms-f-field',info:'pms-f-info',source:'pms-f-source',
  area:'pms-f-area',board:'pms-f-board',link:'pms-f-link',note:'pms-f-note',message:'pms-f-message'};
 Object.keys(map).forEach(function(k){var el=$(map[k]);if(el)help.fields[k]=el.value.trim()});
}
function renderHelp(errs){
 body.innerHTML=helpTranscript();helpHTML=body.innerHTML;
 renderHelpFoot(errs);scrollBody();
}

/* ---------------- Ask rendering ---------------- */
function renderAskFoot(){
 foot.innerHTML='<form class="pms-composer" id="pms-ask-form">'
  +'<textarea id="pms-ask-input" rows="1" placeholder="e.g. CBSE in Bopal under ₹1 lakh" aria-label="Ask in plain English"></textarea>'
  +'<button type="submit" class="pms-send" aria-label="Send question">'
  +'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button></form>';
 var input=$('pms-ask-input');
 input.addEventListener('keydown',function(e){
  if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('pms-ask-form').requestSubmit
   ?$('pms-ask-form').requestSubmit():askQuery(input.value)}});
 $('pms-ask-form').addEventListener('submit',function(e){e.preventDefault();
  var v=input.value.trim();if(!v)return;input.value='';askQuery(v)});
}
function askQuery(q){
 q=String(q||'').trim();if(!q)return;
 if(mode!=='ask')setMode('ask');
 body.innerHTML+=userMsg(q)+answerHTML(q);
 askHTML=body.innerHTML;
 var msgs=body.querySelectorAll('.pms-msg.user'),last=msgs[msgs.length-1];
 if(last)body.scrollTop+=last.getBoundingClientRect().top-body.getBoundingClientRect().top-14;
 else scrollBody();
 var input=$('pms-ask-input');if(input)input.focus();
}
function startAsk(){
 askStarted=true;
 body.innerHTML=botMsg('<p>Ask me in plain English and I will search for you — no filters to set. '
  +'Mention a <b>board</b>, an <b>area</b>, a <b>budget</b>, or the <b>feel</b> you want — “holistic and low-pressure”, “strict and disciplined”, “creative”. '
  +'This is smart search over the 412 school and 298 preschool profiles: it matches your words against what each profile actually says, and applies hard filters for board, area and fees. '
  +'Then refine me — “only in Bopal”, “cheaper ones”, “show preschools instead”.</p>'
  +suggBtns(EXAMPLES));
 askHTML=body.innerHTML;
}

/* ---------------- panel shell ---------------- */
function setMode(next){
 if(mode==='ask'&&askStarted)askHTML=body.innerHTML;
 if(mode==='help'&&helpStarted)helpHTML=body.innerHTML;
 mode=next;
 $('pms-tab-ask').setAttribute('aria-selected',mode==='ask'?'true':'false');
 $('pms-tab-help').setAttribute('aria-selected',mode==='help'?'true':'false');
 $('pms-title').textContent=mode==='ask'?'Ask PinMySchool':'Help / Report';
 $('pms-sub').textContent=mode==='ask'
  ?'Smart search in plain English — 412 schools and 298 preschools, no filters to touch.'
  :'Correct school info, request a school, or ask for help.';
 if(mode==='ask'){
  if(!askStarted)startAsk();else body.innerHTML=askHTML;
  renderAskFoot();
  setTimeout(function(){var el=$('pms-ask-input');if(el)el.focus()},60);
 }else{
  helpStarted=true;renderHelp();
 }
 scrollBody();
}
function openChat(next,query){
 lastFocus=document.activeElement;
 chat.hidden=false;document.body.style.overflow='hidden';
 fitPanel();
 setMode(next==='help'?'help':'ask');
 if(query)askQuery(query);
}
function closeChat(){
 if(mode==='ask')askHTML=body.innerHTML;else helpHTML=body.innerHTML;
 chat.hidden=true;document.body.style.overflow='';fitPanel();
 if(lastFocus&&lastFocus.focus)lastFocus.focus();
}
var panelEl=chat.querySelector('.pms-panel');
function fitPanel(){
 if(!panelEl)return;
 if(chat.hidden||window.innerWidth>900||!window.visualViewport){
  panelEl.style.height='';panelEl.style.top='';panelEl.style.bottom='';return}
 var vv=window.visualViewport;
 panelEl.style.top=vv.offsetTop+'px';panelEl.style.bottom='auto';
 panelEl.style.height=vv.height+'px';
}
if(window.visualViewport){
 window.visualViewport.addEventListener('resize',fitPanel);
 window.visualViewport.addEventListener('scroll',fitPanel);
}
window.addEventListener('resize',fitPanel);
foot.addEventListener('focusin',function(e){
 var el=e.target;
 setTimeout(function(){fitPanel();
  if(el&&el.scrollIntoView)el.scrollIntoView({block:'nearest'})},80)});
$('pms-tab-ask').addEventListener('click',function(){setMode('ask')});
$('pms-tab-help').addEventListener('click',function(){setMode('help')});
$('pms-close').addEventListener('click',closeChat);
$('pms-scrim').addEventListener('click',closeChat);
document.addEventListener('keydown',function(e){
 if(e.key==='Escape'&&!chat.hidden)closeChat()});
Array.prototype.forEach.call(document.querySelectorAll('[data-open-chat]'),function(el){
 el.addEventListener('click',function(){openChat(el.dataset.openChat)})});
body.addEventListener('click',function(e){
 var t=e.target.closest?e.target.closest('[data-result],[data-sugg],[data-goto]'):null;
 if(!t)return;
 if(t.dataset.result){var r=resultReg[t.dataset.result];
  if(r){closeChat();openSchool(r)}}
 else if(t.dataset.sugg)askQuery(t.dataset.sugg);
 else if(t.dataset.goto==='help')setMode('help');
 else if(t.dataset.goto==='board'){closeChat();var b=$('bn-board')||$('tab-board');if(b)b.click()}
 else if(t.dataset.goto==='quiz'){closeChat();var qb=$('bn-quiz')||$('tab-quiz');if(qb)qb.click()}
});

/* Plain-English questions typed into the normal search bars open Ask instead
   of failing as a literal text filter. Simple searches (a name, an area) are
   left exactly as they were. */
function looksLikeQuestion(q){
 var s=norm(q);
 if(!s||s.split(' ').length<3)return false;
 if(/which board|best board|neet|jee/.test(s))return true;
 if(/(under|below|less than|up to|within) ₹? ?[\d]/.test(s))return true;
 if(/rated above|rating above|above [0-5]\.\d|top rated|best rated/.test(s))return true;
 if(/unique pedagogy|montessori|reggio|waldorf/.test(s)&&/school|preschool|near|in /.test(s))return true;
 if(/holistic|low pressure|strict|disciplined|creative|nature based|affordable|cheap|premium|english medium|gujarati medium|girls only|boys only|for my (son|daughter)|not (cbse|icse|gseb)|best schools?|top rated|nursery admission/.test(s))return true;
 if(/day ?care/.test(s)&&/preschool|near|in /.test(s))return true;
 if(/\b(cbse|icse|cisce|gseb|cambridge|ib)\b/.test(s)&&/\b(in|near|under|below)\b/.test(s))return true;
 if(/^(show|find|list|give me|i want|looking for)\b/.test(s))return true;
 if(/(schools|preschools) (in|near)\b/.test(s))return true;
 return false;
}
['hubsearch','topsearch','mhomeform','msearchform'].forEach(function(id){
 var form=$(id);if(!form)return;
 form.addEventListener('submit',function(e){
  var input=form.querySelector('input[type="search"]');
  var q=input?input.value.trim():'';
  if(!looksLikeQuestion(q))return;
  e.preventDefault();e.stopPropagation();
  if(id==='msearchform'){input.value='';var mq=$('mqclear');if(mq)mq.hidden=true;
   if($('q'))$('q').value='';if($('preq'))$('preq').value='';
   if(typeof applyFilters==='function')applyFilters();
   if(typeof renderActiveChips==='function')renderActiveChips()}
  openChat('ask',q);
 },true);
});
window.PinMySchoolChat={open:openChat,close:closeChat,parse:parseQuery,ask:askQuery,
 resolve:resolveCriteria,
 run:function(q){var c=resolveCriteria(q);return c?runCriteria(c):null}};
})();


/* =====================================================================
   PinMySchool privacy-light analytics (static site, no backend)
   ---------------------------------------------------------------------
   Counters only, via the existing CountAPI service
   (countapi.mileshilliard.com). No names, emails, precise location or
   per-person records go into the counters: every metric is an aggregate
   integer counter namespaced "pinmyschool-*". Help / Report submissions
   are separate JSON records (see window.PMSReports above) and are listed
   for triage in Insights > Reports.
   Geography: one IP-based city/region lookup per browser (ipwho.is,
   falling back to geojs / ipapi.co); only the resulting Gujarat
   district (or "outside Gujarat" / "unknown") counter is incremented.
   The IP address itself is never stored by this page.
   Owner dashboard: direct #insights URL only, not linked anywhere.
   The password gate below is a client-side deterrent, NOT server
   security: anyone who knows a counter key can read that public
   counter directly from CountAPI. It keeps casual visitors out of
   the dashboard; it does not make the numbers secret.
   ===================================================================== */
(function(){
'use strict';
/* Owner: replace this SHA-256 hash to change the #insights password.
   Generate one with:  printf %s 'your-password' | sha256sum            */
var INSIGHTS_PASSWORD_HASH='69e62ea6ec1e1e35959c97f5631d02c93286c13410c20895fb8b5118cf644ef0';
var TRACKING_SINCE='29 Dec 2026';
var API='https://countapi.mileshilliard.com/api/v1/';
var PREFIX='pinmyschool-';
var UNIQUE_KEY='pinmyschool-unique-visitors-jugalshah129'; /* pre-existing footer counter */
var host=location.hostname||'';
var isLocal=/^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(host)||/\.local$/.test(host)||location.protocol==='file:'
 ||/^\d+\.\d+\.\d+\.\d+$/.test(host)||!!navigator.webdriver; /* previews, IP hosts, bots/audits */
var onInsights=location.hash==='#insights';
/* Count real visits only: not local previews, not the dashboard itself. */
var COUNTING=!isLocal&&!onInsights&&!!window.fetch;

function slug(s){return String(s==null?'':s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')}
function hash6(s){var h=5381;for(var i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return h.toString(36)}
/* Record ids can be 80 chars; keep counter keys short and collision-safe. */
function recSlug(r){var id=String(r.id||r.school_name||'');return slug(id).slice(0,44)+'-'+hash6(id)}
function recKind(r){return r.isPre?'pre':'sch'}
function viewKey(r){return PREFIX+recKind(r)+'-view-'+recSlug(r)}
function bmKey(r){return PREFIX+recKind(r)+'-bm-'+recSlug(r)}
function outKey(r){return PREFIX+recKind(r)+'-out-'+recSlug(r)}

var hitSeen={};
function hit(key,opts){
 opts=opts||{};
 if(!COUNTING)return Promise.resolve(null);
 var now=Date.now();
 if(opts.dedupeMs&&hitSeen[key]&&now-hitSeen[key]<opts.dedupeMs)return Promise.resolve(null);
 hitSeen[key]=now;
 return fetch(API+'hit/'+encodeURIComponent(key),{keepalive:!!opts.keepalive})
  .then(function(r){return r.ok?r.json():null})
  .then(function(d){var v=d?parseInt(d.value!=null?d.value:d.count,10):NaN;return isFinite(v)?v:null})
  .catch(function(){return null});
}
var getCache={};
function getCount(key,force){
 var c=getCache[key];
 if(c&&!force&&Date.now()-c.t<5*60*1000)return Promise.resolve(c.v);
 if(!window.fetch)return Promise.resolve(null);
 return fetch(API+'get/'+encodeURIComponent(key))
  .then(function(r){if(r.status===404)return{value:0};return r.ok?r.json():null})
  .then(function(d){var v=d?parseInt(d.value!=null?d.value:d.count,10):NaN;
   v=isFinite(v)?v:null;getCache[key]={v:v,t:Date.now()};return v})
  .catch(function(){return null});
}
function getMany(keys,force,onProgress){
 var out={},i=0,done=0,total=keys.length;
 return new Promise(function(resolve){
  if(!total){resolve(out);return}
  function worker(){
   if(i>=total)return;
   var k=keys[i++];
   getCount(k,force).then(function(v){
    out[k]=v;done++;
    if(onProgress)onProgress(done,total);
    if(done>=total)resolve(out);else worker();
   });
  }
  for(var w=0;w<Math.min(12,total);w++)worker();
 });
}
function fmt(n){return n==null?'—':Number(n).toLocaleString('en-IN')}
function escA(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

/* ---------------- visit-level counting ---------------- */
var visitedBefore=false;
try{visitedBefore=window.localStorage.getItem('pms-visited')==='1'}catch(e){}
(function countVisit(){
 var el=document.getElementById('visitor-count');
 if(isLocal||onInsights){
  /* Still show the footer number on previews/dashboard, without counting. */
  if(el)getCount(UNIQUE_KEY).then(function(v){
   if(v!=null){el.textContent=' · '+fmt(v)+(v===1?' visitor':' visitors');el.hidden=false}});
  return;
 }
 if(!COUNTING)return;
 hit(PREFIX+'total-visits');
 /* Unique visitors: count each browser once (existing behaviour). */
 var url=API+(visitedBefore?'get/':'hit/')+UNIQUE_KEY;
 fetch(url).then(function(r){return r.ok?r.json():null}).then(function(d){
  var v=d?parseInt(d.value!=null?d.value:d.count,10):NaN;
  if(!isFinite(v))return;
  getCache[UNIQUE_KEY]={v:v,t:Date.now()};
  if(!visitedBefore){try{window.localStorage.setItem('pms-visited','1')}catch(e){}}
  if(el){el.textContent=' · '+fmt(v)+(v===1?' visitor':' visitors');el.hidden=false}
 }).catch(function(){});
 /* Referrer bucket + device, once per page load. */
 var ref='direct';
 try{
  var rh=document.referrer?new URL(document.referrer).hostname.toLowerCase():'';
  if(/(^|\.)google\./.test(rh))ref='google';
  else if(/whatsapp|wa\.me/.test(rh))ref='whatsapp';
  else if(rh&&rh!==host)ref='other';
 }catch(e){}
 hit(PREFIX+'ref-'+ref);
 var mobile=window.matchMedia('(max-width:900px)').matches||/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent||'');
 hit(PREFIX+'device-'+(mobile?'mobile':'desktop'));
})();

/* ---------------- geography (once per browser) ---------------- */
var DISTRICTS=['Ahmedabad','Amreli','Anand','Aravalli','Banaskantha','Bharuch','Bhavnagar','Botad',
 'Chhota Udaipur','Dahod','Dang','Devbhoomi Dwarka','Gandhinagar','Gir Somnath','Jamnagar','Junagadh',
 'Kheda','Kutch','Mahisagar','Mehsana','Morbi','Narmada','Navsari','Panchmahal','Patan','Porbandar',
 'Rajkot','Sabarkantha','Surat','Surendranagar','Tapi','Vadodara','Valsad'];
var CITY_DISTRICT={
 'ahmedabad':'Ahmedabad','sanand':'Ahmedabad','bavla':'Ahmedabad','dholka':'Ahmedabad','viramgam':'Ahmedabad',
 'gandhinagar':'Gandhinagar','kalol':'Gandhinagar','mansa':'Gandhinagar','dehgam':'Gandhinagar',
 'surat':'Surat','bardoli':'Surat','vadodara':'Vadodara','baroda':'Vadodara','dabhoi':'Vadodara','karjan':'Vadodara',
 'rajkot':'Rajkot','gondal':'Rajkot','jetpur':'Rajkot','dhoraji':'Rajkot',
 'bhavnagar':'Bhavnagar','palitana':'Bhavnagar','mahuva':'Bhavnagar',
 'jamnagar':'Jamnagar','khambhalia':'Devbhoomi Dwarka','dwarka':'Devbhoomi Dwarka','okha':'Devbhoomi Dwarka',
 'junagadh':'Junagadh','keshod':'Junagadh','veraval':'Gir Somnath','somnath':'Gir Somnath','una':'Gir Somnath',
 'anand':'Anand','vallabh vidyanagar':'Anand','borsad':'Anand','petlad':'Anand','khambhat':'Anand',
 'nadiad':'Kheda','kheda':'Kheda','kapadvanj':'Kheda',
 'bharuch':'Bharuch','ankleshwar':'Bharuch','jambusar':'Bharuch',
 'navsari':'Navsari','bilimora':'Navsari','valsad':'Valsad','vapi':'Valsad','pardi':'Valsad','dharampur':'Valsad',
 'mehsana':'Mehsana','visnagar':'Mehsana','kadi':'Mehsana','unjha':'Mehsana',
 'patan':'Patan','siddhpur':'Patan','radhanpur':'Patan',
 'palanpur':'Banaskantha','deesa':'Banaskantha','dhanera':'Banaskantha',
 'himmatnagar':'Sabarkantha','idar':'Sabarkantha','khedbrahma':'Sabarkantha',
 'modasa':'Aravalli','bayad':'Aravalli','dhansura':'Aravalli',
 'godhra':'Panchmahal','halol':'Panchmahal','lunawada':'Mahisagar','santrampur':'Mahisagar',
 'dahod':'Dahod','zalod':'Dahod','chhota udaipur':'Chhota Udaipur','bodeli':'Chhota Udaipur',
 'rajpipla':'Narmada','kevadiya':'Narmada','vyara':'Tapi','songadh':'Tapi','ahwa':'Dang','saputara':'Dang',
 'amreli':'Amreli','savarkundla':'Amreli','botad':'Botad','surendranagar':'Surendranagar','wadhwan':'Surendranagar',
 'morbi':'Morbi','wankaner':'Morbi','porbandar':'Porbandar','bhuj':'Kutch','gandhidham':'Kutch',
 'anjar':'Kutch','mandvi':'Kutch','nakhatrana':'Kutch'};
function geoKeyFor(city,region,country){
 var c=String(city||'').toLowerCase().trim(),r=String(region||'').toLowerCase().trim(),
     co=String(country||'').toLowerCase().trim();
 if(CITY_DISTRICT[c])return PREFIX+'geo-district-'+slug(CITY_DISTRICT[c]);
 for(var i=0;i<DISTRICTS.length;i++)
  if(c===DISTRICTS[i].toLowerCase())return PREFIX+'geo-district-'+slug(DISTRICTS[i]);
 if(r==='gujarat')return PREFIX+'geo-gujarat-unknown-district';
 if(r||co)return PREFIX+'geo-outside-gujarat';
 return PREFIX+'geo-unknown';
}
(function countGeo(){
 if(!COUNTING)return;
 var done=false;
 try{done=window.localStorage.getItem('pms-geo-v1')==='1'}catch(e){}
 if(done)return;
 function finish(key){
  hit(key);
  try{window.localStorage.setItem('pms-geo-v1','1')}catch(e){}
 }
 function tryUrl(url,parse,next){
  fetch(url).then(function(r){return r.ok?r.json():null}).then(function(d){
   var g=d?parse(d):null;
   if(g&&(g.city||g.region||g.country))finish(geoKeyFor(g.city,g.region,g.country));
   else if(next)next();else finish(PREFIX+'geo-unknown');
  }).catch(function(){if(next)next();else finish(PREFIX+'geo-unknown')});
 }
 tryUrl('https://ipwho.is/',function(d){
   return d&&d.success!==false?{city:d.city,region:d.region,country:d.country}:null;
  },function(){
   tryUrl('https://get.geojs.io/v1/ip/geo.json',function(d){
     return d?{city:d.city,region:d.region,country:d.country}:null;
    },function(){
     tryUrl('https://ipapi.co/json/',function(d){
       return d&&!d.error?{city:d.city,region:d.region,country:d.country_name||d.country}:null;
      },null);
    });
  });
})();

/* ---------------- time spent (bucketed, approximate) ---------------- */
var TIME_BUCKETS=[
 {key:'lt10',label:'Under 10 sec',lo:0,hi:10,mid:5},
 {key:'10-30',label:'10–30 sec',lo:10,hi:30,mid:20},
 {key:'30-60',label:'30–60 sec',lo:30,hi:60,mid:45},
 {key:'1-2m',label:'1–2 min',lo:60,hi:120,mid:90},
 {key:'2-5m',label:'2–5 min',lo:120,hi:300,mid:210},
 {key:'5-10m',label:'5–10 min',lo:300,hi:600,mid:450},
 {key:'10-20m',label:'10–20 min',lo:600,hi:1200,mid:900},
 {key:'20m-plus',label:'20 min+',lo:1200,hi:null,mid:1500}];
(function trackTime(){
 if(!COUNTING)return;
 var visibleMs=0,since=document.visibilityState==='visible'?Date.now():null,sent=false;
 function elapsedSec(){
  var ms=visibleMs+(since?Date.now()-since:0);
  return ms/1000;
 }
 function send(){
  if(sent)return;
  var sec=elapsedSec();
  if(sec<2)return; /* accidental bounces tell us nothing */
  sent=true;
  var b=TIME_BUCKETS[TIME_BUCKETS.length-1];
  for(var i=0;i<TIME_BUCKETS.length;i++)
   if(sec>=TIME_BUCKETS[i].lo&&(TIME_BUCKETS[i].hi==null||sec<TIME_BUCKETS[i].hi)){b=TIME_BUCKETS[i];break}
  hit(PREFIX+'time-'+b.key,{keepalive:true});
 }
 document.addEventListener('visibilitychange',function(){
  if(document.visibilityState==='hidden'){
   if(since){visibleMs+=Date.now()-since;since=null}
   if(elapsedSec()>=20)send(); /* likely session end; short tab-switches keep counting */
  }else if(!sent){since=Date.now()}
 });
 window.addEventListener('pagehide',send);
 window.addEventListener('beforeunload',send);
})();

/* ---------------- page / board / quiz hooks ---------------- */
var BOARD_IDS=['gseb','cbse','icse','cambridge','ib','nios'];
var BOARD_LABELS={gseb:'GSEB',cbse:'CBSE',icse:'CISCE (ICSE/ISC)',cambridge:'Cambridge',ib:'IB',nios:'NIOS'};

if(typeof window.openSchool==='function'){
 var _openSchool=window.openSchool,lastViewKey='',lastViewAt=0;
 window.openSchool=function(s,push){
  _openSchool(s,push);
  hideInsights();
  if(!s)return;
  var key=viewKey(s),now=Date.now();
  var page=document.getElementById('schoolpage');
  var meta=page?page.querySelector('.herometa'):null;
  var badge=null;
  if(meta){
   badge=document.createElement('p');
   badge.className='pms-viewcount';
   badge.setAttribute('aria-label','Page views');
   meta.parentNode.insertBefore(badge,meta.nextSibling);
  }
  if(key===lastViewKey&&now-lastViewAt<3000){
   getCount(key).then(function(v){if(badge&&v!=null)badge.textContent=fmt(v)+' page views'});
   return;
  }
  lastViewKey=key;lastViewAt=now;
  if(COUNTING){
   hit(key).then(function(v){if(badge&&v!=null)badge.textContent=fmt(v)+' page views'});
  }else if(badge){
   getCount(key).then(function(v){if(v!=null)badge.textContent=fmt(v)+' page views'});
  }
 };
}
if(typeof window.setTab==='function'){
 var _setTab=window.setTab;
 window.setTab=function(which){
  var bp=document.getElementById('boardpage');
  var wasHidden=!bp||bp.hidden;
  _setTab(which);
  hideInsights();
  if(which==='board'&&wasHidden)hit(PREFIX+'boardpage-views',{dedupeMs:5000});
 };
}
if(typeof window.goBoardProfile==='function'){
 var _goBoardProfile=window.goBoardProfile;
 window.goBoardProfile=function(id){
  _goBoardProfile(id);
  if(BOARD_IDS.indexOf(id)>=0)hit(PREFIX+'board-'+id,{dedupeMs:3000});
 };
}
if(typeof window.goSaved==='function'){
 var _goSaved=window.goSaved;
 window.goSaved=function(push){hideInsights();return _goSaved(push)};
}

/* Quiz: start on first answer, answered-question funnel, completion +
   winning board once per attempt. Restart resets the attempt. */
var quizStarted=false,quizCounted=false,quizAnswered={};
document.addEventListener('click',function(e){
 if(!e.target.closest)return;
 if(e.target.closest('#qrestart')){quizStarted=false;quizCounted=false;quizAnswered={};return}
 var opt=e.target.closest('.qopt');
 if(opt&&typeof window.qStep==='number'){
  var step=window.qStep;
  if(step===0&&!quizStarted){quizStarted=true;hit(PREFIX+'quiz-starts')}
  if(!quizAnswered[step]){quizAnswered[step]=1;hit(PREFIX+'quiz-q-'+(step+1))}
 }
});
if(typeof window.quizResult==='function'){
 var _quizResult=window.quizResult;
 window.quizResult=function(){
  _quizResult();
  if(quizCounted)return;
  quizCounted=true;
  hit(PREFIX+'quiz-completions');
  try{
   var r=window.quizScores();
   var top=Object.keys(r.sc).sort(function(a,b){return r.sc[b]-r.sc[a]})[0];
   if(top)hit(PREFIX+'quiz-result-'+top);
  }catch(e){}
 };
}

/* ---------------- bookmarks + outbound clicks ---------------- */
if(typeof window.toggleSaved==='function'){
 var _toggleSaved=window.toggleSaved;
 window.toggleSaved=function(r){
  var was=typeof window.isSaved==='function'?window.isSaved(r):false;
  _toggleSaved(r);
  if(r&&!was){hit(PREFIX+'bm-total');hit(bmKey(r))}
 };
}
document.addEventListener('click',function(e){
 if(!e.target.closest)return;
 var helpBtn=e.target.closest('[data-help-type]');
 if(helpBtn){
  var t=helpBtn.dataset.helpType;
  if(['correction','request','suggestion'].indexOf(t)>=0)
   hit(PREFIX+'help-'+t,{dedupeMs:10000});
  return;
 }
 var a=e.target.closest('a[href]');
 if(!a)return;
 var page=document.getElementById('schoolpage');
 if(!page||page.hidden||!page.contains(a)||!window.currentSchool)return;
 var href=a.getAttribute('href')||'',type=null;
 if(/^tel:/i.test(href))type='call';
 else if(/instagram\.com/i.test(href))type='instagram';
 else if(/google\.[^/]+\/maps|maps\.google|google\.com\/maps/i.test(href))type='maps';
 else if(/^https?:\/\//i.test(href)&&a.closest('.herocta'))type='website';
 if(!type)return;
 var r=window.currentSchool;
 hit(PREFIX+'out-'+type);
 hit(PREFIX+'out-'+type+'-'+recKind(r));
 hit(outKey(r));
},true);

/* ---------------- filters + zero-result searches ---------------- */
function feeRangeBucket(){
 var lo=document.getElementById('feemin'),hi=document.getElementById('feemax');
 if(!lo||!hi)return 'any';
 var min=+lo.value,max=+hi.value;
 if(min===0&&max>=300000)return 'any';
 if(max<300000)return 'range-up-to-'+(max<=50000?'50k':max<=75000?'75k':max<=100000?'1-lakh':
  max<=150000?'1-5-lakh':max<=200000?'2-lakh':max<=250000?'2-5-lakh':'3-lakh');
 return 'range-above-'+(min<50000?'under-50k':min<100000?'50k':min<150000?'1-lakh':'1-5-lakh');
}
var FILTER_DEFS=[
 {id:'city',group:'city',label:'City',skip:['all']},
 {id:'board',group:'board',label:'Board',skip:['all']},
 {id:'feemax',group:'fee',label:'Fee range',skip:['any'],value:feeRangeBucket},
 {id:'zone',group:'zone',label:'School zone',skip:['all']},
 {id:'ped',group:'pedagogy',label:'School pedagogy',skip:['all']},
 {id:'preped',group:'pre-pedagogy',label:'Preschool pedagogy',skip:['all']},
 {id:'prezone',group:'pre-zone',label:'Preschool zone',skip:['all']},
 {id:'adm',group:'admissions',label:'Admissions 2027-28',skip:['all']},
 {id:'preadm',group:'pre-admissions',label:'Preschool admissions 2027-28',skip:['all']}];
var filterPrev={};
FILTER_DEFS.forEach(function(d){
 var el=document.getElementById(d.id);
 filterPrev[d.id]=d.value?d.value():(el?el.value:null);
});
var zeroTimer=null,zeroSeen={};
function recordZeroTerm(raw){
 var term=String(raw||'').toLowerCase().replace(/\s+/g,' ').trim();
 if(term.length<3||term.length>80)return;
 /* Hashed key only: the search term itself never appears in a counter
    name stored on the counter service. */
 var key=PREFIX+'zero-term-'+hash6(term)+hash6(term.split('').reverse().join(''));
 if(zeroSeen[key])return;
 zeroSeen[key]=1;
 hit(PREFIX+'zero-total');
 hit(key);
 /* Counter services cannot list arbitrary keys, so keep a small local
    registry of terms seen in this browser for the dashboard top list.
    The per-term counters themselves are global. */
 try{
  var reg=JSON.parse(window.localStorage.getItem('pms-zero-terms-v1')||'[]');
  if(!Array.isArray(reg))reg=[];
  reg=reg.filter(function(x){return x&&x.key!==key});
  reg.unshift({term:term,key:key});
  window.localStorage.setItem('pms-zero-terms-v1',JSON.stringify(reg.slice(0,50)));
 }catch(e){}
}
if(typeof window.applyFilters==='function'){
 var _applyFilters=window.applyFilters;
 window.applyFilters=function(keepShown){
  _applyFilters(keepShown);
  FILTER_DEFS.forEach(function(d){
   var el=document.getElementById(d.id);
   if(!el)return;
   var v=d.value?d.value():el.value;
   if(filterPrev[d.id]!==v){
    filterPrev[d.id]=v;
    if(d.skip.indexOf(v)<0)hit(PREFIX+'filter-'+d.group+'-'+slug(v));
   }
  });
  clearTimeout(zeroTimer);
  zeroTimer=setTimeout(function(){
   if(!window.filtered||window.filtered.length!==0)return;
   var pre=window.mode==='preschools';
   var q=document.getElementById(pre?'preq':'q');
   var tag=document.getElementById(pre?'pretag':'tagq');
   var term=(q?q.value.trim():'')||(tag?tag.value.trim():'');
   if(term)recordZeroTerm(term);
  },1200);
 };
}
/* Zero-result answers in the Ask chat. */
(function watchAskZero(){
 var body=document.getElementById('pms-body');
 if(!body||!window.MutationObserver)return;
 var obs=new MutationObserver(function(){
  var bots=body.querySelectorAll('.pms-msg.bot');
  Array.prototype.forEach.call(bots,function(b){
   if(b.dataset.pmsZeroSeen)return;
   if(/match all of that together/i.test(b.textContent||'')){
    b.dataset.pmsZeroSeen='1';
    var prev=b.previousElementSibling;
    while(prev&&!(prev.classList&&prev.classList.contains('user')))prev=prev.previousElementSibling;
    if(prev)recordZeroTerm(prev.textContent);
   }
  });
 });
 obs.observe(body,{childList:true});
})();

/* ---------------- #insights dashboard (owner only, unlinked) ---------------- */
var TILE_POS={ /* schematic tile-grid of Gujarat, roughly geographic */
 'Banaskantha':[4,0],'Sabarkantha':[5,0],'Aravalli':[6,0],
 'Kutch':[0,1],'Patan':[3,1],'Mehsana':[4,1],'Gandhinagar':[5,1],'Mahisagar':[6,1],'Panchmahal':[7,1],
 'Devbhoomi Dwarka':[1,2],'Jamnagar':[2,2],'Morbi':[3,2],'Surendranagar':[4,2],'Ahmedabad':[5,2],
 'Kheda':[6,2],'Chhota Udaipur':[7,2],'Dahod':[8,2],
 'Porbandar':[1,3],'Rajkot':[2,3],'Botad':[3,3],'Anand':[6,3],'Vadodara':[7,3],'Narmada':[8,3],
 'Junagadh':[1,4],'Gir Somnath':[2,4],'Amreli':[3,4],'Bhavnagar':[4,4],'Bharuch':[7,4],
 'Surat':[7,5],'Tapi':[8,5],'Navsari':[7,6],'Dang':[8,6],'Valsad':[7,7]};
var FILTER_VALUES=[
 {group:'board',label:'Board filter',values:[['intl','Cambridge / IB'],['cbse','CBSE'],['icse','ICSE / CISCE'],['gseb','GSEB / State'],['other','Other']]},
 {group:'fee',label:'Fee range filter',values:[['range-up-to-50k','Range up to ₹50k'],['range-up-to-75k','Range up to ₹75k'],['range-up-to-1-lakh','Range up to ₹1 lakh'],['range-up-to-1-5-lakh','Range up to ₹1.5 lakh'],['range-up-to-2-lakh','Range up to ₹2 lakh'],['range-up-to-2-5-lakh','Range up to ₹2.5 lakh'],['range-up-to-3-lakh','Range up to ₹3 lakh'],['range-above-under-50k','Range above (min under ₹50k)'],['range-above-50k','Range above ₹50k'],['range-above-1-lakh','Range above ₹1 lakh'],['range-above-1-5-lakh','Range above ₹1.5 lakh'],['50000','Up to ₹50k (old cap)'],['75000','Up to ₹75k (old cap)'],['100000','Up to ₹1 lakh (old cap)'],['125000','Up to ₹1.25 lakh (old cap)'],['150000','Up to ₹1.5 lakh (old cap)'],['200000','Up to ₹2 lakh (old cap)'],['250000','Up to ₹2.5 lakh (old cap)']]},
 {group:'zone',label:'School zone filter',values:['East','West','North','Central','Outskirts'].map(function(z){return[slug(z),z]})},
 {group:'pedagogy',label:'School pedagogy filter',values:[['unique','Unique pedagogy'],['mainstream','Mainstream']]},
 {group:'admissions',label:'Admissions 2027–28 filter (schools)',values:[['open','Admissions open'],['closed','Admissions closed'],['not-announced','Not announced']]},
 {group:'pre-admissions',label:'Admissions 2027–28 filter (preschools)',values:[['open','Admissions open'],['closed','Admissions closed'],['not-announced','Not announced']]},
 {group:'pre-zone',label:'Preschool zone filter',values:['East','West','North','Central','Outskirts'].map(function(z){return[slug(z),z]})},
 {group:'pre-pedagogy',label:'Preschool pedagogy filter',values:
  ['Montessori','Reggio Emilia','Waldorf','Finnish','HighScope','Multiple Intelligences','RIE','Nature-based',
   'Inclusive','EYFS','Design thinking','Play-based','EuroKids Heureka','Kidzee Pentemind','Bachpan SPROUT',
   'FirstCry Intelli-C','Little Millennium BLOOM','Podar Kiducation','Rangoli E4','H3 3H','Shemrock ShemEduMAX',
   'KLAY KLAYEdge','Kangaroo Kids iCan','JoyJumperz','Makoons ACMES','Shanti Juniors I-Cube','eduMETA',
   'Little Genius A-S-K','Nurtureland E3','Others'].map(function(z){return[slug(z),z]})}];

function barsHTML(pairs,sortDesc){
 var list=pairs.slice();
 if(sortDesc)list.sort(function(a,b){return (b[1]||0)-(a[1]||0)});
 var max=1;
 list.forEach(function(p){if((p[1]||0)>max)max=p[1]});
 if(!list.length||list.every(function(p){return !p[1]}))
  return '<p class="ins-empty">No counts yet — numbers appear here as visitors use the site.</p>';
 return list.map(function(p){
  return '<div class="bar-row"><span>'+escA(p[0])+'</span>'
   +'<span class="bar-track"><span class="bar-fill" style="display:block;width:'
   +Math.round(100*(p[1]||0)/max)+'%"></span></span><b>'+fmt(p[1])+'</b></div>';
 }).join('');
}
function cardHTML(title,inner){return '<section class="ins-card"><h3>'+escA(title)+'</h3>'+inner+'</section>'}
function kpiHTML(label,value){return '<div class="ins-kpi"><div class="n">'+escA(value)+'</div><div class="l">'+escA(label)+'</div></div>'}
function fmtDur(sec){
 if(sec==null||!isFinite(sec))return '—';
 if(sec<60)return Math.round(sec)+' sec';
 if(sec<3600)return (Math.round(sec/6)/10)+' min';
 return (Math.round(sec/360)/10)+' hr';
}

var insightsEl=document.getElementById('insights');
var insightsRoot=document.getElementById('insights-root');
var insightsUnlocked=false;
try{insightsUnlocked=window.sessionStorage.getItem('pms-insights-unlocked')==='1'}catch(e){}

function sha256Hex(text){
 if(!window.crypto||!crypto.subtle)return Promise.reject(new Error('no-subtle'));
 return crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)).then(function(buf){
  return Array.prototype.map.call(new Uint8Array(buf),function(b){
   return ('0'+b.toString(16)).slice(-2)}).join('');
 });
}
function renderGate(err){
 if(!insightsRoot)return;
 insightsRoot.innerHTML='<div class="ins-gate"><h1>PinMySchool Insights</h1>'
  +'<p class="ins-note">Owner dashboard. Enter the password to view analytics and Help / Report submissions.</p>'
  +'<form id="ins-gate-form"><label for="ins-password">Password</label>'
  +'<input type="password" id="ins-password" autocomplete="current-password" required>'
  +(err?'<p class="ins-err" role="alert">'+escA(err)+'</p>':'')
  +'<button type="submit" class="qbtn">Unlock Insights</button></form></div>';
 var form=document.getElementById('ins-gate-form');
 form.addEventListener('submit',function(e){
  e.preventDefault();
  var pw=document.getElementById('ins-password').value;
  sha256Hex(pw).then(function(h){
   if(h===INSIGHTS_PASSWORD_HASH){
    insightsUnlocked=true;
    try{window.sessionStorage.setItem('pms-insights-unlocked','1')}catch(err2){}
    renderDashboard(false);
   }else renderGate('Wrong password. Try again.');
  }).catch(function(){
   renderGate('Password check needs a secure (https) page in this browser.');
  });
 });
 var input=document.getElementById('ins-password');
 if(input)input.focus();
}
function lockInsights(){
 insightsUnlocked=false;
 try{window.sessionStorage.removeItem('pms-insights-unlocked')}catch(e){}
 renderGate('');
}
function showInsights(){
 if(!insightsEl)return;
 var chatEl=document.getElementById('pms-chat');if(chatEl)chatEl.hidden=true;
 ['home','schoolpage','boardpage','savedpage'].forEach(function(id){
  var el=document.getElementById(id);if(el)el.hidden=true});
 insightsEl.hidden=false;
 document.title='Insights | PinMySchool';
 window.scrollTo(0,0);
 if(insightsUnlocked)renderDashboard(false);else renderGate('');
}
function hideInsights(){
 if(!insightsEl||insightsEl.hidden)return;
 insightsEl.hidden=true;
 if(location.hash==='#insights')
  safeReplaceState(location.pathname+location.search);
}
window.addEventListener('hashchange',function(){
 if(location.hash==='#insights')showInsights();else hideInsights();
});


/* ---------------- Insights tabs: Analytics | Reports ---------------- */
var insightsTab='analytics';
var reportsState={records:null,loading:false,error:'',msg:'',status:'all',category:'all'};
var REPORT_CATEGORY_LABELS={correction:'Info correction',request:'Request a school',
 suggestion:'Help / suggestion'};
var REPORT_STATUS_LABELS={new:'New',done:'Done',no_action:'No action needed'};

function insightsHeaderHTML(active){
 var newCount=reportsState.records
  ?reportsState.records.filter(function(r){return r.status==='new'}).length:0;
 var note=active==='reports'
  ?'<p class="ins-note">Help / Report submissions, saved as JSON records '
   +'{id, created_at, email, category, school, details, source, status}. '
   +'Triage each one as <b>Done</b> or <b>No action needed</b>, or reopen it. '
   +'Export or import the JSON to move records between browsers.</p>'
  :'<p class="ins-note">Anonymous aggregate counters since tracking launched on '+TRACKING_SINCE
   +'. Unique visitors = browsers counted once (that counter predates the rest). '
   +'Geography is approximate, from IP city/region, counted once per browser; '
   +'the counters store no personal data or precise location. '
   +'Time spent is bucketed, so its statistics are approximate. '
   +'Visits to this dashboard are not counted. '
   +'Help / Report submissions are under the <b>Reports</b> tab.</p>';
 return '<h1>PinMySchool Insights</h1>'+note
  +'<div class="ins-tabs" role="tablist" aria-label="Insights sections">'
  +'<button type="button" class="ins-tab" id="ins-tab-analytics" role="tab" aria-selected="'
  +(active==='analytics')+'">Analytics</button>'
  +'<button type="button" class="ins-tab" id="ins-tab-reports" role="tab" aria-selected="'
  +(active==='reports')+'">Reports'+(newCount?' ('+newCount+' new)':'')+'</button>'
  +'</div>'
  +'<div class="ins-actions"><button type="button" class="ins-btn" id="ins-refresh">'
  +(active==='reports'?'Refresh reports':'Refresh numbers')+'</button>'
  +'<button type="button" class="ins-btn" id="ins-lock">Lock</button>'
  +'<button type="button" class="ins-btn" id="ins-back">Back to site</button></div>';
}
function bindInsightsHeader(active){
 document.getElementById('ins-refresh').addEventListener('click',function(){
  if(active==='reports')renderReportsTab(true);else renderDashboard(true);
 });
 document.getElementById('ins-lock').addEventListener('click',lockInsights);
 document.getElementById('ins-back').addEventListener('click',function(){
  hideInsights();
  if(typeof window.setTab==='function')window.setTab('schools');
  var home=document.getElementById('home');if(home)home.hidden=false;
  window.scrollTo(0,0);
 });
 document.getElementById('ins-tab-analytics').addEventListener('click',function(){
  if(active!=='analytics'){insightsTab='analytics';renderDashboard(false)}
 });
 document.getElementById('ins-tab-reports').addEventListener('click',function(){
  if(active!=='reports')renderReportsTab(false);
 });
}

/* ---------------- Insights > Reports (Help / Report triage) ---------------- */
function renderReportsTab(force){
 if(!insightsRoot)return;
 insightsTab='reports';
 insightsRoot.innerHTML=insightsHeaderHTML('reports')+'<div id="ins-reports-body"></div>';
 bindInsightsHeader('reports');
 if(reportsState.records&&!force){paintReports();return}
 loadReports();
}
function loadReports(){
 if(reportsState.loading){paintReports();return}
 reportsState.loading=true;reportsState.error='';
 paintReports();
 function done(records,error){
  reportsState.loading=false;
  reportsState.records=records;
  reportsState.error=error||'';
  paintReports();
 }
 if(window.PMSReports&&PMSReports.isEndpoint()){
  PMSReports.fetchRemote().then(function(remote){
   done(PMSReports.mergeForDisplay(remote),'');
  }).catch(function(err){
   done(PMSReports.loadLocal(),
    'Could not load reports from the endpoint ('+((err&&err.message)||err)
    +'). Showing records saved or imported in this browser only.');
  });
 }else{
  done(window.PMSReports?PMSReports.loadLocal():[],'');
 }
}
function reportsModeHTML(){
 if(window.PMSReports&&PMSReports.isEndpoint())
  return '<div class="ins-mode"><b>Reports endpoint connected.</b> '
   +'Submissions are POSTed as JSON to the configured REPORTS_ENDPOINT and this list '
   +'is loaded from it (GET); status changes are sent back with PATCH. '
   +'Records marked “Local / imported” exist only in this browser.</div>';
 return '<div class="ins-mode"><b>Local-only mode — no reports endpoint connected.</b> '
  +'REPORTS_ENDPOINT is not configured, so each submission is saved as JSON in the '
  +'submitter’s own browser and delivered by email. This list shows only reports '
  +'saved or imported in <b>this</b> browser — reports from other people’s browsers '
  +'do not appear here until you import their JSON or connect an endpoint.</div>';
}
function formatReportDate(v){
 var d=new Date(v);
 if(isNaN(d.getTime()))return String(v||'');
 return d.toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric',
  hour:'numeric',minute:'2-digit'});
}
function reportCardHTML(r){
 var title=r.school||REPORT_CATEGORY_LABELS[r.category]||'Report';
 var details=window.PMSReports?PMSReports.detailsText(r):'';
 var actions='';
 if(r.status!=='done')
  actions+='<button type="button" class="ins-btn primary" data-report-id="'+escA(r.id)
   +'" data-report-status="done">Mark done</button>';
 if(r.status!=='no_action')
  actions+='<button type="button" class="ins-btn" data-report-id="'+escA(r.id)
   +'" data-report-status="no_action">No action needed</button>';
 if(r.status!=='new')
  actions+='<button type="button" class="ins-btn" data-report-id="'+escA(r.id)
   +'" data-report-status="new">Reopen</button>';
 return '<article class="ins-report">'
  +'<div class="ins-report-head">'
  +'<span class="ins-badge">'+escA(REPORT_CATEGORY_LABELS[r.category]||r.category)+'</span>'
  +'<span class="ins-badge status-'+escA(r.status)+'">'
  +escA(REPORT_STATUS_LABELS[r.status]||r.status)+'</span>'
  +(r._localOnly?'<span class="ins-badge">Local / imported</span>':'')
  +(r._syncPending?'<span class="ins-badge">Status not synced</span>':'')
  +'</div>'
  +'<h3>'+escA(title)+'</h3>'
  +'<p class="ins-report-meta">Received '+escA(formatReportDate(r.created_at))
  +' · From '+(r.email
    ?'<a href="mailto:'+encodeURIComponent(r.email)+'">'+escA(r.email)+'</a>'
    :'no email given')
  +' · Source: '+escA(r.source||'—')+' · ID: '+escA(r.id)+'</p>'
  +'<div class="ins-report-details">'+escA(details||'(no details)')+'</div>'
  +'<div class="ins-report-actions">'+actions+'</div>'
  +'</article>';
}
function paintReports(){
 var el=document.getElementById('ins-reports-body');
 if(!el||insightsTab!=='reports')return;
 var records=reportsState.records||[];
 var counts={new:0,done:0,no_action:0};
 records.forEach(function(r){if(counts[r.status]!=null)counts[r.status]++});
 var tab=document.getElementById('ins-tab-reports');
 if(tab)tab.textContent='Reports'+(counts.new?' ('+counts.new+' new)':'');
 var filtered=records.filter(function(r){
  return (reportsState.status==='all'||r.status===reportsState.status)
   &&(reportsState.category==='all'||r.category===reportsState.category);
 });
 function opt(value,label,current){
  return '<option value="'+value+'"'+(current===value?' selected':'')+'>'+label+'</option>';
 }
 var html=reportsModeHTML()
  +(reportsState.error
    ?'<p class="ins-err" role="alert">'+escA(reportsState.error)+'</p>':'')
  +'<div class="ins-kpis">'
  +kpiHTML('Total reports',String(records.length))
  +kpiHTML('New',String(counts.new))
  +kpiHTML('Done',String(counts.done))
  +kpiHTML('No action needed',String(counts.no_action))
  +'</div>'
  +'<div class="ins-report-controls">'
  +'<label>Status<select id="ins-report-status-filter">'
  +opt('all','All statuses',reportsState.status)
  +opt('new','New',reportsState.status)
  +opt('done','Done',reportsState.status)
  +opt('no_action','No action needed',reportsState.status)
  +'</select></label>'
  +'<label>Category<select id="ins-report-category-filter">'
  +opt('all','All categories',reportsState.category)
  +opt('correction','Info correction',reportsState.category)
  +opt('request','Request a school',reportsState.category)
  +opt('suggestion','Help / suggestion',reportsState.category)
  +'</select></label>'
  +'<button type="button" class="ins-btn" id="ins-report-export">Export JSON</button>'
  +'<button type="button" class="ins-btn" id="ins-report-import">Import JSON</button>'
  +'<input type="file" id="ins-report-file" accept=".json,application/json" hidden>'
  +'</div>'
  +'<p class="ins-progress" id="ins-report-msg" role="status">'
  +escA(reportsState.loading?'Loading reports…':reportsState.msg)+'</p>';
 if(!records.length&&!reportsState.loading)
  html+='<p class="ins-empty">No reports here yet. '
   +((window.PMSReports&&PMSReports.isEndpoint())
     ?'New Help / Report submissions will appear here as parents send them.'
     :'Submit one from Help / Report in this browser, or import a JSON export, '
      +'and it will appear here for triage.')
   +'</p>';
 else if(!filtered.length&&!reportsState.loading)
  html+='<p class="ins-empty">No reports match these filters.</p>';
 else
  html+='<div class="ins-report-list">'
   +filtered.map(reportCardHTML).join('')+'</div>';
 el.innerHTML=html;
 bindReportsControls();
}
function bindReportsControls(){
 var statusSel=document.getElementById('ins-report-status-filter');
 if(statusSel)statusSel.addEventListener('change',function(){
  reportsState.status=statusSel.value;paintReports();
 });
 var catSel=document.getElementById('ins-report-category-filter');
 if(catSel)catSel.addEventListener('change',function(){
  reportsState.category=catSel.value;paintReports();
 });
 var exportBtn=document.getElementById('ins-report-export');
 if(exportBtn)exportBtn.addEventListener('click',exportReports);
 var importBtn=document.getElementById('ins-report-import');
 var fileInput=document.getElementById('ins-report-file');
 if(importBtn&&fileInput){
  importBtn.addEventListener('click',function(){fileInput.click()});
  fileInput.addEventListener('change',function(){
   var file=fileInput.files&&fileInput.files[0];
   if(file)importReportsFile(file,function(){fileInput.value=''});
  });
 }
 Array.prototype.forEach.call(
  document.querySelectorAll('[data-report-status]'),function(btn){
   btn.addEventListener('click',function(){
    setReportStatus(btn.getAttribute('data-report-id'),
     btn.getAttribute('data-report-status'),btn);
   });
  });
}
function setReportStatus(id,status,btn){
 var rec=null;
 (reportsState.records||[]).forEach(function(r){if(r.id===id)rec=r});
 if(!rec||!window.PMSReports)return;
 if(btn)btn.disabled=true;
 var msg=document.getElementById('ins-report-msg');
 if(msg)msg.textContent='Saving…';
 PMSReports.updateStatus(rec,status).then(function(result){
  var updated=(result&&result.record)||rec;
  updated.status=status;
  reportsState.records=(reportsState.records||[]).map(function(r){
   return r.id===updated.id?updated:r;
  });
  var label=REPORT_STATUS_LABELS[status]||status;
  reportsState.msg=(result&&result.ok)
   ?'Marked “'+(updated.school||REPORT_CATEGORY_LABELS[updated.category]||'report')
    +'” as '+label+'.'
   :'Status saved in this browser, but the endpoint did not accept it ('
    +((result&&result.error)||'unknown error')+'). It shows as “Status not synced”.';
  paintReports();
 });
}
function exportReports(){
 if(!window.PMSReports)return;
 var list=PMSReports.cleanList(reportsState.records||[]);
 var blob=new Blob([JSON.stringify(list,null,2)],{type:'application/json'});
 var url=URL.createObjectURL(blob);
 var a=document.createElement('a');
 a.href=url;
 a.download='pinmyschool-reports-'+new Date().toISOString().slice(0,10)+'.json';
 document.body.appendChild(a);a.click();a.remove();
 setTimeout(function(){URL.revokeObjectURL(url)},1000);
 reportsState.msg='Exported '+list.length+' report(s) as JSON.';
 paintReports();
}
function importReportsFile(file,onDone){
 if(!file||!window.PMSReports){if(onDone)onDone();return}
 function finish(){if(onDone)onDone();paintReports()}
 function handleText(text){
  try{
   var data=JSON.parse(String(text||''));
   if(data&&!Array.isArray(data)&&data.id&&data.category)data=[data];
   var list=PMSReports.parseList(data);
   if(!list.length)throw new Error('No report records found in that file');
   var res=PMSReports.importLocal(list);
   if(PMSReports.isEndpoint()){
    var remote=(reportsState.records||[]).filter(function(r){return !r._localOnly});
    reportsState.records=PMSReports.mergeForDisplay(remote);
    reportsState.msg='Imported '+res.total+' record(s) into this browser ('
     +res.added+' new, '+res.updated+' updated). Imported records stay local '
     +'unless they already exist on the endpoint.';
   }else{
    reportsState.records=PMSReports.loadLocal();
    reportsState.msg='Imported '+res.total+' record(s) ('
     +res.added+' new, '+res.updated+' updated).';
   }
  }catch(e){
   reportsState.msg='Import failed: '+((e&&e.message)||e);
  }
  finish();
 }
 function readFailed(){
  reportsState.msg='Import failed: could not read that file.';
  finish();
 }
 if(file.text)file.text().then(handleText,readFailed);
 else{
  var reader=new FileReader();
  reader.onload=function(){handleText(reader.result)};
  reader.onerror=readFailed;
  reader.readAsText(file);
 }
}

var dashboardLoading=false;
function renderDashboard(force){
 if(!insightsRoot||dashboardLoading)return;
 if(insightsTab==='reports'){renderReportsTab(force);return}
 dashboardLoading=true;
 insightsRoot.innerHTML=insightsHeaderHTML('analytics')
  +'<p class="ins-progress" id="ins-progress" role="status">Loading counters…</p>'
  +'<div id="ins-body"></div>';
 bindInsightsHeader('analytics');
 var progress=document.getElementById('ins-progress');
 var body=document.getElementById('ins-body');

 /* ---- core counter keys ---- */
 var coreKeys=[PREFIX+'total-visits',UNIQUE_KEY,PREFIX+'boardpage-views',
  PREFIX+'quiz-starts',PREFIX+'quiz-completions',PREFIX+'zero-total',PREFIX+'bm-total',
  PREFIX+'geo-outside-gujarat',PREFIX+'geo-unknown',PREFIX+'geo-gujarat-unknown-district'];
 BOARD_IDS.forEach(function(b){coreKeys.push(PREFIX+'board-'+b,PREFIX+'quiz-result-'+b)});
 for(var q=1;q<=20;q++)coreKeys.push(PREFIX+'quiz-q-'+q);
 DISTRICTS.forEach(function(d){coreKeys.push(PREFIX+'geo-district-'+slug(d))});
 TIME_BUCKETS.forEach(function(b){coreKeys.push(PREFIX+'time-'+b.key)});
 FILTER_VALUES.forEach(function(g){g.values.forEach(function(v){
  coreKeys.push(PREFIX+'filter-'+g.group+'-'+v[0])})});
 ['call','website','instagram','maps'].forEach(function(t){
  coreKeys.push(PREFIX+'out-'+t,PREFIX+'out-'+t+'-sch',PREFIX+'out-'+t+'-pre')});
 ['correction','request','suggestion'].forEach(function(t){coreKeys.push(PREFIX+'help-'+t)});
 ['google','whatsapp','direct','other'].forEach(function(t){coreKeys.push(PREFIX+'ref-'+t)});
 ['mobile','desktop'].forEach(function(t){coreKeys.push(PREFIX+'device-'+t)});
 var zeroReg=[];
 try{zeroReg=JSON.parse(window.localStorage.getItem('pms-zero-terms-v1')||'[]')}catch(e){}
 if(!Array.isArray(zeroReg))zeroReg=[];
 zeroReg.forEach(function(z){if(z&&z.key)coreKeys.push(z.key)});

 getMany(coreKeys,force,function(done,total){
  if(progress)progress.textContent='Loading counters… '+done+' / '+total;
 }).then(function(c){
  var v=function(k){return c[PREFIX+k]};
  /* time statistics from buckets */
  var timeCounts=TIME_BUCKETS.map(function(b){return v('time-'+b.key)||0});
  var timeTotal=timeCounts.reduce(function(a,b){return a+b},0);
  var mean=null,median=null,tmin=null,tmax=null;
  if(timeTotal){
   mean=TIME_BUCKETS.reduce(function(a,b,i){return a+b.mid*timeCounts[i]},0)/timeTotal;
   var half=timeTotal/2,acc=0;
   for(var i=0;i<TIME_BUCKETS.length;i++){
    acc+=timeCounts[i];
    if(median==null&&acc>=half)median=TIME_BUCKETS[i].mid;
    if(timeCounts[i]&&tmin==null)tmin=TIME_BUCKETS[i].lo;
    if(timeCounts[i])tmax=TIME_BUCKETS[i].hi; /* null = 20 min+ bucket */
   }
  }
  var starts=v('quiz-starts')||0,completions=v('quiz-completions')||0;
  var html='<div class="ins-kpis">'
   +kpiHTML('Total visits',fmt(v('total-visits')))
   +kpiHTML('Unique visitors (browsers)',fmt(c[UNIQUE_KEY]))
   +kpiHTML('Board page views',fmt(v('boardpage-views')))
   +kpiHTML('Quiz completions',fmt(completions)+(starts?' of '+fmt(starts)+' starts':''))
   +kpiHTML('Avg time on site (approx.)',fmtDur(mean))
   +kpiHTML('Visitors outside Gujarat',fmt(v('geo-outside-gujarat')))
   +'</div>';

  html+='<h2>Most visited</h2><div class="ins-grid" id="ins-records">'
   +cardHTML('Top 10 schools','<p class="ins-empty">Loading school counters…</p>')
   +cardHTML('Top 10 preschools','<p class="ins-empty">Loading preschool counters…</p>')
   +'</div>';

  html+='<h2>Boards &amp; quiz</h2><div class="ins-grid">'
   +cardHTML('Board page views by board',barsHTML(BOARD_IDS.map(function(b){
      return[BOARD_LABELS[b],v('board-'+b)]}),true))
   +cardHTML('Quiz results — winning board ('+fmt(completions)+' completed)',barsHTML(BOARD_IDS.map(function(b){
      return[BOARD_LABELS[b],v('quiz-result-'+b)]}),true))
   +cardHTML('Quiz drop-off — answered each question',
      '<p class="ins-note" style="margin-top:0">Starts: '+fmt(starts)+' · Completed: '+fmt(completions)
      +(starts?' ('+Math.round(100*completions/starts)+'% finish)':'')
      +'. The quiz runs 15–20 questions depending on the switching branch.</p>'
      +barsHTML(Array.apply(null,{length:20}).map(function(_,i){
        return['Question '+(i+1),v('quiz-q-'+(i+1))]}),false))
   +'</div>';

  /* geography tile map */
  var districtPairs=DISTRICTS.map(function(d){return[d,v('geo-district-'+slug(d))||0]});
  var dmax=Math.max.apply(null,districtPairs.map(function(p){return p[1]}).concat([1]));
  var tiles=DISTRICTS.map(function(d){
   var pos=TILE_POS[d]||[0,0],n=v('geo-district-'+slug(d))||0;
   var pct=n?Math.round(18+72*n/dmax):0;
   var style='grid-column:'+(pos[0]+1)+';grid-row:'+(pos[1]+1)
    +(n?';background:color-mix(in srgb,var(--acc) '+pct+'%,var(--surface))':'');
   return '<div class="ins-tile'+(n?' hot':'')+'" style="'+style+'" title="'+escA(d)+': '+fmt(n)+'">'
    +'<b>'+fmt(n)+'</b><span>'+escA(d)+'</span></div>';
  }).join('');
  html+='<h2>Where visitors come from</h2><div class="ins-grid">'
   +cardHTML('Gujarat, district-wise (schematic tile map)',
      '<div class="ins-tilemap">'+tiles+'</div>'
      +'<p class="ins-note">Each tile is one district, placed roughly where it sits in Gujarat. '
      +'Darker = more visitors. Counted once per browser from IP location, so treat it as approximate.</p>')
   +cardHTML('Geography summary',barsHTML(
      districtPairs.filter(function(p){return p[1]>0})
       .concat([['Gujarat, district unknown',v('geo-gujarat-unknown-district')||0],
                ['Outside Gujarat',v('geo-outside-gujarat')||0],
                ['Unknown',v('geo-unknown')||0]]),true))
   +'</div>';

  html+='<h2>Time on site</h2><div class="ins-grid">'
   +cardHTML('Session length (approx., bucketed)',
      '<div class="ins-kpis" style="margin-top:0">'
      +kpiHTML('Lowest (bucket floor)',tmin==null?'—':fmtDur(tmin))
      +kpiHTML('Median (approx.)',fmtDur(median))
      +kpiHTML('Mean (approx.)',fmtDur(mean))
      +kpiHTML('Highest',timeTotal?(tmax==null?'20 min+':fmtDur(tmax)):'—')
      +'</div><p class="ins-note">From '+fmt(timeTotal)+' measured sessions. '
      +'Sessions are timed while the tab is visible and recorded when it is hidden or closed.</p>')
   +cardHTML('Sessions by length',barsHTML(TIME_BUCKETS.map(function(b,i){
      return[b.label,timeCounts[i]]}),false))
   +'</div>';

  var zeroPairs=zeroReg.filter(function(z){return z&&z.term&&z.key})
   .map(function(z){return[z.term,c[z.key]||0]});
  html+='<h2>Search &amp; filters</h2><div class="ins-grid">'
   +cardHTML('Zero-result searches',
      '<p class="ins-note" style="margin-top:0">Total zero-result searches: <b>'+fmt(v('zero-total'))+'</b>. '
      +'Term counters are global, but the counter service cannot list arbitrary terms, so the ranking below '
      +'covers terms recorded in this browser. Searches that found nothing are the clearest signal of a missing school or area name.</p>'
      +barsHTML(zeroPairs,true))
   +FILTER_VALUES.map(function(g){
      return cardHTML(g.label,barsHTML(g.values.map(function(val){
       return[val[1],v('filter-'+g.group+'-'+val[0])]}),true));
     }).join('')
   +'</div>';

  html+='<h2>Actions</h2><div class="ins-grid" id="ins-actions">'
   +cardHTML('Outbound clicks',barsHTML([
      ['Call (schools)',v('out-call-sch')],['Call (preschools)',v('out-call-pre')],
      ['Website (schools)',v('out-website-sch')],['Website (preschools)',v('out-website-pre')],
      ['Instagram (schools)',v('out-instagram-sch')],['Instagram (preschools)',v('out-instagram-pre')],
      ['Maps (schools)',v('out-maps-sch')],['Maps (preschools)',v('out-maps-pre')]],true))
   +cardHTML('Bookmarks','<p class="ins-note" style="margin-top:0">Total bookmark adds: <b>'
      +fmt(v('bm-total'))+'</b></p><div id="ins-bm-top"><p class="ins-empty">Loading per-school bookmarks…</p></div>')
   +cardHTML('Most outbound clicks by school / preschool',
      '<div id="ins-out-top"><p class="ins-empty">Loading per-school outbound clicks…</p></div>')
   +cardHTML('Help / Report categories',barsHTML([
      ['Info correction',v('help-correction')],['Request a school',v('help-request')],
      ['Help / suggestion',v('help-suggestion')]],true)
      +'<p class="ins-note">Individual submissions, with Done / No action needed '
      +'triage, are in the <b>Reports</b> tab above.</p>')
   +cardHTML('Arrived from',barsHTML([
      ['Google',v('ref-google')],['WhatsApp',v('ref-whatsapp')],
      ['Direct / no referrer',v('ref-direct')],['Other sites',v('ref-other')]],true)
      +'<p class="ins-note">WhatsApp and many apps send no referrer, so they land in Direct.</p>')
   +cardHTML('Device',barsHTML([['Mobile',v('device-mobile')],['Desktop',v('device-desktop')]],true))
   +'</div>';

  body.innerHTML=html;
  if(progress)progress.textContent='Loading per-school counters (610 pages)…';
  return loadRecordCounters(force,progress);
 }).then(function(){
  dashboardLoading=false;
  if(progress)progress.textContent='';
 }).catch(function(){
  dashboardLoading=false;
  if(progress)progress.textContent='Counters could not be loaded — check the connection and Refresh.';
 });
}

function loadRecordCounters(force,progress){
 var schools=(window.DATA||[]).slice(),pres=(window.PRE||[]).slice();
 var viewKeys=schools.map(viewKey).concat(pres.map(viewKey));
 return getMany(viewKeys,force,function(done,total){
  if(progress)progress.textContent='Loading page-view counters… '+done+' / '+total;
 }).then(function(views){
  function topPairs(list){
   return list.map(function(r){
     return[r.school_name+' · '+r.area,views[viewKey(r)]||0]})
    .sort(function(a,b){return b[1]-a[1]}).slice(0,10);
  }
  var grid=document.getElementById('ins-records');
  if(grid)grid.innerHTML=cardHTML('Top 10 schools',barsHTML(topPairs(schools),false))
   +cardHTML('Top 10 preschools',barsHTML(topPairs(pres),false));
  var bmKeys=schools.map(bmKey).concat(pres.map(bmKey));
  var outKeys=schools.map(outKey).concat(pres.map(outKey));
  return getMany(bmKeys.concat(outKeys),force,function(done,total){
   if(progress)progress.textContent='Loading bookmark & outbound counters… '+done+' / '+total;
  }).then(function(m){
   var all=schools.concat(pres);
   function topBy(keyFn){
    return all.map(function(r){
      return[r.school_name+' · '+r.area,m[keyFn(r)]||0]})
     .sort(function(a,b){return b[1]-a[1]}).slice(0,10);
   }
   var bmEl=document.getElementById('ins-bm-top');
   if(bmEl)bmEl.innerHTML=barsHTML(topBy(bmKey),false);
   var outEl=document.getElementById('ins-out-top');
   if(outEl)outEl.innerHTML=barsHTML(topBy(outKey),false);
  });
 });
}

if(location.hash==='#insights')showInsights();
})();

}
/* Bootstrap: load JSON data, then start the app. Works from repo root and dist/. */
(function(){
  var base=document.currentScript?new URL('../',document.currentScript.src):new URL('.',location.href);
  function get(p){return fetch(new URL(p,base)).then(function(r){if(!r.ok)throw new Error(p+' HTTP '+r.status);return r.json()})}
  Promise.all([get('data/schools.json'),get('data/preschools.json'),get('data/quiz.json')])
  .then(function(res){
    DATA=res[0];PRESCHOOLS=res[1];
    QUIZ=res[2].quiz;BNAMES=res[2].board_names;BRANCH_Q=res[2].branch_question;
    SWITCH_QS=res[2].switch_questions;QCONSTRAINT=res[2].constraints;
    var l=document.getElementById('app-loading');if(l)l.remove();
    initApp();
  })
  .catch(function(err){
    var l=document.getElementById('app-loading');
    if(l){l.setAttribute('role','alert');l.textContent='Could not load PinMySchool data ('+err.message+'). Please check your connection and reload.'}
  });
})();
