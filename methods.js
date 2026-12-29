/* The Methods Lab: eight simulations. */
(function () {
  var L = window.L;

  /* ============================================================
     I. SIMPSON'S PARADOX (simulated data)
     Within each group of societies, more social spending goes with
     lower inequality. Groups with higher structural pressure spend
     more and remain more unequal, so the pooled slope is positive.
     ============================================================ */
  (function () {
    var svg = document.getElementById('simpson-chart'); if (!svg) return;
    var rand = L.rng(11);
    var G = [
      { n: 'Low structural pressure', c: 'var(--c-blue)', lo: 14, hi: 22, cx: 18, cy: 0.27 },
      { n: 'Moderate structural pressure', c: 'var(--c-green)', lo: 20, hi: 28, cx: 24, cy: 0.33 },
      { n: 'High structural pressure', c: 'var(--c-terra)', lo: 26, hi: 34, cx: 30, cy: 0.40 }
    ];
    G.forEach(function (g) {
      g.pts = [];
      for (var i = 0; i < 10; i++) { var x = g.lo + (g.hi - g.lo) * ((i + rand() * 0.7) / 10); g.pts.push({ x: x, y: g.cy - 0.0065 * (x - g.cx) + (rand() - 0.5) * 0.024 }); }
      g.fit = L.ols(g.pts);
    });
    var all = []; G.forEach(function (g) { all = all.concat(g.pts); });
    var pooled = L.ols(all);
    var leg = document.getElementById('simpson-legend');
    G.forEach(function (g) { var s = document.createElement('span'); s.innerHTML = '<i style="background:' + g.c + '"></i>' + g.n; leg.appendChild(s); });
    var split = false;

    function draw() {
      L.clear(svg);
      var nar = L.narrow(), W = nar ? 360 : 660, H = nar ? 340 : 380, mL = 46, mR = 14, mT = 14, mB = 44;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      var x = L.scale(12, 36, mL, W - mR), y = L.scale(0.22, 0.46, H - mB, mT);
      [0.25, 0.30, 0.35, 0.40, 0.45].forEach(function (v) { L.el(svg, 'line', { x1: mL, y1: y(v), x2: W - mR, y2: y(v), class: 'grid' }); L.el(svg, 'text', { x: mL - 6, y: y(v) + 4, 'text-anchor': 'end' }, v.toFixed(2)); });
      [15, 20, 25, 30, 35].forEach(function (v) { L.el(svg, 'text', { x: x(v), y: H - mB + 18, 'text-anchor': 'middle' }, v + '%'); });
      L.el(svg, 'text', { x: (mL + W - mR) / 2, y: H - 6, 'text-anchor': 'middle', class: 't-title' }, 'Social spending, % of GDP');
      L.el(svg, 'text', { x: mL, y: mT - 2, class: 't-title' }, 'Gini');
      L.el(svg, 'line', { x1: x(14), y1: y(pooled.m * 14 + pooled.b), x2: x(34), y2: y(pooled.m * 34 + pooled.b), stroke: 'var(--ink)', 'stroke-width': 2, 'stroke-dasharray': '6 5', class: 'fade', opacity: split ? 0.15 : 1 });
      G.forEach(function (g) {
        L.el(svg, 'line', { x1: x(g.lo - 0.5), y1: y(g.fit.m * (g.lo - 0.5) + g.fit.b), x2: x(g.hi + 0.5), y2: y(g.fit.m * (g.hi + 0.5) + g.fit.b), stroke: g.c, 'stroke-width': 2.4, class: 'fade', opacity: split ? 1 : 0 });
        g.pts.forEach(function (p) { L.el(svg, 'circle', { cx: x(p.x), cy: y(p.y), r: 4.6, fill: split ? g.c : 'var(--c-stone)', class: 'move' }); });
      });
    }
    function render() {
      draw();
      document.getElementById('simpson-legend').style.opacity = split ? 1 : 0.35;
      var slopes = G.map(function (g) { return (g.fit.m).toFixed(4); });
      document.getElementById('simpson-readout').innerHTML = split
        ? 'Within the low, moderate and high pressure groups, a one percentage point difference in spending corresponds to Gini differences of <b>' + slopes.join(', ') + '</b>, respectively. All three slopes are negative.'
        : 'In the pooled data, a one percentage point difference in spending as a share of GDP corresponds to <b>+' + (pooled.m).toFixed(4) + '</b> on the 0–1 Gini scale. Does that association hold within each group?';
    }
    L.seg(document.getElementById('simpson-seg'), function (v) { split = v === 'split'; render(); });
    render(); L.onResize(draw);
  })();

  /* ============================================================
     II. THE ECOLOGICAL FALLACY (simulated, after Robinson 1950)
     ============================================================ */
  (function () {
    var svg = document.getElementById('eco-chart'); if (!svg) return;
    var rand = L.rng(23);
    // Exactly 30 observations in each area. Derive both coordinates from the same records.
    var states = [2, 3, 4, 5, 6, 7, 8, 10].map(function (count, index) {
      var people = [], base = 81 + 1.9 * index;
      for (var i = 0; i < 30; i++) {
        var imm = i < count;
        var score = base - (imm ? 14 : 0) + (rand() - 0.5) * 9;
        people.push({ x: (imm ? 1 : 0) + (rand() - 0.5) * 0.3, y: score, imm: imm });
      }
      var fp = 100 * people.filter(function (p) { return p.imm; }).length / people.length;
      var m = people.reduce(function (a, p) { return a + p.y; }, 0) / people.length;
      return { fp: fp, mean: m, people: people };
    });
    var aggPts = states.map(function (s) { return { x: s.fp, y: s.mean }; });
    var rAgg = L.corr(aggPts), fitAgg = L.ols(aggPts);
    var everyone = []; states.forEach(function (s) { everyone = everyone.concat(s.people); });
    var rInd = L.corr(everyone.map(function (p) { return { x: p.imm ? 1 : 0, y: p.y }; }));
    var mImm = 0, nImm = 0, mNat = 0, nNat = 0;
    everyone.forEach(function (p) { if (p.imm) { mImm += p.y; nImm++; } else { mNat += p.y; nNat++; } });
    mImm /= nImm; mNat /= nNat;
    var people = false;

    function draw() {
      L.clear(svg);
      var nar = L.narrow(), W = nar ? 360 : 660, H = nar ? 340 : 380, mL = 46, mR = 14, mT = 14, mB = 44;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      var x = people ? L.scale(-0.4, 1.4, mL, W - mR) : L.scale(2, 36, mL, W - mR);
      var y = L.scale(50, 101, H - mB, mT);
      [60, 70, 80, 90, 100].forEach(function (v) { L.el(svg, 'line', { x1: mL, y1: y(v), x2: W - mR, y2: y(v), class: 'grid' }); L.el(svg, 'text', { x: mL - 6, y: y(v) + 4, 'text-anchor': 'end' }, v); });
      if (people) {
        ['Native-born', 'Foreign-born'].forEach(function (v, i) { L.el(svg, 'text', { x: x(i), y: H - mB + 18, 'text-anchor': 'middle' }, v); });
      } else [5, 15, 25, 35].forEach(function (v) { L.el(svg, 'text', { x: x(v), y: H - mB + 18, 'text-anchor': 'middle' }, v + '%'); });
      L.el(svg, 'text', { x: (mL + W - mR) / 2, y: H - 6, 'text-anchor': 'middle', class: 't-title' }, people ? 'Birthplace of each resident' : 'Foreign-born share of state population');
      L.el(svg, 'text', { x: mL, y: mT - 2, class: 't-title' }, 'Literacy score (0–100)');
      if (!people) {
        L.el(svg, 'line', { x1: x(4), y1: y(fitAgg.m * 4 + fitAgg.b), x2: x(34), y2: y(fitAgg.m * 34 + fitAgg.b), stroke: 'var(--ink)', 'stroke-width': 2 });
        states.forEach(function (s) { L.el(svg, 'circle', { cx: x(s.fp), cy: y(s.mean), r: 7, fill: 'var(--ink)', stroke: 'var(--card)', 'stroke-width': 2 }); });
      } else {
        L.el(svg, 'line', { x1: mL, x2: W - mR, y1: y(mNat), y2: y(mNat), stroke: 'var(--c-blue)', 'stroke-dasharray': '5 4', 'stroke-width': 1.6 });
        L.el(svg, 'line', { x1: mL, x2: W - mR, y1: y(mImm), y2: y(mImm), stroke: 'var(--c-terra)', 'stroke-dasharray': '5 4', 'stroke-width': 1.6 });
        everyone.forEach(function (p) { L.el(svg, 'circle', { cx: x(p.x), cy: y(p.y), r: 2.8, fill: p.imm ? 'var(--c-terra)' : 'var(--c-blue)', opacity: 0.8 }); });
      }
    }
    function render() {
      draw();
      document.getElementById('eco-legend').innerHTML = people
        ? '<span><i style="background:var(--c-blue)"></i>Native-born person</span><span><i style="background:var(--c-terra)"></i>Foreign-born person</span><span><i class="line" style="background:var(--ink-faint)"></i>group averages</span>'
        : '<span><i style="background:var(--ink)"></i>State average</span>';
      document.getElementById('eco-readout').innerHTML = people
        ? 'In this simulation the mean score is <b>' + mNat.toFixed(1) + '</b> for native-born residents and <b>' + mImm.toFixed(1) + '</b> for foreign-born residents (r = ' + rInd.toFixed(2) + ', coded 0 and 1). Horizontal jitter separates points.'
        : 'States with a larger foreign-born share have <b>higher</b> average scores (r = ' + rAgg.toFixed(2) + '). Switch to people to see whether the association changes direction.';
    }
    L.seg(document.getElementById('eco-seg'), function (v) { people = v === 'people'; render(); });
    render(); L.onResize(draw);
  })();

  /* ============================================================
     III. WHAT 95% CONFIDENCE MEANS (repeated sampling)
     Independent Bernoulli draws, Wilson score intervals, and exact
     coverage at the known population share by binomial enumeration.
     ============================================================ */
  (function () {
    var svg = document.getElementById('ci-chart'); if (!svg) return;
    var TRUE = 0.40, MAXSHOW = 60;
    var rand = L.rng(Date.now() % 100000);
    var nSl = document.getElementById('ci-n'), nOut = document.getElementById('ci-nval');
    var level = 95, z = L.PhiInv(0.975), coverage;
    var draws = [], total = 0, hits = 0;
    function interval(n, k) {
      var p = k / n, zz = z * z, den = 1 + zz / n;
      var center = (p + zz / (2 * n)) / den;
      var half = z * Math.sqrt((p * (1 - p) + zz / (4 * n)) / n) / den;
      return { p: p, lo: k === 0 ? 0 : center - half, hi: k === n ? 1 : center + half };
    }
    function exactCoverage(n) {
      // (1 - TRUE)^n remains representable for the slider's full range.
      var mass = Math.pow(1 - TRUE, n), sum = 0;
      for (var k = 0; k <= n; k++) {
        var d = interval(n, k);
        if (d.lo <= TRUE && TRUE <= d.hi) sum += mass;
        mass *= (n - k) / (k + 1) * TRUE / (1 - TRUE);
      }
      return sum;
    }
    function sample() {
      var n = +nSl.value, k = 0;
      for (var i = 0; i < n; i++) if (rand() < TRUE) k++;
      var d = interval(n, k), p = d.p, lo = d.lo, hi = d.hi;
      var hit = lo <= TRUE && TRUE <= hi;
      draws.push({ p: p, lo: lo, hi: hi, hit: hit, n: n }); if (draws.length > MAXSHOW) draws.shift();
      total++; if (hit) hits++;
    }
    function draw() {
      L.clear(svg);
      var nar = L.narrow(), W = nar ? 360 : 660, rowH = nar ? 4.6 : 5.2, mT = 26, H = mT + MAXSHOW * rowH + 34, mL = 16, mR = 16;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      var left = 0.2, right = 0.6;
      draws.forEach(function (d) {
        left = Math.min(left, Math.floor(10 * d.lo) / 10);
        right = Math.max(right, Math.ceil(10 * d.hi) / 10);
      });
      var x = L.scale(left, right, mL + 3, W - mR - 3);
      var ticks = [];
      for (var tick = Math.round(left * 10); tick <= Math.round(right * 10); tick++) {
        if (!nar || right - left < 0.8 || tick % 2 === 0) ticks.push(tick / 10);
      }
      ticks.forEach(function (v) { L.el(svg, 'line', { x1: x(v), y1: mT - 6, x2: x(v), y2: H - 26, class: 'grid' }); L.el(svg, 'text', { x: x(v), y: H - 10, 'text-anchor': 'middle' }, Math.round(v * 100) + '%'); });
      L.el(svg, 'line', { x1: x(TRUE), y1: mT - 10, x2: x(TRUE), y2: H - 26, stroke: 'var(--ink)', 'stroke-width': 1.6 });
      L.el(svg, 'text', { x: x(TRUE), y: 12, 'text-anchor': 'middle', class: 't-label' }, 'True value: 40%');
      draws.forEach(function (d, i) {
        var y = mT + (MAXSHOW - draws.length + i) * rowH + rowH / 2;
        var c = d.hit ? 'var(--c-blue)' : 'var(--c-terra)';
        L.el(svg, 'line', { x1: x(d.lo), y1: y, x2: x(d.hi), y2: y, stroke: c, 'stroke-width': d.hit ? 1.6 : 2.4, opacity: d.hit ? 0.75 : 1 });
        L.el(svg, 'circle', { cx: x(d.p), cy: y, r: 1.8, fill: c });
      });
    }
    function stats() {
      document.getElementById('ci-total').textContent = L.fmt(total);
      document.getElementById('ci-cover').textContent = total ? (hits / total * 100).toFixed(1) + '%' : '–';
      var last = draws[draws.length - 1];
      document.getElementById('ci-width').textContent = last ? ((last.hi - last.lo) * 100).toFixed(1) : '–';
      var info = 'At n = ' + nSl.value + ', the ' + level + '% Wilson interval covers 40% in <b>' + (100 * coverage).toFixed(2) + '%</b> of repeated samples in the long run.';
      document.getElementById('ci-readout').innerHTML = !total ? info :
        '<b>' + L.fmt(hits) + ' of ' + L.fmt(total) + '</b> intervals cover 40%. The latest spans ' + (100 * last.lo).toFixed(1) + '% to ' + (100 * last.hi).toFixed(1) + '% and ' + (last.hit ? 'includes' : 'misses') + ' the true value. ' + info;
    }
    function reset() {
      draws = []; total = 0; hits = 0;
      nOut.textContent = nSl.value;
      coverage = exactCoverage(+nSl.value); draw(); stats();
    }
    function batch(size) {
      for (var i = 0; i < size; i++) sample();
      draw(); stats();
    }
    document.getElementById('ci-one').addEventListener('click', function () { batch(1); });
    document.getElementById('ci-many').addEventListener('click', function () { batch(100); });
    document.getElementById('ci-reset').addEventListener('click', reset);
    nSl.addEventListener('input', function () { nOut.textContent = nSl.value; reset(); });
    L.seg(document.getElementById('ci-seg'), function (v) { level = +v; z = L.PhiInv(0.5 + level / 200); reset(); });
    reset(); L.onResize(draw);
  })();

  /* ============================================================
     IV. THE GARDEN OF FORKING PATHS
     One simulated survey of 400 people. The outcome is unrelated
     to every candidate predictor. Each analysis tests one predictor
     within one subgroup; p-values come from the correlation t-test.
     ============================================================ */
  (function () {
    var grid = document.getElementById('fp-grid'); if (!grid) return;
    var N = 400, NP = 10, rand;
    var PRED = Array.from({ length: NP }, function (_, i) { return 'Predictor ' + (i + 1); });
    var SUB = ['everyone', 'group A', 'group B', 'group C', 'group D', 'group E', 'group F', 'group G', 'group H', 'group I'];
    var data, paths, done;
    function build() {
      rand = L.rng(Math.floor(Math.random() * 1e6));
      data = [];
      for (var i = 0; i < N; i++) {
        var r = { y: L.normal(rand), x: [], s: [true, rand() < 0.5, false, rand() < 0.5, false, rand() < 0.6, false, rand() < 0.35, false, rand() < 0.45] };
        r.s[2] = !r.s[1]; r.s[4] = !r.s[3]; r.s[6] = !r.s[5]; r.s[8] = !r.s[7];
        for (var j = 0; j < NP; j++) r.x.push(L.normal(rand));
        data.push(r);
      }
      paths = [];
      var order = []; for (var a = 0; a < NP; a++) for (var b = 0; b < SUB.length; b++) order.push([a, b]);
      for (var k = order.length - 1; k > 0; k--) { var m = Math.floor(rand() * (k + 1)); var t = order[k]; order[k] = order[m]; order[m] = t; }
      paths = order.slice(0, 20);
      done = [];
      grid.innerHTML = '';
      for (var c = 0; c < 20; c++) { var d = document.createElement('div'); d.className = 'fp-cell'; d.setAttribute('role', 'listitem'); grid.appendChild(d); }
      document.getElementById('fp-p').textContent = 'p = –'; document.getElementById('fp-p').className = 'fp-p';
      document.getElementById('fp-what').textContent = 'No analysis run yet.';
      update();
    }
    // With t = sqrt(df) tan(theta) the density is proportional to
    // cos(theta)^(df-1). Integrate by parts, starting at exponent 0 or 1.
    function studentP(t, df) {
      var theta = Math.atan(Math.abs(t) / Math.sqrt(df));
      var a = Math.sin(theta), b = Math.cos(theta), n = (df - 1) % 2;
      var tail = n ? 1 - a : Math.PI / 2 - theta, norm = n ? 1 : Math.PI / 2;
      for (n += 2; n < df; n += 2) {
        tail = ((n - 1) * tail - a * Math.pow(b, n - 1)) / n;
        norm *= (n - 1) / n;
      }
      return Math.max(0, Math.min(1, tail / norm));
    }
    function pLabel(p) {
      if (p < 0.001) return '<.001';
      if (p < 0.05 && p.toFixed(3) === '0.050') return '<.050';
      return p.toFixed(3).replace(/^0/, '');
    }
    function test(pi, si) {
      var pts = data.filter(function (r) { return r.s[si]; }).map(function (r) { return { x: r.x[pi], y: r.y }; });
      var n = pts.length, r = L.corr(pts), t = r * Math.sqrt((n - 2) / (1 - r * r));
      return { n: n, r: r, p: studentP(t, n - 2) };
    }
    function step() {
      if (done.length >= paths.length) return;
      var pth = paths[done.length], res = test(pth[0], pth[1]);
      res.label = PRED[pth[0]] + ', ' + SUB[pth[1]];
      done.push(res);
      var cell = grid.children[done.length - 1];
      cell.className = 'fp-cell ' + (res.p < 0.05 ? 'sig' : 'ns');
      cell.textContent = pLabel(res.p);
      cell.title = res.label + ', p ' + (pLabel(res.p)[0] === '<' ? '' : '= ') + pLabel(res.p);
      cell.setAttribute('aria-label', cell.title);
      var pEl = document.getElementById('fp-p');
      pEl.textContent = (pLabel(res.p)[0] === '<' ? 'p ' : 'p = ') + pLabel(res.p); pEl.className = 'fp-p' + (res.p < 0.05 ? ' sig' : '');
      document.getElementById('fp-what').innerHTML = 'Analysis ' + done.length + ': <b>' + res.label + '</b> (n = ' + res.n + ', r = ' + res.r.toFixed(3) + ')';
      update();
    }
    function update() {
      var sig = done.filter(function (d) { return d.p < 0.05; }).length;
      var fam = (1 - Math.pow(0.95, Math.max(done.length, 1))) * 100;
      document.getElementById('fp-run').textContent = done.length;
      document.getElementById('fp-sig').textContent = sig;
      document.getElementById('fp-fam').textContent = done.length ? fam.toFixed(0) + '%' : '–';
      var first = done.findIndex ? done.findIndex(function (d) { return d.p < 0.05; }) : -1;
      document.getElementById('fp-readout').innerHTML = !done.length
        ? 'Every variable here is random noise. Nothing predicts the outcome. Run analyses and count how long it takes to find a "result."'
        : (sig
          ? 'A "significant" finding appeared on analysis <b>' + (first + 1) + '</b>: ' + done[first].label + '. It is noise. Reporting only this test would hide the search that produced it.'
          : 'No false positive. Had these ' + done.length + ' tests been independent, the chance of at least one would already be about <b>' + fam.toFixed(0) + '%</b>.');
      document.getElementById('fp-step').disabled = done.length >= 20;
      document.getElementById('fp-all').disabled = done.length >= 20;
    }
    document.getElementById('fp-step').addEventListener('click', step);
    document.getElementById('fp-all').addEventListener('click', function () { while (done.length < paths.length) step(); });
    document.getElementById('fp-new').addEventListener('click', build);
    build();
  })();
  /* ============================================================
     V. BETWEEN AND WITHIN
     Aref (2024), Comparative Sociology, Tables 1–5. Simulate 27 paths. Decompose the
     displayed observations directly, including period shifts and floors.
     ============================================================ */
  (function () {
    var svg = document.getElementById('icc-chart'); if (!svg) return;
    var O = {
      gini: { w: 'Gini index', n: 'Gini index', b: 0.355, t: [0, 0.016, -0.001, 0.016], sc: 0.051, sr: 0.024, d: 3, lo: 0.1 },
      emp: { w: 'employment rate', n: 'Employment rate (%)', b: 69.947, t: [0, -2.322, -4.036, -4.954], sc: 6.52, sr: 1.64, d: 1, lo: 40 },
      unemp: { w: 'unemployment rate', n: 'Unemployment rate (%)', b: 4.767, t: [0, 2.597, 4.783, 5.483], sc: 3.77, sr: 1.98, d: 1, lo: 0.5 },
      le: { w: 'life expectancy', n: 'Life expectancy (years)', b: 81.318, t: [0, 0.556, 0.837, -0.261], sc: 3.553, sr: 0.387, d: 1, lo: 60 },
      im: { w: 'infant mortality rate', n: 'Infant mortality (per 1,000)', b: 3.739, t: [0, -0.426, -0.451, -0.301], sc: 1.104, sr: 0.394, d: 2, lo: 0.5 }
    };
    var key = 'gini', view = 'levels';
    var Y0 = 2002, Y1 = 2021, NC = 27;
    function per(y) { return y <= 2007 ? 0 : y <= 2010 ? 1 : y <= 2019 ? 2 : 3; }
    function sim(o) {
      var rand = L.rng(2024), rho = 0.6, inn = o.sr * Math.sqrt(1 - rho * rho), out = [];
      for (var c = 0; c < NC; c++) {
        var u = o.sc * L.normal(rand), e = o.sr * L.normal(rand), row = [];
        for (var y = Y0; y <= Y1; y++) {
          if (y > Y0) e = rho * e + inn * L.normal(rand);
          row.push(Math.max(o.lo, o.b + o.t[per(y)] + u + e));
        }
        var m = row.reduce(function (a, v) { return a + v; }, 0) / row.length;
        out.push({ v: row, m: m });
      }
      return out;
    }
    function draw() {
      var o = O[key], data = sim(o);
      var grand = data.reduce(function (a, c) { return a + c.m; }, 0) / NC;
      var series = data.map(function (c) { return c.v.map(function (v) { return view === 'levels' ? v : v - c.m + grand; }); });
      var all = [], betweenSS = 0, withinSS = 0;
      data.forEach(function (c) {
        all = all.concat(c.v);
        betweenSS += c.v.length * Math.pow(c.m - grand, 2);
        c.v.forEach(function (v) { withinSS += Math.pow(v - c.m, 2); });
      });
      var gold = data[0].v.map(function (_, t) {
        return data.reduce(function (sum, c) { return sum + c.v[t]; }, 0) / NC;
      });
      data.forEach(function (c) { all = all.concat(c.v.map(function (v) { return v - c.m + grand; })); });
      var lo = Math.min.apply(null, all), hi = Math.max.apply(null, all), pad = (hi - lo) * 0.06;
      L.clear(svg);
      var nar = L.narrow(), W = nar ? 360 : 660, H = nar ? 320 : 360, mL = 48, mR = 29, mT = 26, mB = 30;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      var x = L.scale(Y0 - 0.5, Y1 + 0.5, mL, W - mR), y = L.scale(lo - pad, hi + pad, H - mB, mT);
      [[2008, 2010, 'Great Recession'], [2020, 2021, 'Pandemic']].forEach(function (b) {
        L.el(svg, 'rect', { x: x(b[0] - 0.5), y: mT, width: x(b[1] + 0.5) - x(b[0] - 0.5), height: H - mB - mT, fill: 'var(--accent-soft)', opacity: 0.6 });
        L.el(svg, 'text', { x: (x(b[0] - 0.5) + x(b[1] + 0.5)) / 2, y: mT - 8, 'text-anchor': 'middle' }, nar ? (b[0] === 2008 ? '2008–10' : '2020–21') : b[2]);
      });
      for (var i = 0; i <= 4; i++) {
        var v = lo - pad + (hi - lo + 2 * pad) * i / 4;
        L.el(svg, 'line', { x1: mL, y1: y(v), x2: W - mR, y2: y(v), class: 'grid' });
        L.el(svg, 'text', { x: mL - 6, y: y(v) + 4, 'text-anchor': 'end' }, v.toFixed(o.d === 3 ? 2 : (o.d === 2 ? 1 : 0)));
      }
      [2002, 2006, 2010, 2014, 2018, 2021].forEach(function (t) { L.el(svg, 'text', { x: x(t), y: H - 10, 'text-anchor': 'middle' }, t); });
      series.forEach(function (s) {
        L.el(svg, 'polyline', { points: s.map(function (v, k) { return x(Y0 + k) + ',' + y(v); }).join(' '), fill: 'none', stroke: 'var(--c-blue)', 'stroke-width': 1.1, opacity: 0.4 });
      });
      L.el(svg, 'polyline', { points: gold.map(function (v, i) { return x(Y0 + i) + ',' + y(v); }).join(' '), fill: 'none', stroke: 'var(--accent)', 'stroke-width': 2.6 });
      var share = Math.round(1000 * betweenSS / (betweenSS + withinSS)) / 10;
      document.getElementById('icc-share').textContent = share.toFixed(1) + '%';
      document.getElementById('icc-within').textContent = (100 - share).toFixed(1) + '%';
      document.getElementById('icc-sds').textContent = grand.toFixed(o.d);
      document.getElementById('icc-readout').innerHTML = view === 'levels'
        ? 'In this simulated panel, differences in country averages account for <b>' + share.toFixed(1) + '%</b> of the total variation in the ' + o.w + '. The gold line tracks the annual mean.'
        : 'Every country now has the same long-run mean. The remaining variation in the ' + o.w + ' is <b>' + (100 - share).toFixed(1) + '%</b> of the original total. The annual mean is unchanged.';
    }
    L.seg(document.getElementById('icc-seg'), function (v) { key = v; draw(); });
    L.seg(document.getElementById('icc-view'), function (v) { view = v; draw(); });
    draw(); L.onResize(draw);
  })();

  /* ============================================================
     VI. TWENTY YEARS ARE NOT TWENTY OBSERVATIONS
     Aref (2024), International Review of Economics, Gini model. Effective size applies to the sample mean.
     ============================================================ */
  (function () {
    var svg = document.getElementById('ar-chart'); if (!svg) return;
    var N = 20, slider = document.getElementById('ar-rho'), out = document.getElementById('ar-rhoval');
    var seed = 7;
    function series(rho, rand) {
      var s = [], e = L.normal(rand), inn = Math.sqrt(1 - rho * rho);
      for (var i = 0; i < N; i++) { if (i) e = rho * e + inn * L.normal(rand); s.push(e); }
      return s;
    }
    function trend(s) {
      var mx = (N - 1) / 2, my = s.reduce(function (a, v) { return a + v; }, 0) / N, sxx = 0, sxy = 0;
      s.forEach(function (v, i) { sxx += (i - mx) * (i - mx); sxy += (i - mx) * (v - my); });
      var b = sxy / sxx, a = my - b * mx, sse = 0;
      s.forEach(function (v, i) { var r = v - a - b * i; sse += r * r; });
      var se = Math.sqrt(sse / (N - 2) / sxx);
      return { a: a, b: b, t: b / se };
    }
    function neff(rho) { var s = 0; for (var i = 0; i < N; i++) for (var j = 0; j < N; j++) s += Math.pow(rho, Math.abs(i - j)); return N * N / s; }
    function fpr(rho) { var rand = L.rng(99), hit = 0, M = 600; for (var m = 0; m < M; m++) if (Math.abs(trend(series(rho, rand)).t) > 2.10092204024096) hit++; return hit / M; }
    function draw() {
      var rho = slider.value / 1000; out.textContent = rho.toFixed(3);
      var s = series(rho, L.rng(seed)), f = trend(s);
      L.clear(svg);
      var nar = L.narrow(), W = nar ? 360 : 660, H = nar ? 260 : 280, mL = 34, mR = 12, mT = 16, mB = 28;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      var extent = Math.max(3, Math.ceil(Math.max.apply(null, s.concat([f.a, f.a + f.b * (N - 1)]).map(Math.abs))));
      var x = L.scale(0, N - 1, mL, W - mR - 4), y = L.scale(-extent, extent, H - mB, mT);
      [-2, 0, 2].forEach(function (v) { L.el(svg, 'line', { x1: mL, y1: y(v), x2: W - mR, y2: y(v), class: 'grid' }); L.el(svg, 'text', { x: mL - 6, y: y(v) + 4, 'text-anchor': 'end' }, v); });
      [0, 4, 8, 12, 16, 19].forEach(function (i) { L.el(svg, 'text', { x: x(i), y: H - 10, 'text-anchor': 'middle' }, 2002 + i); });
      L.el(svg, 'line', { x1: x(0), y1: y(f.a), x2: x(N - 1), y2: y(f.a + f.b * (N - 1)), stroke: Math.abs(f.t) > 2.10092204024096 ? 'var(--c-terra)' : 'var(--ink-faint)', 'stroke-width': 2, 'stroke-dasharray': '6 4' });
      L.el(svg, 'polyline', { points: s.map(function (v, i) { return x(i) + ',' + y(v); }).join(' '), fill: 'none', stroke: 'var(--c-blue)', 'stroke-width': 1.8 });
      s.forEach(function (v, i) { L.el(svg, 'circle', { cx: x(i), cy: y(v), r: 3.2, fill: 'var(--c-blue)' }); });
      var ne = neff(rho), fp = fpr(rho);
      document.getElementById('ar-neff').textContent = ne.toFixed(1);
      document.getElementById('ar-fpr').textContent = Math.round(fp * 100) + '%';
      document.getElementById('ar-readout').innerHTML = 'The generating process has <b>no trend</b>. At a year-to-year correlation of ' + rho.toFixed(3) + ', twenty annual values carry about as much information about the mean as <b>' + (ne.toFixed(1)) + '</b> independent observations. An ordinary trend test reports a significant trend in <b>' + Math.round(fp * 100) + '%</b> of simulated series, against the nominal 5%.' + (Math.abs(f.t) > 2.10092204024096 ? ' The dashed line above is one such false finding.' : '');
    }
    slider.addEventListener('input', function () { document.querySelectorAll('#ar-seg button').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); }); draw(); });
    L.seg(document.getElementById('ar-seg'), function (v) { slider.value = Math.round(parseFloat(v) * 1000); draw(); });
    document.getElementById('ar-new').addEventListener('click', function () { seed = Math.floor(Math.random() * 1e6); draw(); });
    draw(); L.onResize(draw);
  })();

  /* ============================================================
     VII. TWENTY-SEVEN COUNTRIES, MANY VARIABLES
     Pure-noise predictors added one at a time to a regression
     with 27 cases, a small comparative sample.
     ============================================================ */
  (function () {
    var svg = document.getElementById('sn-chart'); if (!svg) return;
    var N = 27, K = 24, slider = document.getElementById('sn-k'), out = document.getElementById('sn-kval');
    var path;
    function dot(a, b) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i] * b[i]; return s; }
    function build(seed) {
      var rand = L.rng(seed), y = [], X = [];
      for (var i = 0; i < N; i++) y.push(L.normal(rand));
      var my = y.reduce(function (a, v) { return a + v; }, 0) / N; y = y.map(function (v) { return v - my; });
      var tss = dot(y, y), basis = [], r2 = [0];
      for (var k = 0; k < K; k++) {
        var v = []; for (var j = 0; j < N; j++) v.push(L.normal(rand));
        var mv = v.reduce(function (a, q) { return a + q; }, 0) / N; v = v.map(function (q) { return q - mv; });
        basis.forEach(function (q) { var c = dot(v, q); for (var j = 0; j < N; j++) v[j] -= c * q[j]; });
        var nv = Math.sqrt(dot(v, v)); v = v.map(function (q) { return q / nv; });
        basis.push(v);
        var ess = basis.reduce(function (a, q) { var c = dot(y, q); return a + c * c; }, 0);
        r2.push(ess / tss);
      }
      path = r2.map(function (r, k) { return { k: k, r2: r, adj: k ? 1 - (1 - r) * (N - 1) / (N - k - 1) : 0 }; });
    }
    function draw() {
      var k = +slider.value; out.textContent = k;
      L.clear(svg);
      var nar = L.narrow(), W = nar ? 360 : 660, H = nar ? 280 : 300, mL = 40, mR = 14, mT = 14, mB = 40;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      var x = L.scale(0, K, mL, W - mR), lower = Math.min(-1, Math.floor(Math.min.apply(null, path.map(function (p) { return p.adj; }))));
      var y = L.scale(lower, 1, H - mB, mT);
      var ticks = lower === -1 ? [-1, -0.5, 0, 0.5, 1] : [lower, lower / 2, 0, 1];
      ticks.forEach(function (v) { L.el(svg, 'line', { x1: mL, y1: y(v), x2: W - mR, y2: y(v), class: v === 0 ? 'axis' : 'grid' }); L.el(svg, 'text', { x: mL - 6, y: y(v) + 4, 'text-anchor': 'end' }, v.toFixed(1)); });
      [0, 4, 8, 12, 16, 20, 24].forEach(function (v) { L.el(svg, 'text', { x: x(v), y: H - mB + 16, 'text-anchor': 'middle' }, v); });
      L.el(svg, 'text', { x: (mL + W - mR) / 2, y: H - 6, 'text-anchor': 'middle', class: 't-title' }, 'Number of pure-noise control variables');
      L.el(svg, 'line', { x1: x(0), y1: y(0), x2: x(K), y2: y(K / (N - 1)), stroke: 'var(--ink-faint)', 'stroke-dasharray': '4 4' });
      L.el(svg, 'line', { x1: x(k), y1: mT, x2: x(k), y2: H - mB, stroke: 'var(--ink)', opacity: 0.25 });
      L.el(svg, 'polyline', { points: path.map(function (p) { return x(p.k) + ',' + y(p.r2); }).join(' '), fill: 'none', stroke: 'var(--accent)', 'stroke-width': 2.4 });
      L.el(svg, 'polyline', { points: path.map(function (p) { return x(p.k) + ',' + y(p.adj); }).join(' '), fill: 'none', stroke: 'var(--c-blue)', 'stroke-width': 1.8 });
      var p = path[k];
      L.el(svg, 'circle', { cx: x(k), cy: y(p.r2), r: 5, fill: 'var(--accent)' });
      L.el(svg, 'circle', { cx: x(k), cy: y(p.adj), r: 4.5, fill: 'var(--c-blue)' });
      document.getElementById('sn-r2').textContent = p.r2.toFixed(2);
      document.getElementById('sn-adj').textContent = p.adj.toFixed(2);
      document.getElementById('sn-df').textContent = N - k - 1;
      document.getElementById('sn-readout').innerHTML = k === 0
        ? 'The outcome is random noise for 27 countries. Add control variables, each also pure noise, and watch the fit.'
        : 'With <b>' + k + '</b> noise variables and 27 countries, the model “explains” <b>' + Math.round(p.r2 * 100) + '%</b> of the variance. Only <b>' + (N - k - 1) + '</b> degrees of freedom remain. Adjusted R² stays near zero on average, but in a single small sample it can swing widely.';
    }
    slider.addEventListener('input', draw);
    document.getElementById('sn-new').addEventListener('click', function () { build(Math.floor(Math.random() * 1e6)); draw(); });
    build(27); draw(); L.onResize(draw);
  })();

  /* ============================================================
     VIII. REGRESSION TO THE MEAN (simulated, after Galton 1886)
     Parent and child heights share a mean and spread; the child's
     expected deviation is the slope times the parent's deviation.
     ============================================================ */
  (function () {
    var svg = document.getElementById('galton-chart'); if (!svg) return;
    var slider = document.getElementById('gal-b'), out = document.getElementById('gal-bval');
    var MEAN = 68, SD = 1.8, N = 400, base = [];
    var rand = L.rng(1886);
    for (var i = 0; i < N; i++) base.push({ z: L.normal(rand), e: L.normal(rand) });
    var group = 'tall';
    function draw(fromPreset) {
      var b = slider.value / 100; out.textContent = b.toFixed(2);
      if (!fromPreset) document.querySelectorAll('#gal-preset button').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
      var pts = base.map(function (p) { return { x: MEAN + SD * p.z, y: MEAN + SD * (b * p.z + Math.sqrt(1 - b * b) * p.e) }; });
      var sorted = pts.slice().sort(function (a, c) { return a.x - c.x; });
      var cut = Math.round(N / 10), sel = group === 'tall' ? sorted.slice(N - cut) : sorted.slice(0, cut);
      var inSel = new Set(sel);
      var mx = sel.reduce(function (a, p) { return a + p.x; }, 0) / cut, my = sel.reduce(function (a, p) { return a + p.y; }, 0) / cut;
      L.clear(svg);
      var nar = L.narrow(), W = nar ? 360 : 660, H = nar ? 340 : 380, mL = 40, mR = 14, mT = 16, mB = 44;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      var x = L.scale(60, 76, mL, W - mR), y = L.scale(60, 76, H - mB, mT);
      [64, 66, 68, 70, 72].forEach(function (v) {
        L.el(svg, 'line', { x1: mL, y1: y(v), x2: W - mR, y2: y(v), class: 'grid' }); L.el(svg, 'text', { x: mL - 6, y: y(v) + 4, 'text-anchor': 'end' }, v);
        L.el(svg, 'text', { x: x(v), y: H - mB + 18, 'text-anchor': 'middle' }, v);
      });
      L.el(svg, 'text', { x: (mL + W - mR) / 2, y: H - 6, 'text-anchor': 'middle', class: 't-title' }, 'Parent height, inches');
      L.el(svg, 'text', { x: mL, y: mT - 4, class: 't-title' }, 'Child height, inches');
      L.el(svg, 'line', { x1: x(60), y1: y(60), x2: x(76), y2: y(76), stroke: 'var(--ink-faint)', 'stroke-dasharray': '4 4' });
      L.el(svg, 'line', { x1: x(60), y1: y(MEAN + b * (60 - MEAN)), x2: x(76), y2: y(MEAN + b * (76 - MEAN)), stroke: 'var(--accent)', 'stroke-width': 2 });
      pts.forEach(function (p) {
        
        var on = inSel.has(p);
        L.el(svg, 'circle', { cx: x(p.x), cy: y(p.y), r: on ? 3.4 : 2.6, fill: on ? 'var(--c-terra)' : 'var(--c-stone)', opacity: on ? 0.95 : 0.45 });
      });
      L.el(svg, 'line', { x1: x(mx), y1: y(60), x2: x(mx), y2: y(76), stroke: 'var(--c-terra)', 'stroke-width': 1.2, opacity: 0.6 });
      L.el(svg, 'line', { x1: x(60), y1: y(my), x2: x(76), y2: y(my), stroke: 'var(--c-blue)', 'stroke-width': 1.6 });
      L.el(svg, 'circle', { cx: x(mx), cy: y(my), r: 6, fill: 'var(--c-blue)', stroke: 'var(--card)', 'stroke-width': 2 });
      var dp = mx - MEAN, dc = my - MEAN;
      document.getElementById('gal-par').textContent = (dp > 0 ? '+' : '') + dp.toFixed(1);
      document.getElementById('gal-chi').textContent = (dc > 0 ? '+' : '') + dc.toFixed(1);
      document.getElementById('gal-closed').textContent = Math.round((1 - Math.abs(dc / dp)) * 100) + '%';
      document.getElementById('gal-readout').innerHTML = 'For the ' + (group === 'tall' ? 'tallest' : 'shortest') +
        ' tenth, the expected mean deviation of the children is <b>' + (b * dp).toFixed(2) + ' inches</b>. In these 40 families it is <b>' + dc.toFixed(2) +
        ' inches</b>. ' + (b === 1 ? 'At a slope of 1 the two heights coincide in this model.' :
        'The expected gap shrinks by ' + Math.round((1 - b) * 100) + '%. Sampling variation can shrink or widen the observed gap.');
    }
    slider.addEventListener('input', function () { draw(false); });
    L.seg(document.getElementById('gal-seg'), function (v) { group = v; draw(true); });
    L.seg(document.getElementById('gal-preset'), function (v) { slider.value = Math.round(parseFloat(v) * 100); draw(true); });
    draw(true); L.onResize(function () { draw(true); });
  })();
})();
