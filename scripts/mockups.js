// Each exhibit carries its own portable HTML document, like an uploaded kit.
const newExhibits = [
  {
    name: 'Forma 27', category: 'Architecture', accent: '#b7442a',
    description: 'An architecture portfolio with folded façades, warm concrete and a quiet serif index.',
    css: `
      body{background:#eeeae1;color:#242820;font-family:Georgia,serif;padding:4%}
      header,summary,footer{display:flex;justify-content:space-between;align-items:center}
      header{font-family:Arial,sans-serif;font-size:14px;border-bottom:1px solid;padding-bottom:18px}
      strong{font-size:25px;letter-spacing:-1px}
      h1{font-weight:400;font-size:clamp(42px,8vw,118px);line-height:.94;letter-spacing:-.06em;margin:5% 0}
      figure{margin:0;background:#a9bfca;position:relative;aspect-ratio:1.54;overflow:hidden}
      figure:before{content:'';position:absolute;inset:10% 0 0;background:repeating-linear-gradient(90deg,#dbb59b 0 6%,#9d6548 6% 7%,#4d3429 7% 11%);clip-path:polygon(0 36%,67% 0,100% 27%,100% 100%,0 100%)}
      figure:after{content:'';position:absolute;inset:0;background:#b7442a;clip-path:polygon(0 65%,78% 45%,100% 56%,100% 100%,70% 100%,70% 73%,42% 78%,42% 100%,0 100%)}
      footer{margin:18px 0 36px;font-size:20px}
      details{border-top:1px solid;padding:18px 0}summary{cursor:pointer;font-size:24px}
    `,
    body: `<header><strong>Forma 27</strong><span>Practice　 /　 Selected work</span></header>
      <h1>Spaces for<br><i>everyday life.</i></h1>
      <figure aria-label="Architectural study in terracotta and timber"></figure>
      <footer><span>House on the ridge</span><i>Porto, 2026</i></footer>
      <details open><summary>01　 Courtyard house　＋</summary><p>A shaded terrace connects three rooms around an open garden.</p></details>
      <details><summary>02　 Workshop　＋</summary><p>North-facing windows bring even daylight to the studio floor.</p></details>`
  },
  {
    name:'Pulse FM', category:'Music', accent:'#d8fa59',
    description:'A late-night radio schedule with electric lime waveforms and a compact track list.',
    css:`
      body{background:#151718;color:#f4f4ee;font-family:Arial,sans-serif;padding:4%}
      header,summary{display:flex;justify-content:space-between;align-items:center}
      header{font-weight:700;font-size:26px}small{color:#d8fa59;font-family:monospace;font-size:14px}
      section{display:grid;grid-template-columns:40% 1fr;gap:5%;align-items:center;margin:5% 0}
      figure{margin:0;aspect-ratio:1;background:repeating-radial-gradient(ellipse at 20% 55%,#d8fa59 0 4px,#161a14 5px 11px);border-radius:50%}
      h1{font-size:clamp(28px,6vw,90px);letter-spacing:-.06em;line-height:.95;margin:16px 0}
      details{border-top:1px solid #464942;padding:16px 0}summary{cursor:pointer}
      input{accent-color:#d8fa59;width:100%}
    `,
    body:`<header>Pulse FM <small>STATION 02　/　BERLIN</small></header>
      <section><figure aria-label="Lime vinyl record"></figure><div><small>22:00 — 00:00</small><h1>After<br>hours</h1>Selectors’ series<br><input aria-label="Volume" type="range" value="65"></div></section>
      <details open><summary>01　 Night moves <small>04:18</small></summary><p>Studio mix · Electronic</p></details>
      <details><summary>02　 Soft focus <small>06:03</small></summary><p>Guest set · Ambient</p></details>`
  },
  {
    name:'Split Club', category:'Fitness', accent:'#2446ce',
    description:'A running log with a cobalt training chart and a weekly distance breakdown.',
    css:`
      body{background:#f3f6ff;color:#182352;font-family:Arial,sans-serif;padding:4%}
      header,section,summary{display:flex;justify-content:space-between;align-items:center}
      header{font-size:24px;font-weight:800;font-style:italic}
      select{background:white;border:1px solid #cad4ef;border-radius:24px;padding:10px;color:#182352}
      section{background:#2446ce;color:#ffffff;border-radius:22px;padding:5%;margin:4% 0;gap:4%}
      h1{font-size:clamp(32px,7vw,96px);letter-spacing:-.07em;margin:14px 0}
      figure{display:flex;align-items:end;gap:4%;height:18vw;margin:0;width:48%}
      i{flex:1;background:#a5c1ff;border-radius:6px;height:var(--distance)}i:nth-child(4){background:#ffa568}
      details{background:#ffffff;border-radius:12px;padding:18px;margin:10px 0}summary{cursor:pointer}
      body:has(option:last-child:checked) .week,body:has(option:first-child:checked) .month{display:none}
    `,
    body:`<header>Split Club<select aria-label="Period"><option>This week</option><option>This month</option></select></header>
      <section><div>Distance<h1 class="week">36.4 km</h1><h1 class="month">124 km</h1>Training log</div>
      ${[[35,58,16,100,35,70,50],[50,76,100,80]].map((bars,i)=>'<figure class="'+(i?'month':'week')+'">'+bars.map(n=>'<i style="--distance:'+n+'%"></i>').join('')+'</figure>').join('')}</section>
      <details><summary>River loop <b>8.2 km</b></summary><p>Easy run · 46 minutes</p></details>
      <details><summary>Hill repeats <b>5.4 km</b></summary><p>Intervals · 32 minutes</p></details>`
  }
];

if (!diskLibrary && !localStorage.getItem('patternShelf.exhibits.v2')) {
  const additions = newExhibits.filter(item => !systems.some(s => s.name === item.name))
    .map(({css,body,...item}) => ({
      ...item, source:'Museum sample',
      markdown:'# '+item.name+'\n\n'+item.description+'\n\n## Component styles\n\n'+css,
      document:'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+item.name+'</title><style>body{margin:0}'+css+'</style><body>'+body+'</body></html>'
    }));
  try {
    const next = systems.concat(additions);
    localStorage.setItem('patternShelf.v1',JSON.stringify(next));
    systems=next;
    localStorage.setItem('patternShelf.exhibits.v2','1');
  } catch {
    console.warn('Insufficient browser storage to install the museum examples.');
  }
}
