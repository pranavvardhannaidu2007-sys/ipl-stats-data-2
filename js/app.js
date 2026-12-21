const $ = s => document.querySelector(s);
const app = $('#app');

let charts = [];
let sel = null;

const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const f0 = v => Math.round(v).toLocaleString('en-IN');
const f1 = v => v.toFixed(1);
const card = (t, b) => `<section class="card"><h3>${t}</h3>${b}</section>`;
const cv = (id, h = 300) => `<div class="ch" style="height:${h}px"><canvas id="${id}"></canvas></div>`;
const kp = (a, b) => `<div class="k"><b>${b}</b><span>${a}</span></div>`;

// Chart.js plugin: draw value labels on bars
const vl = {
  id: 'vl',
  afterDatasetsDraw(c, _, o) {
    if (!o || !o.on) return;
    const m = c.getDatasetMeta(0);
    const x = c.ctx;
    const ds = c.data.datasets[0].data;
    const h = c.options.indexAxis === 'y';

    x.save();
    x.fillStyle = css('--text');
    x.font = '11px system-ui';
    x.textBaseline = 'middle';
    x.textAlign = h ? 'left' : 'center';
    m.data.forEach((b, i) => {
      const t = (o.f || (v => v))(ds[i]);
      if (h) x.fillText(t, b.x + 4, b.y);
      else x.fillText(t, b.x, b.y - 9);
    });
    x.restore();
  }
};

function mk(id, cfg) {
  cfg.options = Object.assign({ responsive: true, maintainAspectRatio: false }, cfg.options);
  charts.push(new Chart($('#' + id), cfg));
}

function bar(id, rows, o = {}) {
  const h = o.h !== false;
  mk(id, {
    type: 'bar',
    data: {
      labels: rows.map(r => r[0]),
      datasets: [{
        data: rows.map(r => r[1]),
        backgroundColor: o.c || css('--accent'),
        borderRadius: 4
      }]
    },
    options: {
      indexAxis: h ? 'y' : 'x',
      layout: { padding: h ? { right: 44 } : { top: 20 } },
      plugins: { legend: { display: false }, vl: { on: 1, f: o.f } },
      scales: { [h ? 'y' : 'x']: { grid: { display: false } } }
    }
  });
}

const P = () => [css('--accent'), css('--c2'), css('--c3'), css('--c4'), '#f59f00', '#15aabf', '#e64980', '#868e96'];

function pie(id, labels, data) {
  mk(id, {
    type: 'doughnut',
    data: { labels, datasets: [{ data, backgroundColor: P(), borderWidth: 0 }] },
    options: { plugins: { legend: { position: 'bottom' } } }
  });
}

function heat() {
  const s = D.six;
  const mx = Math.max(...s.m.flat());
  return `<div class="tw"><table class="hm">
    <tr><th></th>${s.seasons.map(y => `<th>${y}</th>`).join('')}</tr>
    ${s.teams.map((t, i) => `<tr><td>${t}</td>${s.m[i].map(v =>
      `<td style="background:color-mix(in srgb,var(--accent) ${Math.round(v / mx * 80)}%,transparent)">${v}</td>`
    ).join('')}</tr>`).join('')}
  </table></div>`;
}

function ov() {
  const k = D.kpi;
  const w = D.teamWins[0];
  const p = D.winPct[0];
  app.innerHTML =
    `<div class="kg">${[
      ['Matches', k.m],
      ['Deliveries', f0(k.b)],
      ['Total runs', f0(k.r)],
      ['Sixes', f0(k.s)],
      ['Wickets', f0(k.w)],
      ['Players', k.p]
    ].map(a => kp(...a)).join('')}</div>` +
    card('Key insights', `<ul class="ins">
      <li><b>${w[0]}</b> won the most matches (${w[1]}).</li>
      <li><b>${p[0]}</b> has the best win rate (${f1(p[1])}%).</li>
      <li>The toss winner went on to win ${f1(D.toss.pct)}% of matches.</li>
      <li>Top run scorer: <b>${D.topBat[0][0]}</b> (${f0(D.topBat[0][1])} runs). Top wicket taker: <b>${D.topBowl[0][0]}</b> (${D.topBowl[0][1]}).</li>
      <li>On average ${f1(k.r / (k.b / 6))} runs were scored per over.</li>
    </ul>`) +
    `<div class="g2">${card('Wins by team', cv('c1'))}${card('Total runs per season', cv('c2'))}</div>`;

  bar('c1', D.teamWins);
  bar('c2', D.seasonRuns, { h: false, c: css('--c2'), f: f0 });
}

function tm() {
  app.innerHTML =
    `<div class="g2">${card('Total wins by team', cv('c1'))}${card('Win percentage by team', cv('c2'))}</div>` +
    card('Sixes: team vs season', heat());

  bar('c1', D.teamWins);
  bar('c2', D.winPct, { c: css('--c3'), f: f1 });
}

function ts() {
  app.innerHTML =
    `<div class="g2">${card('Does winning the toss help?', cv('c1'))}${card('Toss decision per season', cv('c2'))}</div>` +
    card('Top 8 venues by matches hosted', cv('c3', 320));

  pie('c1', ['Toss winner won', 'Toss winner lost'], [+D.toss.pct.toFixed(1), +(100 - D.toss.pct).toFixed(1)]);
  mk('c2', {
    type: 'bar',
    data: {
      labels: D.toss.seasons,
      datasets: [
        { label: 'Bat first', data: D.toss.bat, backgroundColor: css('--accent') },
        { label: 'Field first', data: D.toss.field, backgroundColor: css('--c2') }
      ]
    },
    options: {
      scales: { x: { stacked: true, grid: { display: false } }, y: { stacked: true } },
      plugins: { legend: { position: 'bottom' } }
    }
  });
  bar('c3', D.venues, { c: css('--c4') });
}

function bt() {
  app.innerHTML =
    `<div class="g2">${card('Top 10 run scorers', cv('c1', 340))}${card('Top 10 strike rates (min ' + D.minBalls + ' balls)', cv('c2', 340))}</div>` +
    `<div class="g2">${card('Runs vs strike rate (hover a dot)', cv('c3', 320))}${card('Average runs per over', cv('c4', 320))}</div>`;

  bar('c1', D.topBat, { c: css('--accent'), f: f0 });
  bar('c2', D.sr, { c: css('--c3'), f: f1 });
  mk('c3', {
    type: 'scatter',
    data: {
      datasets: [{
        data: D.scatter.map(p => ({ x: p[0], y: p[1], n: p[2] })),
        backgroundColor: css('--c2'),
        pointRadius: 5
      }]
    },
    options: {
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: c => `${c.raw.n}: ${c.raw.x} runs, SR ${c.raw.y}` } }
      },
      scales: {
        x: { title: { display: true, text: 'Runs' } },
        y: { title: { display: true, text: 'Strike rate' } }
      }
    }
  });
  mk('c4', {
    type: 'line',
    data: {
      labels: D.rpo.map((_, i) => i + 1),
      datasets: [{
        data: D.rpo.map(v => +v.toFixed(2)),
        borderColor: css('--accent'),
        backgroundColor: css('--accent'),
        tension: 0.3
      }]
    },
    options: {
      plugins: { legend: { display: false } },
      scales: {
        x: { title: { display: true, text: 'Over' } },
        y: { title: { display: true, text: 'Runs' } }
      }
    }
  });
}

function bw() {
  app.innerHTML =
    `<div class="g2">${card('Top 10 wicket takers', cv('c1', 340))}${card('Types of dismissal', cv('c2', 340))}</div>` +
    card('Bowling table', `<div class="tw"><table>
      <tr><th>Bowler</th><th>Team</th><th>Wkts</th><th>Overs</th><th>Runs</th><th>Econ</th></tr>
      ${D.bowlTbl.map(r => `<tr>${r.map(v => `<td>${v}</td>`).join('')}</tr>`).join('')}
    </table></div>`);

  bar('c1', D.topBowl, { c: css('--c2') });
  pie('c2', D.dis.map(r => r[0]), D.dis.map(r => r[1]));
}

const C = [
  [0, 'Player'], [1, 'Team'], [2, 'Role'], [3, 'Mat'], [5, 'Runs'],
  [6, 'HS'], [8, 'SR'], [10, '6s'], [13, 'Wkts'], [16, 'Econ']
];

function pcard(p) {
  const s = [
    ['Matches', 3], ['Innings', 4], ['Runs', 5], ['High score', 6],
    ['Balls faced', 7], ['Strike rate', 8], ['Fours', 9], ['Sixes', 10],
    ['50s', 11], ['100s', 12], ['Wickets', 13], ['Overs', 14],
    ['Runs given', 15], ['Economy', 16]
  ];
  return `<section class="card">
    <h3>${p[0]} <small>${p[1]}${p[2] ? ' · ' + p[2] : ''}</small></h3>
    <div class="kg">${s.map(([a, i]) => kp(a, p[i] == null ? '-' : p[i])).join('')}</div>
  </section>`;
}

function pl() {
  const teams = [...new Set(D.players.map(p => p[1]))].sort();
  const roles = ['Batter', 'Bowler', 'All-rounder'];
  let sk = 5;
  let sd = -1;
  sel = sel || D.players[0];

  app.innerHTML =
    card('Player records',
      `<div class="bar">
        <input id="q" placeholder="Search player…">
        <select id="tf"><option value="">All teams</option>${teams.map(t => `<option>${t}</option>`).join('')}</select>
        <select id="rf"><option value="">All roles</option>${roles.map(t => `<option>${t}</option>`).join('')}</select>
      </div>
      <div class="tw" style="max-height:420px;overflow-y:auto">
        <table id="pt">
          <thead><tr>${C.map(c => `<th data-k="${c[0]}">${c[1]}</th>`).join('')}</tr></thead>
          <tbody></tbody>
        </table>
      </div>
      <p style="color:var(--muted);margin:8px 0 0;font-size:13px">Click a header to sort and a row to open the full player card.</p>`
    ) + `<div id="pc">${pcard(sel)}</div>`;

  const draw = () => {
    const q = $('#q').value.toLowerCase();
    const t = $('#tf').value;
    const r = $('#rf').value;
    const rows = D.players
      .filter(p => p[0].toLowerCase().includes(q) && (!t || p[1] === t) && (!r || p[2] === r))
      .sort((a, b) => {
        const x = a[sk];
        const y = b[sk];
        return typeof x === 'string'
          ? sd * -1 * x.localeCompare(y)
          : sd * ((x == null ? -1 : x) - (y == null ? -1 : y));
      });
    $('#pt tbody').innerHTML = rows.map(p =>
      `<tr data-i="${D.players.indexOf(p)}">${C.map(c => `<td>${p[c[0]] == null ? '-' : p[c[0]]}</td>`).join('')}</tr>`
    ).join('') || '<tr><td colspan="10">No players found</td></tr>';
  };

  ['#q', '#tf', '#rf'].forEach(s => $(s).addEventListener('input', draw));
  $('#pt thead').addEventListener('click', e => {
    const k = +e.target.dataset.k;
    if (isNaN(k)) return;
    sd = k === sk ? -sd : -1;
    sk = k;
    draw();
  });
  $('#pt tbody').addEventListener('click', e => {
    const tr = e.target.closest('tr');
    if (!tr || !tr.dataset.i) return;
    sel = D.players[+tr.dataset.i];
    $('#pc').innerHTML = pcard(sel);
  });
  draw();
}

function ab() {
  app.innerHTML =
    `<div class="g2">${
      card('How the Python code works', `<ol class="ins">
        <li><b>Load</b> <code>matches.csv</code> and <code>deliveries.csv</code> (or generate sample data).</li>
        <li><b>Clean</b>: unify team names, fix seasons, drop super overs, flag legal balls.</li>
        <li><b>Analyse</b> with Pandas: groupby, merge, pivot_table, crosstab.</li>
        <li><b>Player records</b>: runs, strike rate, 4s/6s, 50s/100s, wickets, economy.</li>
        <li><b>Visualise</b> 12 charts with Matplotlib (and Seaborn for the heatmap).</li>
      </ol>`)
    }${
      card('What this website covers', `<ul class="ins">
        <li>Overview and key insights</li>
        <li>Team wins, win % and sixes heatmap</li>
        <li>Toss analysis and venues</li>
        <li>Batting: run scorers, strike rate, scatter, runs per over</li>
        <li>Bowling: wicket takers, dismissals, economy table</li>
        <li>Searchable record of every player</li>
      </ul>`)
    }</div>` +
    card('Run the Python project',
      `<p>Install and run: <code>pip install -r requirements.txt</code> then <code>python ipl_visualization_v3.py</code>. Put the Kaggle CSV files in <code>data/</code> (or next to the script) to use real IPL data. Add <code>--export-web</code> to update <code>js/data.js</code> for this dashboard.</p>`
    );
}

const V = { overview: ov, teams: tm, toss: ts, batting: bt, bowling: bw, players: pl, about: ab };
const L = {
  overview: 'Overview',
  teams: 'Teams',
  toss: 'Toss & Venue',
  batting: 'Batting',
  bowling: 'Bowling',
  players: 'Players',
  about: 'About'
};

$('#nav').innerHTML = Object.keys(L).map(k => `<a href="#${k}" data-t="${k}">${L[k]}</a>`).join('');

function go() {
  const t = V[location.hash.slice(1)] ? location.hash.slice(1) : 'overview';
  charts.forEach(c => c.destroy());
  charts = [];
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('on', a.dataset.t === t));
  if (typeof Chart === 'undefined' && t !== 'players' && t !== 'about') {
    app.innerHTML = '<div class="card">Charts could not load (Chart.js is blocked). Check your internet connection.</div>';
    return;
  }
  if (window.Chart) {
    Chart.register(vl);
    Chart.defaults.color = css('--muted');
    Chart.defaults.borderColor = css('--border');
  }
  V[t]();
}

addEventListener('hashchange', go);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', go);
$('#th').onclick = () => {
  const r = document.documentElement;
  const d = r.dataset.theme ? r.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  r.dataset.theme = d ? 'light' : 'dark';
  go();
};

go();
