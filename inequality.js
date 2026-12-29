/* The Inequality Lab: seven demonstrations. Data sources are listed in the page. */
(function () {
  var L = window.L;

  /* ============================================================
     I. THE BIRTH LOTTERY
     UNDP HDR 2025 composite series, 2023: pop_total (millions), le, mys.
     World Bank WDI NY.GNP.PCAP.PP.CD, 2023 (current international $).
     ============================================================ */
  (function () {
    var C = [
      {"n": "India", "pop": 1438.069596, "gni": 9750, "life": 72.003, "sch": 6.880000114},
      {"n": "China", "pop": 1422.584933, "gni": 25020, "life": 77.953, "sch": 8.036181597},
      {"n": "the United States", "pop": 343.477335, "gni": 81870, "life": 79.304, "sch": 13.90999985},
      {"n": "Indonesia", "pop": 281.1900665, "gni": 15020, "life": 71.146, "sch": 8.6972232},
      {"n": "Pakistan", "pop": 247.5044955, "gni": 5920, "life": 67.649, "sch": 4.316987038},
      {"n": "Nigeria", "pop": 227.882945, "gni": 8520, "life": 54.462, "sch": 7.585969925},
      {"n": "Brazil", "pop": 211.140729, "gni": 20570, "life": 75.848, "sch": 8.425371752},
      {"n": "Bangladesh", "pop": 171.46699, "gni": 9520, "life": 74.672, "sch": 6.789999962},
      {"n": "Russia", "pop": 145.4405005, "gni": 43720, "life": 73.154, "sch": 12.40999985},
      {"n": "Mexico", "pop": 129.739759, "gni": 24570, "life": 75.069, "sch": 9.349510934},
      {"n": "Ethiopia", "pop": 128.691692, "gni": 3060, "life": 67.315, "sch": 2.402539813},
      {"n": "Japan", "pop": 124.3709465, "gni": 55760, "life": 84.712, "sch": 12.68404671},
      {"n": "the Philippines", "pop": 114.891199, "gni": 12200, "life": 69.833, "sch": 9.977239609},
      {"n": "Egypt", "pop": 114.5357715, "gni": 17730, "life": 71.633, "sch": 10.13611962},
      {"n": "the DR Congo", "pop": 105.7897315, "gni": 1680, "life": 61.895, "sch": 7.378561086},
      {"n": "Vietnam", "pop": 100.3521915, "gni": 14260, "life": 74.588, "sch": 8.979999542},
      {"n": "Iran", "pop": 90.608707, "gni": 18900, "life": 77.654, "sch": 10.84671198},
      {"n": "Turkey", "pop": 87.2705015, "gni": 42750, "life": 77.156, "sch": 8.98624366},
      {"n": "Germany", "pop": 84.548231, "gni": 74600, "life": 81.378, "sch": 14.29637163},
      {"n": "Colombia", "pop": 52.3211525, "gni": 20820, "life": 77.725, "sch": 9.031581597},
      {"n": "Chad", "pop": 19.319064, "gni": 2540, "life": 55.069, "sch": 2.334984892},
      {"n": "Burundi", "pop": 13.6894495, "gni": 1150, "life": 63.651, "sch": 3.473935556},
      {"n": "Switzerland", "pop": 8.870561, "gni": 89980, "life": 83.954, "sch": 13.94912109},
      {"n": "Norway", "pop": 5.519167, "gni": 106770, "life": 83.308, "sch": 13.11796218},
      {"n": "Qatar", "pop": 2.979082, "gni": 107100, "life": 82.368, "sch": 10.77000046}
    ];
    var root = document.getElementById('lottery-panel'); if (!root) return;
    var TOTAL = C.reduce(function (a, c) { return a + c.pop; }, 0);
    function wavg(k) { return C.reduce(function (a, c) { return a + c[k] * c.pop; }, 0) / TOTAL; }
    var AVG = { life: wavg('life'), gni: wavg('gni'), sch: wavg('sch') };
    // share of sample population living in a country with lower GNI per capita
    function pctBelow(c) { return C.filter(function (o) { return o.gni < c.gni; }).reduce(function (a, o) { return a + o.pop; }, 0) / TOTAL * 100; }
    var richPct = C.filter(function (c) { return c.gni >= 50000; }).reduce(function (a, c) { return a + c.pop; }, 0) / TOTAL * 100;

    var R = { life: [50, 86], gni: [1000, 125000], sch: [0, 15] };
    function pos(k, v) {
      if (k === 'gni') { var lo = Math.log(R.gni[0]), hi = Math.log(R.gni[1]); return Math.max(0, Math.min(100, (Math.log(v) - lo) / (hi - lo) * 100)); }
      return Math.max(0, Math.min(100, (v - R[k][0]) / (R[k][1] - R[k][0]) * 100));
    }
    ['life', 'gni', 'sch'].forEach(function (k) { document.getElementById('t-' + k).style.left = pos(k, AVG[k]) + '%'; });

    var nameEl = document.getElementById('lot-name'), bandEl = document.getElementById('lot-band'),
        bars = document.getElementById('lot-bars'), take = document.getElementById('lot-take'),
        tally = document.getElementById('lot-tally'), btn = document.getElementById('lot-go');
    var births = 0, rich = 0, spinning = false;
    function pick() { var r = Math.random() * TOTAL, acc = 0; for (var i = 0; i < C.length; i++) { acc += C[i].pop; if (r < acc) return C[i]; } return C[C.length - 1]; }

    function reveal(c) {
      nameEl.textContent = c.n.charAt(0).toUpperCase() + c.n.slice(1);
      nameEl.classList.remove('spin');
      var below = pctBelow(c);
      bandEl.textContent = 'Chance of this draw: ' + (c.pop / TOTAL * 100).toFixed(2) + '%. ' +
        (below === 0 ? 'This country has the lowest GNI per person in the sample.' :
          'Share living in countries with lower GNI per person: ' + below.toFixed(2) + '%.');
      document.getElementById('v-life').textContent = c.life.toFixed(1) + ' years';
      document.getElementById('v-gni').textContent = '$' + L.fmt(c.gni);
      document.getElementById('v-sch').textContent = c.sch.toFixed(1) + ' years';
      bars.classList.add('show');
      requestAnimationFrame(function () {
        document.getElementById('f-life').style.width = pos('life', c.life) + '%';
        document.getElementById('f-gni').style.width = pos('gni', c.gni) + '%';
        document.getElementById('f-sch').style.width = pos('sch', c.sch) + '%';
      });
      var isRich = c.gni >= 50000;
      take.textContent = isRich
        ? 'About ' + Math.round(richPct) + '% of the sample population lives in countries with income per person of at least $50,000.'
        : (c.gni < 5000
          ? 'Average income across the sample is about ' + Math.round(AVG.gni / c.gni) + ' times the average here.'
          : 'Compare income per person with the sample average marked on the bar.');
      births++; if (isRich) rich++;
      tally.innerHTML = 'Draws so far: <b>' + births + '</b> &middot; income of $50,000 or more: <b>' + rich + '</b> &middot; expected share: ' + Math.round(richPct) + '%';
      btn.innerHTML = 'Draw again';
    }
    // Opening state: the population-weighted average of the sample, so the panel
    // is never empty before the first draw.
    (function showAverage() {
      var kick = root.querySelector('.lot-kicker');
      kick.textContent = 'Before the draw';
      btn.addEventListener('click', function () { kick.textContent = 'Your draw'; }, { once: true });
      nameEl.textContent = 'Sample average';
      bandEl.textContent = '25 countries, weighted by population';
      document.getElementById('v-life').textContent = AVG.life.toFixed(1) + ' years';
      document.getElementById('v-gni').textContent = '$' + L.fmt(AVG.gni);
      document.getElementById('v-sch').textContent = AVG.sch.toFixed(1) + ' years';
      bars.classList.add('show');
      ['life', 'gni', 'sch'].forEach(function (k) { document.getElementById('f-' + k).style.width = pos(k, AVG[k]) + '%'; });
      take.textContent = 'Draw a country to compare its figures with the sample averages.';
    })();

    btn.addEventListener('click', function () {
      if (spinning) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { reveal(pick()); return; }
      spinning = true; btn.disabled = true;
      bars.classList.remove('show'); take.textContent = ''; bandEl.textContent = '';
      nameEl.classList.add('spin');
      var ticks = 0, target = 14 + Math.floor(Math.random() * 6);
      var iv = setInterval(function () {
        var c = C[Math.floor(Math.random() * C.length)].n.replace(/^the /, '');
        nameEl.textContent = c;
        if (++ticks >= target) { clearInterval(iv); spinning = false; btn.disabled = false; reveal(pick()); }
      }, 55);
    });
  })();

  /* ============================================================
     II. THE CHAMPAGNE GLASS
     World Inequality Report 2022, global shares for 2021:
     income bottom 50% 8.5, middle 40% 39.5, top 10% 52;
     wealth bottom 50% 2, middle 40% 22, top 10% 76.
     Band area is proportional to the reported group share.
     ============================================================ */
  (function () {
    var svg = document.getElementById('glass-chart'); if (!svg) return;
    var GROUP = { income: [8.5, 39.5, 52], wealth: [2, 22, 76] };
    var mode = 'income';
    var readout = document.getElementById('glass-readout');
    function draw() {
      L.clear(svg);
      var W = 390, H = 350, cx = 205, top = 12;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      var colors = ['var(--c-stone)', 'var(--c-blue)', 'var(--accent)'];
      var labels = ['Bottom 50%', 'Middle 40%', 'Top 10%'];
      [2, 1, 0].forEach(function (i) {
        var groupSize = [50, 40, 10][i], share = GROUP[mode][i];
        var w = 242 * (share / groupSize) / 7.6, h = 3 * groupSize;
        var rect = L.el(svg, 'rect', { x: cx - w / 2, y: top, width: w, height: h, fill: colors[i] });
        L.el(svg, 'text', { x: 0, y: top + h / 2 + 4, class: 't-label' }, labels[i]);
        L.el(svg, 'text', { x: W - 2, y: top + h / 2 + 4, 'text-anchor': 'end', class: 't-label' }, share + '%');
        function hover(e) { L.tip('<b>' + labels[i] + '</b><br>' + share + '% of world ' + mode + '<br>Group mean: ' + (share / groupSize).toFixed(2) + '× the world mean', e); }
        rect.addEventListener('mousemove', hover); rect.addEventListener('touchstart', hover, { passive: true });
        rect.addEventListener('mouseleave', function () { L.tip(null); });
        top += h;
      });
      L.el(svg, 'text', { x: W / 2, y: H - 10, 'text-anchor': 'middle', class: 't-title' }, 'Area = share of world ' + mode + ' in 2021');
      var g = GROUP[mode];
      document.getElementById('gl-top').textContent = g[2] + '%';
      document.getElementById('gl-mid').textContent = g[1] + '%';
      document.getElementById('gl-bot').textContent = g[0] + '%';
      readout.innerHTML = mode === 'income'
        ? 'The richest tenth of adults receives <b>52%</b> of world income. The poorest half receives <b>8.5%</b>. In total, the top tenth receives about six times as much as the bottom half.'
        : 'Wealth is far more concentrated than income. The richest tenth owns <b>76%</b> of world wealth. The poorest half owns <b>2%</b>.';
    }
    L.seg(document.getElementById('glass-seg'), function (v) { mode = v; draw(); });
    draw(); L.onResize(draw);
  })();

  /* ============================================================
     III. THE LORENZ CURVE AND THE GINI COEFFICIENT
     Lognormal approximation: sigma = sqrt(2) * PhiInv((G + 1) / 2),
     L(p) = Phi(PhiInv(p) - sigma).
     Presets: OECD Income Distribution Database via Our World in Data.
     ============================================================ */
  (function () {
    var svg = document.getElementById('lorenz-chart'); if (!svg) return;
    var slider = document.getElementById('lz-g'), gOut = document.getElementById('lz-gval');
    var PRESETS = [
      { k: 'BEL', n: 'Belgium, after taxes and transfers (2023)', g: 0.254 },
      { k: 'GBR', n: 'United Kingdom, after taxes and transfers (2023)', g: 0.367 },
      { k: 'USA', n: 'United States, after taxes and transfers (2023)', g: 0.394 },
      { k: 'CHL', n: 'Chile, after taxes and transfers (2022)', g: 0.448 },
      { k: 'USM', n: 'United States, market income (2023)', g: 0.506 }
    ];
    var presetBox = document.getElementById('lz-presets');
    PRESETS.forEach(function (p) {
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('data-v', p.g); b.setAttribute('aria-pressed', 'false');
      b.textContent = p.k === 'USM' ? 'US market' : p.k; b.title = p.n;
      presetBox.appendChild(b);
    });
    L.seg(presetBox, function (v) { slider.value = Math.round(parseFloat(v) * 1000); update(true); });

    function lor(p, s) { if (p <= 0) return 0; if (p >= 1) return 1; return L.Phi(L.PhiInv(p) - s); }

    function update(fromPreset) {
      var G = slider.value / 1000;
      var preset = PRESETS.find(function (p) { return p.g === G; });
      if (!fromPreset) presetBox.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
      var s = Math.SQRT2 * L.PhiInv((G + 1) / 2);
      gOut.textContent = G.toFixed(3);
      L.clear(svg);
      var S = L.narrow() ? 330 : 420, m = 40;
      svg.setAttribute('viewBox', '0 0 ' + (S + m + 14) + ' ' + (S + m + 10));
      var x = L.scale(0, 1, m, m + S), y = L.scale(0, 1, S + 6, 6);
      [0.25, 0.5, 0.75].forEach(function (v) {
        L.el(svg, 'line', { x1: x(v), y1: y(0), x2: x(v), y2: y(1), class: 'grid' });
        L.el(svg, 'line', { x1: x(0), y1: y(v), x2: x(1), y2: y(v), class: 'grid' });
      });
      [0, 0.25, 0.5, 0.75, 1].forEach(function (v) {
        L.el(svg, 'text', { x: x(v), y: y(0) + 18, 'text-anchor': 'middle' }, Math.round(v * 100) + '%');
        L.el(svg, 'text', { x: x(0) - 8, y: y(v) + 4, 'text-anchor': 'end' }, Math.round(v * 100) + '%');
      });
      L.el(svg, 'rect', { x: x(0), y: y(1), width: S, height: S, fill: 'none', class: 'axis' });
      var pts = [], area = ['M', x(0), y(0)];
      for (var i = 0; i <= 200; i++) { var p = i / 200, l = lor(p, s); pts.push(x(p) + ',' + y(l)); }
      L.el(svg, 'path', { d: 'M' + x(0) + ',' + y(0) + ' L' + x(1) + ',' + y(1) + ' L' + pts.slice().reverse().join(' L') + ' Z', fill: 'var(--accent-soft)' });
      L.el(svg, 'line', { x1: x(0), y1: y(0), x2: x(1), y2: y(1), stroke: 'var(--ink-faint)', 'stroke-dasharray': '4 4' });
      L.el(svg, 'polyline', { points: pts.join(' '), fill: 'none', stroke: 'var(--accent)', 'stroke-width': 2.2 });
      var b50 = lor(0.5, s), t10 = 1 - lor(0.9, s);
      L.el(svg, 'circle', { cx: x(0.5), cy: y(b50), r: 4.5, fill: 'var(--c-blue)' });
      L.el(svg, 'circle', { cx: x(0.9), cy: y(1 - t10), r: 4.5, fill: 'var(--c-terra)' });
      L.el(svg, 'text', { x: x(0.42), y: y(0.6), class: 't-serif', 'font-style': 'italic', 'text-anchor': 'end' }, 'line of equality');
      L.el(svg, 'text', { x: x(0.5), y: y(0) + 34, 'text-anchor': 'middle', class: 't-title' }, 'Cumulative share of people, poorest first');
      document.getElementById('lz-b50').textContent = (b50 * 100).toFixed(1) + '%';
      document.getElementById('lz-t10').textContent = (t10 * 100).toFixed(1) + '%';
      document.getElementById('lz-ratio').textContent = (t10 / 0.1 / (b50 / 0.5)).toFixed(1) + '×';
      // hover read-off
      var hit = L.el(svg, 'rect', { x: x(0), y: y(1), width: S, height: S, fill: 'transparent' });
      var cur = L.el(svg, 'line', { y1: y(0), y2: y(1), stroke: 'var(--ink)', 'stroke-width': 1, opacity: 0 });
      function mv(e) {
        var r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, cx = (e.touches ? e.touches[0].clientX : e.clientX);
        var px = (cx - r.left) / r.width * vb.width, p = Math.max(0, Math.min(100, Math.round(100 * x.inv(px)))) / 100;
        cur.setAttribute('x1', x(p)); cur.setAttribute('x2', x(p)); cur.setAttribute('opacity', 0.35);
        L.tip('The poorest <b>' + Math.round(p * 100) + '%</b> of people<br>hold <b>' + (lor(p, s) * 100).toFixed(1) + '%</b> of income', e);
      }
      cur.setAttribute('pointer-events', 'none');
      hit.addEventListener('touchstart', mv, { passive: true }); hit.addEventListener('mousemove', mv); hit.addEventListener('touchmove', mv, { passive: true });
      function hideCursor() { cur.setAttribute('opacity', 0); L.tip(null); }
      hit.addEventListener('mouseleave', hideCursor); hit.addEventListener('touchend', hideCursor);
      document.getElementById('lz-readout').innerHTML =
        (preset ? preset.n + '. ' : '') + 'At a Gini of <b>' + G.toFixed(3) + '</b>, the model assigns the poorest half <b>' + (b50 * 100).toFixed(1) + '%</b> of income. The Gini is twice the shaded area: the gap between this curve and perfect equality.';
    }
    slider.addEventListener('input', function () { update(false); });
    var initial = Array.from(presetBox.children).find(function (b) { return +b.getAttribute('data-v') === +slider.value / 1000; });
    if (initial) initial.setAttribute('aria-pressed', 'true');
    update(true); L.onResize(function () { update(true); });
  })();

  /* ============================================================
     IV. REDISTRIBUTION BY WELFARE REGIME
     Gini of equivalised household income, total population,
     before taxes and transfers (market) and after (disposable).
     OECD Income Distribution Database, via Our World in Data.
     ============================================================ */
  (function () {
    var svg = document.getElementById('redist-chart'); if (!svg) return;
    var REG = {
      sd: { n: 'Social democratic', c: 'var(--c-blue)' },
      co: { n: 'Conservative', c: 'var(--c-green)' },
      so: { n: 'Southern European', c: 'var(--c-gold)' },
      li: { n: 'Liberal', c: 'var(--c-terra)' },
      ea: { n: 'East Asian', c: 'var(--c-plum)' },
      la: { n: 'Latin American', c: 'var(--c-stone)' }
    };
    var D = [
      ["Finland", 2023, 0.509, 0.269, "sd"],
      ["Denmark", 2022, 0.442, 0.2764, "sd"],
      ["Norway", 2022, 0.43353, 0.26233, "sd"],
      ["Sweden", 2023, 0.432, 0.289, "sd"],
      ["Belgium", 2023, 0.48591116, 0.25408104, "co"],
      ["Austria", 2023, 0.49155134, 0.28820488, "co"],
      ["France", 2023, 0.517, 0.299, "co"],
      ["Germany", 2022, 0.50471, 0.30915, "co"],
      ["Netherlands", 2023, 0.442, 0.291, "co"],
      ["Italy", 2023, 0.5087365, 0.324744, "so"],
      ["Spain", 2023, 0.47662804, 0.31243214, "so"],
      ["Ireland", 2023, 0.47716552, 0.2806353, "li"],
      ["Canada", 2023, 0.433, 0.306, "li"],
      ["United Kingdom", 2023, 0.521913, 0.36703035, "li"],
      ["Australia", 2020, 0.441, 0.319, "li"],
      ["United States", 2023, 0.50612307, 0.3944025, "li"],
      ["Japan", 2021, 0.513, 0.338, "ea"],
      ["South Korea", 2022, 0.396, 0.324, "ea"],
      ["Chile", 2022, 0.4907661, 0.44814754, "la"],
      ["Mexico", 2022, 0.4158013, 0.4001119, "la"]
    ].map(function (r) { return { n: r[0], yr: r[1], m: r[2], d: r[3], reg: r[4], red: (r[2] - r[3]) / r[2] * 100 }; });
    var ORDER = ['sd', 'co', 'so', 'li', 'ea', 'la'];
    var sortBy = 'reduction';
    var leg = document.getElementById('redist-legend');
    ORDER.forEach(function (k) { var s = document.createElement('span'); s.innerHTML = '<i style="background:' + REG[k].c + '"></i>' + REG[k].n; leg.appendChild(s); });

    function draw() {
      var rows = D.slice();
      if (sortBy === 'reduction') rows.sort(function (a, b) { return b.red - a.red; });
      else rows.sort(function (a, b) { return ORDER.indexOf(a.reg) - ORDER.indexOf(b.reg) || b.red - a.red; });
      L.clear(svg);
      var nar = L.narrow(), W = nar ? 360 : 680, rowH = nar ? 22 : 21, top = nar ? 50 : 34, H = top + rows.length * rowH + 30;
      var labW = nar ? 92 : 118, right = nar ? 44 : 64;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      var x = L.scale(0.2, 0.55, labW, W - right);
      [0.2, 0.3, 0.4, 0.5].forEach(function (v) {
        L.el(svg, 'line', { x1: x(v), y1: top - 8, x2: x(v), y2: H - 26, class: 'grid' });
        L.el(svg, 'text', { x: x(v), y: H - 10, 'text-anchor': 'middle' }, v.toFixed(2));
      });
      L.el(svg, 'text', { x: labW, y: 14, class: 't-title' }, 'Gini coefficient');
      L.el(svg, 'text', { x: W, y: 14, 'text-anchor': 'end', class: 't-title' }, 'Reduction');
      // marker legend
      var lx = nar ? labW : x(0.42), ly = nar ? 30 : 10;
      L.el(svg, 'circle', { cx: lx + 4, cy: ly, r: 4, fill: 'none', stroke: 'var(--ink-soft)', 'stroke-width': 1.5 });
      L.el(svg, 'text', { x: lx + 12, y: ly + 4 }, 'market');
      L.el(svg, 'circle', { cx: lx + 70, cy: ly, r: 4.5, fill: 'var(--ink-soft)' });
      L.el(svg, 'text', { x: lx + 78, y: ly + 4 }, 'disposable');
      rows.forEach(function (r, i) {
        var y = top + i * rowH + rowH / 2, c = REG[r.reg].c;
        var g = L.el(svg, 'g', {});
        L.el(g, 'rect', { x: 0, y: y - rowH / 2, width: W, height: rowH, fill: 'transparent' });
        L.el(g, 'text', { x: labW - 10, y: y + 4, 'text-anchor': 'end', class: 't-label' }, nar ? r.n.replace('United Kingdom', 'UK').replace('United States', 'US').replace('South Korea', 'Korea').replace('Netherlands', 'Neth.') : r.n);
        L.el(g, 'line', { x1: x(r.m), y1: y, x2: x(r.d), y2: y, stroke: c, 'stroke-width': 3, opacity: 0.55 });
        L.el(g, 'circle', { cx: x(r.m), cy: y, r: 4.5, fill: 'var(--card)', stroke: c, 'stroke-width': 1.6 });
        L.el(g, 'circle', { cx: x(r.d), cy: y, r: 5, fill: c });
        L.el(g, 'text', { x: W, y: y + 4, 'text-anchor': 'end', class: 't-label' }, Math.round(r.red) + '%');
        var startLabel = r.n === 'Mexico' ? 'income after taxes but before transfers' : 'market income';
        var h = function (e) {
          L.tip('<b>' + r.n + '</b> (' + r.yr + ')<br>' + REG[r.reg].n + ' regime<br>Gini for ' + startLabel + ' ' + r.m.toFixed(3) + '<br>Disposable income Gini ' + r.d.toFixed(3) + '<br>Reduction <b>' + r.red.toFixed(1) + '%</b>', e);
          document.getElementById('redist-readout').innerHTML = 'In <b>' + r.n + '</b> (' + r.yr + '), the Gini falls from ' + r.m.toFixed(3) + ' for ' + startLabel + ' to ' + r.d.toFixed(3) + ' for disposable income, a reduction of <b>' + r.red.toFixed(1) + '%</b>.';
        };
        g.addEventListener('mousemove', h); g.addEventListener('touchstart', h, { passive: true });
        g.addEventListener('mouseleave', function () { L.tip(null); });
      });
    }
    // summary statistics
    var mk = D.map(function (r) { return r.m; }), dp = D.map(function (r) { return r.d; });
    document.getElementById('rd-mrange').textContent = Math.min.apply(null, mk).toFixed(3) + '–' + Math.max.apply(null, mk).toFixed(3);
    document.getElementById('rd-drange').textContent = Math.min.apply(null, dp).toFixed(3) + '–' + Math.max.apply(null, dp).toFixed(3);
    L.seg(document.getElementById('redist-seg'), function (v) { sortBy = v; draw(); });
    draw(); L.onResize(draw);
  })();

  /* ============================================================
     V. THE GREAT DIVERGENCE
     GDP per capita, 1990 international Geary-Khamis dollars.
     Maddison Database 2010, PerCapita GDP, GDP and Population worksheets.
     Asia without Japan = 1000 * (GDP_A - GDP_J) / (population_A - population_J).
     Values between benchmark years are interpolated on a log scale.
     ============================================================ */
  (function () {
    var svg = document.getElementById('div-chart'); if (!svg) return;
    var YRS = [1820, 1870, 1913, 1950, 1973, 2008];
    var REG = [
      { n: 'Western offshoots', v: [1201.993477, 2419.152411, 5232.816582, 9268.434191, 16178.71785, 30151.80588], c: 'var(--c-terra)' },
      { n: 'Japan', v: [669.0, 737.375497, 1386.689116, 1920.720721, 11433.802065, 22815.512853], c: 'var(--c-plum)' },
      { n: 'Western Europe', v: [1194.184683, 1953.06815, 3456.576178, 4568.566507, 11391.706491, 21671.774225], c: 'var(--c-blue)' },
      { n: 'Eastern Europe', v: [683.160984, 936.628265, 1694.879668, 2111.24887, 4987.917869, 8568.967581], c: 'var(--c-green)' },
      { n: 'Latin America', v: [691.060678, 676.005331, 1494.431922, 2509.72236, 4518.029748, 6973.134656], c: 'var(--c-gold)' },
      { n: 'Asia, excluding Japan', v: [576.593748, 544.8384, 656.609778, 637.664095, 1220.164591, 5041.633086], c: 'var(--accent)' },
      { n: 'Africa', v: [419.755914, 500.011054, 637.433138, 889.03474, 1386.560388, 1780.265474], c: 'var(--c-stone)' }
    ];
    function at(r, yr) {
      for (var i = 0; i < YRS.length - 1; i++) {
        if (yr <= YRS[i + 1]) { var t = (yr - YRS[i]) / (YRS[i + 1] - YRS[i]); return Math.exp(Math.log(r.v[i]) * (1 - t) + Math.log(r.v[i + 1]) * t); }
      }
      return r.v[r.v.length - 1];
    }
    var slider = document.getElementById('div-year'), yrOut = document.getElementById('div-yval');
    var logScale = true;
    function draw() {
      var yr = +slider.value; yrOut.textContent = yr;
      L.clear(svg);
      var nar = L.narrow(), W = nar ? 360 : 680, H = nar ? 360 : 380, mL = 48, mR = nar ? 16 : 182, mT = 14, mB = 34;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      var x = L.scale(1820, 2008, mL, W - mR);
      var lo = logScale ? Math.log(300) : 0, hi = logScale ? Math.log(40000) : 32000;
      var yv = function (v) { return logScale ? Math.log(v) : v; };
      var y = L.scale(lo, hi, H - mB, mT);
      var ticks = logScale ? [500, 1000, 2000, 5000, 10000, 20000] : [0, 5000, 10000, 15000, 20000, 25000, 30000];
      ticks.forEach(function (t) {
        L.el(svg, 'line', { x1: mL, y1: y(yv(t)), x2: W - mR, y2: y(yv(t)), class: 'grid' });
        L.el(svg, 'text', { x: mL - 6, y: y(yv(t)) + 4, 'text-anchor': 'end' }, t >= 1000 ? (t / 1000) + 'k' : t);
      });
      YRS.forEach(function (t) { L.el(svg, 'text', { x: x(t), y: H - 12, 'text-anchor': 'middle' }, t); });
      REG.forEach(function (r) {
        var pts = []; for (var t = 1820; t <= 2008; t += 1) pts.push(x(t) + ',' + y(yv(at(r, t))));
        L.el(svg, 'polyline', { points: pts.join(' '), fill: 'none', stroke: r.c, 'stroke-width': 1.6, opacity: 0.3 });
        var pts2 = []; for (var t2 = 1820; t2 <= yr; t2 += 1) pts2.push(x(t2) + ',' + y(yv(at(r, t2))));
        if (pts2.length > 1) L.el(svg, 'polyline', { points: pts2.join(' '), fill: 'none', stroke: r.c, 'stroke-width': 2.4 });
        L.el(svg, 'circle', { cx: x(yr), cy: y(yv(at(r, yr))), r: 4, fill: r.c });
      });
      L.el(svg, 'line', { x1: x(yr), y1: mT, x2: x(yr), y2: H - mB, stroke: 'var(--ink)', 'stroke-width': 1, opacity: 0.25 });
      // labels at right, spaced
      if (!nar) {
        var lab = REG.map(function (r) { return { r: r, y: y(yv(at(r, yr))) }; }).sort(function (a, b) { return a.y - b.y; });
        for (var i = 1; i < lab.length; i++) if (lab[i].y - lab[i - 1].y < 15) lab[i].y = lab[i - 1].y + 15;
        var floor = H - mB; if (lab[lab.length - 1].y > floor) { lab[lab.length - 1].y = floor; for (var j = lab.length - 2; j >= 0; j--) if (lab[j + 1].y - lab[j].y < 15) lab[j].y = lab[j + 1].y - 15; }
        lab.forEach(function (o) { L.el(svg, 'text', { x: W - mR + 10, y: o.y + 4, fill: o.r.c, class: 't-label', style: 'fill:' + o.r.c }, o.r.n + '  $' + L.fmt(at(o.r, yr))); });
      }
      var vals = REG.map(function (r) { return at(r, yr); });
      var mx = Math.max.apply(null, vals), mn = Math.min.apply(null, vals);
      var top = REG[vals.indexOf(mx)].n, bot = REG[vals.indexOf(mn)].n;
      document.getElementById('div-ratio').textContent = (mx / mn).toFixed(1) + '×';
      document.getElementById('div-readout').innerHTML = '<b>' + yr + '</b>' + (YRS.indexOf(yr) < 0 ? ' (interpolated)' : ' (benchmark)') +
        ' · GDP per person in ' + (top === 'Western offshoots' ? 'the Western offshoots' : top) + ' was <b>' + (mx / mn).toFixed(1) + ' times</b> the figure for ' + bot + '.';
      if (nar) {
        var list = document.getElementById('div-list'); list.innerHTML = '';
        REG.slice().sort(function (a, b) { return at(b, yr) - at(a, yr); }).forEach(function (r) {
          var s = document.createElement('span'); s.innerHTML = '<i style="background:' + r.c + '"></i>' + r.n + ' $' + L.fmt(at(r, yr)); list.appendChild(s);
        });
      } else { document.getElementById('div-list').innerHTML = ''; }
    }
    slider.addEventListener('input', draw);
    L.seg(document.getElementById('div-seg'), function (v) { logScale = v === 'log'; draw(); });
    draw(); L.onResize(draw);
  })();

  /* ============================================================
     VI. THE MOBILITY LADDER
     Quintile transition probabilities implied by a rank-rank slope,
     using a Gaussian copula (Pearson r = 2 sin(pi * rho_s / 6)).
     Presets: Chetty, Hendren, Kline and Saez (2014), QJE 129(4):
     United States 0.341, Denmark 0.180.
     ============================================================ */
  (function () {
    var svg = document.getElementById('ladder-chart'); if (!svg) return;
    var slider = document.getElementById('lad-r'), out = document.getElementById('lad-rval');
    var Q = [-8, L.PhiInv(0.2), L.PhiInv(0.4), L.PhiInv(0.6), L.PhiInv(0.8), 8];
    var phi = function (x) { return Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI); };
    function matrix(rs) {
      var r = 2 * Math.sin(Math.PI * rs / 6), s = Math.sqrt(Math.max(1e-9, 1 - r * r)), M = [];
      for (var i = 0; i < 5; i++) {
        M.push([]);
        var a = Math.max(-6, Q[i]), b = Math.min(6, Q[i + 1]), n = 240, h = (b - a) / n;
        for (var j = 0; j < 5; j++) {
          var sum = 0;
          for (var k = 0; k <= n; k++) {
            var x = a + k * h, w = (k === 0 || k === n) ? 1 : (k % 2 ? 4 : 2);
            sum += w * phi(x) * (L.Phi((Q[j + 1] - r * x) / s) - L.Phi((Q[j] - r * x) / s));
          }
          M[i].push(sum * h / 3 * 5);
        }
      }
      return M;
    }
    var NAMES = ['Bottom', 'Second', 'Middle', 'Fourth', 'Top'];
    function draw(fromPreset) {
      var rs = slider.value / 1000; out.textContent = rs.toFixed(3);
      if (!fromPreset) document.querySelectorAll('#lad-presets button').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
      var M = matrix(rs);
      L.clear(svg);
      var nar = L.narrow(), W = nar ? 360 : 520, mL = nar ? 66 : 92, mT = 46, cell = (W - mL - 8) / 5, H = mT + cell * 5 + 44;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      L.el(svg, 'text', { x: mL, y: 14, class: 't-title' }, 'Children’s income fifth →');
      for (var j = 0; j < 5; j++) L.el(svg, 'text', { x: mL + cell * j + cell / 2, y: mT - 8, 'text-anchor': 'middle' }, NAMES[j]);
      for (var i = 0; i < 5; i++) {
        var row = 4 - i, y = mT + row * cell;
        L.el(svg, 'text', { x: mL - 8, y: y + cell / 2 + 4, 'text-anchor': 'end' }, NAMES[i]);
        for (var jj = 0; jj < 5; jj++) {
          var p = M[i][jj], x = mL + jj * cell;
          var rect = L.el(svg, 'rect', { x: x + 1, y: y + 1, width: cell - 2, height: cell - 2, fill: 'var(--accent)', 'fill-opacity': Math.min(1, 0.06 + p * 1.6) });
          L.el(svg, 'text', { x: x + cell / 2, y: y + cell / 2 + 5, 'text-anchor': 'middle', class: 't-label', style: 'pointer-events:none;fill:' + (p > 0.3 ? 'var(--card)' : 'var(--ink)') }, (p * 100).toFixed(nar ? 0 : 1) + '%');
          (function (i, jj, p, rect) {
            var h = function (e) { L.tip('Parents in the <b>' + NAMES[i].toLowerCase() + '</b> fifth<br>Children in the <b>' + NAMES[jj].toLowerCase() + '</b> fifth: <b>' + (p * 100).toFixed(1) + '%</b>', e); };
            rect.addEventListener('mousemove', h); rect.addEventListener('touchstart', h, { passive: true }); rect.addEventListener('mouseleave', function () { L.tip(null); });
          })(i, jj, p, rect);
        }
      }
      L.el(svg, 'rect', { x: mL, y: mT + 4 * cell, width: cell * 5, height: cell, fill: 'none', stroke: 'var(--c-blue)', 'pointer-events': 'none', 'stroke-width': 2 });
      L.el(svg, 'text', { x: mL - 8, y: mT + 5 * cell + 22, 'text-anchor': 'end', class: 't-title' }, 'Parents ↑');
      L.el(svg, 'text', { x: mL + cell * 2.5, y: mT + 5 * cell + 22, 'text-anchor': 'middle' }, nar ? 'Chance alone: 20% per cell' : 'Before rounding, each row sums to 100%.');
      document.getElementById('lad-up').textContent = (M[0][4] * 100).toFixed(1) + '%';
      document.getElementById('lad-stay').textContent = (M[0][0] * 100).toFixed(1) + '%';
      document.getElementById('lad-top').textContent = (M[4][4] * 100).toFixed(1) + '%';
      document.getElementById('lad-readout').innerHTML = rs === 0
        ? 'With no link between generations, a child’s fifth is independent of the parents’: <b>20%</b> land in every fifth, whatever their origin.'
        : 'At a rank-rank slope of <b>' + rs.toFixed(3) + '</b>, the model gives children from the bottom fifth a <b>' + (M[0][4] * 100).toFixed(1) + '%</b> chance of reaching the top fifth, against <b>' + (M[4][4] * 100).toFixed(1) + '%</b> for a child born at the top.';
    }
    slider.addEventListener('input', function () { draw(false); });
    L.seg(document.getElementById('lad-presets'), function (v) { slider.value = Math.round(parseFloat(v) * 1000); draw(true); });
    draw(true); L.onResize(function () { draw(true); });
  })();

  /* ============================================================
     VII. THE GREAT GATSBY CURVE
     Approximate earnings elasticities from Corak (2012), Figure 6.
     Gini of disposable income: OECD Income Distribution Database via
     Our World in Data, selected years 2020-2023 (as in the Inequality Lab).
     ============================================================ */
  (function () {
    var svg = document.getElementById('gatsby-chart'); if (!svg) return;
    var REG = {
      sd: { n: 'Social democratic', c: 'var(--c-blue)' }, co: { n: 'Conservative', c: 'var(--c-green)' },
      so: { n: 'Southern European', c: 'var(--c-gold)' }, li: { n: 'Liberal', c: 'var(--c-terra)' },
      ea: { n: 'East Asian', c: 'var(--c-plum)' }, la: { n: 'Latin American', c: 'var(--c-stone)' }
    };
    var D = [
      ["Denmark", "DNK", 0.2764, 0.15, "sd", 2022], ["Norway", "NOR", 0.26233, 0.17, "sd", 2022], ["Finland", "FIN", 0.269, 0.18, "sd", 2023],
      ["Sweden", "SWE", 0.289, 0.27, "sd", 2023], ["Canada", "CAN", 0.306, 0.19, "li", 2023], ["Australia", "AUS", 0.319, 0.26, "li", 2020],
      ["Germany", "DEU", 0.30915, 0.32, "co", 2022], ["Japan", "JPN", 0.338, 0.34, "ea", 2021], ["Spain", "ESP", 0.31243214, 0.4, "so", 2023],
      ["France", "FRA", 0.299, 0.41, "co", 2023], ["United States", "USA", 0.3944025, 0.47, "li", 2023], ["Italy", "ITA", 0.324744, 0.5, "so", 2023],
      ["United Kingdom", "GBR", 0.36703035, 0.5, "li", 2023], ["Chile", "CHL", 0.44814754, 0.52, "la", 2022]
    ].map(function (r) { return { n: r[0], k: r[1], g: r[2], e: r[3], reg: r[4], yr: r[5] }; });
    var leg = document.getElementById('gatsby-legend');
    ['sd', 'co', 'so', 'li', 'ea', 'la'].forEach(function (k) { var s = document.createElement('span'); s.innerHTML = '<i style="background:' + REG[k].c + '"></i>' + REG[k].n; leg.appendChild(s); });
    var dropChile = false;
    function draw() {
      var rows = dropChile ? D.filter(function (r) { return r.k !== 'CHL'; }) : D;
      var pts = rows.map(function (r) { return { x: r.g, y: r.e }; }), fit = L.ols(pts), rr = L.corr(pts);
      L.clear(svg);
      var nar = L.narrow(), W = nar ? 360 : 660, H = nar ? 340 : 380, mL = 46, mR = 16, mT = 16, mB = 44;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      var x = L.scale(0.24, 0.47, mL, W - mR), y = L.scale(0.1, 0.6, H - mB, mT);
      [0.2, 0.3, 0.4, 0.5, 0.6].forEach(function (v) { L.el(svg, 'line', { x1: mL, y1: y(v), x2: W - mR, y2: y(v), class: 'grid' }); L.el(svg, 'text', { x: mL - 6, y: y(v) + 4, 'text-anchor': 'end' }, v.toFixed(1)); });
      [0.25, 0.30, 0.35, 0.40, 0.45].forEach(function (v) { L.el(svg, 'text', { x: x(v), y: H - mB + 18, 'text-anchor': 'middle' }, v.toFixed(2)); });
      L.el(svg, 'text', { x: (mL + W - mR) / 2, y: H - 6, 'text-anchor': 'middle', class: 't-title' }, 'Inequality: Gini of disposable income');
      L.el(svg, 'text', { x: mL, y: mT - 4, class: 't-title' }, 'Persistence: intergenerational earnings elasticity');
      var xmin = Math.min.apply(null, pts.map(function (p) { return p.x; }));
      var xmax = Math.max.apply(null, pts.map(function (p) { return p.x; }));
      L.el(svg, 'line', { x1: x(xmin), y1: y(fit.m * xmin + fit.b), x2: x(xmax), y2: y(fit.m * xmax + fit.b), stroke: 'var(--ink-faint)', 'stroke-width': 1.6, 'stroke-dasharray': '6 5' });
      D.forEach(function (r) {
        var off = dropChile && r.k === 'CHL';
        var c = L.el(svg, 'circle', { cx: x(r.g), cy: y(r.e), r: 6, fill: off ? 'none' : REG[r.reg].c, stroke: REG[r.reg].c, 'stroke-width': 1.6, opacity: off ? 0.5 : 1 });
        var lab = nar ? r.k : r.n, right = ['NOR', 'FRA', 'CHL', 'SWE', 'ITA'].indexOf(r.k) >= 0;
        var dy = { FIN: -6, DNK: 10, NOR: 4, SWE: 4, CAN: -3, GBR: -10, USA: 12, ITA: -5, DEU: 11, JPN: -4, CHL: -6 }[r.k] || 4;
        L.el(svg, 'text', { x: x(r.g) + (right ? -10 : 10), y: y(r.e) + dy, 'text-anchor': right ? 'end' : 'start', class: 't-label', opacity: off ? 0.5 : 1 }, lab);
        var h = function (e) { L.tip('<b>' + r.n + '</b><br>' + REG[r.reg].n + ' regime<br>Earnings elasticity ' + r.e.toFixed(2) + '<br>Gini ' + r.g.toFixed(3) + ' (' + r.yr + ')', e); };
        c.addEventListener('mousemove', h); c.addEventListener('touchstart', h, { passive: true }); c.addEventListener('mouseleave', function () { L.tip(null); });
      });
      document.getElementById('gat-r').textContent = rr.toFixed(2);
      document.getElementById('gat-n').textContent = rows.length;
      document.getElementById('gat-readout').innerHTML = dropChile
        ? 'Without Chile, the most unequal case, the correlation is <b>' + rr.toFixed(2) + '</b> across ' + rows.length + ' countries. The pattern does not rest on one extreme point, a check worth running whenever the sample is small.'
        : 'Across these ' + rows.length + ' countries, the correlation between inequality and earnings persistence is <b>' + rr.toFixed(2) + '</b>. The two measures come from different periods.';
    }
    L.seg(document.getElementById('gatsby-seg'), function (v) { dropChile = v === 'nochile'; draw(); });
    draw(); L.onResize(draw);
  })();
})();
