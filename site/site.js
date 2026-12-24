
(function(){
 /* 인증 마크 넣기 */
 var CERTS=[["fss","금융감독원","등록업체","금융감독원 등록"],["kcaa","한국손해사정사회","정회원","한국손해사정사회 정회원"],["fisk","한국화재감식학회","한국화재감식학회 정회원","한국화재감식학회 정회원"]];
 /* 위쪽: 한 줄 글자로만 */
 document.querySelectorAll('[data-certs]').forEach(function(box){
  box.className='fx-cline fx-rv';
  var h=document.createElement('span');h.className='fx-cl-h';h.textContent='공식 인증';box.appendChild(h);
  CERTS.forEach(function(c){
   var sp=document.createElement('span');sp.className='fx-cl-i';
   sp.innerHTML='<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M8.5 12l2.5 2.5 4.5-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
   sp.appendChild(document.createTextNode(c[3]));box.appendChild(sp);
  });
 });
 /* 맨 아래: 로고 */
 document.querySelectorAll('[data-certs-foot]').forEach(function(box){
  CERTS.forEach(function(c){
   var d=document.createElement('div');d.className='fx-fc';
   var im=document.createElement('img');im.src='https://cdn.jsdelivr.net/gh/chosbulmaeul/first-claim-assets@e5db6c7/img/cert-'+c[0]+'.png';im.alt=c[1];im.className='fx-fc-img fx-fc-'+c[0];
   var t=document.createElement('span');t.className='fx-fc-t';t.textContent=c[2];
   d.appendChild(im);d.appendChild(t);box.appendChild(d);
  });
 });
 /* 지도 자리 그림 */
 var mapSvg='<svg viewBox="0 0 600 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g stroke="#DCE3EC" stroke-width="14" fill="none"><path d="M-20 90 L620 60"/><path d="M-20 210 L620 230"/><path d="M180 -20 L220 300"/><path d="M430 -20 L400 300"/></g><g stroke="#E6EBF2" stroke-width="6" fill="none"><path d="M-20 150 L620 145"/><path d="M90 -20 L110 300"/><path d="M520 -20 L530 300"/></g></svg>';
 document.querySelectorAll('[data-map]').forEach(function(m){m.insertAdjacentHTML('afterbegin',mapSvg);});

 var hd=document.getElementById('hd'),mbar=document.getElementById('mbar');
 var PAGES={home:document.getElementById('p-home'),about:document.getElementById('p-about'),guide:document.getElementById('p-guide'),system:document.getElementById('p-system'),cases:document.getElementById('p-cases'),location:document.getElementById('p-location')};
 var SECTIONS=['home','why','service','system','cases','contact'];
 /* 메뉴별로 페이지(주소)를 나눈 뒤에는 페이지 하나만 들어 있음 → 그 페이지를 바로 보여주기 */
 Object.keys(PAGES).forEach(function(k){if(!PAGES[k])delete PAGES[k];});
 var ONE=Object.keys(PAGES).length===1?Object.keys(PAGES)[0]:null;

 /* 스크롤하면 나타나기 */
 var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){
  es.forEach(function(e){if(e.isIntersecting){reveal(e.target);var c=e.target.querySelector('[data-count]');if(c)count(c);io.unobserve(e.target);}});
 },{threshold:.15,rootMargin:'0px 0px -40px 0px'}):null;
 function watch(root){
  root.querySelectorAll('.fx-rv').forEach(function(el){
   if(io){el.classList.remove('fx-in');io.observe(el);}else{el.classList.add('fx-in');}
  });
 }

 /* 사진이 다 준비된 다음에 나타나게 (최대 1초 기다림) */
 function ready(img){
  if(img.loading==='lazy')img.loading='eager';
  if(img.complete&&img.naturalWidth)return img.decode?img.decode().catch(function(){}):Promise.resolve();
  return new Promise(function(r){img.addEventListener('load',function(){(img.decode?img.decode().catch(function(){}):Promise.resolve()).then(r);},{once:true});img.addEventListener('error',r,{once:true});});
 }
 function reveal(el){
  /* 옆으로 넘기는 카드 묶음: 하나가 보이면 옆 카드도 같이 나타나게 (안 그러면 화면 밖 카드가 아래로 밀린 채 남아요) */
  var row=el.parentElement&&el.parentElement.closest('.fx-bgrid,.fx-hq,.fx-ac-wrap');
  if(row&&!el._sib){row.querySelectorAll('.fx-rv').forEach(function(s){if(s!==el&&!s.classList.contains('fx-in')){s._sib=1;io&&io.unobserve(s);reveal(s);}});}
  var imgs=[].slice.call(el.querySelectorAll('img'));
  if(!imgs.length){el.classList.add('fx-in');return;}
  var done=false;function go(){if(done)return;done=true;el.classList.add('fx-in');}
  Promise.all(imgs.map(ready)).then(go);setTimeout(go,1000);
 }
 /* 화면에 닿기 전에 미리 사진 불러오기 */
 if('IntersectionObserver' in window){
  /* 옆으로 흐르는 띠처럼 화면 밖에 숨은 사진도, 그 구역이 가까워지면 한꺼번에 불러오기 */
  var pre=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.querySelectorAll('img[loading="lazy"]').forEach(function(i){i.loading='eager';});if(e.target.loading==='lazy')e.target.loading='eager';pre.unobserve(e.target);}});},{rootMargin:'900px 0px'});
  var seen=[];
  document.querySelectorAll('.fx-page img[loading="lazy"]').forEach(function(i){var box=i.closest('section,.fx-sec,.fx-hmq')||i;if(seen.indexOf(box)<0){seen.push(box);pre.observe(box);}});
 }
 /* 늦게 도착한 사진은 툭 튀지 않고 부드럽게 나타나기 */
 document.querySelectorAll('.fx-page img, #hd img, .fx-drawer img').forEach(function(img){
  if(img.complete&&img.naturalWidth)return;
  if(img.closest('.fx-sl')||img.classList.contains('fx-kb'))return;
  img.classList.add('fx-ld');
  function show(){img.classList.remove('fx-ld');img.classList.add('fx-li');}
  img.addEventListener('load',show,{once:true});img.addEventListener('error',show,{once:true});
 });
 /* AI로 만든 연출 사진에 '연출 이미지' 표시 붙이기 (실제 구성원·현장 사진과 구분) */
 (function(){
  var AI=/\/img\/(hero|experts|consult|survey)\.jpg|20261218\/(4e662b6b3b648|7c563818f5318|5b743502f8196|32dc9f5ad4e0a|7e4310d4b364a|a289466a24ae5|cd92bcc8c7c84|53b7574bf4244)\.jpg/;
  document.querySelectorAll('.fx-page img, #contact img').forEach(function(img){
   var src=img.getAttribute('src')||'';
   var pic=img.parentElement&&img.parentElement.tagName==='PICTURE'?img.parentElement:null;
   if(!AI.test(src))return;
   if(img.closest('.fx-q'))return; /* 첫 화면 작은 바로가기 아이콘은 제외 */
   var box=(pic||img).parentElement;if(!box||box.querySelector(':scope > .fx-ai'))return;
   if(getComputedStyle(box).position==='static')box.style.position='relative';
   var t=document.createElement('span');t.className='fx-ai';t.textContent='연출 이미지';box.appendChild(t);
  });
 })();
 /* 카카오맵: 지도 칸이 화면에 가까워지면 진짜 지도를 불러와 붙이기 (못 불러오면 원래 지도 사진이 그대로 보여요) */
 (function(){
  var boxes=[].slice.call(document.querySelectorAll('[data-kmap]'));if(!boxes.length)return;
  var waiting=[],loading=false;
  function ready(){return window.daum&&daum.roughmap&&typeof daum.roughmap.Lander==='function';}
  function load(cb){
   if(ready())return cb();waiting.push(cb);if(loading)return;loading=true;
   var ow=document.write;
   document.write=function(h){var m=/src="([^"]+)"/.exec(h);if(!m)return;var s=document.createElement('script');s.charset='UTF-8';s.src=m[1];s.onload=function(){waiting.splice(0).forEach(function(f){try{f();}catch(e){}});};document.head.appendChild(s);};
   var l=document.createElement('script');l.charset='UTF-8';l.src='https://t1.kakaocdn.net/kakaomapweb/roughmap/loader/prod/roughmapLoader.js';
   l.onload=function(){document.write=ow;if(ready())waiting.splice(0).forEach(function(f){try{f();}catch(e){}});};
   l.onerror=function(){document.write=ow;};
   document.head.appendChild(l);
  }
  function draw(box){
   var w=Math.round(box.clientWidth),h=Math.round(box.clientHeight);if(w<50||h<50)return;
   if(box._kw===w&&box._kh===h)return;box._kw=w;box._kh=h;
   var p=box.getAttribute('data-kmap').split(':');
   var c=document.getElementById('daumRoughmapContainer'+p[0]);
   if(!c){c=document.createElement('div');c.id='daumRoughmapContainer'+p[0];c.className='root_daum_roughmap root_daum_roughmap_landing fx-kmap';box.appendChild(c);}
   c.innerHTML='';
   try{new daum.roughmap.Lander({timestamp:p[0],key:p[1],mapWidth:String(w),mapHeight:String(h)}).render();box.classList.add('fx-kon');}catch(e){}
  }
  function go(box){load(function(){draw(box);});}
  if('IntersectionObserver' in window){
   var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&e.target.clientWidth>50){go(e.target);}});},{rootMargin:'300px 0px'});
   boxes.forEach(function(b){o.observe(b);});
  }else boxes.forEach(go);
  var rt;window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){if(ready())boxes.forEach(function(b){if(b._kw)draw(b);});},400);});
 })();
 /* 숫자 올라가기 */
 function count(el){
  var to=+el.dataset.count,t0=null,dur=1600;
  function f(t){if(!t0)t0=t;var k=Math.min(1,(t-t0)/dur),v=Math.round(to*(1-Math.pow(1-k,3)));el.textContent=v.toLocaleString('ko-KR');if(k<1)requestAnimationFrame(f);}
  requestAnimationFrame(f);
 }
 /* 첫 화면 효과 다시 재생 */
 function replay(root){
  root.querySelectorAll('.fx-kb,.fx-line>span,.fx-fadein').forEach(function(el){el.style.animationName='none';void el.offsetWidth;el.style.animationName='';});
 }

 /* 페이지 바꾸기 (메인 / 하위페이지) */
 var curPage='';
 /* 페이지별 검색 제목 (실제 제작 시 아임웹 SEO 설정에 같은 문구 입력) */
 var TITLES={home:'퍼스트 화재특종 손해사정 | 경기·인천·서울 화재 손해사정',about:'회사소개 | 퍼스트 화재특종 손해사정',guide:'손해사정 업무 안내·자주 묻는 질문 | 퍼스트 화재특종 손해사정',system:'업무 수행 시스템 | 퍼스트 화재특종 손해사정',cases:'화재 손해사정 수행 실적 | 퍼스트 화재특종 손해사정',location:'오시는 길 · 인천 본점 | 퍼스트 화재특종 손해사정'};
 function route(){
  var h=(location.hash||'').replace('#','')||(ONE||'home');
  var page;
  if(ONE)page=ONE;
  else if(PAGES[h])page=h;
  else if(['greet','team','strengths','network'].indexOf(h)>-1)page='about';
  else if(document.getElementById(h)&&document.getElementById(h).closest('.fx-page')){var pp=document.getElementById(h).closest('.fx-page').id.replace('p-','');page=PAGES[pp]?pp:'home';}
  else if(h==='contact')page=curPage||'home';
  else page='home';
  var changed=page!==curPage;
  if(changed){
   Object.keys(PAGES).forEach(function(k){PAGES[k].classList.toggle('fx-show',k===page);});
   hd.classList.toggle('fx-solid',false);
   hd.classList.toggle('fx-ov',true);
   curPage=page;
   try{document.title=TITLES[page]||document.title;}catch(e){}
   replay(PAGES[page]);
   watch(PAGES[page]);
   watch(document.getElementById('contact'));
   window.scrollTo(0,0);
  }
  if(!PAGES[h]&&!(ONE&&!location.hash)){
   var el=document.getElementById(h);
   if(el)setTimeout(function(){el.scrollIntoView({behavior:changed?'auto':'smooth'});},changed?80:0);
  }else{window.scrollTo({top:0,behavior:changed?'auto':'smooth'});}
  setCur(page==='home'?h:page);
  closeMenu();
 }
 function setCur(k){document.querySelectorAll('.fx-nav a').forEach(function(a){a.classList.toggle('fx-cur',a.dataset.nav===k);});}
 var soonT;
 document.querySelectorAll('[data-soon]').forEach(function(a){a.addEventListener('click',function(){var n=document.getElementById('notice');n.classList.add('fx-on');clearTimeout(soonT);soonT=setTimeout(function(){n.classList.remove('fx-on');},2200);});});

 /* 헤더 · 폰 하단 버튼 */
 function onScroll(){
  var y=window.scrollY;
  hd.classList.toggle('fx-on',y>40);
  mbar.classList.toggle('fx-on',y>300);
 }
 window.addEventListener('scroll',onScroll,{passive:true});


 /* PC 메가 메뉴 */
 (function(){
  var hdr=document.getElementById('hd'),mg=document.getElementById('mega'),nav=hdr.querySelector('.fx-nav');
  if(!mg||!nav)return;
  var links=[].slice.call(nav.querySelectorAll('a')),cols=[].slice.call(mg.querySelectorAll('.fx-mg-col')),tm;
  function layout(){
   var base=hdr.getBoundingClientRect().left,rs=links.map(function(a){return a.getBoundingClientRect();});
   var gap=rs.length>1?rs[1].left-rs[0].right:40,maxN=0;
   cols.forEach(function(c,i){
    var l=i===0?rs[0].left-gap/2:(rs[i-1].right+rs[i].left)/2,r=i===rs.length-1?rs[i].right+gap/2:(rs[i].right+rs[i+1].left)/2;
    c.style.left=(l-base)+'px';c.style.width=(r-l)+'px';maxN=Math.max(maxN,c.children.length);
   });
   mg.style.setProperty('--mgh',(44+maxN*35)+'px');
  }
  function open(k){if(innerWidth<1025)return;clearTimeout(tm);layout();hdr.classList.add('fx-mg');mg.setAttribute('aria-hidden','false');hot(k);}
  function close(){tm=setTimeout(function(){hdr.classList.remove('fx-mg');mg.setAttribute('aria-hidden','true');hot(null);},120);}
  function hot(k){links.forEach(function(a){a.classList.toggle('fx-hot',a.dataset.nav===k);});cols.forEach(function(c){c.classList.toggle('fx-hot',c.dataset.for===k);});}
  links.forEach(function(a){a.addEventListener('mouseenter',function(){open(a.dataset.nav);});a.addEventListener('focus',function(){open(a.dataset.nav);});});
  cols.forEach(function(c){c.addEventListener('mouseenter',function(){hot(c.dataset.for);});});
  nav.addEventListener('mouseleave',close);mg.addEventListener('mouseleave',close);mg.addEventListener('mouseenter',function(){clearTimeout(tm);});
  nav.addEventListener('mouseenter',function(){clearTimeout(tm);});
  mg.addEventListener('click',function(e){if(e.target.closest('a')){hdr.classList.remove('fx-mg');hot(null);}});
  window.addEventListener('resize',function(){if(hdr.classList.contains('fx-mg'))layout();});
 })();

 /* 수행 실적 사진 크게 보기 */
 (function(){
  var lb=document.getElementById('lb'),img=document.getElementById('lbImg'),cap=document.getElementById('lbCap'),items=[].slice.call(document.querySelectorAll('.fx-cg-i')),cur=0;
  if(!lb||!items.length)return;
  function show(i){cur=(i+items.length)%items.length;var im=items[cur].querySelector('img');img.src=im.src;img.alt=im.alt;cap.textContent=(cur+1)+' / '+items.length+'  ·  '+im.alt;}
  items.forEach(function(b,i){b.addEventListener('click',function(){show(i);lb.hidden=false;document.body.style.overflow='hidden';});});
  function close(){lb.hidden=true;document.body.style.overflow='';}
  document.getElementById('lbX').addEventListener('click',close);
  document.getElementById('lbP').addEventListener('click',function(){show(cur-1);});
  document.getElementById('lbN').addEventListener('click',function(){show(cur+1);});
  lb.addEventListener('click',function(e){if(e.target===lb)close();});
  document.addEventListener('keydown',function(e){if(lb.hidden)return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')show(cur-1);if(e.key==='ArrowRight')show(cur+1);});
  var sx=0;lb.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;},{passive:true});
  lb.addEventListener('touchend',function(e){var d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>50)show(cur+(d<0?1:-1));});
 })();

 /* 폰 첫 화면 바로가기 카드: 점 표시 + 자동 넘김 */
 (function(){
  var hq=document.getElementById('hq'),dots=document.querySelectorAll('#hqDots i');
  if(!hq)return;
  var cards=hq.querySelectorAll('.fx-q'),idle=0,t;
  function cur(){var w=cards[0].getBoundingClientRect().width+12;return Math.round(hq.scrollLeft/w);}
  function mark(){var c=Math.min(cards.length-1,cur());dots.forEach(function(d,i){d.classList.toggle('fx-on',i===c);});}
  hq.addEventListener('scroll',function(){clearTimeout(t);t=setTimeout(mark,60);},{passive:true});
  ['touchstart','pointerdown'].forEach(function(ev){hq.addEventListener(ev,function(){idle=Date.now();},{passive:true});});
  setInterval(function(){
   if(innerWidth>760||Date.now()-idle<6000||document.hidden)return;
   if(hq.getBoundingClientRect().bottom<0)return;
   var n=(cur()+1)%cards.length;hq.scrollTo({left:cards[n].offsetLeft-20,behavior:'smooth'});
  },4000);
 })();

 /* 폰 메뉴: 항목 누르면 하위 메뉴 펼치기 (하나만 열림) */
 (function(){
  var gs=[].slice.call(document.querySelectorAll('#drawer .fx-dg'));
  gs.forEach(function(g){g.querySelector('.fx-dg-h').addEventListener('click',function(){
   var willOpen=!g.classList.contains('fx-open');
   gs.forEach(function(o){o.classList.remove('fx-open');o.querySelector('.fx-dg-h').setAttribute('aria-expanded','false');});
   if(willOpen){g.classList.add('fx-open');this.setAttribute('aria-expanded','true');}
  });});
  var dr=document.getElementById('drawer');
  new MutationObserver(function(){document.documentElement.style.overflow=dr.classList.contains('fx-open')?'hidden':'';}).observe(dr,{attributes:true,attributeFilter:['class']});
 })();

 /* 오시는 길: 주소 복사 */
 document.querySelectorAll('.fx-lo-copy').forEach(function(b){b.addEventListener('click',function(){
  var t=b.getAttribute('data-copy');
  function ok(){b.textContent='복사했어요';b.classList.add('fx-ok');setTimeout(function(){b.textContent='주소 복사';b.classList.remove('fx-ok');},1800);}
  try{navigator.clipboard.writeText(t).then(ok,function(){sel();});}catch(e){sel();}
  function sel(){var r=document.createRange();r.selectNodeContents(b.previousElementSibling);var s=getSelection();s.removeAllRanges();s.addRange(r);b.textContent='주소를 길게 눌러 복사하세요';}
 });});
 /* 폰 메뉴 */
 var dr=document.getElementById('drawer');
 function closeMenu(){dr.classList.remove('fx-open');dr.setAttribute('aria-hidden','true');}
 document.getElementById('openMenu').addEventListener('click',function(){dr.classList.add('fx-open');dr.setAttribute('aria-hidden','false');});
 document.getElementById('closeMenu').addEventListener('click',closeMenu);
 dr.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){if(a.getAttribute('href')===location.hash)route();closeMenu();});});
 document.querySelectorAll('.fx-nav a, .fx-logo, .fx-dr-logo').forEach(function(a){a.addEventListener('click',function(){if(a.getAttribute('href')===location.hash){route();var k=location.hash.slice(1);if(PAGES[k])window.scrollTo({top:0,behavior:'smooth'});}});});


 /* 첫 화면 사진 넘기기 */
 var sls=document.querySelectorAll('.fx-sl'),slN=0,KW=['FIELD RECORD · 실제 조사 현장','ON-SITE INVESTIGATION','DAMAGE ASSESSMENT'];
 var bar=document.getElementById('slBar'),no=document.getElementById('slNo'),kw=document.getElementById('slKw');
 function runBar(){if(!bar)return;bar.classList.remove('fx-run');void bar.offsetWidth;bar.classList.add('fx-run');}
 function nextSlide(){
  var nx=(slN+1)%sls.length,ni=sls[nx].querySelector('img');(ni?ready(ni):Promise.resolve()).then(function(){sls[slN].classList.remove('fx-on');slN=nx;sls[slN].classList.add('fx-on');
  no.textContent='0'+(slN+1);kw.style.opacity=0;setTimeout(function(){kw.textContent=KW[slN];kw.style.opacity=1;},300);runBar();});
 }
 if(sls.length){runBar();setInterval(nextSlide,6000);}

 /* 4단계 줄이 보이면 차례로 불 켜기 */
 var stp=document.querySelector('.fx-steps');
 if(stp){ if('IntersectionObserver' in window){ new IntersectionObserver(function(es,o){es.forEach(function(e){if(e.isIntersecting){stp.classList.add('fx-go');o.disconnect();}});},{threshold:.4}).observe(stp);} else stp.classList.add('fx-go'); }

 /* 하는 일 넘기기 점 표시 */
 var bg=document.querySelector('.fx-bgrid'),bd=document.querySelector('.fx-bdots');
 if(bg&&bd){
  var cards=bg.querySelectorAll('.fx-bc');
  cards.forEach(function(){bd.appendChild(document.createElement('i'));});
  var dots=bd.querySelectorAll('i');
  function upd(){var x=bg.scrollLeft,best=0,bd2=1e9;cards.forEach(function(c,i){var d=Math.abs(c.offsetLeft-bg.offsetLeft-x-20);if(d<bd2){bd2=d;best=i;}});dots.forEach(function(d,i){d.classList.toggle('fx-on',i===best);});}
  bg.addEventListener('scroll',function(){window.requestAnimationFrame(upd);},{passive:true});upd();
 }
 window.addEventListener('hashchange',route);
 /* 아임웹의 '부드럽게 스크롤' 기능이 우리 '#' 링크(로고·홈 등)를 가로채지 못하게 막기 */
 var wroot=document.querySelector('._widget_data');
 if(wroot)wroot.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[href^="#"]');if(a&&a.getAttribute('href').length>1)e.stopPropagation();});

 route(); onScroll();
})();
