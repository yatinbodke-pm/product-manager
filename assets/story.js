// The animated customer story under the workflow. Without this file the written version is shown.
const ink='#111418',blue='#1559C7',green='#0B7A47',orange='#C4500C';
const svg=(vb,body)=>`<svg viewBox="${vb}" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" font-family="Archivo" aria-hidden="true">${body}</svg>`;
const mouths={worried:'M62 98q13-9 26 0',curious:'M62 94q13 9 26 0',happy:'M58 91q17 6 34 0q-4 20-17 20t-17-20z'};
const face=(mood,shirt,hair,who)=>svg('0 0 150 185',
`<circle cx="75" cy="88" r="72" fill="${who==='c'?'#FFE3CC':'#D8E7FF'}" stroke="none"/>
<path d="M14 182c2-40 26-58 61-58s59 18 61 58z" fill="${shirt}"/><path d="M58 127l17 18 17-18" fill="#fff"/>
<path d="M63 112v16q12 10 24 0v-16" fill="#F6C9A8"/>
<circle cx="33" cy="76" r="8" fill="#F6C9A8"/><circle cx="117" cy="76" r="8" fill="#F6C9A8"/>
<path d="M34 68c0-30 18-45 41-45s41 15 41 45c0 33-18 52-41 52S34 101 34 68z" fill="#F6C9A8"/>${hair}
<g fill="#F29C8A" stroke="none" opacity=".75"><ellipse cx="49" cy="89" rx="8" ry="5"/><ellipse cx="101" cy="89" rx="8" ry="5"/></g>
<g class="eyes" fill="${ink}" stroke="none"><ellipse cx="59" cy="74" rx="4.500" ry="6"/><ellipse cx="91" cy="74" rx="4.500" ry="6"/><circle cx="60.500" cy="71.500" r="1.600" fill="#fff"/><circle cx="92.500" cy="71.500" r="1.600" fill="#fff"/></g>
<path d="${mood==='worried'?'M50 62l15-6M100 62l-15-6':'M51 60q8-6 16 0M83 60q8-6 16 0'}"/>
<path class="mouth" d="${mouths[mood]}" fill="${mood==='happy'?'#fff':'none'}"/>
<g class="hand"><circle cx="130" cy="138" r="13" fill="#F6C9A8"/><path d="M124 127v-8M131 125v-9M138 129l2-7"/></g>`);
const hairC=`<path d="M32 74C22 22 58 10 80 14c30-2 48 24 38 62-4-18-10-27-16-32-18 8-44 10-60 4-5 6-8 14-10 26z" fill="#4A2C2A"/>`;
const hairP=`<path d="M33 66C28 30 50 14 74 17c8-9 30-6 28 3 14 6 21 24 15 46-5-14-9-20-14-24-20 2-40-4-49-13-4 10-10 22-21 37z" fill="${ink}"/>`;
const spark=(x,y,c,d)=>`<g class="twinkle" style="animation-delay:${d}s;transform-origin:${x}px ${y}px"><path d="M${x} ${y-10}q2 8 10 10q-8 2-10 10q-2-8-10-10q8-2 10-10z" fill="${c}" stroke="none"/></g>`;
const t=(x,y,s,extra='')=>`<text x="${x}" y="${y}" fill="${ink}" stroke="none" font-size="17" font-weight="700" ${extra}>${s}</text>`;
const g=(d,body,cls='pop')=>`<g class="${cls}" style="animation-delay:${d}s">${body}</g>`;
const robot=g(1.4,`<circle cx="350" cy="220" r="44" fill="#fff" stroke="none"/><path d="M350 195v-14M316 226v10M384 226v10"/><rect x="323" y="196" width="54" height="50" rx="18" fill="#fff"/><path d="M334 217q5-7 10 0M356 217q5-7 10 0M337 230q13 11 26 0"/>`+t(350,268,'Checked','text-anchor="middle"'));
const cal=(done)=>`<rect x="80" y="40" width="260" height="220" rx="14" fill="#fff"/><path d="M80 92h260M130 26v30M290 26v30"/>`+t(210,76,'Today’s bookings','text-anchor="middle"')+[0,1,2,3,4,5].map(i=>{const x=100+(i%3)*78,y=110+Math.floor(i/3)*70,miss=!done&&[1,3,5].includes(i);return g(.15*i,`<rect x="${x}" y="${y}" width="64" height="54" rx="8" fill="${miss?'#fff':green}" ${miss?`stroke="${orange}" stroke-dasharray="7 7"`:''}/>`+(miss?t(x+32,y+35,'?','text-anchor="middle"'):`<path stroke="#fff" d="M${x+20} ${y+28}l9 9 16-18"/>`))}).join('');
const btn=(y,label,fill,d)=>g(d,`<rect x="146" y="${y}" width="128" height="38" rx="19" fill="${fill}"/>`+t(210,y+25,label,`text-anchor="middle" style="fill:${fill==='#fff'?ink:'#fff'}"`));
const msg=`<rect x="130" y="8" width="160" height="284" rx="24" fill="#fff"/><path d="M190 22h40"/>`+t(210,72,'See you','text-anchor="middle"')+t(210,96,'Tuesday, 10:00','text-anchor="middle"');
// Which round of the demo is on screen.
const ver=(n,y,d=0)=>g(d,`<rect x="168" y="${y}" width="84" height="24" rx="12" fill="#FFE08A" stroke="none"/>`+t(210,y+17,`Version ${n}`,'text-anchor="middle" style="font-size:13px"'));
const card=(y,label,d,c=ink)=>g(d,`<rect x="60" y="${y}" width="300" height="70" rx="14" fill="#fff" stroke="${c}" stroke-width="4"/>`+t(210,y+42,label,'text-anchor="middle"'));
const scenes=[
 {s:'Listen',k:blue,c:'worried',p:'curious',lines:[['c','People book appointments with us, then don’t turn up.'],['p','So the time is wasted. Tell me more.']],art:cal(false)},
 {s:'Think',k:blue,c:'curious',p:'curious',lines:[['p','Why do you think they miss them?'],['c','Some forget. Others can’t come, but calling us is a hassle.']],art:card(70,'“I forgot.”',2.2,orange)+card(170,'“Cancelling is a hassle.”',2.8,orange)},
 {s:'Plan',k:blue,c:'happy',p:'happy',lines:[['p','So let’s remind them, and make changing easy. One message, two buttons.'],['c','Simple. I like that.']],art:card(60,'1. A reminder the day before',.4,blue)+card(170,'2. Change in one tap',1.1,blue)},
 {s:'Build',k:green,c:'happy',p:'happy',lines:[['p','Here’s a working demo. Try it.'],['c','Already? I can actually tap it!']],art:msg+btn(130,'I’ll be there',green,.5)+btn(182,'Change time','#fff',.8)+ver(1,29)+robot},
 {s:'Show',k:orange,c:'curious',p:'happy',lines:[['c','But if someone cancels, can another person take that time?'],['p','Good catch. I’ll add a waiting list.']],art:msg+btn(130,'I’ll be there',green,0)+btn(182,'Change time','#fff',0)+ver(2,29,3)+g(3,`<rect x="142" y="232" width="136" height="48" rx="10" fill="${orange}" stroke="none"/>`+t(210,253,'Freed slot goes','text-anchor="middle" style="fill:#fff"')+t(210,272,'to the next person','text-anchor="middle" style="fill:#fff;font-size:14px"'))},
 {s:'Decide',k:orange,c:'happy',p:'happy',lines:[['c','I like it. What happens next?'],['p','We’ll keep improving it with you. Once you approve, our team starts the detailed development.'],['c','Approved. Let’s go!']],art:cal(true)+ver(3,268,.5)}
];

const root = document.querySelector('.a-story');
const app = root && root.querySelector('.a-story-app');
if (app) {
  const q = (s) => app.querySelector(s);
  const line = q('.a-sline');
  const play = q('.a-splay');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SCENE_MS = 9000;
  const LINE_MS = 3600;
  let i = 0, timer, talk = [], playing = !still, inView = false;
  line.innerHTML = scenes.map((s, n) => `<li><button type="button" data-track="story-${s.s.toLowerCase()}" aria-label="Scene ${n + 1}: ${s.s}"><span>${s.s}</span></button></li>`).join('');
  const dots = [...line.querySelectorAll('button')];
  const show = (n) => {
    i = n;
    const s = scenes[n];
    q('.a-client').innerHTML = face(s.c, '#FF8A4C', hairC, 'c') + 'Customer';
    q('.a-pm').innerHTML = face(s.p, '#3D7BEA', hairP, 'p') + 'Me, the product manager';
    const deco = spark(34, 44, '#FFB703', 0) + spark(392, 86, '#FF6B9A', .7) + spark(48, 252, '#22C38E', 1.4);
    const party = n === scenes.length - 1 ? [...Array(26)].map((_, k) => `<rect class="fall" x="${(k * 67) % 400 + 10}" y="-14" width="8" height="13" rx="2" stroke="none" fill="${['#FFB703', '#FF6B9A', '#22C38E', '#3D7BEA'][k % 4]}" style="animation-delay:${(k % 9) * .35}s"/>`).join('') : '';
    q('.a-board').innerHTML = svg('0 0 420 300', deco + s.art + party);
    app.style.setProperty('--k', s.k);
    q('.a-say').innerHTML = s.lines.map(([w, x], j) => `<span class="ln ${w} pop" style="animation-delay:${j * LINE_MS}ms"><small>${w === 'c' ? 'Customer' : 'Me'}</small>${x}</span>`).join('');
    talk.forEach(clearTimeout);
    talk = s.lines.map(([w], j) => setTimeout(() => {
      q('.a-client').classList.toggle('on', w === 'c');
      q('.a-pm').classList.toggle('on', w === 'p');
    }, still ? 0 : j * LINE_MS));
    dots.forEach((d, k) => {
      d.style.setProperty('--k', scenes[k].k);
      d.classList.toggle('done', k <= n);
      if (k === n) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current');
    });
  };
  // Plays only while on screen, so a visitor arrives at the start and not halfway through.
  const run = () => {
    clearTimeout(timer);
    play.textContent = playing ? 'Pause' : i === scenes.length - 1 ? 'Replay' : 'Play';
    if (!playing || !inView) return;
    timer = setTimeout(() => {
      if (i < scenes.length - 1) show(i + 1); else playing = false;
      run();
    }, SCENE_MS);
  };
  const jump = (n) => { playing = false; show(n); run(); };
  play.addEventListener('click', () => {
    const restart = !playing && i === scenes.length - 1;
    playing = !playing;
    if (restart) show(0);
    run();
  });
  q('.a-snext').addEventListener('click', () => jump((i + 1) % scenes.length));
  dots.forEach((d, n) => d.addEventListener('click', () => jump(n)));
  app.hidden = false;
  root.querySelector('.a-story-text').classList.add('sr'); // the written story stays for screen readers
  show(0);
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting === inView) return;
    inView = e.isIntersecting;
    if (inView && playing) show(i);
    run();
  }, { threshold: .35 }).observe(q('.a-stage'));
}
