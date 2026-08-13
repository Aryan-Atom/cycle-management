/* 새 차수 열기 — 작성 폼 화면 (SPA 라우트 'create').
   · 이전 버전(create-cycle.js)의 인물 "검색 피커 → 제거 가능한 태그" 방식을 그대로 사용.
     - 분과장·전문위원·공정별 리더/담당 = .pfield 검색 피커(셀렉트·테이블 아님).
   · React 셸(GNB·SideNav) + 폼 본문은 create-cycle.css 구조로 직접(imperative) 구성·배선.
   · 제출 시 sessionStorage 'elmNewCycle' 기록 후 #/cycles 로 이동. */
(function () {
  var E = window.ELMDesignSystemEDS_b60b18 || {};
  var GNB = E.GNB, DatePicker = E.DatePicker;
  var h = React.createElement;
  function pad(n){return (n<10?'0':'')+n;}
  function fmtDate(d){ return d ? d.getFullYear()+'.'+pad(d.getMonth()+1)+'.'+pad(d.getDate()) : ''; }

  var ME = (window.ELMCycles && window.ELMCycles.ME) || 'Lee Ganza';
  var PRODUCTS = (window.ELMCycles && window.ELMCycles.PRODUCTS.slice()) || ['Product A', 'Product B', 'Product C'];
  var letterOf = (window.ELMCycles && window.ELMCycles.letterOf) || function () { return 'A'; };
  var procsFor = (window.ELMCycles && window.ELMCycles.procsFor) || function () { var a = []; for (var i = 1; i <= 15; i++) a.push('Process A-' + i); return a; };
  function syncProcMatrix(product) { var L = letterOf(product); document.querySelectorAll('.pmatrix__proc[data-idx]').forEach(function (el) { el.textContent = 'Process ' + L + '-' + el.getAttribute('data-idx'); }); }
  var PEOPLE = [
    { n: 'Yoon Seojun Pro', t: 'Group Lead', o: 'Equipment Development Team' }, { n: 'Kim Doyoon Pro', t: 'Team Lead', o: 'Equipment Development Team' },
    { n: 'Oh Jiho Pro', t: 'Team Lead', o: 'Process Technology Team' }, { n: 'Lee Ganza Pro', t: 'Part Leader', o: 'Equipment Development Team' },
    { n: 'Kang Dohyun Pro', t: 'Part Leader', o: 'Equipment Development Team' }, { n: 'Moon Gayoung Pro', t: '', o: 'Process Technology Team' },
    { n: 'Park Minsu Pro', t: 'Team Lead', o: 'Equipment Planning Team' }, { n: 'Jung Woosung Pro', t: '', o: 'Process Technology Team' },
    { n: 'Han Jimin Pro', t: 'Part Leader', o: 'Quality Assurance Team' }, { n: 'Lim Jaehyun Pro', t: 'Team Lead', o: 'Quality Assurance Team' },
    { n: 'Shin Woojin Pro', t: 'Part Leader', o: 'Process Technology Team' }, { n: 'Choi Sunho Pro', t: 'Part Leader', o: 'Equipment Development Team' },
    { n: 'Jang Haneul Pro', t: '', o: 'Equipment Development Team' }, { n: 'Seo Juwon Pro', t: '', o: 'Process Technology Team' },
    { n: 'Kwon Narae Pro', t: '', o: 'Quality Assurance Team' }, { n: 'Jo Minji Pro', t: '', o: 'Equipment Development Team' }
  ];

  function go(hash) { location.hash = hash; }

  function injectCSS() {
    if (document.getElementById('createCSS')) return;
    var s = document.createElement('style'); s.id = 'createCSS';
    s.textContent =
      '.pf-trig{cursor:pointer;}' +
      '.pf-trig .pf-plus{margin-right:2px;}' +
      '.pf-pop{display:none;background:var(--surface-gray-base);border:1px solid var(--border-gray);border-radius:var(--radius-4);box-shadow:var(--shadow-20);z-index:50;}' +
      '.pf-pop .sd-search{display:flex;align-items:center;gap:var(--space-3);padding:var(--space-3) var(--space-4);border-bottom:1px solid var(--border-gray);}' +
      '.pf-pop .sd-search svg{color:var(--text-gray-subtlest);flex-shrink:0;}' +
      '.pf-pop .sd-search input{flex:1;min-width:0;border:0;outline:none;background:transparent;font:14px var(--font);color:var(--text-gray-base);}' +
      '.pf-pop .sd-empty{padding:var(--space-5);color:var(--text-gray-subtlest);font-size:13px;text-align:center;}' +
      '.org-row__val{display:flex;align-items:center;gap:var(--space-3);flex-wrap:wrap;}' +
      '.pmatrix__cell{display:flex;align-items:center;gap:var(--space-3);flex-wrap:wrap;}' +
      '.ncyc-msg[hidden]{display:none;}' +
      '.ccyc-view .ncyc-msg:not([hidden]){margin-top:calc(var(--space-8) * -1);}' +
      '.pmatrix__row{padding:var(--space-2) 0;}';
    document.head.appendChild(s);
  }

  // ── 마크업 ──
  function dateField(label, key, req) {
    return '<div class="fld" data-fld="' + key + '"><label class="fl font-label-sm">' + label + (req ? '<span class="req">*</span>' : '') + '</label>' +
      '<div class="dp-mount" data-key="' + key + '"></div>' +
      (req ? '<div class="fld-err font-label-sm" hidden>' + label + '을 선택하세요.</div>' : '') + '</div>';
  }
  function pfield(mode) {
    return '<div class="pfield" data-mode="' + (mode || 'single') + '">' +
      '<button class="pf-trig btn bg btn-sm" type="button"><svg class="pf-plus i12" aria-hidden="true"><use href="#i-add"/></svg>Add</button></div>';
  }
  function orgRow(label, mode) {
    return '<div class="org-row"><span class="org-row__lb">' + label + '<span class="req">*</span></span><div class="org-row__val">' + pfield(mode) +
      '<span class="fld-err font-label-sm" hidden>Assign an owner.</span></div></div>';
  }
  function procRow(name, i) {
    return '<div class="pmatrix__row"><span class="pmatrix__proc" data-idx="' + (i + 1) + '">' + name + '</span>' +
      '<div class="pmatrix__cell">' + pfield('single') + '<span class="fld-err font-label-sm" hidden>Assign a lead.</span></div>' +
      '<div class="pmatrix__cell">' + pfield('multi') + '<span class="fld-err font-label-sm" hidden>Assign at least one owner.</span></div></div>';
  }
  function productSelect() {
    var items = PRODUCTS.map(function (p) { return '<div class="si" data-label="' + p + '">' + p + '</div>'; }).join('');
    return '<div class="sw"><button class="st ph" type="button">Select a product</button><span class="sc"><svg class="i16" aria-hidden="true"><use href="#i-chevron-down"/></svg></span><div class="sd">' + items + '</div></div>';
  }
  function markup() {
    return '' +
      '<div class="ccyc-wrap" style="margin:0 auto;">' +
        '<div class="ccyc-head"><div class="ccyc-head__main">' +
          '<h1 class="ccyc-head__title font-heading-lg">Open New Cycle</h1>' +
          '<p class="ccyc-head__desc">Create a new cycle by setting the product, authoring schedule, and participating teams. Once created, owners can start writing specs.</p>' +
        '</div></div>' +
        '<div class="ccyc-form">' +
          '<div id="ncycMsg" class="ncyc-msg" hidden></div>' +
          // 기본 정보
          '<section class="fsec"><div><h2 class="fsec__title">Basic Info</h2><p class="fsec__desc">Specify which product and which cycle this is.</p></div>' +
            '<div class="fsec__body">' +
              '<div class="fld" data-fld="name"><label class="fl font-label-sm">Description<span class="req">*</span></label>' +
                '<div class="inp-wrap"><input class="inp" type="text" placeholder="e.g. H2 2026 regular planning"></div>' +
                '<div class="fld-err font-label-sm" hidden>Enter a description.</div></div>' +
              '<div class="fld" data-fld="product"><label class="fl font-label-sm">Product<span class="req">*</span></label>' + productSelect() +
                '<div class="fld-err font-label-sm" hidden>Select a product.</div></div>' +
            '</div></section>' +
          // 일정
          '<section class="fsec"><div><h2 class="fsec__title">Schedule</h2><p class="fsec__desc">Specify the planned dates for start, deadline, and deployment. These can be edited later on the detail page.</p></div>' +
            '<div class="fsec__body"><div class="ncyc__dates">' + dateField('Start date', 'start', true) + dateField('Authoring deadline', 'end', true) + dateField('Planned deployment date', 'deploy', false) + '</div></div></section>' +
          // 조직 — 상단 역할
          '<section class="fsec"><div><h2 class="fsec__title">Organization Leads</h2><p class="fsec__desc">Specify the review and approval line for this cycle.</p></div>' +
            '<div class="fsec__body"><div class="org-list">' + orgRow('Section Chief', 'single') + orgRow('Advisor', 'multi') + '</div></div></section>' +
          // 공정별 리더/담당
          '<section class="fsec"><div><h2 class="fsec__title">Process Leads &amp; Owners</h2><p class="fsec__desc">Every process needs one authoring lead and at least one owner. Search by name, title, or department to add.</p></div>' +
            '<div class="fsec__body">' +
              '<div class="pmatrix">' +
              '<div class="pmatrix__row pmatrix__head"><span class="pmatrix__h">Process</span><span class="pmatrix__h">Lead<span class="req">*</span></span><span class="pmatrix__h">Owner<span class="req">*</span></span></div>' +
              procsFor('Product A').map(procRow).join('') +
            '</div></div></section>' +
        '</div>' +
        '<div style="height:24px"></div>' +
      '</div>' +
      '<div class="actionbar is-sticky"><div class="actionbar__inner" style="max-width:var(--w-narrow)">' +
        '<button class="btn bg btn-md" id="ncycReset" type="button"><svg class="i16" aria-hidden="true"><use href="#i-refresh"/></svg>Reset</button>' +
        '<div class="actionbar__actions">' +
          '<button class="btn bg btn-md" id="ncycCancel" type="button">Cancel</button>' +
          '<button class="btn bs btn-md" id="ncycSubmit" type="button">Create Cycle</button>' +
        '</div>' +
      '</div></div>';
  }

  // ── 폼 배선 (view = host). 인선=검색 피커, 날짜=EDS DatePicker(React) ──
  function wire(view) {
    var dates = { start: null, end: null, deploy: null };
    function metaOf(p) { return p.t ? (p.t + ' / ' + p.o) : p.o; }
    function tokenHtml(p) {
      return '<span class="tag tag-md tag-dismissible no-hash"><span class="tag-text"><span class="tag-name">' + p.n + '</span><span class="tag-meta">' + metaOf(p) + '</span></span>' +
        '<button class="ic-close" data-rm type="button" aria-label="Remove"><svg class="i12" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 6.94 12.47 2.47l1.06 1.06L9.06 8l4.47 4.47-1.06 1.06L8 9.06l-4.47 4.47-1.06-1.06L6.94 8 2.47 3.53l1.06-1.06z"/></svg></button></span>';
    }
    function fieldNames(pf) { return [].slice.call(pf.querySelectorAll('.tag-name')).map(function (n) { return n.textContent; }); }
    function closeSelects() { view.querySelectorAll('.sw.is-open').forEach(function (s) { s.classList.remove('is-open'); }); view.querySelectorAll('.st.open').forEach(function (t) { t.classList.remove('open'); }); }
    function closePickers() {
      if (view.__pfReposition) { window.removeEventListener('resize', view.__pfReposition); window.removeEventListener('scroll', view.__pfReposition, true); var sc0 = view.closest('.scroll'); if (sc0) sc0.removeEventListener('scroll', view.__pfReposition); view.__pfReposition = null; }
      view.querySelectorAll('.pfield.is-open').forEach(function (pf) { pf.classList.remove('is-open'); var p = pf.querySelector('.pf-pop'); if (p) p.remove(); });
    }
    // 팝오버는 트리거(.pf-trig) 버튼에 앵커 — 태그 줄바꿈으로 버튼 위치가 바뀌어도 항상 버튼 바로 아래에 붙는다.
    // 기본: 좌측 하단 4px. 우측 뷰포트 초과 시 우측 정렬, 하단 공간 부족 시 위로 뒤집기(cd-pf-pop과 동일 규칙).
    function placePfPop(pf) {
      var pop = pf.querySelector('.pf-pop'), trig = pf.querySelector('.pf-trig');
      if (!pop || !trig) return;
      var m = 4, t = trig.getBoundingClientRect(), w = pop.offsetWidth || 300, hgt = pop.offsetHeight || 296;
      var left = t.left;
      if (left + w + m > window.innerWidth) left = Math.max(m, t.right - w);
      left = Math.min(left, window.innerWidth - w - m);
      var top = t.bottom + m;
      if (top + hgt + m > window.innerHeight) { var up = t.top - hgt - m; top = (up >= m) ? up : Math.max(m, window.innerHeight - hgt - m); }
      pop.style.left = Math.round(left) + 'px'; pop.style.top = Math.round(top) + 'px';
    }
    function resultsInner(pf, q) {
      var sel = fieldNames(pf); q = (q || '').trim().toLowerCase();
      if (!q) return '<div class="sd-empty">Search by name, title, or department</div>';
      var list = PEOPLE.filter(function (p) { return (p.n + ' ' + p.t + ' ' + p.o).toLowerCase().indexOf(q) >= 0; });
      if (!list.length) return '<div class="sd-empty">No results</div>';
      return '<div class="pf-results">' + list.map(function (p) { var on = sel.indexOf(p.n) >= 0;
        return '<div class="pi' + (on ? ' on' : '') + '" data-n="' + p.n + '" data-t="' + p.t + '" data-o="' + p.o + '"><span class="pi__main"><span class="pi__name">' + p.n + '</span><span class="pi__meta">' + metaOf(p) + '</span></span><span class="pi__ck"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg></span></div>';
      }).join('') + '</div>';
    }
    function refreshResults(pf) { var pop = pf.querySelector('.pf-pop'); if (!pop) return; var inp = pop.querySelector('input'); pop.querySelector('.pf-results-wrap').innerHTML = resultsInner(pf, inp ? inp.value : ''); if (inp) inp.focus(); }
    function openPicker(pf) {
      closeSelects(); closePickers();
      var pop = document.createElement('div'); pop.className = 'sd sd-rich pf-pop';
      pop.innerHTML = '<div class="sd-search"><svg class="i16" aria-hidden="true"><use href="#i-search"/></svg><input type="text" placeholder="Search name · title · department" aria-label="Search people"></div><div class="pf-results-wrap">' + resultsInner(pf, '') + '</div>';
      pf.appendChild(pop); pf.classList.add('is-open');
      placePfPop(pf);
      var reposition = function () { placePfPop(pf); }; view.__pfReposition = reposition;
      window.addEventListener('resize', reposition); window.addEventListener('scroll', reposition, true);
      var sc = view.closest('.scroll'); if (sc) sc.addEventListener('scroll', reposition, { passive: true });
      var inp = pop.querySelector('input'); if (inp) { inp.focus(); inp.addEventListener('input', function () { refreshResults(pf); placePfPop(pf); }); }
    }
    function clearPfErr(pf){ if(!pf) return; pf.classList.remove('is-err'); var cell=pf.closest('.pmatrix__cell'); if(cell){ var cerr=cell.querySelector('.fld-err'); if(cerr) cerr.hidden=true; } var row=pf.closest('.pmatrix__row'); if(row && !row.querySelector('.pfield.is-err')) row.classList.remove('is-err'); var orow=pf.closest('.org-row'); if(orow){ orow.classList.remove('is-err'); var oerr=orow.querySelector('.fld-err'); if(oerr) oerr.hidden=true; } }
    function pickPerson(pf, pi) {
      var p = { n: pi.getAttribute('data-n'), t: pi.getAttribute('data-t'), o: pi.getAttribute('data-o') };
      var trig = pf.querySelector('.pf-trig');
      if (pf.getAttribute('data-mode') === 'multi') { if (fieldNames(pf).indexOf(p.n) < 0) trig.insertAdjacentHTML('beforebegin', tokenHtml(p)); closePickers(); clearPfErr(pf); updateCount(); return; }
      [].slice.call(pf.querySelectorAll('.tag')).forEach(function (t) { t.remove(); });
      trig.insertAdjacentHTML('beforebegin', tokenHtml(p)); closePickers(); clearPfErr(pf); updateCount();
    }

    // 진행 배지 갱신 — 공정별 리더·담당 채운 개수(x / 15).
    function updateCount(){
      var rows = view.querySelectorAll('.pmatrix .pmatrix__row:not(.pmatrix__head)');
      var lead=0, own=0, total=rows.length;
      rows.forEach(function(row){ var c=row.querySelectorAll('.pmatrix__cell .pfield');
        if(c[0]&&c[0].querySelector('.tag')) lead++; if(c[1]&&c[1].querySelector('.tag')) own++; });
      var el=view.querySelector('#procCount'); if(!el) return;
      el.textContent='Lead '+lead+' / '+total+' · Owner '+own+' / '+total;
      el.classList.toggle('is-complete', total>0 && lead===total && own===total);
    }
    function pfEmpty(pf){ return !pf.querySelector('.tag'); }
    function clearMsg(){ var m=view.querySelector('#ncycMsg'); if(m){ m.hidden=true; m.innerHTML=''; } }
    function setFldErr(key, show){ var f=view.querySelector('[data-fld="'+key+'"] .fld-err'); if(f) f.hidden=!show; }
    function clearErrors(){
      view.querySelectorAll('.is-err').forEach(function(el){ el.classList.remove('is-err'); });
      var st=view.querySelector('.fsec .sw .st'); if(st) st.classList.remove('err');
      var iw=view.querySelector('.inp-wrap'); if(iw) iw.classList.remove('inp-wrap-err');
      view.querySelectorAll('.fld-err').forEach(function(el){ el.hidden=true; });
      if(dpErrApi.start) dpErrApi.start(false); if(dpErrApi.end) dpErrApi.end(false); if(dpErrApi.deploy) dpErrApi.deploy(false);
    }
    // 제출 시점 인라인 검증 — 모달 없이 필드 error 상태 + 상단 SectionMessage 요약 + 첫 미충족 위치로 이동.
    function validate(){
      var problems=[], first=null;
      function mark(el){ if(el && !first) first=el; }
      var st=view.querySelector('.fsec .sw .st');
      if(st && st.classList.contains('ph')){ st.classList.add('err'); setFldErr('product',true); problems.push('Product'); mark(st); } else { if(st) st.classList.remove('err'); setFldErr('product',false); }
      var iw=view.querySelector('.inp-wrap'), name=view.querySelector('.inp-wrap input.inp');
      if(!name || !name.value.trim()){ if(iw) iw.classList.add('inp-wrap-err'); setFldErr('name',true); problems.push('Description'); mark(iw); } else { if(iw) iw.classList.remove('inp-wrap-err'); setFldErr('name',false); }
      if(!dates.start){ if(dpErrApi.start) dpErrApi.start(true); problems.push('Start date'); mark(view.querySelector('.dp-mount[data-key="start"]')); }
      if(!dates.end){ if(dpErrApi.end) dpErrApi.end(true); problems.push('Authoring deadline'); mark(view.querySelector('.dp-mount[data-key="end"]')); }
      var orgMiss=false;
      view.querySelectorAll('.org-list .pfield').forEach(function(pf){ var orow=pf.closest('.org-row'); var oerr=orow?orow.querySelector('.fld-err'):null; if(pfEmpty(pf)){ pf.classList.add('is-err'); if(orow) orow.classList.add('is-err'); if(oerr) oerr.hidden=false; orgMiss=true; mark(pf); } else { pf.classList.remove('is-err'); if(orow) orow.classList.remove('is-err'); if(oerr) oerr.hidden=true; } });
      if(orgMiss) problems.push('Organization leads (section chief · advisor)');
      var rows=view.querySelectorAll('.pmatrix .pmatrix__row:not(.pmatrix__head)'), missLead=0, missOwn=0;
      rows.forEach(function(row){ var c=row.querySelectorAll('.pmatrix__cell .pfield'), rowErr=false;
        var errs=row.querySelectorAll('.pmatrix__cell .fld-err');
        if(c[0]&&pfEmpty(c[0])){ c[0].classList.add('is-err'); if(errs[0]) errs[0].hidden=false; missLead++; rowErr=true; mark(c[0]); } else { if(c[0]) c[0].classList.remove('is-err'); if(errs[0]) errs[0].hidden=true; }
        if(c[1]&&pfEmpty(c[1])){ c[1].classList.add('is-err'); if(errs[1]) errs[1].hidden=false; missOwn++; rowErr=true; mark(c[1]); } else { if(c[1]) c[1].classList.remove('is-err'); if(errs[1]) errs[1].hidden=true; }
        row.classList.toggle('is-err', rowErr);
      });
      if(missLead||missOwn){ var parts=[]; if(missLead) parts.push(missLead+' lead(s)'); if(missOwn) parts.push(missOwn+' owner(s)'); problems.push('Unassigned per process: '+parts.join(' · ')); }
      var m=view.querySelector('#ncycMsg');
      if(problems.length){
        if(m){ m.hidden=false; m.innerHTML='<div class="sec-msg sec-msg-danger"><svg class="sec-msg-icon i16" aria-hidden="true"><use href="#i-status-error"/></svg><div class="sec-msg-body"><div class="sec-msg-title">Please fill in the required fields</div><div class="sec-msg-desc">'+problems.join(' · ')+'</div></div></div>'; }
        var scroller=view.closest('.scroll');
        if(first && scroller){ var top=first.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 100; scroller.scrollTo({ top:Math.max(0,top), behavior:'smooth' }); }
        if(first){ try{ (first.querySelector('input,button')||first).focus({ preventScroll:true }); }catch(e){} }
        return false;
      }
      clearMsg(); return true;
    }
    function submit() {
      if (!validate()) return;
      var product = view.querySelector('.fsec .sw .st').textContent.trim();
      var name = view.querySelector('.inp-wrap input.inp').value.trim();
      var nc = { product: product, name: name, kind: /수시/.test(name) ? 'Ad-hoc' : 'Regular', start: fmtDate(dates.start), end: fmtDate(dates.end), deploy: fmtDate(dates.deploy) };
      try { sessionStorage.setItem('elmNewCycle', JSON.stringify(nc)); } catch (e) {}
      go('#/cycles');
    }

    view.addEventListener('click', function (e) {
      if (e.target.closest('#ncycReset')) { resetForm(); return; }
      if (e.target.closest('#ncycCancel')) { go('#/cycles'); return; }
      if (e.target.closest('#ncycSubmit')) { submit(); return; }
      var trig = e.target.closest('.st');
      if (trig) { var sw=trig.closest('.sw'); var was=sw.classList.contains('is-open'); closeSelects(); closePickers(); if(!was){ sw.classList.add('is-open'); trig.classList.add('open'); } return; }
      var item = e.target.closest('.si');
      if (item) { var sw2=item.closest('.sw'); var t=sw2.querySelector('.st'); t.textContent=item.getAttribute('data-label'); t.classList.remove('ph'); t.classList.remove('err'); var pfld=sw2.closest('.fld'); if(pfld){var pm=pfld.querySelector('.fld-err'); if(pm) pm.hidden=true;} sw2.querySelectorAll('.si').forEach(function(x){x.classList.remove('on');}); item.classList.add('on'); if(pfld && pfld.getAttribute('data-fld')==='product') syncProcMatrix(item.getAttribute('data-label')); closeSelects(); return; }
      var pTrig = e.target.closest('.pf-trig');
      if (pTrig) { var pf=pTrig.closest('.pfield'); if(pf.classList.contains('is-open')) closePickers(); else openPicker(pf); return; }
      var pi = e.target.closest('.pi');
      if (pi) { pickPerson(pi.closest('.pfield'), pi); return; }
      var rm = e.target.closest('[data-rm]'); if (rm) { rm.closest('.tag').remove(); updateCount(); return; }
      if (!e.target.closest('.sw')) closeSelects();
      if (!e.target.closest('.pfield')) closePickers();
    });
    view.addEventListener('input', function (e) { var f=e.target.closest('.inp-wrap'); if (f){ f.classList.remove('inp-wrap-err'); var fe=f.closest('.fld'); if(fe){ var m=fe.querySelector('.fld-err'); if(m) m.hidden=true; } } });

    // 일정: EDS DatePicker(React) 를 각 .dp-mount 에 마운트
    var dpApi = {}, dpErrApi = {};
    view.querySelectorAll('.dp-mount').forEach(function (slot) {
      var key = slot.getAttribute('data-key');
      ReactDOM.createRoot(slot).render(h(function () {
        var stt = React.useState(null), v = stt[0], setV = stt[1];
        var est = React.useState(false), er = est[0], setEr = est[1];
        dpApi[key] = setV;
        dpErrApi[key] = function (show) { setEr(show); var errEl = slot.closest('.fld').querySelector('.fld-err'); if (errEl) errEl.hidden = !show; };
        return h(DatePicker, { value: v, error: er, width: '100%', placeholder: 'Select a date',
          onChange: function (d) { setV(d); dpErrApi[key](false); dates[key] = d; } });
      }));
    });

    // 데모 액션 '새 차수 데이터 넣기'(seedCycle): 새 차수 열기 폼을 예시 데이터로 한 번에 채운다.
    //  (핸들러만; 노출은 spa.js 카탈로그가 소유 — 이 화면 소속)
    function personByName(n) { for (var i = 0; i < PEOPLE.length; i++) if (PEOPLE[i].n === n) return PEOPLE[i]; return null; }
    function setPfield(pf, names) {
      if (!pf) return;
      [].slice.call(pf.querySelectorAll('.tag')).forEach(function (t) { t.remove(); });
      var trig = pf.querySelector('.pf-trig'); if (!trig) return;
      var multi = pf.getAttribute('data-mode') === 'multi';
      (multi ? names : names.slice(0, 1)).forEach(function (n) { var p = personByName(n); if (p) trig.insertAdjacentHTML('beforebegin', tokenHtml(p)); });
    }
    function fillExample() {
      var sw = view.querySelector('.fsec .sw');
      if (sw) {
        var t = sw.querySelector('.st'); if (t) { t.textContent = 'Product A'; t.classList.remove('ph'); }
        sw.querySelectorAll('.si').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-label') === 'Product A'); });
      }
      var name = view.querySelector('.inp-wrap input.inp'); if (name) name.value = 'H2 2026 regular planning';
      var t0 = new Date(), s = new Date(t0.getFullYear(), t0.getMonth(), t0.getDate());
      var D = 86400000, e = new Date(+s + 60 * D), dp = new Date(+e + 20 * D);
      dates.start = s; dates.end = e; dates.deploy = dp;
      if (dpApi.start) dpApi.start(s); if (dpApi.end) dpApi.end(e); if (dpApi.deploy) dpApi.deploy(dp);
      // 조직 · 상단 역할 (분과장=단일, 전문위원=복수)
      var orgPf = view.querySelectorAll('.org-list .pfield');
      setPfield(orgPf[0], ['Jung Woosung Pro']);
      setPfield(orgPf[1], ['Shin Woojin Pro', 'Choi Sunho Pro']);
      // Assign process leads · owners (rotate across 15 processes)
      var leaders = ['Kang Dohyun Pro', 'Choi Sunho Pro', 'Yoon Seojun Pro'];
      var owners = ['Jang Haneul Pro', 'Seo Juwon Pro', 'Kwon Narae Pro', 'Jo Minji Pro', 'Moon Gayoung Pro'];
      view.querySelectorAll('.pmatrix .pmatrix__row:not(.pmatrix__head)').forEach(function (row, i) {
        var cells = row.querySelectorAll('.pmatrix__cell .pfield');
        setPfield(cells[0], [leaders[i % leaders.length]]);
        var o1 = owners[i % owners.length], o2 = owners[(i + 2) % owners.length];
        setPfield(cells[1], o2 === o1 ? [o1] : [o1, o2]);
      });
      clearErrors(); clearMsg(); updateCount();
    }
    if (window.ELMSPA && window.ELMSPA.demo) window.ELMSPA.demo.provide('seedCycle', { run: fillExample });
    // 데모 액션 '차수 생성'(submitCycle): 액션바의 '차수 생성'과 동일 — 검증 후 목록(#/cycles)으로 이동.
    if (window.ELMSPA && window.ELMSPA.demo) window.ELMSPA.demo.provide('submitCycle', { run: submit });
    // 데모 액션 '차수 생성(바로)'(createCycleNow): 폼이 비어 있어도 예시로 채운 뒤 제출 → 항상 차수 관리로 이동.
    if (window.ELMSPA && window.ELMSPA.demo) window.ELMSPA.demo.provide('createCycleNow', { run: function () {
      var name = view.querySelector('.inp-wrap input.inp');
      if (!name || !name.value.trim()) fillExample();   // 미입력이면 예시 데이터로 채운다
      submit();
    } });

    // 초기화 — 폼 전체를 빈 상태로 되돌린다(제품·구분명·일정·조직·Process 배정).
    function resetForm() {
      var sw = view.querySelector('.fsec .sw');
      if (sw) { var t = sw.querySelector('.st'); if (t) { t.textContent = 'Select a product'; t.classList.add('ph'); } sw.querySelectorAll('.si').forEach(function (x) { x.classList.remove('on'); }); }
      var name = view.querySelector('.inp-wrap input.inp'); if (name) name.value = '';
      dates.start = null; dates.end = null; dates.deploy = null;
      if (dpApi.start) dpApi.start(null); if (dpApi.end) dpApi.end(null); if (dpApi.deploy) dpApi.deploy(null);
      view.querySelectorAll('.pfield .tag').forEach(function (t) { t.remove(); });
      closeSelects(); closePickers();
      clearErrors(); clearMsg(); updateCount();
    }

    updateCount();
  }

  // ── React 셸 ── 사이드 내비는 전역 공통 Shell.SideRail(module:'roadmap')로 통합됨.
  function Rail() {
    return h(window.ELMShell.ModuleRail, { activeKey: 'roadmap',
      onSelect: function (k) { if (k === 'home') go('#/home'); } });
  }
  function Shell() {
    return h('div', { className: 'app has-topbar' },
      h((window.ELMShell || {}).TopBar, { onBrand: function () { go('#/home'); } }),
      h(Rail, null), h((window.ELMShell || {}).SideRail, { module: 'roadmap', active: { key: 'cycles' } }),
      h('div', { className: 'main' }, h('main', { className: 'scroll' }, h('div', { id: 'ccycHost', className: 'ccyc-view' }))));
  }

  function mount(el) {
    injectCSS();
    var root = ReactDOM.createRoot(el);
    if (ReactDOM.flushSync) ReactDOM.flushSync(function () { root.render(h(Shell)); });
    else root.render(h(Shell));
    var host = el.querySelector('#ccycHost');
    if (host) { host.innerHTML = markup(); wire(host); }
    return root;
  }
  if (window.ELMSPA && window.ELMSPA.register) window.ELMSPA.register('create', mount);
})();
