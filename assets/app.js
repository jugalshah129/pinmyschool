var TIER={A:{label:'Tier A — Unique (strict)',color:'#0f7a4d'},B:{label:'Tier B — Different, not unique',color:'#1d6fb8'},C:{label:'Tier C — Mainstream',color:'#8a8378'},U:{label:'Tier U — Unverified',color:'#64748b'}};
var BOARD={intl:'Cambridge/IB',cbse:'CBSE',icse:'ICSE/CISCE',gseb:'GSEB/State',other:'Other/conflicting'};
var GROUP={top40:'Top 40',additional:'Additional different-pedagogy (12)',expansion:'Expansion — ranking/quality (48)',expansion100:'Expansion to 200 (100)'};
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
bus:'<rect x="4" y="3" width="16" height="14" rx="3"/><path d="M4 11h16M8 21v-4M16 21v-4"/><circle cx="8.5" cy="14" r=".6"/><circle cx="15.5" cy="14" r=".6"/>'};
function ico(name,cls){return '<svg class="ico '+(cls||'sm')+'" viewBox="0 0 24 24" aria-hidden="true">'+ICONS[name]+'</svg>'}
function fact(icon,label,value){return '<div class="fact">'+ico(icon)+'<span><span class="fk">'+label+'</span><b>'+value+'</b></span></div>'}
function inr(n){return n==null?'<span class="nv">Not publicly verified</span>':'₹'+Number(n).toLocaleString('en-IN')}
function txt(s){return s?esc(s):'<span class="nv">Not publicly verified</span>'}
function rating(s){return s.google_rating==null?'<span class="nv">No rating found</span>':'★ '+Number(s.google_rating).toFixed(2).replace(/0$/,'')+' ('+s.google_review_count+' reviews)'}
function $(id){return document.getElementById(id)}
function tagsOf(s){return (s.profile&&s.profile.tags)||[]}
function normTag(t){return String(t).toLowerCase().replace(/[-_]+/g,' ').replace(/\s+/g,' ').trim()}
var filtered=[],places=[],mapHandle=null,mapDead=false,selectedSchool=null,shownCount=24,currentSchool=null,lastScroll=0;
var mode='schools';
var PRETIER={A:{label:'Tier A — Distinctive pedagogy',color:'#0f7a4d'},B:{label:'Tier B — Named framework',color:'#1d6fb8'},C:{label:'Tier C — Generic playway',color:'#8a8378'},U:{label:'Tier U — Pedagogy unverified',color:'#64748b'}};
var PRESTATS=null;
var PRE=PRESCHOOLS.map(function(p){p.isPre=true;p.id=p._id;p.school_name=p.preschool_name;p.area=p.branch_area;
 p.campus_branch=p._chain;p.lat=p.coordinates?p.coordinates.lat:null;p.lng=p.coordinates?p.coordinates.lng:null;
 p.pedagogy_audit={new_tier:p.pedagogy_tier};p.profile={tags:p.tags||[]};return p});
function searchText(s){
 if(s._search)return s._search;
 var p=s.profile||{},m=p.management||{};
 s._search=(s.school_name+' '+s.campus_branch+' '+s.area+' '+s.zone+' '+GROUP[s.group]+' '
  +s.boards.map(function(b){return BOARD[b]}).join(' ')+' '+tagsOf(s).join(' ')+' '
  +(m.principal||'')+' '+(m.trust_or_group||'')).toLowerCase();
 return s._search;
}
function applyFilters(keepShown){
 if(mode==='preschools'){applyPreFilters(keepShown);return}
 var q=$('q').value.trim().toLowerCase(),tag=normTag($('tagq').value),g=$('group').value,p=$('ped').value,b=$('board').value,z=$('zone').value,
 sc=+$('score').value,fee=+$('fee').value,rat=+$('rating').value;
 filtered=DATA.filter(function(s){
  var t=s.pedagogy_audit.new_tier;
   if(g==='top40'&&s.group!=='top40')return false;
   if(g==='diffped'&&t!=='A'&&t!=='B')return false;
  if(p==='A'&&t!=='A')return false; if(p==='AB'&&t!=='A'&&t!=='B')return false;
  if(p==='B'&&t!=='B')return false; if(p==='C'&&t!=='C')return false; if(p==='U'&&t!=='U')return false;
  if(b!=='all'&&s.boards.indexOf(b)<0)return false;
  if(z!=='all'&&s.zone!==z)return false;
  if(s.area_elite_score_1_to_10<sc)return false;
  if(fee>0){if(s.fee_class_1_inr_annual==null){if(!$('incfee').checked)return false}else if(s.fee_class_1_inr_annual>fee)return false}
  if(rat>0){if(s.google_rating==null){if(!$('incrating').checked)return false}else if(s.google_rating<rat)return false}
  if(q&&searchText(s).indexOf(q)<0)return false;
  if(tag&&tagsOf(s).map(normTag).join(' | ').indexOf(tag)<0)return false;
  return true});
 var sort=$('sort').value,order={A:0,B:1,U:2,C:3};
 filtered.sort(function(a,c){
  if(sort==='name')return a.school_name.localeCompare(c.school_name);
  if(sort==='score')return c.area_elite_score_1_to_10-a.area_elite_score_1_to_10||a.school_name.localeCompare(c.school_name);
  if(sort==='fee')return (a.fee_class_1_inr_annual==null?1e12:a.fee_class_1_inr_annual)-(c.fee_class_1_inr_annual==null?1e12:c.fee_class_1_inr_annual);
  if(sort==='rating')return (c.google_rating||0)-(a.google_rating||0);
  return order[a.pedagogy_audit.new_tier]-order[c.pedagogy_audit.new_tier]||a.school_name.localeCompare(c.school_name)});
 var n=0;filtered.forEach(function(s){s.pinNo=s.lat==null?null:++n});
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
  tierA:PRE.filter(function(p){return p.pedagogy_tier==='A'}).length,
  tierB:PRE.filter(function(p){return p.pedagogy_tier==='B'}).length,
  tierC:PRE.filter(function(p){return p.pedagogy_tier==='C'}).length,
  tierU:PRE.filter(function(p){return p.pedagogy_tier==='U'}).length,
  unique:PRE.filter(function(p){return p.unique_pedagogy_addition}).length,
  uniqueUnion:PRE.filter(function(p){return p.unique_pedagogy_addition||p.pedagogy_tier==='A'}).length,
  ratio:PRE.filter(function(p){return p.teacher_student_ratio}).length,
  classStrength:PRE.filter(function(p){return p.class_strength}).length,
  fees:PRE.filter(function(p){var f=p.fees||{};return f.monthly!=null||f.annual!=null||f.admission_fee!=null}).length,
  ratings:PRE.filter(function(p){return p.google_rating!=null}).length};
 st.independent=st.total-st.franchise;
 $('tab-preschools').textContent='Preschools · '+st.total;
 $('pre-total-h').textContent=st.total;
 $('pre-stat-total').textContent=st.total;
 $('pre-stat-split').textContent='preschool branches: '+(st.total-st.unique)+' base + '+st.unique+' unique-pedagogy additions above the cap · '+st.franchise+' franchise / chain + '+st.independent+' independent / local';
 $('pre-stat-chains').textContent=st.chains;
 var chainCounts={};PRE.forEach(function(p){if(p._kind==='franchise')chainCounts[p._chain]=(chainCounts[p._chain]||0)+1});
 var topChains=Object.keys(chainCounts).sort(function(a,b){return chainCounts[b]-chainCounts[a]||a.localeCompare(b)}).slice(0,3)
  .map(function(c){return c+' '+chainCounts[c]}).join(', ');
 $('pre-stat-chains-l').textContent='franchise / chain brands — '+topChains+', and more, branch by branch';
 $('pre-stat-pins').textContent=st.pins;
 $('pre-stat-pins-l').textContent='verified map pins; '+(st.total-st.pins)+' branches have no verified coordinates and are listed without a pin';
 $('pre-stat-tiera').textContent=st.tierA;
 $('pre-stat-tierb').textContent=st.tierB;
 $('pre-stat-unique').textContent=st.unique;
 $('pre-stat-tierb-l').textContent='Tier B — named curriculum/framework; '+st.tierC+' Tier C generic playway, '+st.tierU+' Tier U unverified';
 $('pre-cov-ratio').textContent=st.ratio+' of '+st.total;
 $('pre-cov-class').textContent=st.classStrength+' of '+st.total;
 $('pre-cov-fee').textContent=st.fees+' of '+st.total;
 $('pre-cov-rating').textContent=st.ratings+' of '+st.total;
 $('pre-legend-pins').textContent=st.pins+' of '+st.total;
 Array.prototype.forEach.call(document.querySelectorAll('.pre-tier-a-n'),function(el){el.textContent=st.tierA});
 Array.prototype.forEach.call(document.querySelectorAll('.pre-tier-b-n'),function(el){el.textContent=st.tierB});
 Array.prototype.forEach.call(document.querySelectorAll('.pre-tier-c-n'),function(el){el.textContent=st.tierC});
 Array.prototype.forEach.call(document.querySelectorAll('.pre-tier-u-n'),function(el){el.textContent=st.tierU});
 Array.prototype.forEach.call(document.querySelectorAll('.pre-unique-n'),function(el){el.textContent=st.unique});
 $('preped').innerHTML='<option value="all">All pedagogy tiers</option>'
  +'<option value="A">Tier A — distinctive ('+st.tierA+')</option>'
  +'<option value="B">Tier B — named framework ('+st.tierB+')</option>'
  +'<option value="C">Tier C — generic playway ('+st.tierC+')</option>'
  +'<option value="U">Tier U — unverified ('+st.tierU+')</option>';
 $('preunique').innerHTML='<option value="all">All preschools ('+st.total+')</option>'
  +'<option value="unique">Unique pedagogy — additions + Tier A ('+st.uniqueUnion+')</option>'
  +'<option value="flagged">Unique additions only — above the '+(st.total-st.unique)+' cap ('+st.unique+')</option>';
}
function preSearchText(p){
 if(p._psearch)return p._psearch;
 p._psearch=(p.preschool_name+' '+p._chain+' '+p.brand_chain+' '+p.branch_area+' '+p._zone+' '+p.zone+' '
  +p.programmes.join(' ')+' '+p.pedagogy+' '+((p.curriculum_details||{}).curriculum_name||'')+' '
  +(p.tags||[]).join(' ')+(p._daycare?' daycare':'')+(p.unique_pedagogy_addition?' unique pedagogy addition unique-pedagogy-addition':'')+(p.pedagogy_tier==='A'?' unique pedagogy tier a':'')).toLowerCase();
 return p._psearch;
}
function applyPreFilters(keepShown){
 var q=$('preq').value.trim().toLowerCase(),tag=normTag($('pretag').value),ch=$('prechain').value,
 prog=$('preprog').value,ped=$('preped').value,uniq=$('preunique').value,z=$('prezone').value,day=$('preday').value;
 filtered=PRE.filter(function(p){
  if(ch!=='all'&&p._chain!==ch)return false;
  if(prog!=='all'&&p._cats.indexOf(prog)<0)return false;
  if(ped!=='all'&&p.pedagogy_tier!==ped)return false;
  if(uniq==='flagged'&&!p.unique_pedagogy_addition)return false;
  if(uniq==='unique'&&!p.unique_pedagogy_addition&&p.pedagogy_tier!=='A')return false;
  if(z!=='all'&&p._zone!==z)return false;
  if(day==='yes'&&!p._daycare)return false;
  if(q&&preSearchText(p).indexOf(q)<0)return false;
  if(tag&&(p.tags||[]).map(normTag).join(' | ').indexOf(tag)<0)return false;
  return true});
 var sort=$('presort').value,order={A:0,B:1,C:2,U:3};
 filtered.sort(function(a,c){
  if(sort==='name')return a.preschool_name.localeCompare(c.preschool_name);
  if(sort==='chain')return a._chain.localeCompare(c._chain)||a.branch_area.localeCompare(c.branch_area);
  if(sort==='area')return a.branch_area.localeCompare(c.branch_area)||a.preschool_name.localeCompare(c.preschool_name);
  if(sort==='rating')return (c.google_rating||0)-(a.google_rating||0);
  return order[a.pedagogy_tier]-order[c.pedagogy_tier]||((c.unique_pedagogy_addition?1:0)-(a.unique_pedagogy_addition?1:0))||a.preschool_name.localeCompare(c.preschool_name)});
 var n=0;filtered.forEach(function(p){p.pinNo=p.lat==null?null:++n});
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
 if(!web)return '<span class="chip evlow">Limited public evidence — no official website found</span>';
 return '<span class="chip evok">Official website checked</span>';
}
function riskFlags(s){
 var flags=[],name=s.school_name,campus=s.campus_branch||'';
 var blob=((s.confidence_notes||'')+' '+(s.board_affiliation||'')+' '+(s.infrastructure_quality_evidence||'')).toLowerCase();
 if(/shining spiral/i.test(name))flags.push('Continuity risk: fire destroyed the Grades section on 9 Nov 2026 and a rebuilding fundraiser is under way. Verify operating status, rebuilt classrooms and board/recognition pathway in writing before considering admission.');
 if(/brighton public/i.test(name))flags.push('High risk: premises were reported sealed over BU permission and recognition was reported at risk (2025 press coverage; resolution not retrieved). Do not pay fees until BU/recognition documents are seen.');
 if(/seventh-day/i.test(name))flags.push('Regulatory dispute: a Dec 2025 state takeover order barred fresh admissions; it was later reported withdrawn, with fresh notices in 2026. Confirm current Class 1 admission availability directly with the school.');
 if(/apollo/i.test(name)&&/vasna/i.test(campus))flags.push('Two Apollo CBSE records exist in Vasna (430551 for this Narayan Nagar Road address and 430281 at the Nirman High School address). Confirm exactly which unit/campus you are applying to.');
 if(/apollo/i.test(name)&&/gota/i.test(campus))flags.push('Board conflict: aggregators claim CBSE, but the UDISE-derived listing shows State Board and no CBSE SARAS record for Gota was found. Verify the board in writing.');
 if(/cosmos castle/i.test(name)&&/sg road|makarba/i.test(campus))flags.push('Name change/confusion: the affiliation extension letter and website now use “Doon Castle International School” for this SG Road/Makarba address (same CBSE affiliation 430140). Verify the current legal/operating name — Doon Castle also appears as its own entry in this list.');
 if(/doon castle/i.test(name))flags.push('Name change/confusion: this Makarba/SG Highway campus (CBSE affiliation 430140) was previously listed as Cosmos Castle International School SG Road, which also appears as its own entry in this list. Verify the current legal/operating name before applying.');
 if(/geneva/i.test(name))flags.push('Affiliation status: CBSE affiliation 430609 is on record, but IB PYP/MYP/DP is proposed/candidate on the official site with conflicting aggregator claims of authorisation. Verify exact IB authorisation per programme.');
 if(/unitedworld/i.test(name))flags.push('New school (opened 2026): CBSE affiliation was proposed/applied for, not confirmed retrieved. Watchlist only until the affiliation grant is seen.');
 if(/advait/i.test(name))flags.push('Affiliation status: described as a proposed/upcoming CBSE institution; no CBSE affiliation number was retrieved. Obtain the affiliation letter in writing.');
 if(/ssrvm|ravishankar/i.test(name)&&/satellite/i.test(campus))flags.push('Affiliation status: the school claims CBSE at Satellite, but the CBSE SARAS record found (430205) is for the Godhavi campus; no separate Satellite affiliation record was found. Confirm in writing, including the pathway after Class 8.');
 if(/gyanhills/i.test(name))flags.push('New 2026 school with no CBSE affiliation number retrieved — affiliation and viability unverified.');
 return flags;
}
function preCardHTML(p,i){
 var t=p.pedagogy_tier;
 return '<article class="card" data-i="'+i+'"><h3><span class="num" style="background:'+PRETIER[t].color+'">'+(p.pinNo==null?'–':p.pinNo)+'</span>'
 +'<button type="button" class="cardtitle" data-open="'+i+'">'+esc(p.preschool_name)+'</button></h3>'
 +'<div class="meta">'+ico('pin')+esc(p._chain)+' · '+esc(p.branch_area)+'</div>'
 +'<div class="facts">'
 +fact('clock','Programmes',esc(p.programmes.slice(0,4).join(' · '))+(p.programmes.length>4?' · +'+(p.programmes.length-4)+' more':''))
 +fact('users','Teacher–student ratio',p.teacher_student_ratio?esc(String(p.teacher_student_ratio).split('(')[0].trim()):'<span class="nv">Not publicly verified</span>')
 +fact('star','Google rating',p.google_rating!=null?rating(p):'<span class="nv">No rating found</span>')
 +fact('book','Pedagogy',esc(p.pedagogy||PRETIER[t].label))
 +'</div>'
 +'<div class="kv"><span class="chip '+t+'">'+PRETIER[t].label+'</span>'
 +(p.unique_pedagogy_addition?'<span class="chip unique">Unique pedagogy addition</span>':'')
 +(p._daycare?'<span class="chip">Daycare listed</span>':'')+'</div>'
 +'<div class="tagrow">'+tagChips(p,3)+((p.tags||[]).length>3?'<span class="small">+'+(p.tags.length-3)+' tags</span>':'')+'</div>'
 +'<button type="button" class="openbtn" data-open="'+i+'">View preschool '+ico('arrow')+'</button></article>';
}
function cardHTML(s,i){
 if(s.isPre)return preCardHTML(s,i);
 var t=s.pedagogy_audit.new_tier,flags=riskFlags(s);
 return '<article class="card" data-i="'+i+'"><h3><span class="num" style="background:'+TIER[t].color+'">'+(s.pinNo==null?'–':s.pinNo)+'</span>'
 +'<button type="button" class="cardtitle" data-open="'+i+'">'+esc(s.school_name)+'</button></h3>'
 +'<div class="meta">'+ico('pin')+esc(s.campus_branch)+' · '+esc(s.area)+'</div>'
 +(flags.length?'<p class="riskline">'+ico('alert')+'<span>'+esc(flags[0].split(':')[0])+' — see home page</span></p>':'')
 +'<div class="facts">'
 +fact('book','Board',s.boards.map(function(b){return BOARD[b]}).join(' / '))
 +fact('rupee','Class 1 fee / year',inr(s.fee_class_1_inr_annual))
 +fact('star','Google rating',rating(s))
 +fact('pin','Area score',s.area_elite_score_1_to_10+'/10')
 +'</div>'
 +'<div class="kv"><span class="chip '+t+'">'+TIER[t].label+'</span>'+evidenceBadge(s)+'</div>'
 +'<div class="tagrow">'+tagChips(s,3)+(tagsOf(s).length>3?'<span class="small">+'+(tagsOf(s).length-3)+' tags</span>':'')+'</div>'
 +'<button type="button" class="openbtn" data-open="'+i+'">View school '+ico('arrow')+'</button></article>';
}
function renderCards(){
 var slice=filtered.slice(0,shownCount);
 $('cards').innerHTML=filtered.length?slice.map(function(s){return cardHTML(s,filtered.indexOf(s))}).join('')
  :(mode==='preschools'?'<p>No preschools match these filters. Loosen the chain, programme or tag, or reset.</p>':'<p>No schools match these filters. Loosen the fee cap, rating floor or tag, or reset.</p>');
 Array.prototype.forEach.call($('cards').querySelectorAll('[data-open]'),function(el){
  el.addEventListener('click',function(){openSchool(filtered[+el.dataset.open])});
 });
 Array.prototype.forEach.call($('cards').querySelectorAll('.card'),function(el){
  var s=filtered[+el.dataset.i];
  el.addEventListener('mouseenter',function(){highlight(s)});
  el.addEventListener('mouseleave',function(){highlight(null)});
 });
 bindTagChips($('cards'));
 var more=$('showmore');
 if(filtered.length>shownCount){more.hidden=false;more.textContent='Show more '+(mode==='preschools'?'preschools':'schools')+' ('+shownCount+' of '+filtered.length+' shown)'}
 else more.hidden=true;
 var noPin=filtered.filter(function(s){return s.lat==null});
 var noun=mode==='preschools'?'preschool':'school';
 $('mapnote').innerHTML=noPin.length?('<details class="nopin"><summary>'+noPin.length+' matching '+noun+(noPin.length===1?' has':'s have')
  +' no map pin — coordinates could not be verified, so none are invented. Tap to list them.</summary><p class="small">'
  +noPin.map(function(s){return esc(s.school_name)+' ('+esc(s.area)+')'}).join(' · ')
  +'</p><p class="small">Each remains in the list with an “Open in maps” link on its home page.</p></details>'):'';
}
function highlight(s){
 selectedSchool=s;
 Array.prototype.forEach.call($('cards').querySelectorAll('.card'),function(el){
  el.classList.toggle('sel',!!s&&filtered[+el.dataset.i]===s)});
 Array.prototype.forEach.call(document.querySelectorAll('.fb-pin'),function(el){
  el.classList.toggle('pin--on',!!s&&places[+el.dataset.i]===s)});
 if(mapHandle&&!mapDead){var pi=s?places.indexOf(s):-1;
  try{mapHandle.selectPlace(pi>=0?pi:null)}catch(e){}}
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
function renderMap(){
 if(mapDead){renderFallback();return}
 if(mapHandle){try{mapHandle.destroy()}catch(e){} mapHandle=null}
 if(!places.length){
  $('map').innerHTML='<p style="padding:20px" class="sans">No pinned '+(mode==='preschools'?'preschools':'schools')+' match these filters.</p>';return}
 $('map').innerHTML='';
 var pts=places.map(function(s){return{lat:s.lat,lng:s.lng,label:s.school_name,school:s}});
 try{
 mapHandle=MapHelpers.mountMap($('map'),{places:pts,baseStyle:'light',
  marker:function(place,i,sel){var t=place.school.pedagogy_audit.new_tier;
   return '<div class="pin'+(sel?' pin--on':'')+'" style="background:'+TIER[t].color+'" title="'+esc(place.label)+'"><i>'+place.school.pinNo+'</i></div>'},
  onSelectPlace:function(i){
   if(i==null){highlight(null);return}
   var s=places[i];if(!s)return;
   highlight(s);openSchool(s)}
 },showFallback);
 if(!mapHandle)showFallback();
 }catch(e){showFallback()}
}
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
function fbApply(anim){
 var v=$('fb-view'),vw=v.clientWidth,vh=v.clientHeight,st=$('fb-stage');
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
function renderFallback(){
 fbSizeStage();
 $('fb-empty').hidden=places.length>0;$('fb-empty').textContent='No pinned '+(mode==='preschools'?'preschools':'schools')+' match these filters.';
 $('fb-pins').innerHTML=places.map(function(s,i){
  var p=fbProject(s.lat,s.lng),t=s.pedagogy_audit.new_tier;
  return '<button type="button" class="fb-pin'+(s===selectedSchool?' pin--on':'')+'" data-i="'+i
   +'" style="left:'+(p.fx*100)+'%;top:'+(p.fy*100)+'%;background:'+TIER[t].color
   +'" title="'+esc(s.school_name)+'" aria-label="Pin '+s.pinNo+': '+esc(s.school_name)+' — open home page"><i>'+s.pinNo+'</i></button>';
 }).join('');
 Array.prototype.forEach.call($('fb-pins').querySelectorAll('.fb-pin'),function(el){
  var s=places[+el.dataset.i];
  el.addEventListener('pointerdown',function(e){e.stopPropagation()});
  el.addEventListener('click',function(){highlight(s);openSchool(s)});
  el.addEventListener('mouseenter',function(){highlight(s)});
 });
 fbFit(true);
}
function fbZoom(factor,cx,cy){
 var v=$('fb-view');
 if(cx==null){cx=v.clientWidth/2;cy=v.clientHeight/2}
 var k2=Math.max(0.85,Math.min(4.5,fbView.k*factor)),r=k2/fbView.k;
 fbView.tx=cx-(cx-fbView.tx)*r;fbView.ty=cy-(cy-fbView.ty)*r;fbView.k=k2;
 fbApply(true);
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
function trunc(s,n){s=String(s||'');return s.length>n?s.slice(0,n-1).replace(/\s+\S*$/,'')+'…':s}
function bullets(arr,cls){arr=(arr||[]).filter(Boolean);return arr.length?'<ul class="'+(cls||'tight')+'">'+arr.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>':'<p class="nv">Not publicly verified</p>'}
function feeChart(s){
 var cls=[1,3,6,10],vals=cls.map(function(c){return s['fee_class_'+c+'_inr_annual']});
 var pts=vals.map(function(v,i){return v==null?null:{c:cls[i],v:v,i:i}}).filter(Boolean);
 if(pts.length<2)return '<p class="small">Fee chart needs at least two verified class fees — this school has '+pts.length+', so no progression is drawn (missing fees are never interpolated).</p>';
 var W=560,H=210,L=64,R=18,T=26,B=36,max=Math.max.apply(null,pts.map(function(p){return p.v}))*1.18;
 function X(i){return L+(W-L-R)*i/3} function Y(v){return H-B-(H-T-B)*v/max}
 var seg='';
 for(var i=0;i<3;i++){if(vals[i]!=null&&vals[i+1]!=null)
  seg+='<line x1="'+X(i)+'" y1="'+Y(vals[i])+'" x2="'+X(i+1)+'" y2="'+Y(vals[i+1])+'" stroke="var(--acc)" stroke-width="2.5"/>'}
 var dots=pts.map(function(p){return '<circle cx="'+X(p.i)+'" cy="'+Y(p.v)+'" r="5" fill="var(--acc2)"/>'
  +'<text x="'+X(p.i)+'" y="'+(Y(p.v)-11)+'" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">₹'+Math.round(p.v/1000)+'k</text>'}).join('');
 var axis=cls.map(function(c,i){return '<text x="'+X(i)+'" y="'+(H-12)+'" text-anchor="middle" font-size="13" fill="var(--mut)">Class '+c+(vals[i]==null?' (n/v)':'')+'</text>'}).join('');
 return '<svg class="feechart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Fee progression chart plotting only verified fees: '+pts.map(function(p){return 'Class '+p.c+' ₹'+p.v.toLocaleString('en-IN')}).join(', ')+'">'
  +'<line x1="'+L+'" y1="'+(H-B)+'" x2="'+(W-R)+'" y2="'+(H-B)+'" stroke="var(--line)"/>'
  +'<text x="6" y="'+(T+4)+'" font-size="12" fill="var(--mut)">₹'+Math.round(max/1000)+'k</text>'+seg+dots+axis+'</svg>'
  +'<p class="small">Only verified fees are plotted; a missing class breaks the line — no interpolation.</p>';
}
function statRows(s){
 var k=s.key_stats||{};
 function v(x){if(x===true)return 'Yes';if(x===false)return 'No';return x==null||x===''?'<span class="nv">Not publicly verified</span>':esc(x)}
 var rows=[['Board / affiliation',txt(s.board_affiliation)],['Classes offered',txt(s.classes_offered)],
 ['Campus',esc(s.campus_branch)],['Area',esc(s.area)+' ('+esc(s.zone)+')'],
 ['Area elite score',s.area_elite_score_1_to_10+'/10 — '+esc(s.area_score_rationale)],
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
 var hl=[a.pedagogy_label+' ('+TIER[a.new_tier].label+')',
  'Board: '+trunc(s.board_affiliation,150)+' · Classes: '+trunc(s.classes_offered,80),
  s.area+' · area score '+s.area_elite_score_1_to_10+'/10'+(s.google_rating!=null?' · ★ '+s.google_rating+' from '+s.google_review_count+' reviews':' · no rating found'),
  s.fee_class_1_inr_annual!=null?'Class 1 fee ₹'+s.fee_class_1_inr_annual.toLocaleString('en-IN')+' ('+(s.fee_academic_year||'year as sourced')+')':'Class 1 fee not publicly verified — ask for the written fee card'];
 if(s.awards_or_rankings)hl.push('Recognition: '+trunc(s.awards_or_rankings,170));
 return {highlights:hl,
  pros:[s.parent_review_positive_paraphrase?('Parents (paraphrased): '+trunc(s.parent_review_positive_paraphrase,230)):null,
        s.play_area_availability?('Play: '+trunc(s.play_area_availability,200)):null,
        s.teacher_feedback_summary?('Teachers: '+trunc(s.teacher_feedback_summary,200)):null].filter(Boolean),
  cons:[s.parent_review_concern_paraphrase?('Parent concerns (paraphrased): '+trunc(s.parent_review_concern_paraphrase,230)):null,
        a.why_not_unique_or_caveat?('Pedagogy caveat: '+trunc(a.why_not_unique_or_caveat,200)):null,
        s.data_gaps?('Data gaps: '+trunc(s.data_gaps,200)):null].filter(Boolean),
  best:'Inference: families near '+s.area+' wanting '+(s.boards.map(function(b){return BOARD[b]}).join(' / '))+' schooling'
    +(a.new_tier==='A'?' with a genuinely distinctive pedagogy':a.new_tier==='B'?' with a different framework/ethos (not unique)':' in a mainstream model')
    +' — confirm fit on a campus visit; this line is derived from the fields above, not a school claim.',
  verify:['Written current Class 1 fee card with all inclusions/exclusions and refund terms',
    'Board affiliation/authorisation for the exact pathway your child would join',
    'Class 1 class size, play-area time and teacher stability on a visit',
    s.data_gaps?('Close the recorded data gaps: '+trunc(s.data_gaps,180)):null].filter(Boolean)};
}
function yesNo(v){return v===true?'Yes':v===false?'No':'<span class="nv">Not publicly verified</span>'}
function schoolPageHTML(s){
 var a=s.pedagogy_audit,t=a.new_tier,d=derived(s),p=s.profile||{},m=p.management||{},ad=p.admissions||{},ct=p.contact||{};
 var place={label:s.school_name,address:ct.address||s.full_address,locality:/gandhinagar/i.test(s.area+' '+s.full_address)?'Gandhinagar':'Ahmedabad',lat:s.lat,lng:s.lng};
 var searchUrl=window.MapHelpers?MapHelpers.mapsSearchUrl(place):null;
 var dirUrl=window.MapHelpers?MapHelpers.mapsDirectionsUrl(place):null;
 var website=ct.website||s.official_website;
 var flags=riskFlags(s);
 var sources=Array.from(new Set([].concat(s.all_source_urls||[],a.source_urls||[],p.profile_source_urls||[],ad.source_url?[ad.source_url]:[])));
 function row(k,v){return '<tr><th>'+k+'</th><td>'+v+'</td></tr>'}
 return '<div class="hero"><p class="crumb"><button type="button" class="ghost backbtn">← PinMySchool · All 200 schools</button></p>'
 +'<h1>'+esc(s.school_name)+'</h1>'
 +'<p class="herometa">'+ico('pin')+esc(s.campus_branch)+' · '+esc(s.area)+' · '+esc(s.zone)+' zone</p>'
 +'<p><span class="chip '+t+'">'+TIER[t].label+'</span><span class="chip add">'+GROUP[s.group]+'</span>'
 +s.boards.map(function(b){return '<span class="chip">'+BOARD[b]+'</span>'}).join('')+evidenceBadge(s)+'</p>'
 +'<div class="bigstats"><div><div class="n">'+(s.google_rating==null?'—':'★ '+Number(s.google_rating).toFixed(2).replace(/0$/,''))+'</div><div class="l">'+(s.google_rating==null?'No Google/Places rating found':s.google_review_count+' reviews')+'</div></div>'
 +'<div><div class="n">'+(s.fee_class_1_inr_annual==null?'—':'₹'+Math.round(s.fee_class_1_inr_annual/1000)+'k')+'</div><div class="l">Class 1 fee '+(s.fee_class_1_inr_annual==null?'not publicly verified':'per year, '+(s.fee_academic_year||'year as sourced'))+'</div></div>'
 +'<div><div class="n">'+(ad.nursery_available===true?'Yes':ad.nursery_available===false?'No':'—')+'</div><div class="l">Nursery '+(ad.nursery_available==null?'not publicly verified':'available')+'</div></div>'
 +'<div><div class="n">'+s.area_elite_score_1_to_10+'/10</div><div class="l">Area elite score (affluence, not quality)</div></div></div>'
 +'<div class="tagrow">'+tagChips(s)+'</div>'
 +(website?'<p class="herocta"><a class="btnlink" href="'+esc(website)+'" target="_blank" rel="noopener">Official website ↗</a>'
   +(ct.phone?' <a class="btnlink ghostlink" href="tel:'+esc(String(ct.phone).replace(/[^+\d]/g,''))+'">Call '+esc(ct.phone)+'</a>':'')
   +(searchUrl?' <a class="btnlink ghostlink" href="'+esc(searchUrl)+'" target="_blank" rel="noopener">Open in maps ↗</a>':'')+'</p>':'')
 +'</div>'
 +flags.map(function(f){return '<div class="alert risk"><b>⚠ '+esc(f)+'</b></div>'}).join('')
 +'<nav class="subnav sans" aria-label="School page sections">'
 +[['Overview','sec-about'],['Admissions','sec-admissions'],['Fees','sec-fees'],['Pedagogy','sec-pedagogy'],['Facilities','sec-facilities'],['Management','sec-management'],['Strengths','sec-awards'],['Feedback','sec-feedback'],['Contact','sec-contact'],['Sources','sec-sources']].map(function(x){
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
 +'<p class="small">Principal names conflict across sources for many schools (official site vs CBSE SARAS vs disclosure). Where sources disagreed, the note above says so — verify who is principal today before relying on it.</p></details>'
 +'<details id="sec-admissions" open><summary>Admissions — next year, including nursery</summary>'
 +'<p class="small">The academic year below is shown <b>only where the school itself states it</b> (a mix of 2027–28 and 2026–27 across the 200). Where it says “Not publicly verified”, the school has not published next-year admission details that could be retrieved — use the admission contact and ask directly. Nothing here is estimated.</p>'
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
 +'<details id="sec-fees"><summary>Fees (annual, INR)</summary><table><tr><th>Class</th><th>Annual fee</th></tr>'
 +[1,3,6,10].map(function(c){return '<tr><td>Class '+c+'</td><td>'+inr(s['fee_class_'+c+'_inr_annual'])+'</td></tr>'}).join('')+'</table>'
 +feeChart(s)
 +'<p><b>Fee year:</b> '+txt(s.fee_academic_year)+'<br><b>Includes/excludes:</b> '+txt(s.fee_includes_excludes)
 +'<br><b>Confidence:</b> '+txt(s.fee_confidence)+srcLink(s.fee_source_url,'fee source')
 +(s.fee_trend_note?'<br><b>Fee note:</b> '+esc(s.fee_trend_note):'')+'</p></details>'
 +'<details id="sec-pedagogy"><summary>Curriculum &amp; pedagogy</summary><p>'+txt(s.curriculum_pedagogy)+'</p>'
 +'<div class="alert"><b>'+esc(a.pedagogy_label)+' — '+TIER[t].label+'</b><br>'+esc(a.evidence_summary)
 +'<br><b>Caveat:</b> '+esc(a.why_not_unique_or_caveat)
 +'<br><span class="small">Evidence strength: '+esc(a.evidence_strength||'—')+'</span></div></details>'
 +'<details id="sec-facilities"><summary>Facilities</summary><table>'
 +row('Play area',txt(s.play_area_availability))+row('Sports facilities',txt(s.sports_facilities))
 +row('Infrastructure evidence',txt(s.infrastructure_quality_evidence))+'</table></details>'
 +'<details id="sec-awards"><summary>Awards, strengths &amp; watch-outs</summary><table>'
 +row('Award / ranking',txt(s.awards_or_rankings))+row('Awarding authority',txt(s.awarding_authority))
 +row('Year',txt(s.award_year))
 +row('Source',s.award_source_url?'<a href="'+esc(s.award_source_url)+'" target="_blank" rel="noopener">'+esc(s.award_source_url)+'</a>':'<span class="nv">Not publicly verified</span>')
 +'</table><p class="small">EducationWorld/Cfore/Times rankings are perceptual surveys, not government accreditation or measured learning outcomes.</p>'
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
 +row('Address',esc(ct.address||s.full_address))
 +row('Map',searchUrl?'<a href="'+esc(searchUrl)+'" target="_blank" rel="noopener">Open in maps</a> · <a href="'+esc(dirUrl)+'" target="_blank" rel="noopener">Directions</a>':'<span class="nv">Not publicly verified</span>')
 +'</table><p class="small">'+esc(s.pin_note||'')+'</p></details>'
 +'<details id="sec-sources"><summary>Data gaps, confidence &amp; sources</summary>'
 +'<p><b>Gaps:</b> '+txt(Array.isArray(s.data_gaps)?s.data_gaps.join('; '):s.data_gaps)
 +'<br><b>Confidence notes:</b> '+txt(s.confidence_notes)+'</p>'
 +'<h3>All sources</h3><ul class="src">'+sources.map(function(u){return '<li><a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(u)+'</a></li>'}).join('')+'</ul>'
 +'<p><button type="button" class="ghost backbtn">← Back to all 200 schools</button></p></details>';
}

function listOrText(v){
 if(Array.isArray(v))return bullets(v);
 if(v)return '<p>'+esc(v)+'</p>';
 return '<p class="nv">Not publicly verified</p>';
}
function prePageHTML(p){
 var t=p.pedagogy_tier,cd=p.curriculum_details||{},f=p.fees||{},fac=p.facilities||{},
     mg=p.management||{},ad=p.admissions||{};
 var place={label:p.preschool_name,address:p.address,locality:/gandhinagar/i.test(p.branch_area+' '+p.address)?'Gandhinagar':'Ahmedabad',lat:p.lat,lng:p.lng};
 var searchUrl=window.MapHelpers?MapHelpers.mapsSearchUrl(place):null;
 var ratioShort=p.teacher_student_ratio?String(p.teacher_student_ratio).split('(')[0].trim():null;
 var ratioKind=p.teacher_student_ratio&&/chain claim/i.test(p.teacher_student_ratio)
   ?'Chain claim — not branch-verified':(p.teacher_student_ratio?'As published — verify at branch':'Not publicly verified');
 function row(k,v){return '<tr><th>'+k+'</th><td>'+v+'</td></tr>'}
 var feeVal=function(v){return v==null?'<span class="nv">Not publicly verified</span>':'₹'+Number(v).toLocaleString('en-IN')};
 return '<div class="hero"><p class="crumb"><button type="button" class="ghost backbtn">← PinMySchool · All '+PRE.length+' preschools</button></p>'
 +'<h1>'+esc(p.preschool_name)+'</h1>'
 +'<p class="herometa">'+ico('pin')+esc(p._chain)+' · '+esc(p.branch_area)+' · '+esc(p._zone)+' zone</p>'
 +'<p><span class="chip '+t+'">'+PRETIER[t].label+'</span>'
 +(p.unique_pedagogy_addition?'<span class="chip unique">Unique pedagogy addition — above the 170 cap</span>':'')
 +'<span class="chip add">'+esc(p.franchise_or_company_owned)+'</span>'
 +(p._daycare?'<span class="chip">Daycare listed</span>':'')+'</p>'
 +'<div class="bigstats"><div><div class="n">'+(p.google_rating==null?'—':'★ '+Number(p.google_rating).toFixed(2).replace(/0$/,''))+'</div><div class="l">'+(p.google_rating==null?'No Google rating found (only '+PRESTATS.ratings+' of '+PRESTATS.total+' have one)':p.google_review_count+' reviews')+'</div></div>'
 +'<div><div class="n">'+(ratioShort?esc(ratioShort):'—')+'</div><div class="l">Teacher–student ratio · '+esc(ratioKind)+'</div></div>'
 +'<div><div class="n">'+(p.class_strength?esc(String(p.class_strength).split('(')[0].trim()):'—')+'</div><div class="l">Class strength '+(p.class_strength?'as published':'not publicly verified')+'</div></div>'
 +'<div><div class="n">'+p.area_elite_score+'/10</div><div class="l">Area elite score (affluence, not quality)</div></div></div>'
 +'<div class="tagrow">'+tagChips(p)+'</div>'
 +'<p class="herocta">'+(p.website?'<a class="btnlink" href="'+esc(p.website)+'" target="_blank" rel="noopener">Official website ↗</a> ':'')
 +(p.phone?' <a class="btnlink ghostlink" href="tel:'+esc(String(p.phone).replace(/[^+\d]/g,''))+'">Call '+esc(p.phone)+'</a>':'')
 +(searchUrl?' <a class="btnlink ghostlink" href="'+esc(searchUrl)+'" target="_blank" rel="noopener">Open in maps ↗</a>':'')+'</p>'
 +'</div>'
 +'<nav class="subnav sans" aria-label="Preschool page sections">'
 +[['Overview','sec-pre-programmes'],['Pedagogy','sec-pre-pedagogy'],['Class & ratio','sec-pre-ratio'],['Fees','sec-pre-fees'],['Admissions','sec-pre-admissions'],['Timings & safety','sec-pre-facilities'],['Class 1 pathway','sec-pre-pathway'],['Management','sec-pre-management'],['Contact','sec-pre-contact'],['Sources','sec-pre-sources']].map(function(x){
   return '<button type="button" class="subnavbtn" data-sec="'+x[1]+'">'+x[0]+'</button>'}).join('')+'</nav>'
 +(p.unique_pedagogy_addition?'<div class="alert"><b>Unique pedagogy addition.</b> This preschool was added above the 170-preschool base list because its pedagogy or learning environment is genuinely distinctive'
 +(t==='A'?' (Tier A, evidenced in daily practice).':' — exceptionally strong Tier B, not Tier A: read the caveat in Pedagogy &amp; curriculum below before treating it as fully “unique”.')
 +'</div>':'')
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
 +'<div class="alert"><b>'+esc(p.pedagogy)+' — '+PRETIER[t].label+'</b><br>'+esc(p.pedagogy_evidence)+'</div><table>'
 +row('Curriculum name',txt(cd.curriculum_name))
 +row('Focus areas',(cd.focus_areas&&cd.focus_areas.length)?esc(cd.focus_areas.join(' · ')):'<span class="nv">Not publicly verified</span>')
 +row('Language of instruction',txt(cd.language_of_instruction))
 +row('Assessment approach',txt(cd.assessment_approach))+'</table></details>'
 +'<details id="sec-pre-ratio"><summary>Class strength, ratio &amp; teachers</summary><table>'
 +row('Class strength',txt(p.class_strength))
 +row('Teacher–student ratio',p.teacher_student_ratio?esc(p.teacher_student_ratio)+' <span class="chip">'+esc(ratioKind)+'</span>':'<span class="nv">Not publicly verified</span>')
 +row('Teacher qualification',txt(p.teacher_qualification))
 +row('Total capacity',txt(p.total_capacity))+'</table>'
 +'<p class="small">Across the '+PRESTATS.total+' preschools, ratio is published for '+PRESTATS.ratio+' (mostly chain claims) and class strength for just '+PRESTATS.classStrength+'. Count children and adults in the actual classroom on your visit — that is the real ratio.</p></details>'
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
 +'<details id="sec-pre-fees"><summary>Fees</summary><table>'
 +row('Monthly fee',feeVal(f.monthly))
 +row('Annual fee',feeVal(f.annual))
 +row('Admission fee',feeVal(f.admission_fee))
 +row('Fee year',txt(f.year))
 +row('Inclusions',txt(f.inclusions))+'</table>'
 +(f.notes?'<p><b>Fee note:</b> '+esc(f.notes)+'</p>':'')
 +'<p class="small">Only '+PRESTATS.fees+' of the '+PRESTATS.total+' preschools have a published fee figure; directory ranges were rejected as generic. Ask for the written fee card with inclusions, refund terms and annual escalation.</p></details>'
 +'<details id="sec-pre-admissions" open><summary>Admissions &amp; trial class</summary>'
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
 +'</table></details>'
 +'<details id="sec-pre-sources"><summary>Sources &amp; data gaps</summary>'
 +'<h3>Sources</h3>'+((p.sources&&p.sources.length)?'<ul class="tight">'+p.sources.map(function(u){return '<li><a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(u)+'</a></li>'}).join('')+'</ul>':'<p class="nv">Not publicly verified</p>')
 +'<h3>Data gaps</h3>'+bullets(p.data_gaps)
 +(p.confidence_notes?'<p class="small"><b>Confidence note:</b> '+esc(p.confidence_notes)+'</p>':'')
 +'</details>';
}
function openSchool(s,push){
 if(!s)return;
 if(!currentSchool)lastScroll=window.scrollY;
 currentSchool=s;mode=s.isPre?'preschools':'schools';
 $('tab-schools').setAttribute('aria-selected',s.isPre?'false':'true');
 $('tab-preschools').setAttribute('aria-selected',s.isPre?'true':'false');
 $('tab-board').setAttribute('aria-selected','false');
 $('schoolpage').innerHTML=s.isPre?prePageHTML(s):schoolPageHTML(s);
 $('schoolpage').hidden=false;
 $('home').hidden=true;$('boardpage').hidden=true;
 document.title=s.school_name+' — '+s.area+' | PinMySchool';
 var hash=(s.isPre?'#preschool/':'#school/')+s.id;
 if(push!==false&&location.hash!==hash)history.pushState(null,'',hash);
 window.scrollTo(0,0);
 Array.prototype.forEach.call($('schoolpage').querySelectorAll('.backbtn'),function(el){
  el.addEventListener('click',function(){closeSchool()})});
 bindTagChips($('schoolpage'));
 Array.prototype.forEach.call($('schoolpage').querySelectorAll('.subnavbtn'),function(el){
  el.addEventListener('click',function(){var t=$(el.dataset.sec);if(t){if(t.tagName==='DETAILS')t.open=true;t.scrollIntoView({block:'start'})}})});
}
function closeSchool(skipHash){
 currentSchool=null;
 $('schoolpage').hidden=true;$('schoolpage').innerHTML='';
 $('home').hidden=false;setTab(mode);
 if(!skipHash&&location.hash)history.pushState(null,'',location.pathname+location.search);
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
 $('chartnote').textContent='These graphs follow your filters — currently '+n+' of '+DATA.length+' schools. Only verified values are plotted; sample sizes are shown on each graph.';
 var boardPairs=Object.keys(BOARD).map(function(b){return [BOARD[b],filtered.filter(function(s){return s.boards.indexOf(b)>=0}).length]});
 var tierPairs=['A','B','C','U'].map(function(t){return [TIER[t].label.replace(' — ',' '),filtered.filter(function(s){return s.pedagogy_audit.new_tier===t}).length]});
 var fees=filtered.filter(function(s){return s.fee_class_1_inr_annual!=null});
 var bins=[['Under ₹50k',0,50000],['₹50–75k',50000,75000],['₹75k–1L',75000,100000],['₹1–1.5L',100000,150000],['₹1.5–2L',150000,200000],['₹2L+',200000,Infinity]];
 var binPairs=bins.map(function(b){return [b[0],fees.filter(function(s){return s.fee_class_1_inr_annual>=b[1]&&s.fee_class_1_inr_annual<b[2]}).length]});
 var both=filtered.filter(function(s){return s.fee_class_1_inr_annual!=null&&s.google_rating!=null});
 var scatter;
 if(both.length<2){scatter='<p class="small">Only '+both.length+' filtered school(s) have both a verified Class 1 fee and a rating — too few to plot honestly.</p>'}
 else{
  var W=520,H=250,L=44,R=14,T=14,B=38;
  var fmax=Math.max.apply(null,both.map(function(s){return s.fee_class_1_inr_annual}))*1.08;
  function X(v){return L+(W-L-R)*v/fmax} function Y(v){return H-B-(H-T-B)*(v-3.4)/1.7}
  scatter='<svg class="feechart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Scatter of Google rating against Class 1 fee for '+both.length+' schools">'
   +[3.5,4,4.5,5].map(function(r){return '<line x1="'+L+'" y1="'+Y(r)+'" x2="'+(W-R)+'" y2="'+Y(r)+'" stroke="var(--line)"/><text x="4" y="'+(Y(r)+4)+'" font-size="12" fill="var(--mut)">'+r.toFixed(1)+'</text>'}).join('')
   +both.map(function(s){var small=(s.google_review_count||0)<20;
     return '<circle cx="'+X(s.fee_class_1_inr_annual)+'" cy="'+Y(Math.min(5,Math.max(3.4,s.google_rating)))+'" r="'+(small?4:6)+'" fill="'+TIER[s.pedagogy_audit.new_tier].color+'" fill-opacity="'+(small?0.45:0.85)+'"><title>'+esc(s.school_name)+' — ★'+s.google_rating+' ('+s.google_review_count+' reviews), Class 1 ₹'+s.fee_class_1_inr_annual.toLocaleString('en-IN')+'</title></circle>'}).join('')
   +'<text x="'+L+'" y="'+(H-10)+'" font-size="12" fill="var(--mut)">Class 1 fee → (max ₹'+Math.round(fmax/1000)+'k)</text>'
   +'<text x="'+(W-R)+'" y="'+(H-10)+'" text-anchor="end" font-size="12" fill="var(--mut)">★ rating</text></svg>'
   +'<p class="small">Faded small dots rest on fewer than 20 reviews — treat 5.0s on tiny samples as noise, not quality. Hover/tap a dot for the school.</p>';
 }
 $('chartgrid').innerHTML=
  '<div class="chartcard"><h3>Board mix</h3>'+barRows(boardPairs)
  +'<p class="small">A school with two pathways counts under both boards, so bars can sum to more than '+n+'.</p></div>'
  +'<div class="chartcard"><h3>Pedagogy tier mix</h3>'+barRows(tierPairs,['#0f7a4d','#1d6fb8','#8a8378','#64748b'])
  +'<p class="small">Tier A is the only “unique” label; Tier B is different-but-not-unique.</p></div>'
  +'<div class="chartcard"><h3>Class 1 fee distribution</h3>'+barRows(binPairs)
  +'<p class="small">Based on '+fees.length+' of '+n+' filtered schools with a verified Class 1 fee. Years and inclusions vary — check each home page before comparing.</p></div>'
  +'<div class="chartcard"><h3>Rating vs Class 1 fee</h3>'+scatter
  +'<p class="small">Based on '+both.length+' of '+n+' filtered schools with both values.</p></div>';
}
['q','tagq','group','ped','board','zone','score','fee','rating','sort','incfee','incrating'].forEach(function(id){
 $(id).addEventListener('input',function(){applyFilters()});$(id).addEventListener('change',function(){applyFilters()})});
$('reset').addEventListener('click',function(){
 $('q').value='';$('tagq').value='';$('group').value='all';$('ped').value='all';$('board').value='all';$('zone').value='all';
 $('score').value='0';$('fee').value='0';$('rating').value='0';$('sort').value='ped';
 $('incfee').checked=true;$('incrating').checked=true;applyFilters()});
$('showmore').addEventListener('click',function(){shownCount+=24;renderCards()});

/* Preschool filter wiring */
['preq','pretag','prechain','preprog','preped','preunique','prezone','preday','presort'].forEach(function(id){
 $(id).addEventListener('input',function(){applyFilters()});$(id).addEventListener('change',function(){applyFilters()})});
$('prereset').addEventListener('click',function(){
 $('preq').value='';$('pretag').value='';$('prechain').value='all';$('preprog').value='all';
 $('preped').value='all';$('preunique').value='all';$('prezone').value='all';$('preday').value='all';$('presort').value='ped';applyFilters()});
(function(){
 fillPreCounts();
 var chains={},zones={},tc={};
 PRE.forEach(function(p){chains[p._chain]=(chains[p._chain]||0)+1;zones[p._zone]=(zones[p._zone]||0)+1;
  (p.tags||[]).forEach(function(t){var k=normTag(t);tc[k]=(tc[k]||0)+1})});
 $('prechain').innerHTML='<option value="all">All chains + independent ('+PRE.length+')</option>'
  +Object.keys(chains).sort(function(a,b){return chains[b]-chains[a]||a.localeCompare(b)})
   .map(function(c){return '<option value="'+esc(c)+'">'+esc(c)+' ('+chains[c]+')</option>'}).join('');
 $('prezone').innerHTML='<option value="all">All zones</option>'
  +Object.keys(zones).sort().map(function(z){return '<option value="'+esc(z)+'">'+esc(z)+' ('+zones[z]+')</option>'}).join('');
 var top=Object.keys(tc).sort(function(a,b){return tc[b]-tc[a]});
 $('pretaglist').innerHTML=top.slice(0,120).map(function(t){return '<option value="'+esc(t)+'">'}).join('');
 var picks=['unique-pedagogy-addition','daycare','montessori','waldorf','franchise','playgroup','nursery','cctv','transport','meals','eurokids','kidzee'];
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
 var picks=['nursery-available','CBSE','GSEB','Cambridge','Montessori','Gujarati medium','English medium','gandhinagar-corridor','transport','playground','library','sports','girls','boys','boarding'];
 $('populartags').innerHTML='<span class="small">Popular tags:</span> '+picks.filter(function(t){return counts[normTag(t)]}).map(function(t){
  return '<button type="button" class="tagchip" data-tag="'+esc(t)+'">'+esc(t)+' ('+counts[normTag(t)]+')</button>'}).join('');
 bindTagChips($('populartags'));
})();
function uqCard(s){
 var a=s.pedagogy_audit;
 return '<article class="card"><h3><button type="button" class="cardtitle">'+esc(s.school_name)+'</button></h3><div class="meta">'+esc(s.area)+' · '+GROUP[s.group]+'</div>'
 +'<p style="margin:8px 0 4px"><b>'+esc(a.pedagogy_label)+'</b></p><p class="small" style="margin:0">'+esc(a.evidence_summary)+'</p>'
 +riskFlags(s).map(function(f){return '<p class="alert" style="margin:8px 0 0"><b>⚠ '+esc(f)+'</b></p>'}).join('')
 +'</article>';
}
['A','B'].forEach(function(t){
 var list=DATA.filter(function(s){return s.pedagogy_audit.new_tier===t});
 var el=$(t==='A'?'tierA':'tierB');
 var show=t==='A'?list:list.slice(0,12);
 el.innerHTML=show.map(uqCard).join('')
  +(t==='B'?'<p class="small">Showing 12 of '+list.length+' Tier B schools here — use the Pedagogy filter above (“Tier B only”) to see all '+list.length+' on the map and list.</p>':'');
 Array.prototype.forEach.call(el.querySelectorAll('.cardtitle'),function(c,i){c.addEventListener('click',function(){openSchool(show[i])})});
});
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
$('tab-schools').addEventListener('click',function(){if(currentSchool){currentSchool=null;$('schoolpage').hidden=true}setTab('schools');history.pushState(null,'',location.pathname+location.search);window.scrollTo(0,0)});
$('tab-preschools').addEventListener('click',function(){if(currentSchool){currentSchool=null;$('schoolpage').hidden=true}setTab('preschools');history.pushState(null,'','#preschools');window.scrollTo(0,0)});
$('tab-board').addEventListener('click',function(){setTab('board');history.pushState(null,'','#board');window.scrollTo(0,0)});
function selectBoard(id){
 Array.prototype.forEach.call(document.querySelectorAll('.selcard'),function(el){
  var on=el.dataset.board===id;el.classList.toggle('on',on);el.setAttribute('aria-pressed',on?'true':'false')});
 Array.prototype.forEach.call(document.querySelectorAll('[data-profile]'),function(el){
  el.hidden=el.dataset.profile!==id});}
Array.prototype.forEach.call(document.querySelectorAll('.selcard'),function(el){
 el.addEventListener('click',function(){selectBoard(el.dataset.board);
  var p=$('board-'+el.dataset.board);if(p)p.scrollIntoView({block:'start'})})});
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
var QUIZ={"title": "Which board fits your child?", "disclaimer": "Guidance, not a verdict. Board is only one factor; the specific school, teachers, commute, fees over 12 years and your child's temperament matter more. Verify authorisation/affiliation and admissions directly with shortlisted schools.", "max_possible": {"gseb": 28, "cbse": 36, "cisce": 28, "cambridge": 26, "ib": 33, "nios": 27}, "questions": [{"id": "learning_style", "decision_dimension": "Learning style", "why_this_matters": "Boards differ most in daily classroom method: inquiry/projects vs textbook structure vs detailed reading.", "question": "How does your child learn best right now?", "options": [{"label": "Asking questions, exploring, making projects", "scores": {"ib": 3, "cambridge": 2, "cisce": 1, "nios": 1}}, {"label": "Clear structure, textbooks, regular tests", "scores": {"cbse": 3, "gseb": 2, "cisce": 1}}, {"label": "Reading, language and detailed study", "scores": {"cisce": 3, "ib": 1, "cambridge": 1}}, {"label": "Too young to tell — keep options open", "scores": {"cbse": 2, "cambridge": 1, "cisce": 1}}], "counterfactual_template": "If your child's learning style were '{option}' instead, {board} would gain +{gain} points."}, {"id": "homework_assessment", "decision_dimension": "Homework & assessment", "why_this_matters": "Homework load and how progress is judged affect family life every week, not just exam years.", "question": "What homework and assessment style suits your family?", "options": [{"label": "Regular homework, frequent tests, clear marks", "scores": {"cbse": 3, "gseb": 2, "cisce": 1}}, {"label": "Projects, presentations and reflection over rote homework", "scores": {"ib": 3, "cambridge": 2, "nios": 2}}, {"label": "Detailed reading and long written assignments", "scores": {"cisce": 3, "ib": 1}}, {"label": "Light homework in early years, rigour later", "scores": {"cambridge": 2, "ib": 1, "gseb": 1, "nios": 1}}], "counterfactual_template": "If your family preferred '{option}' for homework/assessment, {board} would gain +{gain} points."}, {"id": "exam_pressure", "decision_dimension": "Exam pressure & workload", "why_this_matters": "Some boards concentrate stakes in board exams; others spread assessment across coursework and internal evaluation.", "question": "How does your child handle exam pressure and workload?", "options": [{"label": "Thrives with clear exams and competition", "scores": {"cbse": 2, "cisce": 2, "gseb": 1}}, {"label": "Does better with continuous assessment and projects", "scores": {"ib": 2, "cambridge": 2, "nios": 3}}, {"label": "Needs lower pressure in the early years", "scores": {"gseb": 2, "ib": 1, "nios": 2}}, {"label": "Can handle a heavy workload when interested", "scores": {"ib": 2, "cisce": 2, "cambridge": 1}}], "counterfactual_template": "If your child handled pressure as '{option}', {board} would gain +{gain} points."}, {"id": "budget", "decision_dimension": "Budget", "why_this_matters": "Researched Class 1 medians in Ahmedabad: GSEB ~₹29k, CBSE ~₹67k, CISCE ~₹92k, Cambridge ~₹1.9L, IB ~₹2.0L (small samples for some boards). Fees rise by senior classes, so budget for 12 years.", "question": "What annual fee budget can you sustain for 12 years, not just Class 1?", "options": [{"label": "Under ₹60,000 a year", "scores": {"gseb": 3, "cbse": 2, "nios": 3}}, {"label": "₹60,000–₹1.2 lakh a year", "scores": {"cbse": 3, "cisce": 2, "gseb": 1, "nios": 1}}, {"label": "₹1.2–₹2.5 lakh a year", "scores": {"cisce": 2, "cambridge": 2, "ib": 2, "cbse": 1}}, {"label": "Above ₹2.5 lakh if the value is clear", "scores": {"ib": 3, "cambridge": 3}}], "counterfactual_template": "If your sustainable budget were '{option}', {board} would gain +{gain} points. Reconsider whether the higher fee buys outcomes you actually want."}, {"id": "foreign_study", "decision_dimension": "End goal: foreign study", "why_this_matters": "IB and Cambridge are designed for international recognition; Indian boards can still lead abroad but need more bridging (subject choices, tests, predicted grades).", "question": "How likely is undergraduate study outside India after Class 12?", "options": [{"label": "Very likely / already planned", "scores": {"ib": 3, "cambridge": 3}}, {"label": "Possible — keep the door open", "scores": {"cambridge": 2, "ib": 2, "cisce": 1, "cbse": 1}}, {"label": "Unlikely — India first", "scores": {"cbse": 3, "gseb": 2, "cisce": 1, "nios": 1}}, {"label": "No idea yet", "scores": {"cbse": 2, "cambridge": 1, "cisce": 1}}], "counterfactual_template": "If foreign study after Class 12 were '{option}' instead, {board} would gain +{gain} points."}, {"id": "neet_jee", "decision_dimension": "End goal: NEET/JEE", "why_this_matters": "Eligibility is board-neutral, but syllabus alignment differs: CBSE is closest to NCERT-based NEET/JEE; IB's two-science diploma can block NEET subject requirements.", "question": "How important are NEET (medicine) or JEE (IIT/NIT engineering)?", "options": [{"label": "Primary goal", "scores": {"cbse": 4, "gseb": 2, "nios": 2}}, {"label": "Important option to keep open", "scores": {"cbse": 3, "gseb": 1, "cisce": 1, "nios": 1}}, {"label": "Possible, but not dominant", "scores": {"cisce": 2, "cbse": 1, "cambridge": 1}}, {"label": "Not a goal", "scores": {"ib": 2, "cambridge": 2, "cisce": 1}}], "counterfactual_template": "If NEET/JEE importance were '{option}', {board} would gain +{gain} points."}, {"id": "home_language_gujarati", "decision_dimension": "Language at home & Gujarati", "why_this_matters": "GSEB protects Gujarati literacy best; CBSE offers Gujarati as a subject; IB/Cambridge/CISCE are English-dominant with limited Gujarati.", "question": "What language is spoken at home, and how important is Gujarati literacy?", "options": [{"label": "Gujarati at home; strong Gujarati literacy is very important", "scores": {"gseb": 4, "cbse": 1}}, {"label": "Gujarati/Hindi at home; Gujarati as a subject is enough", "scores": {"cbse": 2, "gseb": 1, "cisce": 1}}, {"label": "English is already common at home; Gujarati is nice to have", "scores": {"cisce": 2, "cambridge": 2, "ib": 2}}, {"label": "We want English plus an additional foreign language", "scores": {"ib": 3, "cambridge": 1}}], "counterfactual_template": "If your language priority were '{option}', {board} would gain +{gain} points."}, {"id": "english_ambition", "decision_dimension": "English ambition", "why_this_matters": "CISCE, IB and Cambridge typically demand and build the most polished English writing; GSEB English-medium varies widely by school.", "question": "How important is polished English fluency and writing?", "options": [{"label": "Top priority — academic English writing matters most", "scores": {"cisce": 3, "ib": 2, "cambridge": 2}}, {"label": "Important, alongside Gujarati/Hindi", "scores": {"cbse": 2, "cisce": 1, "gseb": 1}}, {"label": "Functional English is enough", "scores": {"gseb": 2, "cbse": 1}}, {"label": "English plus global communication and presentation", "scores": {"ib": 3, "cambridge": 2}}], "counterfactual_template": "If your English ambition were '{option}', {board} would gain +{gain} points."}, {"id": "relocation_mobility", "decision_dimension": "Relocation & mobility", "why_this_matters": "CBSE transfers easiest within India; IB/Cambridge transfer best internationally; GSEB is Gujarat-bound; NIOS is location-flexible.", "question": "How likely is your family to relocate in the next 10 years?", "options": [{"label": "Outside India is possible", "scores": {"ib": 3, "cambridge": 2}}, {"label": "Within India is likely", "scores": {"cbse": 3, "cisce": 1}}, {"label": "Staying in Gujarat / Ahmedabad", "scores": {"gseb": 2, "cbse": 1, "cisce": 1}}, {"label": "Uncertain — flexibility matters most", "scores": {"cbse": 2, "nios": 2, "ib": 1}}], "counterfactual_template": "If your relocation outlook were '{option}', {board} would gain +{gain} points."}, {"id": "subject_breadth", "decision_dimension": "Subject breadth & choice", "why_this_matters": "IB keeps six subject groups to 18; CISCE is broad and detailed; CBSE/GSEB stream earlier into Science/Commerce/Arts; NIOS allows unusual combinations.", "question": "Which subject path do you want for Classes 9–12?", "options": [{"label": "Broad subjects kept open till 18, no early streaming", "scores": {"ib": 3, "cisce": 1, "cambridge": 1}}, {"label": "Science depth for competitive exams", "scores": {"cbse": 3, "gseb": 2}}, {"label": "Broad humanities, languages and commerce options", "scores": {"cisce": 3, "cbse": 1}}, {"label": "Flexible/unusual subject combinations, self-paced", "scores": {"nios": 3, "cambridge": 1}}], "counterfactual_template": "If your preferred subject path were '{option}', {board} would gain +{gain} points."}, {"id": "extracurricular", "decision_dimension": "Extracurricular breadth", "why_this_matters": "IB/Cambridge build CAS/creativity and research into the programme; CISCE schools often have strong co-curriculars; CBSE/GSEB vary by school; homeschool families arrange their own.", "question": "What extracurricular life do you want built into schooling?", "options": [{"label": "Sports, arts, service and research built into the programme", "scores": {"ib": 3, "cambridge": 2, "cisce": 1}}, {"label": "Strong school clubs, sports and cultural activities", "scores": {"cisce": 2, "cbse": 2, "cambridge": 1}}, {"label": "Olympiads and academic competitions first", "scores": {"cbse": 3, "gseb": 1}}, {"label": "We will arrange activities outside school ourselves", "scores": {"nios": 3, "gseb": 1}, "homeschool_signal": 2}], "counterfactual_template": "If your extracurricular preference were '{option}', {board} would gain +{gain} points."}, {"id": "commute_availability", "decision_dimension": "Commute & availability", "why_this_matters": "A theoretically better board loses to a good nearby school: long commutes cost sleep, play and family time for 12 years. Verified authorisation matters for IB/Cambridge.", "question": "What commute and school availability is realistic for your family?", "options": [{"label": "Only schools within ~30 minutes; mostly GSEB/CBSE nearby", "scores": {"gseb": 2, "cbse": 2}}, {"label": "Up to ~45 minutes; good CBSE/CISCE options nearby", "scores": {"cbse": 2, "cisce": 2}}, {"label": "A verified Cambridge/IB school is nearby and reachable", "scores": {"cambridge": 2, "ib": 2}}, {"label": "We would move home or accept a long commute for the right school", "scores": {"ib": 1, "cambridge": 1, "cisce": 1, "nios": 1}}], "counterfactual_template": "If your commute/availability reality were '{option}', {board} would gain +{gain} points. Reconsider commute before board prestige."}, {"id": "parent_time", "decision_dimension": "Parent time", "why_this_matters": "Homeschooling/NIOS only works with sustained parent teaching and organising time; school boards differ less here, so this mainly tests the homeschool path.", "question": "Can a parent give focused teaching/organising time most days, for years?", "options": [{"label": "Yes — 2+ hours daily; we want to teach at home", "scores": {"nios": 3}, "homeschool_signal": 3}, {"label": "Some time, with tutors/classes helping", "scores": {"nios": 2}, "homeschool_signal": 2}, {"label": "Limited time — school must do the teaching", "scores": {"cbse": 1, "gseb": 1, "cisce": 1}, "homeschool_signal": 0}, {"label": "No — both parents fully occupied", "scores": {"cbse": 1, "cisce": 1}, "homeschool_signal": -2}], "counterfactual_template": "If parent time available were '{option}', {board} would gain +{gain} points."}, {"id": "child_social", "decision_dimension": "Child temperament & social needs", "why_this_matters": "Daily peers and routine suit most children; a smaller/self-arranged social world suits some and harms others. This also tests homeschool fit.", "question": "How does your child do with peers and external structure?", "options": [{"label": "Needs daily peers, routine and teachers", "scores": {"cbse": 2, "cisce": 1, "gseb": 1}, "homeschool_signal": -2}, {"label": "Happy with smaller groups and activities we arrange", "scores": {"nios": 2}, "homeschool_signal": 2}, {"label": "School environment is currently harming learning or health", "scores": {"nios": 3}, "homeschool_signal": 3}, {"label": "Too young to tell", "scores": {"cbse": 1, "cambridge": 1}, "homeschool_signal": 0}], "counterfactual_template": "If your child's social/structure needs were '{option}', {board} would gain +{gain} points."}]};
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
 +(filterMap[top]?'<button type="button" class="qbtn" id="qsee">See '+BNAMES[top]+' schools in the 200 →</button>'
   :'<button type="button" class="qbtn" id="qsee">Read homeschooling guidance ↑</button>')
 +'<button type="button" class="qbtn ghost2" id="qrestart">Restart quiz</button></div>'
 +'<p class="small" style="margin-top:18px">'+esc(QUIZ.disclaimer)+'</p>';
 $('quizbox').innerHTML=html;
 $('qback2').addEventListener('click',function(){qStep=quizFlow().length-1;quizRender()});
 $('qrestart').addEventListener('click',function(){qStep=0;qAns=new Array(QUIZ.questions.length).fill(null);qBranch=null;qSwitchAns=new Array(SWITCH_QS.length).fill(null);quizRender()});
 $('qsee').addEventListener('click',function(){
  if(filterMap[top]){setTab('schools');$('board').value=filterMap[top];
   if(top==='cambridge')$('tagq').value='Cambridge';else if(top==='ib')$('tagq').value='IB';else $('tagq').value='';
   applyFilters();history.pushState(null,'',location.pathname+location.search);
   $('listhead').scrollIntoView({block:'start'});}
  else{$('homeschool').scrollIntoView({block:'start'})}});
}
function goToQuiz(){
 setTab('board');
 history.pushState(null,'','#board');
 $('quizbox').scrollIntoView({block:'start'});
}
Array.prototype.forEach.call(document.querySelectorAll('.quizcta-btn'),function(el){
 el.addEventListener('click',goToQuiz)});
quizRender();


/* ---- PinMySchool redesign: navigation, hub, filter chips ---- */
(function(){
 var view='home';
 function syncNav(){
  var map={home:'bn-home',schools:'bn-schools',preschools:'bn-preschools',quiz:'bn-quiz',board:'bn-quiz',detail:(mode==='preschools'?'bn-preschools':'bn-schools')};
  ['bn-home','bn-schools','bn-preschools','bn-quiz'].forEach(function(id){
   var el=$(id);if(el)el.setAttribute('aria-selected',map[view]===id?'true':'false')});
  var tq=$('tab-quiz');if(tq)tq.setAttribute('aria-selected',view==='quiz'?'true':'false');
  var hub=$('hub');if(hub)hub.hidden=!(view==='home'||view==='schools');
 }
 var _setTab=setTab;
 setTab=function(which){
  _setTab(which);
  if(which==='board'){if(view!=='quiz')view='board'}
  else view=(which==='preschools')?'preschools':(view==='home'?'home':'schools');
  syncNav();
 };
 var _open=openSchool;
 openSchool=function(s,push){_open(s,push);view='detail';syncNav()};
 var _close=closeSchool;
 closeSchool=function(skip){_close(skip);view=(mode==='preschools')?'preschools':'schools';syncNav()};
 function goSchools(scroll){view='schools';if(currentSchool){currentSchool=null;$('schoolpage').hidden=true}
  setTab('schools');view='schools';syncNav();
  if(scroll!==false)$('schoolfilters').scrollIntoView({block:'start'})}
 function goPreschools(scroll){view='preschools';if(currentSchool){currentSchool=null;$('schoolpage').hidden=true}
  setTab('preschools');history.pushState(null,'','#preschools');
  if(scroll!==false)$('prefilters').scrollIntoView({block:'start'})}
 function goHome(){view='home';if(currentSchool){currentSchool=null;$('schoolpage').hidden=true}
  setTab('schools');view='home';syncNav();history.pushState(null,'',location.pathname+location.search);window.scrollTo(0,0)}
 function goBoard(){view='board';setTab('board');history.pushState(null,'','#board');window.scrollTo(0,0);syncNav()}
 function goQuiz(){view='quiz';setTab('board');view='quiz';syncNav();history.pushState(null,'','#board');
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
 $('bn-home').addEventListener('click',goHome);
 $('bn-schools').addEventListener('click',function(){goSchools()});
 $('bn-preschools').addEventListener('click',function(){goPreschools()});
 $('bn-quiz').addEventListener('click',goQuiz);
 Array.prototype.forEach.call(document.querySelectorAll('[data-go]'),function(el){
  el.addEventListener('click',function(){
   var g=el.dataset.go;
   if(g==='schools')goSchools();
   else if(g==='preschools')goPreschools();
   else if(g==='quiz')goQuiz();
   else if(g==='board')goBoard();
   else if(g==='map'){goSchools(false);document.body.dataset.view='map';syncToggle();
    $('listhead').scrollIntoView({block:'start'});scheduleMap()}
  })});
 /* Search: hub + app bar feed the active list's search box */
 function doSearch(q){
  q=(q||'').trim();
  if(mode==='preschools'&&view==='preschools'){$('preq').value=q;applyFilters();$('prefilters').scrollIntoView({block:'start'})}
  else{view='schools';setTab('schools');view='schools';syncNav();$('q').value=q;applyFilters();
   $('schoolfilters').scrollIntoView({block:'start'})}
  renderActiveChips();
 }
 $('hubsearch').addEventListener('submit',function(e){e.preventDefault();doSearch($('hubq').value)});
 $('topsearch').addEventListener('submit',function(e){e.preventDefault();doSearch($('topq').value)});
 Array.prototype.forEach.call(document.querySelectorAll('[data-quick]'),function(el){
  el.addEventListener('click',function(){$('hubq').value=el.dataset.quick;doSearch(el.dataset.quick)})});
 Array.prototype.forEach.call(document.querySelectorAll('[data-quick-board]'),function(el){
  el.addEventListener('click',function(){view='schools';setTab('schools');view='schools';syncNav();
   $('board').value=el.dataset.quickBoard;applyFilters();renderActiveChips();
   $('schoolfilters').scrollIntoView({block:'start'})})});
 Array.prototype.forEach.call(document.querySelectorAll('[data-quick-pre]'),function(el){
  el.addEventListener('click',function(){goPreschools(false);$('pretag').value=el.dataset.quickPre;
   applyFilters();renderActiveChips();$('prefilters').scrollIntoView({block:'start'})})});
 Array.prototype.forEach.call(document.querySelectorAll('[data-quick-unique]'),function(el){
  el.addEventListener('click',function(){goPreschools(false);$('preunique').value='unique';
   applyFilters();renderActiveChips();$('prefilters').scrollIntoView({block:'start'})})});
 /* Hub: unique pedagogy highlights + pin count, from the real data */
 var tierA=DATA.filter(function(s){return s.pedagogy_audit.new_tier==='A'});
 $('hub-unique').innerHTML=tierA.map(function(s,i){
  return '<button type="button" data-uq="'+i+'"><span class="um-dot"></span><span><span class="um-t">'
   +esc(s.school_name)+'</span><br><span class="um-s">'+esc(s.pedagogy_audit.pedagogy_label)+' · '+esc(s.area)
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
 $('vt-list').addEventListener('click',function(){document.body.dataset.view='list';syncToggle()});
 $('vt-map').addEventListener('click',function(){document.body.dataset.view='map';syncToggle();scheduleMap()});
 syncToggle();
 /* Active-filter chips with per-chip clear + clear all */
 var SCHOOL_F=[['q','Search',''],['tagq','Tag',''],['group','Set','all'],['ped','Pedagogy','all'],
  ['board','Board','all'],['zone','Zone','all'],['score','Area score ≥','0'],['fee','Class 1 fee ≤','0'],
  ['rating','Rating ≥','0']];
 var PRE_F=[['preq','Search',''],['pretag','Tag',''],['prechain','Chain','all'],['preprog','Programme','all'],
  ['preped','Pedagogy','all'],['preunique','Unique','all'],['prezone','Zone','all'],['preday','Daycare','all']];
 function chipLabel(id,label){
  var el=$(id);
  if(el.tagName==='SELECT'){var o=el.options[el.selectedIndex];return label+': '+(o?o.textContent:el.value)}
  return label+': '+el.value.trim();
 }
 function renderChipsInto(boxId,defs,resetId){
  var box=$(boxId);if(!box)return;
  var active=defs.filter(function(d){return $(d[0]).value!==d[2]&&$(d[0]).value.trim()!==''});
  box.innerHTML=active.map(function(d){
   return '<button type="button" class="achip" data-clear="'+d[0]+'" aria-label="Clear filter '+esc(chipLabel(d[0],d[1]))+'">'
    +esc(chipLabel(d[0],d[1]))+'<span class="x" aria-hidden="true">×</span></button>'}).join('')
   +(active.length>1?'<button type="button" class="clearall" data-clearall="'+resetId+'">Clear all</button>':'');
  Array.prototype.forEach.call(box.querySelectorAll('[data-clear]'),function(el){
   el.addEventListener('click',function(){
    var def=defs.filter(function(d){return d[0]===el.dataset.clear})[0];
    $(def[0]).value=def[2];applyFilters();renderActiveChips()})});
  var ca=box.querySelector('[data-clearall]');
  if(ca)ca.addEventListener('click',function(){$(resetId).click();renderActiveChips()});
 }
 function renderActiveChips(){
  renderChipsInto('schoolchips',SCHOOL_F,'reset');
  renderChipsInto('prechips',PRE_F,'prereset');
 }
 window.renderActiveChips=renderActiveChips;
 SCHOOL_F.concat(PRE_F).forEach(function(d){
  $(d[0]).addEventListener('change',renderActiveChips);
  $(d[0]).addEventListener('input',renderActiveChips)});
 $('reset').addEventListener('click',function(){setTimeout(renderActiveChips,0)});
 $('prereset').addEventListener('click',function(){setTimeout(renderActiveChips,0)});
 renderActiveChips();
 /* Footer nav */
 Array.prototype.forEach.call(document.querySelectorAll('[data-foot]'),function(el){
  el.addEventListener('click',function(){
   var g=el.dataset.foot;
   if(g==='home')goHome();else if(g==='schools')goSchools();
   else if(g==='preschools')goPreschools();else if(g==='board')goBoard();else if(g==='quiz')goQuiz()})});
 /* Initial view from hash */
 if(location.hash==='#preschools')view='preschools';
 else if(location.hash==='#board')view='board';
 else if(/^#(school|preschool)\//.test(location.hash))view='detail';
 else view='home';
 syncNav();
})();

