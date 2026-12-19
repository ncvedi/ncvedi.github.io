/* Hoops by the Numbers: charts and calculators */
(function () {
  "use strict";

  var C = { s1: "#257de0", s2: "#f47230", s3: "#00b894", ink: "#191919", ink2: "#555555", grid: "#eeeeee", mute: "#c9c9c9" };

  function money(v, d) { return "$" + v.toLocaleString("en-US", { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); }
  function pct(v, d) { return (v * 100).toFixed(d == null ? 1 : d) + "%"; }

  /* ---------- calculators (no Chart.js needed) ---------- */

  function maxCalc() {
    var cap = parseFloat(document.getElementById("mcCap").value) * 1e6;
    var tier = parseFloat(document.getElementById("mcTier").value);
    var yrs = parseInt(document.getElementById("mcYears").value, 10);
    var out = document.getElementById("mcOut");
    if (!(cap > 0)) { out.textContent = "Enter a salary cap."; return; }
    var first = cap * tier, total = 0, parts = [];
    for (var i = 0; i < yrs; i++) {
      var y = first * (1 + 0.08 * i);
      total += y;
      parts.push("Year " + (i + 1) + ": " + money(Math.round(y)));
    }
    out.textContent = parts.join(" · ") + ". Total: " + money(Math.round(total)) + ".";
  }

  function beCalc() {
    var p3 = parseFloat(document.getElementById("beRange").value) / 100;
    var p2 = p3 * 1.5;
    document.getElementById("beOut").textContent =
      "A " + pct(p3) + " three-point shooter scores " + (p3 * 3).toFixed(2) +
      " points per shot, the same as a " + pct(p2) + " two-point shooter.";
  }

  function pyth(pf, pa) { var a = Math.pow(pf, 14), b = Math.pow(pa, 14); return a / (a + b); }
  function pyCalc() {
    var pf = parseFloat(document.getElementById("pyPF").value);
    var pa = parseFloat(document.getElementById("pyPA").value);
    var out = document.getElementById("pyOut");
    if (!(pf > 0 && pa > 0)) { out.textContent = "Enter both scores."; return; }
    var w = pyth(pf, pa);
    out.textContent = "Expected win rate " + pct(w) + ", about " + Math.round(w * 82) + "-" + (82 - Math.round(w * 82)) + " over 82 games.";
  }

  /* P(win best-of-7) = sum over k=0..3 of C(3+k, k) p^4 (1-p)^k */
  function seriesWin(p) {
    var q = 1 - p, comb = [1, 4, 10, 20], s = 0;
    for (var k = 0; k < 4; k++) s += comb[k] * Math.pow(p, 4) * Math.pow(q, k);
    return s;
  }
  function sCalc() {
    var p = parseFloat(document.getElementById("sRange").value) / 100;
    document.getElementById("sOut").textContent =
      "Win " + pct(p, 0) + " of games and you win the series " + pct(seriesWin(p)) + " of the time.";
  }

  function wire(ids, fn) {
    ids.forEach(function (id) {
      var el = document.getElementById(id);
      el.addEventListener("input", fn);
      el.addEventListener("change", fn);
    });
    fn();
  }
  wire(["mcCap", "mcTier", "mcYears"], maxCalc);
  wire(["beRange"], beCalc);
  wire(["pyPF", "pyPA"], pyCalc);
  wire(["sRange"], sCalc);

  /* ---------- charts ---------- */

  function charts() {
    if (!window.Chart) return;
    Chart.defaults.font.family = '-apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, Arial, sans-serif';
    Chart.defaults.font.size = 12;
    Chart.defaults.color = C.ink2;
    Chart.defaults.plugins.legend.display = false;
    Chart.defaults.plugins.tooltip.backgroundColor = "#191919";
    Chart.defaults.plugins.tooltip.padding = 10;
    Chart.defaults.plugins.tooltip.displayColors = false;
    Chart.defaults.maintainAspectRatio = false;
    Chart.defaults.interaction = { mode: "nearest", intersect: false, axis: "x" };

    var gridY = { color: C.grid, drawTicks: false };
    var noGrid = { display: false };
    var bar = { borderRadius: 4, borderSkipped: "start", maxBarThickness: 42 };

    function lineChart(id, labels, data, fmt, opts) {
      opts = opts || {};
      return new Chart(document.getElementById(id), {
        type: "line",
        data: { labels: labels, datasets: [{ data: data, borderColor: opts.color || C.s1, borderWidth: 2, pointRadius: 0, pointHoverRadius: 5, pointHoverBackgroundColor: opts.color || C.s1, tension: 0.15, fill: false }] },
        options: {
          scales: {
            x: { grid: noGrid, ticks: { maxTicksLimit: 9, maxRotation: 0 } },
            y: { grid: gridY, border: { display: false }, beginAtZero: opts.zero !== false, min: opts.min, max: opts.max, ticks: { callback: fmt, padding: 8 } }
          },
          plugins: { tooltip: { callbacks: { label: function (c) { return fmt(c.parsed.y); } } } }
        }
      });
    }

    function barChart(id, labels, data, fmt, opts) {
      opts = opts || {};
      var horizontal = !!opts.horizontal;
      var valueAxis = { grid: gridY, border: { display: false }, beginAtZero: true, ticks: { callback: fmt, padding: 6 } };
      var catAxis = { grid: noGrid, ticks: { autoSkip: false, maxRotation: horizontal ? 0 : 45 } };
      return new Chart(document.getElementById(id), {
        type: "bar",
        data: { labels: labels, datasets: [Object.assign({ data: data, backgroundColor: opts.colors || C.s1, hoverBackgroundColor: opts.colors || C.s1 }, bar)] },
        options: {
          indexAxis: horizontal ? "y" : "x",
          interaction: { mode: "index", intersect: false, axis: horizontal ? "y" : "x" },
          scales: horizontal ? { x: valueAxis, y: catAxis } : { x: catAxis, y: valueAxis },
          plugins: { tooltip: { callbacks: { label: function (c) { return opts.tip ? opts.tip(c) : fmt(horizontal ? c.parsed.x : c.parsed.y); } } } }
        },
        plugins: opts.plugins || []
      });
    }

    /* salary cap history (Basketball-Reference / NBA) */
    var cap = [
      ["1984-85", 3.6], ["1985-86", 4.233], ["1986-87", 4.945], ["1987-88", 6.164], ["1988-89", 7.232], ["1989-90", 9.802],
      ["1990-91", 11.871], ["1991-92", 12.5], ["1992-93", 14.0], ["1993-94", 15.175], ["1994-95", 15.964], ["1995-96", 23.0],
      ["1996-97", 24.363], ["1997-98", 26.9], ["1998-99", 30.0], ["1999-00", 34.0], ["2000-01", 35.5], ["2001-02", 42.5],
      ["2002-03", 40.271], ["2003-04", 43.84], ["2004-05", 43.87], ["2005-06", 49.5], ["2006-07", 53.135], ["2007-08", 55.63],
      ["2008-09", 58.68], ["2009-10", 57.7], ["2010-11", 58.044], ["2011-12", 58.044], ["2012-13", 58.044], ["2013-14", 58.679],
      ["2014-15", 63.065], ["2015-16", 70.0], ["2016-17", 94.143], ["2017-18", 99.093], ["2018-19", 101.869], ["2019-20", 109.14],
      ["2020-21", 109.14], ["2021-22", 112.414], ["2022-23", 123.655], ["2023-24", 136.021], ["2024-25", 140.588],
      ["2025-26", 154.647], ["2026-27", 164.961]
    ];
    lineChart("capChart", cap.map(function (r) { return r[0]; }), cap.map(function (r) { return r[1]; }),
      function (v) { return "$" + (+v).toLocaleString("en-US", { maximumFractionDigits: 3 }) + "M"; });

    /* top salaries 2026-27 (ESPN / Spotrac) */
    var sal = [
      ["Stephen Curry", 62587158], ["Nikola Jokic", 59033114], ["Anthony Davis", 58456566], ["Giannis Antetokounmpo", 58456566],
      ["Jayson Tatum", 58456566], ["Joel Embiid", 57985752], ["Jaylen Brown", 57736350], ["Devin Booker", 57078728], ["Karl-Anthony Towns", 57078728],
      ["Jimmy Butler", 56832773], ["Paul George", 54126380], ["Kawhi Leonard", 50300000], ["Cade Cunningham", 50105628],
      ["Jamal Murray", 50105628], ["Evan Mobley", 50105628], ["Donovan Mitchell", 50105628], ["De'Aaron Fox", 49800000],
      ["Bam Adebayo", 49500000], ["Luka Doncic", 49500000], ["Jaren Jackson Jr.", 49000000], ["Trae Young", 48967380]
    ];
    barChart("salaryChart", sal.map(function (r) { return r[0]; }), sal.map(function (r) { return r[1] / 1e6; }),
      function (v) { return "$" + v + "M"; },
      { horizontal: true, colors: sal.map(function (r, i) { return i === 0 ? C.s2 : C.s1; }),
        tip: function (c) { return money(sal[c.dataIndex][1]); } });

    /* payroll lines 2026-27 */
    var lines = [["Minimum", 148.465], ["Salary cap", 164.961], ["Luxury tax", 200.428], ["First apron", 209.015], ["Second apron", 221.686]];
    barChart("linesChart", lines.map(function (r) { return r[0]; }), lines.map(function (r) { return r[1]; }),
      function (v) { return "$" + v + "M"; },
      { colors: [C.mute, C.s1, C.s2, C.s2, C.s2], tip: function (c) { return money(lines[c.dataIndex][1] * 1e6); } });

    /* franchise sales */
    var sales = [
      ["Celtics 2002", 0.36], ["Warriors 2010", 0.45], ["Bucks 2014", 0.55], ["Clippers 2014", 2.0], ["Rockets 2017", 2.2],
      ["Hornets 2023", 3.0], ["Mavericks 2023", 3.5], ["Suns 2023", 4.0], ["Celtics 2025", 6.1], ["Trail Blazers 2025", 4.25], ["Lakers 2025", 10.0]
    ];
    barChart("salesChart", sales.map(function (r) { return r[0]; }), sales.map(function (r) { return r[1]; }),
      function (v) { return "$" + v + "B"; },
      { colors: sales.map(function (r) { return /Celtics/.test(r[0]) ? C.s3 : C.s1; }),
        tip: function (c) { var v = sales[c.dataIndex][1]; return v < 1 ? "$" + Math.round(v * 1000) + " million" : "$" + v + " billion"; } });

    /* TV deals, average per season */
    var tv = [["2002-08", 0.767], ["2008-16", 0.93], ["2016-25", 2.67], ["2025-36", 6.9]];
    barChart("tvChart", tv.map(function (r) { return r[0]; }), tv.map(function (r) { return r[1]; }),
      function (v) { return "$" + v + "B"; },
      { colors: [C.s1, C.s1, C.s1, C.s2], tip: function (c) { return "About $" + tv[c.dataIndex][1] + " billion a season"; } });

    /* points per shot by zone */
    var zones = [["At the rim", 1.32], ["Short mid-range", 0.88], ["Long two", 0.84], ["Above-break three", 1.07], ["Corner three", 1.16], ["Two free throws", 1.56]];
    var refLine = {
      id: "refLine",
      afterDatasetsDraw: function (chart) {
        var y = chart.scales.y.getPixelForValue(1.14), ctx = chart.ctx, a = chart.chartArea;
        ctx.save(); ctx.strokeStyle = C.ink2; ctx.setLineDash([5, 4]); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(a.left, y); ctx.lineTo(a.right, y); ctx.stroke();
        ctx.setLineDash([]); ctx.fillStyle = C.ink2; ctx.font = "12px sans-serif"; ctx.textAlign = "left";
        ctx.fillText("average possession: 1.14", a.left + 4, y - 6); ctx.restore();
      }
    };
    barChart("zoneChart", zones.map(function (r) { return r[0]; }), zones.map(function (r) { return r[1]; }),
      function (v) { return (+v).toFixed(2); },
      { colors: zones.map(function (r) { return r[1] >= 1.14 ? C.s1 : C.mute; }), plugins: [refLine],
        tip: function (c) { return zones[c.dataIndex][1].toFixed(2) + " points per shot"; } });

    /* 3PA per game (Basketball-Reference league averages) */
    var threes = [
      ["1979-80", 2.8], ["1981-82", 2.3], ["1983-84", 2.4], ["1985-86", 3.3], ["1987-88", 5.0], ["1989-90", 6.6],
      ["1991-92", 7.6], ["1993-94", 10.1], ["1994-95", 15.3], ["1995-96", 16.0], ["1996-97", 16.8], ["1997-98", 12.7],
      ["1999-00", 13.7], ["2001-02", 14.7], ["2003-04", 14.9], ["2005-06", 16.0], ["2007-08", 18.1], ["2009-10", 18.1],
      ["2011-12", 18.4], ["2013-14", 21.5], ["2014-15", 22.4], ["2015-16", 24.1], ["2016-17", 27.0], ["2017-18", 29.0],
      ["2018-19", 32.0], ["2019-20", 34.1], ["2020-21", 34.6], ["2021-22", 35.2], ["2022-23", 34.2], ["2023-24", 35.1], ["2024-25", 37.6]
    ];
    lineChart("threesChart", threes.map(function (r) { return r[0]; }), threes.map(function (r) { return r[1]; }),
      function (v) { return (+v).toFixed(1); }, { color: C.s2 });

    /* points per game */
    var ppg = [
      ["1961-62", 118.8], ["1966-67", 117.4], ["1971-72", 110.2], ["1976-77", 106.5], ["1981-82", 108.6], ["1986-87", 109.9],
      ["1990-91", 106.3], ["1994-95", 101.4], ["1998-99", 91.6], ["2003-04", 93.4], ["2007-08", 99.9], ["2011-12", 96.3],
      ["2015-16", 102.7], ["2018-19", 111.2], ["2021-22", 110.6], ["2023-24", 114.2], ["2024-25", 113.8]
    ];
    lineChart("ppgChart", ppg.map(function (r) { return r[0]; }), ppg.map(function (r) { return r[1]; }),
      function (v) { return (+v).toFixed(1); }, { zero: false, min: 85, max: 125 });

    /* best-of-7 curve */
    var ps = [], sv = [];
    for (var p = 30; p <= 80; p += 1) { ps.push(p + "%"); sv.push(+(seriesWin(p / 100) * 100).toFixed(1)); }
    new Chart(document.getElementById("seriesChart"), {
      type: "line",
      data: { labels: ps, datasets: [
        { label: "Series win %", data: sv, borderColor: C.s1, borderWidth: 2, pointRadius: 0, pointHoverRadius: 5, tension: 0.2 },
        { label: "Single game %", data: ps.map(function (l) { return parseInt(l, 10); }), borderColor: C.mute, borderDash: [5, 4], borderWidth: 1.5, pointRadius: 0, pointHoverRadius: 0 }
      ] },
      options: {
        interaction: { mode: "index", intersect: false },
        scales: {
          x: { grid: noGrid, title: { display: true, text: "Chance of winning one game" }, ticks: { maxTicksLimit: 6, maxRotation: 0 } },
          y: { grid: gridY, border: { display: false }, min: 0, max: 100, title: { display: true, text: "Chance of winning the series" }, ticks: { callback: function (v) { return v + "%"; } } }
        },
        plugins: {
          legend: { display: true, position: "top", labels: { boxWidth: 18, boxHeight: 2, color: C.ink2 } },
          tooltip: { callbacks: { title: function (c) { return "Win " + c[0].label + " of single games"; }, label: function (c) { return c.datasetIndex === 0 ? "Series: " + c.parsed.y + "%" : null; } } }
        }
      }
    });

    /* lottery */
    var lot = [14, 14, 14, 12.5, 10.5, 9, 7.5, 6, 4.5, 3, 2, 1.5, 1, 0.5];
    barChart("lotteryChart", lot.map(function (_, i) { return "" + (i + 1); }), lot,
      function (v) { return v + "%"; },
      { tip: function (c) { return "Seed " + (c.dataIndex + 1) + ": " + lot[c.dataIndex] + "% for No. 1"; } });

    /* championships by franchise */
    var rings = [
      ["Celtics", 18], ["Lakers", 17], ["Warriors", 7], ["Bulls", 6], ["Spurs", 5], ["76ers", 3], ["Pistons", 3], ["Heat", 3], ["Knicks", 3],
      ["Bucks", 2], ["Rockets", 2], ["Thunder / SuperSonics", 2], ["Hawks", 1], ["Kings", 1], ["Wizards", 1], ["Trail Blazers", 1],
      ["Mavericks", 1], ["Cavaliers", 1], ["Raptors", 1], ["Nuggets", 1]
    ];
    barChart("ringsChart", rings.map(function (r) { return r[0]; }), rings.map(function (r) { return r[1]; }),
      function (v) { return Number.isInteger(v) ? v : ""; },
      { horizontal: true, colors: rings.map(function (r) { return r[0] === "Knicks" ? C.s2 : C.s1; }),
        tip: function (c) { var n = rings[c.dataIndex][1]; return n + (n === 1 ? " title" : " titles"); } });
  }

  if (window.Chart) charts(); else window.addEventListener("load", charts);
})();
