/* ─────────────────────────────────────────────────────────────
 * EDS 팝오버 위치 표준 (전역 positioner)
 * ---------------------------------------------------------------
 * 목적: 트리거에 붙는 모든 팝오버의 위치 기준을 한 곳에서 통일한다.
 *  · 기본 placement = bottom-start (트리거 좌하단, 좌측 정렬)
 *  · 세로 넘침 → top 으로 flip
 *  · 가로 넘침 → start ↔ end 로 shift, 그래도 넘치면 뷰포트 안으로 clamp
 *  · overflow 스크롤 컨테이너 안에서도 잘리지 않도록 뷰포트 앵커(fixed)로 계산
 *  · offset = var(--space-2)(4px), 뷰포트 여백 = 8px
 *
 * 관장 대상(클래스로 자동 인식):
 *   EDS 코어  — .menu(Menu) · .sd(Select) · .dp-dropdown(DatePicker)
 *   화면 공통 — .rm-pop · .rm-legend · .cd-filter__panel
 * 제외: .pf-pop / .cd-wf__pop (자체 fixed+JS 계산) · .rm-item-bar(의도적 top)
 *
 * 개별 오버라이드: 트리거를 감싼 팝오버에 data-eds-place="top|bottom-start|
 *   bottom-end|top-start|top-end" 지정 시 그 선호값에서 flip/shift 시작.
 * ───────────────────────────────────────────────────────────── */
(function () {
  var SEL = '.menu,.sd,.dp-dropdown,.rm-pop,.rm-legend,.cd-filter__panel,.pm-role-pop';
  var SKIP = '.pf-pop';          // 자체 positioner 보유 — 건드리지 않음
  var MARGIN = 8;                // 뷰포트 가장자리 여백
  var OFFSET = 4;                // 트리거-팝오버 간극 (= var(--space-2))

  function visible(el) {
    if (!el.isConnected) return false;
    var cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    return el.getClientRects().length > 0;
  }

  // 팝오버가 붙을 트리거를 찾는다.
  // 1순위: aria-expanded="true" 이면서 팝오버와 aria-label이 같은 요소 — 트리거가 팝오버와
  //   형제 관계가 아니라(예: 툴바 깊숙이 중첩된 버튼) DOM 상 멀리 떨어져 있어도 정확히 짚는다.
  // 2순위(기존 fallback): 같은 부모 안, 팝오버·스크림이 아닌 첫 요소 — 트리거+팝오버가
  //   전용 wrapper 안에 나란히 있는 단순 구조(Select/DatePicker 등)에서 동작.
  function anchorOf(el) {
    var label = el.getAttribute('aria-label');
    if (label) {
      var expanded = document.querySelectorAll('[aria-expanded="true"]');
      for (var i = 0; i < expanded.length; i++) {
        var c = expanded[i];
        if (c !== el && c.getAttribute('aria-label') === label && !el.contains(c)) return c;
      }
    }
    var wrap = el.parentElement;
    if (!wrap) return null;
    var kids = Array.prototype.filter.call(wrap.children, function (c) {
      var cn = c.className || '';
      if (typeof cn !== 'string') cn = '';
      return c !== el && !/scrim/.test(cn) && !(c.matches && c.matches(SEL));
    });
    return kids[0] || null;
  }

  function place(el) {
    if (el.matches(SKIP)) return;
    var anchor = anchorOf(el);
    if (!anchor) return;

    // 자연 크기 측정을 위해 fixed 로 전환하고 앵커 초기화
    el.style.position = 'fixed';
    el.style.margin = '0';
    el.style.right = 'auto';
    el.style.bottom = 'auto';
    el.style.left = '0';
    el.style.top = '0';

    var r = anchor.getBoundingClientRect();
    if (el.classList.contains('sd')) el.style.minWidth = r.width + 'px';

    var fw = el.offsetWidth, fh = el.offsetHeight;
    var vw = document.documentElement.clientWidth;
    var vh = document.documentElement.clientHeight;

    var pref = (el.getAttribute('data-eds-place') || 'bottom-start').split('-');
    var side = pref[0] === 'top' ? 'top' : 'bottom';
    var align = pref[1] === 'end' ? 'end' : 'start';

    // ── 세로: 기본 아래(bottom), 공간 부족 시 위(top)로 flip ──
    var below = r.bottom + OFFSET;
    var above = r.top - OFFSET - fh;
    var top;
    if (side === 'top') {
      top = above >= MARGIN ? above : below;
    } else {
      var fitsBelow = below + fh <= vh - MARGIN;
      top = (fitsBelow || above < MARGIN) ? below : above;
    }

    // ── 가로: start(좌측정렬) 기본, 넘치면 end 로 shift ──
    var startLeft = r.left;
    var endLeft = r.right - fw;
    var left = align === 'end' ? endLeft : startLeft;
    if (left + fw > vw - MARGIN) left = endLeft;   // 우측 넘침 → end
    if (left < MARGIN) left = startLeft;           // 좌측 넘침 → start
    left = Math.max(MARGIN, Math.min(left, vw - fw - MARGIN));
    top = Math.max(MARGIN, Math.min(top, vh - fh - MARGIN));

    el.style.left = Math.round(left) + 'px';
    el.style.top = Math.round(top) + 'px';
  }

  function repositionAll() {
    var list = document.querySelectorAll(SEL);
    for (var i = 0; i < list.length; i++) {
      if (visible(list[i])) place(list[i]);
    }
  }

  var raf = null;
  function schedule() {
    if (raf) return;
    raf = requestAnimationFrame(function () { raf = null; repositionAll(); });
  }

  // class 변경(열림 토글)·노드 추가(조건부 렌더) 감시. style 은 감시 제외(자기 되먹임 방지).
  var mo = new MutationObserver(function (muts) {
    for (var i = 0; i < muts.length; i++) {
      if (muts[i].type === 'childList' && muts[i].addedNodes.length) { schedule(); return; }
      if (muts[i].type === 'attributes') { schedule(); return; }
    }
  });

  function start() {
    mo.observe(document.body, {
      childList: true, subtree: true,
      attributes: true, attributeFilter: ['class']
    });
    window.addEventListener('scroll', schedule, true);
    window.addEventListener('resize', schedule);
    schedule();
  }

  // ── Tooltip flip: CSS hover 툴팁이 뷰포트를 넘으면 반대 방향으로 ──
  var SIDES = ['top', 'bottom', 'left', 'right'];
  var OPP = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };
  document.addEventListener('mouseover', function (e) {
    var t = e.target;
    var wrap = t && t.closest && t.closest('.tooltip-wrap');
    if (!wrap) return;
    var box = wrap.querySelector('.tooltip-box');
    if (!box) return;
    var base = box.getAttribute('data-tt-base');
    if (!base) {
      base = SIDES.filter(function (s) { return box.classList.contains(s); })[0] || 'top';
      box.setAttribute('data-tt-base', base);
    }
    SIDES.forEach(function (s) { box.classList.remove(s); });
    box.classList.add(base);
    requestAnimationFrame(function () {
      var b = box.getBoundingClientRect(), m = 4;
      var over = (base === 'top' && b.top < m) || (base === 'bottom' && b.bottom > innerHeight - m) ||
                 (base === 'left' && b.left < m) || (base === 'right' && b.right > innerWidth - m);
      if (over) { box.classList.remove(base); box.classList.add(OPP[base]); }
    });
  }, true);

  if (document.readyState !== 'loading') start();
  else document.addEventListener('DOMContentLoaded', start);
})();
