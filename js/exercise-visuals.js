// ═══════════════════════════════════════════════════════════════════
// Awakened — Exercise Visuals v3 — 436 exercices couverts
// ═══════════════════════════════════════════════════════════════════
(function() {
'use strict';

var P = {
  bg:'#080c14', bg2:'#0d1220',
  skin:'#d4956a', skind:'#b07040', skinh:'#e8b090', hair:'#1a0e06',
  shirt:'#1e3a5f', shirtd:'#122540', pants:'#1a2a1a', pantsd:'#0f1a0f', shoe:'#111820',
  act:'#22c55e', actd:'#15803d', hi:'#4ade80',
  warn:'#f59e0b', chest:'#ef4444', back:'#3b82f6',
  legs:'#a855f7', arms:'#f59e0b', core:'#22c55e',
  shoulder:'#3b82d6', glute:'#ec4899', cardio:'#f97316',
  calf:'#8b5cf6', trap:'#14b8a6'
};

function uid() { return 'ev' + Math.random().toString(36).slice(2,8); }

function wrap(id, body, w, h) {
  w=w||280; h=h||280;
  return '<svg viewBox="0 0 '+w+' '+h+'" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;border-radius:16px;overflow:hidden;">'
    +'<defs><radialGradient id="'+id+'bg" cx="50%" cy="55%" r="65%">'
    +'<stop offset="0%" stop-color="'+P.bg2+'"/><stop offset="100%" stop-color="'+P.bg+'"/>'
    +'</radialGradient></defs>'
    +'<rect width="'+w+'" height="'+h+'" fill="url(#'+id+'bg)" rx="16"/>'
    +'<line x1="0" y1="93" x2="'+w+'" y2="93" stroke="#22c55e" stroke-width="0.5" opacity="0.12"/>'
    +'<line x1="0" y1="186" x2="'+w+'" y2="186" stroke="#22c55e" stroke-width="0.5" opacity="0.12"/>'
    +'<line x1="93" y1="0" x2="93" y2="'+h+'" stroke="#22c55e" stroke-width="0.5" opacity="0.12"/>'
    +'<line x1="186" y1="0" x2="186" y2="'+h+'" stroke="#22c55e" stroke-width="0.5" opacity="0.12"/>'
    +body+'</svg>';
}

// ── PRIMITIVES ───────────────────────────────────────────────────────
function hd(cx,cy,r) {
  r=r||17;
  return '<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+(r*.85)+'" ry="'+r+'" fill="'+P.skin+'"/>'
    +'<ellipse cx="'+cx+'" cy="'+(cy-r*.32)+'" rx="'+(r*.82)+'" ry="'+(r*.58)+'" fill="'+P.hair+'" opacity="0.9"/>'
    +'<circle cx="'+(cx-r*.28)+'" cy="'+(cy+r*.1)+'" r="2.2" fill="'+P.hair+'" opacity="0.6"/>'
    +'<circle cx="'+(cx+r*.28)+'" cy="'+(cy+r*.1)+'" r="2.2" fill="'+P.hair+'" opacity="0.6"/>'
    +'<path d="M'+(cx-3)+' '+(cy+r*.44)+' Q'+cx+' '+(cy+r*.57)+' '+(cx+3)+' '+(cy+r*.44)+'" stroke="'+P.skind+'" stroke-width="1.5" fill="none"/>';
}

function seg(x1,y1,x2,y2,w,col) {
  var dx=x2-x1,dy=y2-y1,len=Math.sqrt(dx*dx+dy*dy)||1;
  w=w||9; col=col||P.skin;
  var nx=(-dy/len)*(w/2),ny=(dx/len)*(w/2);
  return '<polygon points="'+(x1+nx)+','+(y1+ny)+' '+(x2+nx)+','+(y2+ny)+' '+(x2-nx)+','+(y2-ny)+' '+(x1-nx)+','+(y1-ny)+'" fill="'+col+'"/>';
}

function floor(y, w, col) {
  w=w||280; col=col||P.act;
  return '<rect x="20" y="'+y+'" width="'+(w-40)+'" height="4" rx="2" fill="'+col+'" opacity="0.3"/>';
}

function lbl(t, s, c) {
  return '<text x="140" y="248" font-family="system-ui,sans-serif" font-size="11" font-weight="700" fill="'+P.hi+'" text-anchor="middle">'+t+'</text>'
    +'<text x="140" y="262" font-family="system-ui,sans-serif" font-size="9" fill="'+(c||P.hi)+'" text-anchor="middle" opacity="0.8">'+s+'</text>';
}


function arrow_up(x, y) {
  return '<line x1="'+x+'" y1="'+(y+20)+'" x2="'+x+'" y2="'+(y+4)+'" stroke="'+P.hi+'" stroke-width="2" stroke-dasharray="4,2" opacity="0.55"/>'
    +'<polygon points="'+(x-4)+','+(y+8)+' '+x+','+(y-1)+' '+(x+4)+','+(y+8)+'" fill="'+P.hi+'" opacity="0.55"/>';
}

function arrow_down(x, y) {
  return '<line x1="'+x+'" y1="'+(y-20)+'" x2="'+x+'" y2="'+(y-4)+'" stroke="'+P.warn+'" stroke-width="2" stroke-dasharray="4,2" opacity="0.5"/>'
    +'<polygon points="'+(x-4)+','+(y-8)+' '+x+','+(y+1)+' '+(x+4)+','+(y-8)+'" fill="'+P.warn+'" opacity="0.5"/>';
}

// Standing figure helper
function standing(opts) {
  opts=opts||{};
  var cx=opts.cx||140, gy=opts.gy||220;
  var b='';
  b+='<ellipse cx="'+(cx-10)+'" cy="'+(gy+2)+'" rx="14" ry="5" fill="'+P.shoe+'"/>';
  b+='<ellipse cx="'+(cx+10)+'" cy="'+(gy+2)+'" rx="14" ry="5" fill="'+P.shoe+'"/>';
  b+=seg(cx-10,gy,cx-12,gy-38,14,P.pants);
  b+=seg(cx+10,gy,cx+12,gy-38,14,P.pants);
  if(opts.torsoColor) {
    b+='<rect x="'+(cx-32)+'" y="'+(gy-112)+'" width="64" height="75" rx="10" fill="'+P.shirt+'"/>';
    b+='<rect x="'+(cx-29)+'" y="'+(gy-109)+'" width="58" height="30" rx="8" fill="'+P.shirtd+'" opacity="0.4"/>';
    b+='<rect x="'+(cx-28)+'" y="'+(gy-109)+'" width="56" height="70" rx="8" fill="'+opts.torsoColor+'" opacity="'+(opts.intensity||0.28)+'"/>';
  } else {
    b+='<rect x="'+(cx-32)+'" y="'+(gy-112)+'" width="64" height="75" rx="10" fill="'+P.shirt+'"/>';
    b+='<rect x="'+(cx-29)+'" y="'+(gy-109)+'" width="58" height="30" rx="8" fill="'+P.shirtd+'" opacity="0.4"/>';
  }
  b+='<rect x="'+(cx-7)+'" y="'+(gy-122)+'" width="14" height="13" rx="4" fill="'+P.skin+'"/>';
  b+=hd(cx,gy-142,18);
  return b;
}

// ── ILLUSTRATIONS ────────────────────────────────────────────────────

function pushup(phase) {
  var id=uid(), up=(phase!=='end');
  var by=up?180:202, ay=up?158:178;
  var b=floor(215);
  b+='<ellipse cx="48" cy="217" rx="13" ry="5" fill="'+P.shoe+'"/>';
  b+=seg(44,215,128,by,14,P.pants);
  b+='<rect x="118" y="'+(by-10)+'" width="88" height="26" rx="8" fill="'+P.shirt+'"/>';
  b+='<rect x="120" y="'+(by-8)+'" width="84" height="14" rx="6" fill="'+P.shirtd+'" opacity="0.4"/>';
  b+='<rect x="122" y="'+(by-7)+'" width="80" height="20" rx="5" fill="'+P.chest+'" opacity="'+(up?'0.22':'0.44')+'"/>';
  b+=seg(up?200:204,ay,up?216:218,215,11,P.skin);
  b+=seg(up?128:131,ay+5,up?112:108,215,11,P.skin);
  b+='<rect x="197" y="'+(by-18)+'" width="12" height="14" rx="4" fill="'+P.skin+'"/>';
  b+=hd(207,by-35,16);
  b+=up?arrow_up(80,by-45):arrow_down(80,by-25);
  b+=lbl(up?'POSITION HAUTE':'POSITION BASSE','PECTORAUX · TRICEPS · ÉPAULES',P.chest);
  return wrap(id,b);
}

function bench_press(phase) {
  var id=uid(), up=(phase==='end');
  var b='';
  b+='<rect x="85" y="195" width="110" height="14" rx="6" fill="#1a2535" stroke="'+P.actd+'" stroke-width="1.5"/>';
  b+='<rect x="93" y="209" width="10" height="32" rx="3" fill="#111820"/>';
  b+='<rect x="177" y="209" width="10" height="32" rx="3" fill="#111820"/>';
  var bary=up?145:170;
  b+='<rect x="62" y="'+bary+'" width="156" height="9" rx="4" fill="'+P.pantsd+'"/>';
  b+='<circle cx="68" cy="'+(bary+4)+'" r="14" fill="#1a1a2e" stroke="'+P.chest+'" stroke-width="2"/><circle cx="68" cy="'+(bary+4)+'" r="8" fill="#111"/>';
  b+='<circle cx="212" cy="'+(bary+4)+'" r="14" fill="#1a1a2e" stroke="'+P.chest+'" stroke-width="2"/><circle cx="212" cy="'+(bary+4)+'" r="8" fill="#111"/>';
  b+=seg(108,196,up?78:72,bary+8,13,P.skin);
  b+=seg(172,196,up?202:208,bary+8,13,P.skin);
  b+='<rect x="105" y="170" width="70" height="28" rx="8" fill="'+P.shirt+'"/>';
  b+='<rect x="108" y="172" width="64" height="14" rx="6" fill="'+P.shirtd+'" opacity="0.4"/>';
  b+='<rect x="108" y="172" width="64" height="26" rx="7" fill="'+P.chest+'" opacity="'+(up?'0.38':'0.18')+'"/>';
  if(up) { b+='<circle cx="108" cy="173" r="11" fill="'+P.shoulder+'" opacity="0.45"/>'; b+='<circle cx="172" cy="173" r="11" fill="'+P.shoulder+'" opacity="0.45"/>'; }
  b+='<rect x="133" y="158" width="14" height="13" rx="4" fill="'+P.skin+'"/>';
  b+=hd(140,140,17);
  b+=up?arrow_up(140,118):arrow_down(140,148);
  b+=lbl(up?'BRAS TENDUS':'BARRE EN BAS','PECTORAUX · ÉPAULES · TRICEPS',P.chest);
  return wrap(id,b);
}

function cable_fly(phase) {
  var id=uid(), closed=(phase==='end');
  var b='';
  b+='<rect x="16" y="60" width="14" height="180" rx="5" fill="#1a2535" stroke="'+P.actd+'" stroke-width="1.5" opacity="0.8"/>';
  b+='<rect x="250" y="60" width="14" height="180" rx="5" fill="#1a2535" stroke="'+P.actd+'" stroke-width="1.5" opacity="0.8"/>';
  b+='<circle cx="23" cy="145" r="7" fill="'+P.actd+'" opacity="0.7"/>';
  b+='<circle cx="257" cy="145" r="7" fill="'+P.actd+'" opacity="0.7"/>';
  var hx1=closed?108:68, hx2=closed?172:212;
  b+='<line x1="23" y1="145" x2="'+hx1+'" y2="168" stroke="'+P.actd+'" stroke-width="1.5" opacity="0.5" stroke-dasharray="4,2"/>';
  b+='<line x1="257" y1="145" x2="'+hx2+'" y2="168" stroke="'+P.actd+'" stroke-width="1.5" opacity="0.5" stroke-dasharray="4,2"/>';
  b+=seg(hx1,168,124,175,11,P.skin);
  b+=seg(hx2,168,156,175,11,P.skin);
  b+='<rect x="112" y="128" width="56" height="68" rx="10" fill="'+P.shirt+'"/>';
  b+='<rect x="115" y="130" width="50" height="26" rx="8" fill="'+P.shirtd+'" opacity="0.4"/>';
  b+='<rect x="114" y="130" width="52" height="64" rx="8" fill="'+P.chest+'" opacity="'+(closed?'0.42':'0.18')+'"/>';
  b+='<ellipse cx="'+hx1+'" cy="168" rx="8" ry="8" fill="'+P.skind+'"/>';
  b+='<ellipse cx="'+hx2+'" cy="168" rx="8" ry="8" fill="'+P.skind+'"/>';
  b+='<rect x="133" y="118" width="14" height="13" rx="4" fill="'+P.skin+'"/>';
  b+=hd(140,100,18);
  b+=lbl(closed?'FERMETURE':'OUVERTURE','PECTORAUX · GRAND PECTORAL',P.chest);
  return wrap(id,b);
}

function dip(phase) {
  var id=uid(), dn=(phase==='end');
  var hy=dn?135:108;
  var b='';
  b+='<rect x="70" y="'+(hy-25)+'" width="12" height="115" rx="5" fill="#1a2535" stroke="'+P.actd+'" stroke-width="1.5"/>';
  b+='<rect x="198" y="'+(hy-25)+'" width="12" height="115" rx="5" fill="#1a2535" stroke="'+P.actd+'" stroke-width="1.5"/>';
  b+='<rect x="55" y="'+(hy-30)+'" width="42" height="10" rx="4" fill="#1a2535" stroke="'+P.actd+'" stroke-width="1.5"/>';
  b+='<rect x="183" y="'+(hy-30)+'" width="42" height="10" rx="4" fill="#1a2535" stroke="'+P.actd+'" stroke-width="1.5"/>';
  b+='<circle cx="76" cy="'+(hy-25)+'" r="8" fill="'+P.skind+'"/>';
  b+='<circle cx="204" cy="'+(hy-25)+'" r="8" fill="'+P.skind+'"/>';
  b+=seg(76,hy-25,95,dn?hy+22:hy-5,13,P.skin);
  b+=seg(204,hy-25,185,dn?hy+22:hy-5,13,P.skin);
  if(dn){ b+='<ellipse cx="88" cy="'+(hy+8)+'" rx="9" ry="17" fill="'+P.arms+'" opacity="0.45" transform="rotate(20,88,'+(hy+8)+')"/>'; b+='<ellipse cx="192" cy="'+(hy+8)+'" rx="9" ry="17" fill="'+P.arms+'" opacity="0.45" transform="rotate(-20,192,'+(hy+8)+')"/>'; }
  b+='<rect x="100" y="'+(hy-10)+'" width="80" height="72" rx="10" fill="'+P.shirt+'"/>';
  b+='<rect x="103" y="'+(hy-8)+'" width="74" height="28" rx="8" fill="'+P.shirtd+'" opacity="0.4"/>';
  b+='<rect x="103" y="'+(hy-8)+'" width="74" height="58" rx="8" fill="'+P.chest+'" opacity="'+(dn?'0.3':'0.14')+'"/>';
  b+=seg(120,hy+62,112,hy+105,15,P.pants);
  b+=seg(160,hy+62,168,hy+105,15,P.pants);
  b+=seg(112,hy+105,108,hy+128,13,P.pantsd);
  b+=seg(168,hy+105,172,hy+128,13,P.pantsd);
  b+='<rect x="133" y="'+(hy-22)+'" width="14" height="13" rx="4" fill="'+P.skin+'"/>';
  b+=hd(140,hy-42,17);
  b+=lbl(dn?'POSITION BASSE':'BRAS TENDUS','PECTORAUX · TRICEPS · ÉPAULES',P.chest);
  return wrap(id,b);
}

function pullup(phase) {
  var id=uid(), up=(phase==='end');
  var hy=up?78:128;
  var b='';
  b+='<rect x="60" y="44" width="160" height="10" rx="5" fill="#1a2535" stroke="'+P.actd+'" stroke-width="2"/>';
  b+='<rect x="55" y="30" width="16" height="25" rx="3" fill="#111820" stroke="'+P.actd+'" stroke-width="1"/>';
  b+='<rect x="209" y="30" width="16" height="25" rx="3" fill="#111820" stroke="'+P.actd+'" stroke-width="1"/>';
  b+='<circle cx="105" cy="50" r="8" fill="'+P.skind+'"/><circle cx="175" cy="50" r="8" fill="'+P.skind+'"/>';
  b+=seg(105,50,108,hy+14,13,P.skin);
  b+=seg(175,50,172,hy+14,13,P.skin);
  if(up){ b+='<path d="M 95 56 Q 78 '+(hy)+' 88 '+(hy+38)+' L 108 '+(hy+14)+' Z" fill="'+P.back+'" opacity="0.28"/>'; b+='<path d="M 185 56 Q 202 '+(hy)+' 192 '+(hy+38)+' L 172 '+(hy+14)+' Z" fill="'+P.back+'" opacity="0.28"/>'; }
  b+='<rect x="107" y="'+(hy+11)+'" width="66" height="70" rx="10" fill="'+P.shirt+'"/>';
  b+='<rect x="110" y="'+(hy+13)+'" width="60" height="26" rx="8" fill="'+P.shirtd+'" opacity="0.4"/>';
  b+='<rect x="110" y="'+(hy+13)+'" width="60" height="65" rx="8" fill="'+P.back+'" opacity="'+(up?'0.38':'0.14')+'"/>';
  b+=seg(118,hy+80,112,hy+128,15,P.pants);
  b+=seg(162,hy+80,168,hy+128,15,P.pants);
  b+=seg(112,hy+128,108,hy+155,14,P.pantsd);
  b+=seg(168,hy+128,172,hy+155,14,P.pantsd);
  b+='<ellipse cx="108" cy="'+(hy+160)+'" rx="12" ry="5" fill="'+P.shoe+'"/>';
  b+='<ellipse cx="172" cy="'+(hy+160)+'" rx="12" ry="5" fill="'+P.shoe+'"/>';
  b+='<rect x="133" y="'+hy+'" width="14" height="12" rx="4" fill="'+P.skin+'"/>';
  b+=hd(140,up?hy-20:hy-18,18);
  if(up) b+='<line x1="70" y1="54" x2="210" y2="54" stroke="'+P.hi+'" stroke-width="1" stroke-dasharray="4,2" opacity="0.38"/>';
  b+=lbl(up?'POSITION HAUTE':'SUSPENDU','DOS · BICEPS · GRAND DORSAL',P.back);
  return wrap(id,b);
}

function lat_pulldown(phase) {
  var id=uid(), dn=(phase==='end');
  var b='';
  b+='<rect x="95" y="42" width="90" height="8" rx="3" fill="#1a2535" stroke="'+P.actd+'" stroke-width="1.5"/>';
  b+='<rect x="88" y="48" width="104" height="6" rx="3" fill="'+P.pantsd+'"/>';
  b+='<circle cx="92" cy="51" r="7" fill="'+P.skind+'"/><circle cx="188" cy="51" r="7" fill="'+P.skind+'"/>';
  b+='<rect x="108" y="208" width="64" height="14" rx="5" fill="#1a2535" stroke="'+P.actd+'" stroke-width="1"/>';
  b+='<rect x="100" y="222" width="80" height="8" rx="3" fill="#111820"/>';
  var ary=dn?138:108;
  b+=seg(92,51,108,ary,12,P.skin);
  b+=seg(188,51,172,ary,12,P.skin);
  b+='<rect x="105" y="'+(ary-10)+'" width="70" height="80" rx="10" fill="'+P.shirt+'"/>';
  b+='<rect x="108" y="'+(ary-8)+'" width="64" height="28" rx="8" fill="'+P.shirtd+'" opacity="0.4"/>';
  b+='<rect x="108" y="'+(ary-8)+'" width="64" height="75" rx="8" fill="'+P.back+'" opacity="'+(dn?'0.38':'0.16')+'"/>';
  if(dn){ b+='<ellipse cx="108" cy="'+(ary)+'" rx="13" ry="11" fill="'+P.shoulder+'" opacity="0.45"/>'; b+='<ellipse cx="172" cy="'+(ary)+'" rx="13" ry="11" fill="'+P.shoulder+'" opacity="0.45"/>'; }
  b+=seg(112,ary+65,100,210,14,P.pants);
  b+=seg(168,ary+65,180,210,14,P.pants);
  b+='<ellipse cx="98" cy="212" rx="14" ry="5" fill="'+P.shoe+'"/>';
  b+='<ellipse cx="182" cy="212" rx="14" ry="5" fill="'+P.shoe+'"/>';
  b+='<rect x="133" y="'+(ary-22)+'" width="14" height="13" rx="4" fill="'+P.skin+'"/>';
  b+=hd(140,ary-40,17);
  b+=dn?arrow_down(140,32):arrow_up(140,32);
  b+=lbl(dn?'BARRE EN BAS':'BRAS TENDUS','DOS · DORSAUX · BICEPS',P.back);
  return wrap(id,b);
}

function row_machine(phase) {
  var id=uid(), pull=(phase==='end');
  var hx=pull?155:185;
  var b='';
  b+='<rect x="62" y="195" width="155" height="14" rx="5" fill="#1a2535" stroke="'+P.actd+'" stroke-width="1.5"/>';
  b+='<rect x="70" y="209" width="10" height="30" rx="3" fill="#111820"/>';
  b+='<rect x="200" y="209" width="10" height="30" rx="3" fill="#111820"/>';
  b+='<rect x="50" y="195" width="16" height="8" rx="3" fill="'+P.pantsd+'" opacity="0.8"/>';
  b+='<circle cx="58" cy="199" r="8" fill="'+P.skind+'"/>';
  b+=seg(98,182,hx,pull?162:196,12,P.skin);
  b+=seg(hx,pull?162:196,55,200,11,P.skind);
  b+='<rect x="96" y="170" width="110" height="28" rx="8" fill="'+P.shirt+'"/>';
  b+='<rect x="99" y="172" width="104" height="14" rx="6" fill="'+P.shirtd+'" opacity="0.4"/>';
  b+='<rect x="99" y="172" width="104" height="26" rx="7" fill="'+P.back+'" opacity="'+(pull?'0.4':'0.16')+'"/>';
  b+=seg(190,195,200,232,12,P.skin);
  b+=seg(185,232,192,242,14,P.pants);
  b+='<rect x="193" y="158" width="12" height="13" rx="4" fill="'+P.skin+'"/>';
  b+=hd(202,141,17);
  b+=lbl(pull?'TIRADE':'EXTENSION','DOS · BICEPS · RHOMBOÏDES',P.back);
  return wrap(id,b,280,280);
}

function deadlift(phase) {
  var id=uid(), up=(phase!=='end');
  var hy=up?118:162;
  var b=floor(232);
  b+='<rect x="42" y="227" width="196" height="8" rx="4" fill="'+P.pantsd+'" opacity="0.9"/>';
  b+='<circle cx="52" cy="231" r="17" fill="#1a1a2e" stroke="'+P.act+'" stroke-width="2"/><circle cx="52" cy="231" r="11" fill="#111"/>';
  b+='<circle cx="228" cy="231" r="17" fill="#1a1a2e" stroke="'+P.act+'" stroke-width="2"/><circle cx="228" cy="231" r="11" fill="#111"/>';
  b+=seg(118,232,116,hy+62,16,P.pants);
  b+=seg(162,232,164,hy+62,16,P.pants);
  b+=seg(119,232,117,hy+62,11,up?P.back:P.legs);
  b+=seg(161,232,163,hy+62,11,up?P.back:P.legs);
  b+='<rect x="105" y="'+(hy+8)+'" width="70" height="58" rx="10" fill="'+P.shirt+'"/>';
  b+='<rect x="108" y="'+(hy+10)+'" width="64" height="26" rx="8" fill="'+P.shirtd+'" opacity="0.4"/>';
  b+='<rect x="108" y="'+(hy+10)+'" width="64" height="52" rx="8" fill="'+P.back+'" opacity="'+(up?'0.28':'0.18')+'"/>';
  b+=seg(112,hy+58,78,232,12,P.skin);
  b+=seg(168,hy+58,202,232,12,P.skin);
  b+='<rect x="133" y="'+hy+'" width="14" height="12" rx="4" fill="'+P.skin+'"/>';
  b+=hd(140,up?hy-20:hy-22,18);
  b+=up?arrow_up(185,hy-35):arrow_down(185,hy-15);
  b+=lbl(up?'POSITION HAUTE':'BAS DU MOUVEMENT','DOS · JAMBES · FESSIERS · CORE',P.back);
  return wrap(id,b);
}

function squat(phase) {
  var id=uid(), dn=(phase==='end');
  var hy=dn?160:115, ky=dn?200:172;
  var b=floor(222);
  b+='<ellipse cx="98" cy="224" rx="18" ry="6" fill="'+P.shoe+'"/>';
  b+='<ellipse cx="182" cy="224" rx="18" ry="6" fill="'+P.shoe+'"/>';
  b+=seg(96,222,100,ky,13,P.pants);
  b+=seg(184,222,180,ky,13,P.pants);
  b+=seg(100,ky,112,hy,17,P.pants);
  b+=seg(180,ky,168,hy,17,P.pants);
  b+=seg(102,ky,113,hy,12,P.legs);
  b+=seg(178,ky,167,hy,12,P.legs);
  if(dn) b+='<ellipse cx="140" cy="'+(hy+8)+'" rx="38" ry="14" fill="'+P.glute+'" opacity="0.28"/>';
  b+='<rect x="111" y="'+(hy-10)+'" width="58" height="72" rx="10" fill="'+P.shirt+'"/>';
  b+='<rect x="114" y="'+(hy-8)+'" width="52" height="28" rx="8" fill="'+P.shirtd+'" opacity="0.4"/>';
  b+='<rect x="115" y="'+(hy-7)+'" width="50" height="55" rx="8" fill="'+P.core+'" opacity="'+(dn?'0.28':'0.14')+'"/>';
  b+=seg(114,hy-2,90,hy+14,11,P.skin);
  b+=seg(166,hy-2,190,hy+14,11,P.skin);
  b+='<rect x="133" y="'+(hy-22)+'" width="14" height="13" rx="4" fill="'+P.skin+'"/>';
  b+=hd(140,hy-42,18);
  b+=dn?arrow_up(215,hy-25):arrow_down(215,hy+5);
  b+=lbl(dn?'BAS DU SQUAT':'DEBOUT','QUADRICEPS · FESSIERS · CORE',P.legs);
  return wrap(id,b);
}

function leg_press(phase) {
  var id=uid(), up=(phase==='end');
  var b='';
  b+='<rect x="18" y="215" width="245" height="14" rx="6" fill="#1a2535" stroke="'+P.actd+'" stroke-width="2"/>';
  b+='<rect x="18" y="229" width="10" height="40" rx="3" fill="#111820"/>';
  b+='<rect x="253" y="185" width="10" height="84" rx="3" fill="#111820"/>';
  var ky=up?145:190, hy=up?185:215;
  b+='<rect x="228" y="'+(ky-12)+'" width="30" height="'+(hy-ky+20)+'" rx="8" fill="#1a2535" stroke="'+P.actd+'" stroke-width="1.5"/>';
  b+=seg(90,215,up?195:235,ky,17,P.pants);
  b+=seg(170,215,up?200:240,ky,17,P.pants);
  b+=seg(91,215,up?194:234,ky,12,P.legs);
  b+=seg(169,215,up?199:239,ky,12,P.legs);
  b+='<rect x="75" y="190" width="100" height="30" rx="8" fill="'+P.shirt+'"/>';
  b+='<rect x="78" y="192" width="94" height="15" rx="6" fill="'+P.shirtd+'" opacity="0.4"/>';
  b+='<rect x="78" y="192" width="94" height="28" rx="7" fill="'+P.legs+'" opacity="'+(up?'0.3':'0.15')+'"/>';
  b+='<rect x="100" y="168" width="60" height="24" rx="8" fill="'+P.shirt+'"/>';
  b+=hd(130,150,17);
  b+=lbl(up?'JAMBES TENDUES':'JAMBES FLÉCHIES','QUADRICEPS · FESSIERS',P.legs);
  return wrap(id,b);
}

function lunge(phase) {
  var id=uid(), dn=(phase==='end');
  var fy=dn?210:195;
  var b=floor(252);
  b+='<ellipse cx="82" cy="254" rx="14" ry="5" fill="'+P.shoe+'"/>';
  b+='<ellipse cx="188" cy="254" rx="16" ry="6" fill="'+P.shoe+'"/>';
  b+=seg(82,252,93,dn?215:208,14,P.pants);
  b+=seg(93,dn?215:208,115,162,16,P.pants);
  b+=seg(188,252,184,fy,15,P.pants);
  b+=seg(184,fy,162,162,16,P.pants);
  if(dn) b+=seg(185,252,183,fy,11,P.legs);
  b+='<rect x="122" y="88" width="64" height="76" rx="10" fill="'+P.shirt+'"/>';
  b+='<rect x="125" y="91" width="58" height="28" rx="8" fill="'+P.shirtd+'" opacity="0.4"/>';
  b+=seg(124,112,104,152,11,P.skin);
  b+=seg(184,112,202,152,11,P.skin);
  b+='<rect x="145" y="78" width="13" height="12" rx="4" fill="'+P.skin+'"/>';
  b+=hd(152,60,17);
  if(dn) b+='<line x1="184" y1="'+fy+'" x2="184" y2="252" stroke="'+P.warn+'" stroke-width="1.5" stroke-dasharray="4,2" opacity="0.5"/>';
  b+=lbl(dn?'FENTE BASSE':'DEBOUT','QUADRICEPS · FESSIERS · MOLLETS',P.legs);
  return wrap(id,b,280,280);
}

function hip_thrust(phase) {
  var id=uid(), up=(phase==='end');
  var b=floor(238);
  if(up){ b+='<rect x="70" y="153" width="160" height="8" rx="4" fill="'+P.pantsd+'"/>'; b+='<circle cx="75" cy="157" r="12" fill="#1a1a2e" stroke="'+P.glute+'" stroke-width="2"/>'; b+='<circle cx="225" cy="157" r="12" fill="#1a1a2e" stroke="'+P.glute+'" stroke-width="2"/>'; b+='<ellipse cx="140" cy="173" rx="42" ry="20" fill="'+P.glute+'" opacity="0.48"/>'; b+='<ellipse cx="140" cy="173" rx="30" ry="13" fill="'+P.glute+'" opacity="0.28"/>'; b+=seg(110,192,90,237,16,P.pants); b+=seg(170,192,190,237,16,P.pants); }
  else { b+='<ellipse cx="140" cy="218" rx="38" ry="18" fill="'+P.glute+'" opacity="0.28"/>'; b+=seg(112,224,90,237,16,P.pants); b+=seg(168,224,190,237,16,P.pants); }
  b+='<ellipse cx="86" cy="240" rx="16" ry="6" fill="'+P.shoe+'"/><ellipse cx="194" cy="240" rx="16" ry="6" fill="'+P.shoe+'"/>';
  b+='<rect x="65" y="162" width="150" height="18" rx="7" fill="#1a2535" stroke="'+P.actd+'" stroke-width="1.5"/>';
  b+='<rect x="95" y="155" width="90" height="28" rx="8" fill="'+P.shirt+'"/>';
  b+='<rect x="98" y="157" width="84" height="14" rx="6" fill="'+P.shirtd+'" opacity="0.4"/>';
  b+=seg(98,172,80,178,11,P.skin); b+=seg(182,172,200,178,11,P.skin);
  b+='<rect x="133" y="142" width="14" height="13" rx="4" fill="'+P.skin+'"/>';
  b+=hd(140,125,17);
  b+=up?arrow_up(55,155):arrow_down(55,180);
  b+=lbl(up?'HANCHES HAUTES':'POSITION BASSE','FESSIERS · ISCHIO-JAMBIERS',P.glute);
  return wrap(id,b);
}

function glute_bridge(phase) {
  var id=uid(), up=(phase==='end');
  var b=floor(232);
  b+=seg(90,230,86,200,16,P.pants); b+=seg(168,230,172,200,16,P.pants);
  b+='<ellipse cx="86" cy="232" rx="14" ry="5" fill="'+P.shoe+'"/><ellipse cx="172" cy="232" rx="14" ry="5" fill="'+P.shoe+'"/>';
  var hy=up?165:190;
  b+='<ellipse cx="140" cy="'+(hy+10)+'" rx="40" ry="'+(up?18:12)+'" fill="'+P.glute+'" opacity="'+(up?'0.5':'0.28')+'"/>';
  b+=seg(88,200,102,hy+20,15,P.pants); b+=seg(170,200,158,hy+20,15,P.pants);
  b+='<rect x="105" y="'+(hy-15)+'" width="70" height="30" rx="8" fill="'+P.shirt+'"/>';
  b+='<rect x="108" y="'+(hy-13)+'" width="64" height="14" rx="6" fill="'+P.shirtd+'" opacity="0.4"/>';
  b+=seg(107,hy+5,85,hy+15,10,P.skin); b+=seg(173,hy+5,195,hy+15,10,P.skin);
  b+=hd(140,hy-35,17);
  b+=lbl(up?'HANCHES HAUTES':'DÉPART','FESSIERS · ISCHIO-JAMBIERS',P.glute);
  return wrap(id,b);
}

function leg_curl(phase) {
  var id=uid(), up=(phase==='end');
  var b='';
  b+='<rect x="40" y="190" width="200" height="14" rx="6" fill="#1a2535" stroke="'+P.actd+'" stroke-width="1.5"/>';
  b+='<rect x="45" y="204" width="12" height="35" rx="3" fill="#111820"/>';
  b+='<rect x="222" y="204" width="12" height="35" rx="3" fill="#111820"/>';
  b+='<rect x="200" y="175" width="38" height="18" rx="6" fill="'+P.pantsd+'" opacity="0.7"/>';
  var ky=up?140:190;
  b+=seg(112,190,up?130:125,ky,15,P.pants);
  b+=seg(168,190,up?150:155,ky,15,P.pants);
  b+=seg(113,190,up?131:126,ky,11,P.legs);
  b+=seg(167,190,up?149:154,ky,11,P.legs);
  if(up){ b+='<ellipse cx="140" cy="'+(ky+5)+'" rx="20" ry="10" fill="'+P.legs+'" opacity="0.35"/>'; }
  b+='<rect x="102" y="170" width="76" height="22" rx="7" fill="'+P.shirt+'"/>';
  b+='<rect x="105" y="172" width="70" height="12" rx="5" fill="'+P.shirtd+'" opacity="0.4"/>';
  b+=hd(140,152,17);
  b+=lbl(up?'CONTRACTION':'EXTENSION','ISCHIO-JAMBIERS · MOLLETS',P.legs);
  return wrap(id,b,280,260);
}

function leg_extension(phase) {
  var id=uid(), up=(phase==='end');
  var b='';
  b+='<rect x="40" y="190" width="200" height="14" rx="6" fill="#1a2535" stroke="'+P.actd+'" stroke-width="1.5"/>';
  b+='<rect x="45" y="204" width="12" height="35" rx="3" fill="#111820"/>';
  b+='<rect x="222" y="204" width="12" height="35" rx="3" fill="#111820"/>';
  b+='<rect x="42" y="175" width="38" height="18" rx="6" fill="'+P.pantsd+'" opacity="0.7"/>';
  var ky=up?232:190;
  b+=seg(112,190,up?118:115,ky,15,P.pants);
  b+=seg(168,190,up?162:165,ky,15,P.pants);
  b+=seg(113,190,up?119:116,ky,11,P.legs);
  b+=seg(167,190,up?161:164,ky,11,P.legs);
  if(up){ b+='<ellipse cx="140" cy="'+(ky-12)+'" rx="22" ry="12" fill="'+P.legs+'" opacity="0.42"/>'; b+='<ellipse cx="115" cy="'+ky+'" rx="12" ry="6" fill="'+P.shoe+'"/>'; b+='<ellipse cx="165" cy="'+ky+'" rx="12" ry="6" fill="'+P.shoe+'"/>'; }
  b+='<rect x="102" y="170" width="76" height="22" rx="7" fill="'+P.shirt+'"/>';
  b+='<rect x="105" y="172" width="70" height="12" rx="5" fill="'+P.shirtd+'" opacity="0.4"/>';
  b+=hd(140,152,17);
  b+=lbl(up?'JAMBES TENDUES':'POSITION FLÉCHIE','QUADRICEPS',P.legs);
  return wrap(id,b,280,260);
}

function calf_raise(phase) {
  var id=uid(), up=(phase==='end');
  var b=floor(238);
  b+='<ellipse cx="118" cy="'+(up?226:234)+'" rx="16" ry="'+(up?8:5)+'" fill="'+P.shoe+'"/>';
  b+='<ellipse cx="162" cy="'+(up?226:234)+'" rx="16" ry="'+(up?8:5)+'" fill="'+P.shoe+'"/>';
  b+=seg(116,up?224:232,114,210,15,P.pants);
  b+=seg(164,up?224:232,166,210,15,P.pants);
  b+=seg(114,210,118,180,15,P.pants);
  b+=seg(166,210,162,180,15,P.pants);
  b+='<ellipse cx="117" cy="'+(up?218:225)+'" rx="10" ry="'+(up?14:10)+'" fill="'+P.calf+'" opacity="'+(up?'0.55':'0.28')+'"/>';
  b+='<ellipse cx="163" cy="'+(up?218:225)+'" rx="10" ry="'+(up?14:10)+'" fill="'+P.calf+'" opacity="'+(up?'0.55':'0.28')+'"/>';
  b+='<rect x="110" y="108" width="60" height="74" rx="10" fill="'+P.shirt+'"/>';
  b+='<rect x="113" y="110" width="54" height="28" rx="8" fill="'+P.shirtd+'" opacity="0.4"/>';
  b+=seg(112,130,92,160,11,P.skin); b+=seg(168,130,188,160,11,P.skin);
  b+='<rect x="133" y="98" width="14" height="12" rx="4" fill="'+P.skin+'"/>';
  b+=hd(140,80,18);
  b+=up?arrow_up(200,208):arrow_down(200,228);
  b+=lbl(up?'SUR LA POINTE':'POSITION BASSE','MOLLETS · SOLÉAIRE',P.calf);
  return wrap(id,b);
}

function shoulder_press(phase) {
  var id=uid(), up=(phase==='end');
  var b='';
  b+='<rect x="108" y="210" width="64" height="14" rx="5" fill="#1a2535" stroke="'+P.actd+'" stroke-width="1"/>';
  b+=seg(112,224,95,258,16,P.pants); b+=seg(168,224,185,258,16,P.pants);
  b+='<ellipse cx="90" cy="260" rx="15" ry="5" fill="'+P.shoe+'"/><ellipse cx="190" cy="260" rx="15" ry="5" fill="'+P.shoe+'"/>';
  b+='<rect x="105" y="128" width="70" height="84" rx="10" fill="'+P.shirt+'"/>';
  b+='<rect x="108" y="130" width="64" height="30" rx="8" fill="'+P.shirtd+'" opacity="0.4"/>';
  var bx=up?60:62, bx2=up?216:214, by=up?110:150;
  b+='<rect x="'+bx+'" y="'+by+'" width="'+(bx2-bx)+'" height="8" rx="4" fill="'+P.pantsd+'"/>';
  b+='<circle cx="'+bx+'" cy="'+(by+4)+'" r="12" fill="#1a1a2e" stroke="'+P.shoulder+'" stroke-width="2"/><circle cx="'+bx+'" cy="'+(by+4)+'" r="7" fill="#111"/>';
  b+='<circle cx="'+bx2+'" cy="'+(by+4)+'" r="12" fill="#1a1a2e" stroke="'+P.shoulder+'" stroke-width="2"/><circle cx="'+bx2+'" cy="'+(by+4)+'" r="7" fill="#111"/>';
  if(up){ b+=seg(108,155,73,118,13,P.skin); b+=seg(172,155,207,118,13,P.skin); b+='<circle cx="108" cy="150" r="13" fill="'+P.shoulder+'" opacity="0.48"/>'; b+='<circle cx="172" cy="150" r="13" fill="'+P.shoulder+'" opacity="0.48"/>'; b+=arrow_up(140,95); }
  else { b+=seg(108,155,76,154,13,P.skin); b+=seg(172,155,204,154,13,P.skin); }
  b+='<rect x="133" y="118" width="14" height="12" rx="4" fill="'+P.skin+'"/>';
  b+=hd(140,100,18);
  b+=lbl(up?'BRAS TENDUS':'POSITION BASSE','ÉPAULES · TRICEPS · TRAPÈZES',P.shoulder);
  return wrap(id,b,280,280);
}

function lateral_raise(phase) {
  var id=uid(), up=(phase==='end');
  var b=standing({torsoColor:P.shoulder, intensity:up?0.35:0.14});
  var ay=up?110:175;
  b+=seg(112,175,up?70:92,ay,11,P.skin);
  b+=seg(168,175,up?210:188,ay,11,P.skin);
  b+='<rect x="'+(up?54:86)+'" y="'+(ay-4)+'" width="18" height="7" rx="3" fill="'+P.pantsd+'"/>';
  b+='<circle cx="'+(up?56:88)+'" cy="'+(ay)+'" r="7" fill="#1a1a2e" stroke="'+P.shoulder+'" stroke-width="1.5"/>';
  b+='<rect x="'+(up?204:186)+'" y="'+(ay-4)+'" width="18" height="7" rx="3" fill="'+P.pantsd+'"/>';
  b+='<circle cx="'+(up?218:200)+'" cy="'+(ay)+'" r="7" fill="#1a1a2e" stroke="'+P.shoulder+'" stroke-width="1.5"/>';
  b+='<ellipse cx="112" cy="175" rx="13" ry="11" fill="'+P.shoulder+'" opacity="'+(up?0.55:0.2)+'"/>';
  b+='<ellipse cx="168" cy="175" rx="13" ry="11" fill="'+P.shoulder+'" opacity="'+(up?0.55:0.2)+'"/>';
  b+=lbl(up?'BRAS À L\'HORIZONTALE':'BRAS BAS','DELTOÏDES LATÉRAUX',P.shoulder);
  return wrap(id,b);
}

function front_raise(phase) {
  var id=uid(), up=(phase==='end');
  var ax=up?120:140, ay=up?95:175;
  var b=standing({torsoColor:P.shoulder, intensity:up?0.32:0.14});
  b+=seg(112,175,ax,ay,12,P.skin);
  b+='<rect x="'+(ax-9)+'" y="'+(ay-4)+'" width="18" height="7" rx="3" fill="'+P.pantsd+'"/>';
  b+='<circle cx="'+(ax-7)+'" cy="'+(ay)+'" r="7" fill="#1a1a2e" stroke="'+P.shoulder+'" stroke-width="1.5"/>';
  b+=seg(168,175,162,175,12,P.skin);
  b+='<rect x="155" y="171" width="18" height="7" rx="3" fill="'+P.pantsd+'"/>';
  if(up) b+='<ellipse cx="112" cy="175" rx="13" ry="11" fill="'+P.shoulder+'" opacity="0.52"/>';
  b+=up?arrow_up(115,70):arrow_down(115,165);
  b+=lbl(up?'BRAS LEVÉS':'REPOS','DELTOÏDES ANTÉRIEURS',P.shoulder);
  return wrap(id,b);
}

function shrug(phase) {
  var id=uid(), up=(phase==='end');
  var sy=up?155:170;
  var b=standing({});
  b+=seg(112,175,92,175,11,P.skin); b+=seg(168,175,188,175,11,P.skin);
  b+='<rect x="85" y="171" width="18" height="8" rx="3" fill="'+P.pantsd+'"/>'; b+='<circle cx="88" cy="175" r="9" fill="#1a1a2e" stroke="'+P.trap+'" stroke-width="1.5"/>';
  b+='<rect x="177" y="171" width="18" height="8" rx="3" fill="'+P.pantsd+'"/>'; b+='<circle cx="192" cy="175" r="9" fill="#1a1a2e" stroke="'+P.trap+'" stroke-width="1.5"/>';
  b+='<ellipse cx="140" cy="'+sy+'" rx="50" ry="'+(up?18:12)+'" fill="'+P.trap+'" opacity="'+(up?'0.45':'0.2')+'"/>';
  b+=lbl(up?'ÉPAULES EN HAUT':'POSITION BASSE','TRAPÈZES · ÉLÉVATEURS',P.trap);
  return wrap(id,b);
}

function curl(phase) {
  var id=uid(), up=(phase==='end');
  var b=standing({});
  if(up){ b+=seg(108,196,84,155,13,P.skin); b+=seg(172,196,196,155,13,P.skin); b+='<ellipse cx="93" cy="175" rx="9" ry="18" fill="'+P.arms+'" opacity="0.48" transform="rotate(-20,93,175)"/>'; b+='<ellipse cx="187" cy="175" rx="9" ry="18" fill="'+P.arms+'" opacity="0.48" transform="rotate(20,187,175)"/>'; b+='<rect x="68" y="142" width="38" height="8" rx="3" fill="'+P.pantsd+'"/>'; b+='<circle cx="71" cy="146" r="10" fill="#1a1a2e" stroke="'+P.arms+'" stroke-width="2"/>'; b+='<circle cx="103" cy="146" r="10" fill="#1a1a2e" stroke="'+P.arms+'" stroke-width="2"/>'; b+='<rect x="174" y="142" width="38" height="8" rx="3" fill="'+P.pantsd+'"/>'; b+='<circle cx="177" cy="146" r="10" fill="#1a1a2e" stroke="'+P.arms+'" stroke-width="2"/>'; b+='<circle cx="209" cy="146" r="10" fill="#1a1a2e" stroke="'+P.arms+'" stroke-width="2"/>'; }
  else { b+=seg(108,196,88,215,12,P.skin); b+=seg(172,196,192,215,12,P.skin); b+='<rect x="70" y="193" width="38" height="8" rx="3" fill="'+P.pantsd+'"/>'; b+='<circle cx="73" cy="197" r="10" fill="#1a1a2e" stroke="'+P.arms+'" stroke-width="2"/>'; b+='<circle cx="105" cy="197" r="10" fill="#1a1a2e" stroke="'+P.arms+'" stroke-width="2"/>'; b+='<rect x="172" y="193" width="38" height="8" rx="3" fill="'+P.pantsd+'"/>'; b+='<circle cx="175" cy="197" r="10" fill="#1a1a2e" stroke="'+P.arms+'" stroke-width="2"/>'; b+='<circle cx="207" cy="197" r="10" fill="#1a1a2e" stroke="'+P.arms+'" stroke-width="2"/>'; }
  b+='<rect x="133" y="118" width="14" height="12" rx="4" fill="'+P.skin+'"/>';
  b+=hd(140,100,18);
  b+=lbl(up?'CONTRACTION':'POSITION BASSE','BICEPS · AVANT-BRAS',P.arms);
  return wrap(id,b);
}

function tricep_pushdown(phase) {
  var id=uid(), dn=(phase==='end');
  var b='';
  b+='<rect x="126" y="38" width="28" height="8" rx="3" fill="'+P.pantsd+'"/>'; b+='<circle cx="140" cy="42" r="8" fill="'+P.actd+'" opacity="0.6"/>'; b+='<line x1="140" y1="50" x2="140" y2="'+(dn?182:150)+'" stroke="'+P.actd+'" stroke-width="1.5" stroke-dasharray="4,2" opacity="0.45"/>';
  b+=standing({});
  var hx1=108, hx2=172, hy=160;
  b+=seg(hx1,175,dn?104:95,dn?182:145,12,P.skin);
  b+=seg(hx2,175,dn?176:185,dn?182:145,12,P.skin);
  b+='<circle cx="'+hx1+'" cy="175" r="8" fill="'+P.arms+'" opacity="'+(dn?'0.5':'0.2')+'/>'
  b+='<circle cx="'+hx2+'" cy="175" r="8" fill="'+P.arms+'" opacity="'+(dn?'0.5':'0.2')+'/>'
  b+=dn?arrow_down(180,172):arrow_up(180,142);
  b+=lbl(dn?'EXTENSION COMPLÈTE':'BRAS FLÉCHIS','TRICEPS · AVANT-BRAS',P.arms);
  return wrap(id,b);
}

function plank(phase) {
  var id=uid();
  var b=floor(192);
  b+='<ellipse cx="55" cy="194" rx="14" ry="5" fill="'+P.shoe+'"/>';
  b+=seg(48,192,122,176,14,P.pants);
  b+='<rect x="110" y="160" width="98" height="26" rx="8" fill="'+P.shirt+'"/>';
  b+='<rect x="112" y="162" width="94" height="14" rx="6" fill="'+P.shirtd+'" opacity="0.4"/>';
  b+='<rect x="113" y="162" width="92" height="22" rx="6" fill="'+P.core+'" opacity="0.35"/>';
  b+=seg(110,175,88,192,12,P.skin); b+=seg(208,170,222,192,12,P.skin);
  b+='<circle cx="88" cy="192" r="7" fill="'+P.skind+'"/><circle cx="222" cy="192" r="7" fill="'+P.skind+'"/>';
  b+='<line x1="48" y1="174" x2="225" y2="170" stroke="'+P.hi+'" stroke-width="1" stroke-dasharray="5,3" opacity="0.38"/>';
  b+='<rect x="196" y="150" width="12" height="12" rx="4" fill="'+P.skin+'"/>'; b+=hd(204,134,16);
  b+='<circle cx="55" cy="122" r="22" fill="none" stroke="'+P.actd+'" stroke-width="2" opacity="0.5"/>';
  b+='<circle cx="55" cy="122" r="22" fill="none" stroke="'+P.hi+'" stroke-width="3" stroke-dasharray="'+(phase==='end'?'50,88':'88,50')+'" stroke-dashoffset="22" opacity="0.85"/>';
  b+='<text x="55" y="127" font-family="system-ui,sans-serif" font-size="9" font-weight="800" fill="'+P.hi+'" text-anchor="middle">HOLD</text>';
  b+=lbl('GAINAGE','ABDOMINAUX · OBLIQUES · CORE',P.core);
  return wrap(id,b);
}

function crunch(phase) {
  var id=uid(), up=(phase==='end');
  var b=floor(218);
  b+=seg(100,218,95,198,16,P.pants); b+=seg(180,218,185,198,16,P.pants);
  b+=seg(95,198,110,180,15,P.pants); b+=seg(185,198,170,180,15,P.pants);
  if(up){ b+='<rect x="100" y="138" width="80" height="48" rx="10" fill="'+P.shirt+'"/>'; b+='<rect x="103" y="140" width="74" height="22" rx="8" fill="'+P.shirtd+'" opacity="0.4"/>'; b+='<rect x="104" y="140" width="72" height="44" rx="8" fill="'+P.core+'" opacity="0.48"/>'; b+=seg(100,155,82,137,11,P.skin); b+=seg(180,155,198,137,11,P.skin); b+='<rect x="133" y="127" width="14" height="13" rx="4" fill="'+P.skin+'"/>'; b+=hd(140,110,17); }
  else { b+='<rect x="95" y="168" width="90" height="52" rx="10" fill="'+P.shirt+'"/>'; b+='<rect x="98" y="170" width="84" height="22" rx="8" fill="'+P.shirtd+'" opacity="0.4"/>'; b+='<rect x="100" y="170" width="80" height="46" rx="8" fill="'+P.core+'" opacity="0.2"/>'; b+=seg(95,182,78,165,11,P.skin); b+=seg(185,182,202,165,11,P.skin); b+='<rect x="133" y="145" width="14" height="12" rx="4" fill="'+P.skin+'"/>'; b+=hd(140,128,17); }
  b+=lbl(up?'CONTRACTION':'POSITION INITIALE','ABDOMINAUX · OBLIQUES',P.core);
  return wrap(id,b);
}

function ab_wheel(phase) {
  var id=uid(), up=(phase!=='end');
  var b=floor(222);
  var kx=up?130:80, bx=up?175:140;
  b+='<circle cx="140" cy="215" r="14" fill="#1a2535" stroke="'+P.actd+'" stroke-width="2"/>'; b+='<circle cx="140" cy="215" r="8" fill="#111820"/>'; b+='<rect x="128" y="211" width="24" height="8" rx="3" fill="'+P.pantsd+'"/>';
  b+=seg(115,216,kx,188,13,P.skin); b+=seg(165,216,up?150:160,188,13,P.skin);
  b+='<rect x="'+( bx-34)+'" y="'+(up?158:118)+'" width="68" height="'+(up?34:70)+'" rx="10" fill="'+P.shirt+'"/>';
  b+='<rect x="'+(bx-31)+'" y="'+(up?160:120)+'" width="62" height="18" rx="8" fill="'+P.shirtd+'" opacity="0.4"/>';
  b+='<rect x="'+(bx-30)+'" y="'+(up?160:120)+'" width="60" height="'+(up?28:64)+'" rx="7" fill="'+P.core+'" opacity="'+(up?'0.22':'0.42')+'"/>';
  b+='<rect x="'+(bx-7)+'" y="'+(up?148:108)+'" width="14" height="12" rx="4" fill="'+P.skin+'"/>';
  b+=hd(bx,up?130:90,17);
  b+=lbl(up?'DÉPART':'EXTENSION','ABDOMINAUX · CORE · ÉPAULES',P.core);
  return wrap(id,b);
}

function superman(phase) {
  var id=uid(), up=(phase==='end');
  var b='';
  b+='<rect x="30" y="'+(up?152:178)+'" width="220" height="8" rx="4" fill="#1a2535" stroke="'+P.actd+'" stroke-width="1" opacity="0.7"/>';
  b+=seg(108,up?152:178,88,up?148:175,14,P.pants); b+=seg(172,up?152:178,192,up?148:175,14,P.pants);
  b+='<rect x="105" y="'+(up?115:155)+'" width="70" height="'+(up?40:26)+'" rx="8" fill="'+P.shirt+'"/>';
  b+='<rect x="108" y="'+(up?117:157)+'" width="64" height="18" rx="6" fill="'+P.shirtd+'" opacity="0.4"/>';
  b+='<rect x="108" y="'+(up?117:157)+'" width="64" height="'+(up?36:22)+'" rx="7" fill="'+P.back+'" opacity="'+(up?'0.45':'0.2')+'"/>';
  if(up){ b+=seg(108,130,72,110,12,P.skin); b+=seg(172,130,208,110,12,P.skin); }
  else { b+=seg(108,162,82,172,12,P.skin); b+=seg(172,162,198,172,12,P.skin); }
  b+='<rect x="133" y="'+(up?105:145)+'" width="14" height="12" rx="4" fill="'+P.skin+'"/>'; b+=hd(140,up?87:128,17);
  b+=up?arrow_up(200,88):arrow_down(200,140);
  b+=lbl(up?'ÉLÉVATION':'AU SOL','DOS · LOMBAIRES · FESSIERS',P.back);
  return wrap(id,b);
}

function run(phase) {
  var id=uid(), s=(phase!=='end');
  var b=floor(222);
  b+='<line x1="20" y1="202" x2="72" y2="202" stroke="'+P.cardio+'" stroke-width="2" opacity="0.2" stroke-dasharray="8,4"/>';
  b+='<line x1="20" y1="196" x2="58" y2="196" stroke="'+P.cardio+'" stroke-width="1.5" opacity="0.12" stroke-dasharray="6,5"/>';
  if(s){ b+=seg(158,222,142,190,15,P.pants); b+=seg(142,190,162,163,16,P.pants); b+=seg(122,222,137,192,14,P.pantsd); b+=seg(137,192,120,167,15,P.pants); b+=seg(159,222,143,190,11,P.cardio); b+=seg(123,222,138,192,11,P.cardio); b+='<rect x="124" y="98" width="60" height="68" rx="10" fill="'+P.shirt+'" transform="rotate(-8,154,132)"/>'; b+='<rect x="127" y="101" width="54" height="28" rx="8" fill="'+P.shirtd+'" opacity="0.4" transform="rotate(-8,154,115)"/>'; b+=seg(127,133,107,108,11,P.skin); b+=seg(181,133,200,113,11,P.skin); b+='<rect x="147" y="88" width="13" height="12" rx="4" fill="'+P.skin+'" transform="rotate(-8,153,94)"/>'; b+=hd(154,71,17); b+='<ellipse cx="160" cy="224" rx="16" ry="6" fill="'+P.shoe+'"/>'; b+='<ellipse cx="120" cy="224" rx="14" ry="6" fill="'+P.shoe+'"/>'; }
  else { b+=seg(165,222,148,188,15,P.pants); b+=seg(148,188,168,162,16,P.pants); b+=seg(112,222,128,192,14,P.pantsd); b+=seg(128,192,112,166,15,P.pants); b+=seg(166,222,149,188,11,P.cardio); b+=seg(113,222,129,192,11,P.cardio); b+='<rect x="124" y="98" width="60" height="68" rx="10" fill="'+P.shirt+'" transform="rotate(-6,154,132)"/>'; b+='<rect x="127" y="101" width="54" height="28" rx="8" fill="'+P.shirtd+'" opacity="0.4" transform="rotate(-6,154,115)"/>'; b+=seg(126,131,108,115,11,P.skin); b+=seg(182,131,198,112,11,P.skin); b+='<rect x="147" y="88" width="13" height="12" rx="4" fill="'+P.skin+'" transform="rotate(-6,153,94)"/>'; b+=hd(153,71,17); b+='<ellipse cx="168" cy="224" rx="16" ry="6" fill="'+P.shoe+'"/>'; b+='<ellipse cx="110" cy="224" rx="14" ry="6" fill="'+P.shoe+'"/>'; }
  b+='<circle cx="55" cy="105" r="26" fill="none" stroke="'+P.cardio+'" stroke-width="2.5" opacity="0.7"/>';
  b+='<text x="55" y="100" font-family="system-ui,sans-serif" font-size="8" font-weight="800" fill="'+P.cardio+'" text-anchor="middle">CARDIO</text>';
  b+='<text x="55" y="115" font-family="system-ui,sans-serif" font-size="14" fill="'+P.hi+'" text-anchor="middle">🔥</text>';
  b+=lbl('COURSE / CARDIO','ENDURANCE · JAMBES · CARDIO',P.cardio);
  return wrap(id,b);
}

function jump(phase) {
  var id=uid(), up=(phase==='end');
  var b=floor(232);
  b+='<ellipse cx="128" cy="'+(up?120:234)+'" rx="16" ry="6" fill="'+P.shoe+'"/>'; b+='<ellipse cx="152" cy="'+(up?122:234)+'" rx="16" ry="6" fill="'+P.shoe+'"/>';
  if(up){ b+=seg(125,118,118,90,14,P.pants); b+=seg(155,120,162,88,14,P.pants); b+=seg(118,90,128,62,15,P.pants); b+=seg(162,88,152,60,15,P.pants); b+='<rect x="112" y="32" width="56" height="32" rx="8" fill="'+P.shirt+'"/>'; b+=seg(112,45,88,68,11,P.skin); b+=seg(168,45,192,68,11,P.skin); b+='<rect x="133" y="22" width="14" height="12" rx="4" fill="'+P.skin+'"/>'; b+=hd(140,5,16); b+='<ellipse cx="140" cy="240" rx="25" ry="5" fill="'+P.cardio+'" opacity="0.3"/>'; }
  else { b+=seg(126,232,118,200,14,P.pants); b+=seg(154,232,162,200,14,P.pants); b+=seg(118,200,124,168,15,P.pants); b+=seg(162,200,156,168,15,P.pants); b+='<rect x="110" y="138" width="60" height="32" rx="8" fill="'+P.shirt+'"/>'; b+=seg(112,152,92,172,11,P.skin); b+=seg(168,152,188,172,11,P.skin); b+='<rect x="133" y="128" width="14" height="12" rx="4" fill="'+P.skin+'"/>'; b+=hd(140,110,17); }
  b+='<ellipse cx="140" cy="'+(up?115:228)+'" rx="30" ry="12" fill="'+P.cardio+'" opacity="'+(up?'0.18':'0.28')+'"/>';
  b+=up?arrow_up(205,88):arrow_down(205,208);
  b+=lbl(up?'ENVOL':'RÉCEPTION','JAMBES · CARDIO · EXPLOSIVITÉ',P.cardio);
  return wrap(id,b);
}

function kb_swing(phase) {
  var id=uid(), up=(phase==='end');
  var b=floor(232);
  var hy=up?105:165;
  b+=seg(112,232,up?118:100,210,15,P.pants); b+=seg(168,232,up?162:180,210,15,P.pants);
  b+=seg(up?118:100,210,up?115:125,hy+60,16,P.pants); b+=seg(up?162:180,210,up?165:155,hy+60,16,P.pants);
  b+='<rect x="105" y="'+hy+'" width="70" height="65" rx="10" fill="'+P.shirt+'"/>';
  b+='<rect x="108" y="'+(hy+2)+'" width="64" height="26" rx="8" fill="'+P.shirtd+'" opacity="0.4"/>';
  b+='<rect x="108" y="'+(hy+2)+'" width="64" height="60" rx="8" fill="'+P.glute+'" opacity="'+(up?'0.3':'0.42')+'"/>';
  b+=seg(up?108:108,hy+55,up?80:95,up?85:185,12,P.skin);
  b+=seg(up?172:172,hy+55,up?200:185,up?85:185,12,P.skin);
  var kbx=up?140:140, kby=up?72:190;
  b+='<rect x="'+(kbx-14)+'" y="'+(kby-12)+'" width="28" height="22" rx="5" fill="#1a1a2e" stroke="'+P.arms+'" stroke-width="2"/>'; b+='<rect x="'+(kbx-8)+'" y="'+(kby-22)+'" width="16" height="14" rx="5" fill="none" stroke="'+P.arms+'" stroke-width="2"/>';
  b+='<ellipse cx="'+kbx+'" cy="'+kby+'" rx="11" ry="9" fill="#111" stroke="'+P.arms+'" stroke-width="1.5"/>';
  b+='<rect x="133" y="'+(hy-14)+'" width="14" height="12" rx="4" fill="'+P.skin+'"/>'; b+=hd(140,up?hy-34:hy-32,17);
  b+=up?arrow_up(215,70):arrow_down(215,155);
  b+=lbl(up?'BALANCÉ HAUT':'POSITION BAS','FESSIERS · DOS · ÉPAULES · CORE',P.glute);
  return wrap(id,b);
}

function stretch(phase) {
  var id=uid();
  var b='';
  b+=floor(230);
  b+=seg(112,228,106,195,14,P.pants); b+=seg(168,228,174,195,14,P.pants);
  b+=seg(106,195,100,162,15,P.pants); b+=seg(174,195,180,162,15,P.pants);
  b+='<ellipse cx="108" cy="230" rx="14" ry="5" fill="'+P.shoe+'"/>'; b+='<ellipse cx="172" cy="230" rx="14" ry="5" fill="'+P.shoe+'"/>';
  b+='<rect x="105" y="110" width="70" height="54" rx="10" fill="'+P.shirt+'"/>';
  b+='<rect x="108" y="112" width="64" height="22" rx="8" fill="'+P.shirtd+'" opacity="0.4"/>';
  b+='<rect x="108" y="112" width="64" height="50" rx="8" fill="'+P.act+'" opacity="0.18"/>';
  b+=seg(112,132,88,108,11,P.skin); b+=seg(168,132,192,88,11,P.skin);
  b+='<ellipse cx="192" cy="85" rx="10" ry="8" fill="'+P.skind+'" opacity="0.7"/>';
  b+='<rect x="133" y="100" width="14" height="12" rx="4" fill="'+P.skin+'"/>'; b+=hd(140,82,18);
  b+='<circle cx="55" cy="120" r="24" fill="none" stroke="'+P.act+'" stroke-width="2.5" opacity="0.6"/>';
  b+='<text x="55" y="115" font-family="system-ui,sans-serif" font-size="9" font-weight="700" fill="'+P.hi+'" text-anchor="middle">HOLD</text>';
  b+='<text x="55" y="130" font-family="system-ui,sans-serif" font-size="10" fill="'+P.act+'" text-anchor="middle">🧘</text>';
  b+=lbl('ÉTIREMENT','FLEXIBILITÉ · MOBILITÉ',P.act);
  return wrap(id,b);
}

function battle_ropes(phase) {
  var id=uid(), s=(phase!=='end');
  var b=floor(228);
  b+='<path d="M 20 215 Q 60 '+(s?190:205)+' 100 215 Q 140 '+(s?225:210)+' 180 215 Q 220 '+(s?200:220)+' 260 210" stroke="'+P.pantsd+'" stroke-width="6" fill="none" opacity="0.8"/>';
  b+='<path d="M 20 220 Q 60 '+(s?205:190)+' 100 220 Q 140 '+(s?210:225)+' 180 220 Q 220 '+(s?220:200)+' 260 215" stroke="'+P.pantsd+'" stroke-width="6" fill="none" opacity="0.8"/>';
  b+=standing({torsoColor:P.shoulder, intensity:0.3});
  b+=seg(112,165,80,185,11,P.skin); b+=seg(168,165,200,185,11,P.skin);
  b+='<circle cx="80" cy="186" r="7" fill="'+P.skind+'"/>'; b+='<circle cx="200" cy="186" r="7" fill="'+P.skind+'"/>';
  b+=lbl('BATTLE ROPES','CARDIO · ÉPAULES · BRAS',P.cardio);
  return wrap(id,b);
}

function farmer_walk(phase) {
  var id=uid();
  var b=floor(228);
  b+=standing({torsoColor:P.trap, intensity:0.28});
  b+=seg(112,175,95,220,11,P.skin); b+=seg(168,175,185,220,11,P.skin);
  b+='<rect x="78" y="215" width="20" height="28" rx="5" fill="#1a1a2e" stroke="'+P.trap+'" stroke-width="2"/>'; b+='<circle cx="88" cy="218" r="7" fill="#111" stroke="'+P.actd+'" stroke-width="1.5"/>';
  b+='<rect x="182" y="215" width="20" height="28" rx="5" fill="#1a1a2e" stroke="'+P.trap+'" stroke-width="2"/>'; b+='<circle cx="192" cy="218" r="7" fill="#111" stroke="'+P.actd+'" stroke-width="1.5"/>';
  b+=lbl('FARMER\'S WALK','TRAPÈZES · AVANT-BRAS · CORE',P.trap);
  return wrap(id,b);
}

function generic_muscle(muscle, phase) {
  var id=uid(), act=(phase==='end');
  var cols={'Pectoraux':P.chest,'Dos':P.back,'Quadriceps':P.legs,'Fessiers':P.glute,'Abdominaux':P.core,'Épaules':P.shoulder,'Biceps':P.arms,'Triceps':P.arms,'Cardio':P.cardio,'Ischio-jambiers':P.legs,'Mollets':P.calf,'Corps entier':P.hi,'Trapèzes':P.trap};
  var col=cols[muscle]||P.hi;
  var b=standing({torsoColor:col, intensity:act?0.42:0.18});
  b+=seg(112,165,90,190,11,P.skin); b+=seg(168,165,190,190,11,P.skin);
  b+='<circle cx="140" cy="155" r="'+(act?28:22)+'" fill="none" stroke="'+col+'" stroke-width="2" opacity="'+(act?'0.55':'0.28')+'"/>';
  b+='<circle cx="140" cy="155" r="'+(act?17:13)+'" fill="'+col+'" opacity="'+(act?'0.18':'0.08')+'"/>';
  b+=lbl(act?'CONTRACTION':'PRÊT',(muscle||'CORPS ENTIER').toUpperCase(),col);
  return wrap(id,b);
}

// ── IMAGE MAP — exercices avec vraies images ─────────────────────────
// Clé = nom exact de l'exercice, valeur = chemin du fichier image
var EXERCISE_IMAGES = {
  "Relevés de jambes lents": 'images/exercises/Relevé_de_jambes_machine.webp',
  "Russian twists": 'images/exercises/MB_Russian_twist.webp',
  "Tuck jumps": 'images/exercises/Tuck_Jump__saut_groupé_.webp',
  "Planche latérale jambe levée": 'images/exercises/Planche_latérale.webp',
  "Planche latérale (genoux)": 'images/exercises/Planche_latérale.webp',
  "RKC plank": 'images/exercises/Planche.webp',
  "Planche + lever de bras": 'images/exercises/Planche.webp',
  "Planche bras tendus alternés": 'images/exercises/Planche.webp',
  "Planche épaule-touch": 'images/exercises/Planche.webp',
  "Planche longue": 'images/exercises/Planche.webp',
  "Pont fessier": 'images/exercises/Glute_bridge_léger.webp',
  "Bird-dog": 'images/exercises/Bird_Dog.webp',   // v1428 (avant : Superman)
  "Crunchs": 'images/exercises/Crunch_classique.webp',
  "Planche dynamique": 'images/exercises/Planche.webp',
  "Squats sautés + maintien": 'images/exercises/Jump_squat.webp',
  "Burpees + tuck jump": 'images/exercises/Burpees.webp',
  "Pompes claquées": 'images/exercises/Pompes_explosives.webp',
  "Planche jacks": 'images/exercises/Planche.webp',
  "Rotation assise (Spine Twist)": 'images/exercises/Rotation_assise.webp',
  "Roulé en boule (Rolling Like a Ball)": 'images/exercises/Roule_en_boule.webp',
  "Criss-Cross": 'images/exercises/Criss_Cross_v2.webp',
  "Double Leg Stretch": 'images/exercises/Double_Leg_Stretch.webp',
  "Le Cygne (Swan)": 'images/exercises/Le_Cygne_Swan.webp',
  "Ciseaux (Scissors)": 'images/exercises/Ciseaux_Scissors.webp',
  "Chat-Vache (Cat-Cow)": 'images/exercises/Chat-vache.webp',
  "Pont sur une jambe": 'images/exercises/Pont_sur_une_jambe.webp',
  "Planche jambe levée (Leg Pull Front)": 'images/exercises/Planche.webp',
  // HIIT/Tabata : mouvements équivalents → image représentative existante.
  "Sprint sur place": 'images/exercises/Sprint_sur_place.webp',
  "Talons-fesses": 'images/exercises/High_knees.webp',
  "Étoile sautée": 'images/exercises/Jumping_jacks.webp',
  "Planche sauteuse": 'images/exercises/Planche.webp',
  "Fentes sautées": 'images/exercises/Fentes_sautees.webp',
  "Bear Crawl (marche de l'ours)": 'images/exercises/Bear_Crawl__marche_de_l_ours_.webp',
  "Farmer's Walk": 'images/exercises/Farmer_s_Walk.webp',
  "Jumping jacks d'échauffement": 'images/exercises/Jumping_jacks.webp',
  "Stair Climbing (montée d'escaliers)": 'images/exercises/Stair_Climbing__montée_d_escaliers_.webp',
  "World's Greatest Stretch": "images/exercises/World's_Greatest_Stretch.webp",
  'Single Leg Glute Bridge': 'images/exercises/Single_Leg_Glute_Bridge.webp',
  'Medicine Ball Slam rotatif': 'images/exercises/Medicine_Ball_Slam_rotatif.webp',
  'Wrist Curl barre (banc)': 'images/exercises/Wrist_Curl_barre__banc_.webp',
  'Élévations frontales câble': 'images/exercises/Élévations_frontales_câble.webp',
  'Élévations latérales câble': 'images/exercises/Élévations_latérales_câble.webp',
  'Tuck planche (tenue)': 'images/exercises/Tuck_planche__tenue_.webp',
  'Tuck planche avancée (tenue)': 'images/exercises/Tuck_planche_avancée__tenue_.webp',
  'Pallof Press': 'images/exercises/Pallof_Press.webp',
  'Pompes équilibre (mur)': 'images/exercises/Pompes_équilibre__mur_.webp',
  'Archer push-ups': 'images/exercises/Archer_push_ups.webp',
  'Pseudo-planche pompes': 'images/exercises/Pseudo_planche_pompes.webp',
  'Pseudo-planche push-up': 'images/exercises/Pseudo_planche_push_up.webp',
  'L-sit groupé (tenue)': 'images/exercises/L_sit_groupé__tenue_.webp',
  'L-sit groupé → tendu': 'images/exercises/L_sit_groupé___tendu.webp',
  'Handstand au mur (tenue)': 'images/exercises/Handstand_au_mur__tenue_.webp',
  'Handstand mains rapprochées (tenue)': 'images/exercises/Handstand_mains_rapprochées__tenue_.webp',
  'Équilibre contre le mur': 'images/exercises/Équilibre_contre_le_mur.webp',
  'Crow pose (corbeau)': 'images/exercises/Crow_pose__corbeau_.webp',
  'Roll-up': 'images/exercises/Roll_up.webp',
  'Single Leg Stretch': 'images/exercises/Single_Leg_Stretch.webp',
  'Cercles de jambe': 'images/exercises/Cercles_de_jambe.webp',
  'Side Kick': 'images/exercises/Side_Kick.webp',
  'Étirement de la colonne': 'images/exercises/Étirement_de_la_colonne.webp',
  'Pliés pulsés': 'images/exercises/Pliés_pulsés.webp',
  'Relevés (pointes)': 'images/exercises/Relevés__pointes_.webp',
  'Arabesque (leg lift)': 'images/exercises/Arabesque__leg_lift_.webp',
  'Fente curtsy pulsée': 'images/exercises/Fente_curtsy_pulsée.webp',
  'Bras de danseuse': 'images/exercises/Bras_de_danseuse.webp',
  'Tuck front lever (tenue)': 'images/exercises/Tuck_front_lever__tenue_.webp',
  'Front lever groupé': 'images/exercises/Front_lever_groupé.webp',
  'Back lever groupé': 'images/exercises/Back_lever_groupé.webp',
  'Drapeau — appui vertical': 'images/exercises/Drapeau___appui_vertical.webp',
  'Swimming': 'images/exercises/Swimming.webp',
  'La Scie (Saw)': 'images/exercises/La_Scie_Saw.webp',
  'Teaser': 'images/exercises/Teaser.webp',
  'Cuisses internes (adducteurs)': 'images/exercises/Cuisses_internes__adducteurs_.webp',
  'Pretzel (fessier)': 'images/exercises/Pretzel__fessier_.webp',
  'Le Cent': 'images/exercises/Le_Cent.webp',
  // ── Exercices de DISCIPLINES (boxe/course/calisthénie/pilates/barre/
  //    sérénité) : réutilisation d'images existantes par équivalence de
  //    mouvement. Les segments de fractionné (Effort/Récup/VMA) et les
  //    combos de boxe n'ont pas de visuel propre — on réutilise le geste
  //    de référence. (v556)
  '2e bloc tempo': 'images/exercises/Sprint_Intervals__fractionné_.webp',
  'Accélérations en fin de sortie': 'images/exercises/Sprint_Intervals__fractionné_.webp',
  'Bloc tempo modéré': 'images/exercises/Tapis_roulant_intervalles.webp',
  'Chaise pulsée': 'images/exercises/Chaise.webp',
  'Cohérence cardiaque': 'images/exercises/Respiration_profonde_v2.webp',
  'Combo 1-2-3 rapide': 'images/exercises/Jab___Cross___Crochet__1_2_3_.webp',
  'Combo 1-2-3-2': 'images/exercises/Jab___Cross___Crochet__1_2_3_.webp',
  'Combo 1-2-5-2': 'images/exercises/Jab___Cross___Crochet__1_2_3_.webp',
  'Contre après esquive': 'images/exercises/Esquives__slips_.webp',
  'Crochet – Uppercut – Crochet': 'images/exercises/Uppercuts.webp',
  'Curl nordique négatif': 'images/exercises/Nordic_hamstring_curl.webp',
  'Dips sur appuis': 'images/exercises/Dips_sur_banc.webp',
  'Double esquive + contre': 'images/exercises/Esquives__slips_.webp',
  'Doubles directs rapides': 'images/exercises/Jab___Cross__1_2_.webp',
  'Doubles jabs + cross': 'images/exercises/Jab___Cross__1_2_.webp',
  'Déplacements + combos': 'images/exercises/Déplacements__footwork_.webp',
  'Effort 1/8 (rapide)': 'images/exercises/Sprint_Intervals__fractionné_.webp',
  'Effort 2/8 (rapide)': 'images/exercises/Sprint_Intervals__fractionné_.webp',
  'Effort 3/8 (rapide)': 'images/exercises/Sprint_Intervals__fractionné_.webp',
  'Effort 4/8 (rapide)': 'images/exercises/Sprint_Intervals__fractionné_.webp',
  'Effort 5/8 (rapide)': 'images/exercises/Sprint_Intervals__fractionné_.webp',
  'Effort 6/8 (rapide)': 'images/exercises/Sprint_Intervals__fractionné_.webp',
  'Effort 7/8 (rapide)': 'images/exercises/Sprint_Intervals__fractionné_.webp',
  'Effort 8/8 (rapide)': 'images/exercises/Sprint_Intervals__fractionné_.webp',
  'Esquive + Jab-Cross': 'images/exercises/Esquives__slips_.webp',
  'Esquive + contre': 'images/exercises/Esquives__slips_.webp',
  'Fentes alternées': 'images/exercises/Fentes_marchées.webp',
  'Fentes avant alternées': 'images/exercises/Fentes_marchées.webp',
  'Fentes bulgares': 'images/exercises/Squat_bulgare.webp',
  'Finisher — 30 s de coups': 'images/exercises/Shadow_Boxing.webp',
  'Finisher — Burpee + 30 s de feu': 'images/exercises/Burpees.webp',
  'Finisher — Burpee + combo': 'images/exercises/Burpees.webp',
  'Finisher — Burpees boxe': 'images/exercises/Burpees.webp',
  'Finisher — Shadow rapide': 'images/exercises/Shadow_Boxing.webp',
  'Finisher — chaise au mur': 'images/exercises/Chaise.webp',
  'Footing endurance': 'images/exercises/Tapis_roulant_intervalles.webp',
  'Footing progressif': 'images/exercises/Tapis_roulant_intervalles.webp',
  'Gainage rotatif (Russian twist)': 'images/exercises/MB_Russian_twist.webp',
  'Installation': 'images/exercises/Respiration___centrage.webp',
  'Jab – Crochet (1-3)': 'images/exercises/Crochets_gauche_droite.webp',
  'Jab – Cross – Jab (1-2-1)': 'images/exercises/Jab___Cross__1_2_.webp',
  'Mollets debout': 'images/exercises/Calf_Raises_debout.webp',
  'Pistol squat négatif': 'images/exercises/Pistol_squat.webp',
  'Planche & tucks': 'images/exercises/Planche.webp',
  'Pompes inclinées': 'images/exercises/Pompes_genoux_lentes.webp',
  'Pont fessier (Bridge)': 'images/exercises/Glute_bridge_léger.webp',
  'Relevés de genoux suspendus': 'images/exercises/Parallel_Bar_Knee_Raises.webp',
  'Relevés de jambes': 'images/exercises/Relevé_de_jambes_machine.webp',
  'Respiration 4-7-8': 'images/exercises/Respiration_profonde_v2.webp',
  'Respiration carrée': 'images/exercises/Respiration_profonde_v2.webp',
  'Retour au calme': 'images/exercises/Marche_rapide__Power_Walk_.webp',
  'Récupération': 'images/exercises/Marche_rapide__Power_Walk_.webp',
  'Récupération 1/10': 'images/exercises/Marche_rapide__Power_Walk_.webp',
  'Récupération 1/8': 'images/exercises/Marche_rapide__Power_Walk_.webp',
  'Récupération 10/10': 'images/exercises/Marche_rapide__Power_Walk_.webp',
  'Récupération 2/10': 'images/exercises/Marche_rapide__Power_Walk_.webp',
  'Récupération 2/8': 'images/exercises/Marche_rapide__Power_Walk_.webp',
  'Récupération 3/10': 'images/exercises/Marche_rapide__Power_Walk_.webp',
  'Récupération 3/8': 'images/exercises/Marche_rapide__Power_Walk_.webp',
  'Récupération 4/10': 'images/exercises/Marche_rapide__Power_Walk_.webp',
  'Récupération 4/8': 'images/exercises/Marche_rapide__Power_Walk_.webp',
  'Récupération 5/10': 'images/exercises/Marche_rapide__Power_Walk_.webp',
  'Récupération 5/8': 'images/exercises/Marche_rapide__Power_Walk_.webp',
  'Récupération 6/10': 'images/exercises/Marche_rapide__Power_Walk_.webp',
  'Récupération 6/8': 'images/exercises/Marche_rapide__Power_Walk_.webp',
  'Récupération 7/10': 'images/exercises/Marche_rapide__Power_Walk_.webp',
  'Récupération 7/8': 'images/exercises/Marche_rapide__Power_Walk_.webp',
  'Récupération 8/10': 'images/exercises/Marche_rapide__Power_Walk_.webp',
  'Récupération 8/8': 'images/exercises/Marche_rapide__Power_Walk_.webp',
  'Récupération 9/10': 'images/exercises/Marche_rapide__Power_Walk_.webp',
  'Rétractions scapulaires': 'images/exercises/Face_Pull_câble.webp',
  'Scan corporel': 'images/exercises/Savasana.webp',
  'Sortie longue — endurance': 'images/exercises/Tapis_roulant_intervalles.webp',
  'Sprint de coups': 'images/exercises/Shadow_Boxing.webp',
  'Squats': 'images/exercises/Squat_classique.webp',
  'Squats sautés': 'images/exercises/Jump_squat.webp',
  'Tempo au seuil': 'images/exercises/Sprint_Intervals__fractionné_.webp',
  'Tractions assistées': 'images/exercises/Tirage_vertical_large.webp',
  'Tractions négatives': 'images/exercises/Tractions_supination.webp',
  'Tractions supination (chin-ups)': 'images/exercises/Tractions_supination.webp',
  'Triple crochet alterné': 'images/exercises/Crochets_gauche_droite.webp',
  'Uppercut – crochet en rafale': 'images/exercises/Uppercuts.webp',
  'VMA 1/10 (rapide)': 'images/exercises/Sprint_Intervals__fractionné_.webp',
  'VMA 10/10 (rapide)': 'images/exercises/Sprint_Intervals__fractionné_.webp',
  'VMA 2/10 (rapide)': 'images/exercises/Sprint_Intervals__fractionné_.webp',
  'VMA 3/10 (rapide)': 'images/exercises/Sprint_Intervals__fractionné_.webp',
  'VMA 4/10 (rapide)': 'images/exercises/Sprint_Intervals__fractionné_.webp',
  'VMA 5/10 (rapide)': 'images/exercises/Sprint_Intervals__fractionné_.webp',
  'VMA 6/10 (rapide)': 'images/exercises/Sprint_Intervals__fractionné_.webp',
  'VMA 7/10 (rapide)': 'images/exercises/Sprint_Intervals__fractionné_.webp',
  'VMA 8/10 (rapide)': 'images/exercises/Sprint_Intervals__fractionné_.webp',
  'VMA 9/10 (rapide)': 'images/exercises/Sprint_Intervals__fractionné_.webp',
  'Échauffement': 'images/exercises/Échauffement_articulaire.webp',
  'Échauffement & posture': 'images/exercises/Échauffement_articulaire.webp',
  'Échauffement articulaire & activation': 'images/exercises/Échauffement_articulaire.webp',
  'Échauffement complet': 'images/exercises/Échauffement_articulaire.webp',
  'Échauffement explosif': 'images/exercises/Échauffement___garde.webp',
  'Échauffement poignets & épaules': 'images/exercises/Rotations_poignets_v2.webp',
  'Échauffement — footing': 'images/exercises/Marche_rapide__Power_Walk_.webp',
  'Échauffement — footing + gammes': 'images/exercises/Montées_de_genoux_sur_place.webp',
  'Échauffement — footing lent': 'images/exercises/Marche_rapide__Power_Walk_.webp',
  'Échauffement — marche rapide': 'images/exercises/Marche_rapide__Power_Walk_.webp',
  'Squat Smith machine': 'images/exercises/Squat_Smith_machine.webp',
  'Marche rapide (Power Walk)': 'images/exercises/Marche_rapide__Power_Walk_.webp',
  'Nordic hamstring curl': 'images/exercises/Nordic_hamstring_curl.webp',
  'Single leg deadlift': 'images/exercises/Single_leg_deadlift.webp',
  'Monster walk': 'images/exercises/Monster_walk.webp',
  'Pullover machine': 'images/exercises/Pullover_machine.webp',
  'Rowing KB renegade': 'images/exercises/Rowing_KB_renegade.webp',
  'Rowing élastique': 'images/exercises/Rowing_élastique.webp',
  'Sled Pull (tirage traîneau)': 'images/exercises/Sled_Pull__tirage_traîneau_.webp',
  'Straight Arm Pushdown': 'images/exercises/Straight_Arm_Pushdown.webp',
  'Tirage poulie basse câble': 'images/exercises/Tirage_poulie_basse_câble.webp',
  'Tirage unilatéral câble': 'images/exercises/Tirage_unilatéral_câble.webp',
  'Medicine Ball Lunge with Rotation': 'images/exercises/Medicine_Ball_Lunge_with_Rotation.webp',
  'Rice Bucket Twists': 'images/exercises/Rice_Bucket_Twists.webp',
  'Swiss Ball Pass': 'images/exercises/Swiss_Ball_Pass.webp',
  'Squat barre haut': 'images/exercises/Squat_barre_haut.webp',
  'Squat barre bas': 'images/exercises/Squat_barre_bas.webp',
  'MB overhead squat': 'images/exercises/MB_overhead_squat.webp',
  'TRX rollout': 'images/exercises/TRX_rollout.webp',
  'TRX Y-fly': 'images/exercises/TRX_Y_fly.webp',
  'Turkish Get-Up': 'images/exercises/Turkish_Get_Up.webp',
  'Preacher Curl machine': 'images/exercises/Preacher_Curl_machine.webp',
  'Rotation obliques machine': 'images/exercises/Rotation_obliques_machine.webp',
  'Woodchop câble (bas→haut)': 'images/exercises/Woodchop_câble__bas_haut_.webp',
  'Woodchop câble (haut→bas)': 'images/exercises/Woodchop_câble__haut_bas_.webp',
  'TRX sprinter start': 'images/exercises/TRX_sprinter_start.webp',
  'Natation - Brasse': 'images/exercises/Natation___Brasse.webp',
  'Natation - Crawl': 'images/exercises/Natation___Crawl.webp',
  'Natation - Dos crawlé': 'images/exercises/Natation___Dos_crawlé.webp',
  'Pool Push-Up (pompe au bord)': 'images/exercises/Pool_Push_Up__pompe_au_bord_.webp',
  'Navette (Shuttle Run)': 'images/exercises/Navette__Shuttle_Run_.webp',
  'Rowing 500m': 'images/exercises/Rowing_500m.webp',
  'Sprint Intervals (fractionné)': 'images/exercises/Sprint_Intervals__fractionné_.webp',
  'Stair Climbing (montée d\'escaliers)': 'images/exercises/Stair_Climbing__montée_d_escaliers_.webp',
  'StairMaster escaliers': 'images/exercises/StairMaster_escaliers.webp',
  'Water Running Sprint': 'images/exercises/Water_Running_Sprint.webp',
  'Mollets debout machine': 'images/exercises/Mollets_debout_machine.webp',
  'Relevé de jambes machine': 'images/exercises/Relevé_de_jambes_machine.webp',
  'Shrug machine trapèzes': 'images/exercises/Shrug_machine_trapèzes.webp',
  'Shrugs en marche (Atlas Stones imitation)': 'images/exercises/Shrugs_en_marche__Atlas_Stones_imitation_.webp',
  'Windmill haltère': 'images/exercises/Windmill_haltère.webp',
  'Sled Push (poussée traîneau)': 'images/exercises/Sled_Push__poussée_traîneau_.webp',
  'Tire Flip (retourné de pneu)': 'images/exercises/Tire_Flip__retourné_de_pneu_.webp',
  'Overhead Tricep câble': 'images/exercises/Overhead_Tricep_câble.webp',
  'Tricep Machine dips': 'images/exercises/Tricep_Machine_dips.webp',
  'Tricep Pushdown corde': 'images/exercises/Tricep_Pushdown_corde.webp',
  'Respiration & centrage': 'images/exercises/Respiration___centrage.webp',
  'Squats au poids du corps': 'images/exercises/Squats_au_poids_du_corps.webp',
  'Échauffement articulaire': 'images/exercises/Échauffement_articulaire.webp',
  'Étirement ischio-jambiers': 'images/exercises/Étirement_ischio_jambiers.webp',
  'Étirement épaules / pectoraux': 'images/exercises/Étirement_épaules___pectoraux.webp',
  'Crochets gauche-droite': 'images/exercises/Crochets_gauche_droite.webp',
  'Déplacements (footwork)': 'images/exercises/Déplacements__footwork_.webp',
  'Esquives (slips)': 'images/exercises/Esquives__slips_.webp',
  'Jab – Cross (1-2)': 'images/exercises/Jab___Cross__1_2_.webp',
  'Jab – Cross – Crochet (1-2-3)': 'images/exercises/Jab___Cross___Crochet__1_2_3_.webp',
  'Shadow Boxing': 'images/exercises/Shadow_Boxing.webp',
  'Uppercuts': 'images/exercises/Uppercuts.webp',
  'Échauffement & garde': 'images/exercises/Échauffement___garde.webp',
  'Tricep Pushdown câble': 'images/exercises/Tricep_Pushdown_câble.webp',
  'Wall sit': 'images/exercises/Wall_sit.webp',
  'MB plank drag': 'images/exercises/MB_plank_drag.webp',
  'MB rainbow slam': 'images/exercises/MB_rainbow_slam.webp',
  'MB woodchop': 'images/exercises/MB_woodchop.webp',
  'Medicine Ball Burpee': 'images/exercises/Medicine_Ball_Burpee.webp',
  'Pike push-ups': 'images/exercises/Pike_push_up.webp',
  'Pike push-up surélevée': 'images/exercises/Pike_push_up.webp',
  'Hollow hold': 'images/exercises/Hollow_hold.webp',
    // 🖼️ « Hollow hold long » (discipline core) réutilise l'image du
    // Hollow hold : c'est la MÊME position, seule la durée change.
    'Hollow hold long': 'images/exercises/Hollow_hold.webp',
  'Parallel Bar Knee Raises': 'images/exercises/Parallel_Bar_Knee_Raises.webp',
  'Squat classique': 'images/exercises/Squat_classique.webp',
  'Squat KB sumo': 'images/exercises/Squat_KB_sumo.webp',
  'Squat sumo': 'images/exercises/Squat_sumo.webp',
  'Squat élastique': 'images/exercises/Squat_élastique.webp',
  'Man maker': 'images/exercises/Man_maker.webp',
  'Side Crunch au sol': 'images/exercises/Side_Crunch_au_sol.webp',
  'V-ups': 'images/exercises/V_ups.webp',
  'Muscle-Up': 'images/exercises/Muscle_Up.webp',
  'Pike push-up': 'images/exercises/Pike_push_up.webp',
  'Sprawl': 'images/exercises/Sprawl.webp',
  'Overhead press élastique': 'images/exercises/Overhead_press_élastique.webp',
  'Rear Delt machine': 'images/exercises/Rear_Delt_machine.webp',
  'Shoulder Press machine': 'images/exercises/Shoulder_Press_machine.webp',
  'Shoulder Press Smith machine': 'images/exercises/Shoulder_Press_Smith_machine.webp',
  'Élévations Y': 'images/exercises/Élévations_Y.webp',
  'Squat bulgare': 'images/exercises/Squat_bulgare.webp',
  'Sissy Squat': 'images/exercises/Sissy_Squat.webp',
  'MB burpee': 'images/exercises/MB_burpee.webp',
  'MB chest pass': 'images/exercises/MB_chest_pass.webp',
  'MB lunge with rotation': 'images/exercises/MB_lunge_with_rotation.webp',
  'Sandbag Carry (portage sac de sable)': 'images/exercises/Sandbag_Carry__portage_sac_de_sable_.webp',
  'Tuck Jump (saut groupé)': 'images/exercises/Tuck_Jump__saut_groupé_.webp',
  // ── Échauffements créés DANS app.js (3e liste, ~L1877-1945 : Phase 1/2/3
  //    cardio-mobilité-activation). Noms propres à ce code, absents de la base
  //    d'exercices → images par équivalence (v547).
  'Cercles bras': 'images/exercises/Cercles_de_bras.webp',
  'Mouvements explosifs légers': 'images/exercises/Jump_squat.webp',
  'Pompes genoux': 'images/exercises/Pompes_genoux_lentes.webp',
  'Montées de genoux légères': 'images/exercises/Montées_de_genoux_sur_place.webp',
  'Jumping jacks d\'échauffement': 'images/exercises/Jumping_jacks.webp',
  'Squats légers': 'images/exercises/Squats_poids_corps_légers.webp',
  'Marche sur place active': 'images/exercises/Marche_sur_place_active.webp',
  'Flexions genoux': 'images/exercises/Squats_poids_corps_légers.webp',
  'Talons-fesses légers': 'images/exercises/Montées_de_genoux_sur_place.webp',
  'Pas chassés latéraux': 'images/exercises/Balancements_de_hanche_latéraux.webp',
  'Cercles de chevilles': 'images/exercises/Cercles_chevilles.webp',
  'Cercles de poignets et coudes': 'images/exercises/Rotations_poignets_v2.webp',
  'Rotations hanches': 'images/exercises/Cercles_hanche.webp',
  'Balancements de jambe': 'images/exercises/Balancements_jambe_arrière.webp',
  'Fentes marchées dynamiques': 'images/exercises/Fentes_marchées.webp',
  'Étirements dynamiques bras croisés': 'images/exercises/Bras_croisés_poitrine.webp',
  'Activation fessiers (clamshell)': 'images/exercises/Glute_bridge_léger.webp',
  'Abductions de hanche (préhab)': 'images/exercises/Balancements_de_hanche_latéraux.webp',
  'Mobilité hanches & épaules (préhab)': 'images/exercises/Mobilité_hanches_90_90.webp',
  'Tapis roulant marche rapide': 'images/exercises/Tapis_roulant_intervalles.webp',
  // ── Échauffements GÉNÉRÉS (WARMUP_EXERCISES d'app.js) — noms propres à
  //    cette liste, absents de la base d'exercices → images par équivalence (v544)
  'Rotations bras': 'images/exercises/Cercles_de_bras.webp',
  'Rotations épaules': 'images/exercises/Moulinets_bras.webp',
  'Pompes inclinées légères': 'images/exercises/Pompes_genoux_lentes.webp',
  'Étirement pectoral dynamique': 'images/exercises/Ouvertures_dynamiques_pectoraux.webp',
  'Tractions à vide / Cat-Cow': 'images/exercises/Chat_dos_rond.webp',
  'Bird Dog': 'images/exercises/Bird_Dog.webp',   // v1428 (avant : Superman)
  'Y-T-W au sol': 'images/exercises/Superman.webp',
  'Élévations latérales sans poids': 'images/exercises/Élévations_latérales.webp',
  'Biceps curl à vide': 'images/exercises/Curl_biceps_haltères.webp',
  'Triceps stretch': 'images/exercises/Étirement_triceps.webp',
  'Extensions triceps à vide': 'images/exercises/Étirement_triceps.webp',
  'Squats à vide': 'images/exercises/Squats_poids_corps_légers.webp',
  'Squats à vide larges': 'images/exercises/Squats_poids_corps_légers.webp',
  'Étirement quadri dynamique': 'images/exercises/Étirement_quadriceps_debout.webp',
  'Clamshells': 'images/exercises/Glute_bridge_léger.webp',
  'Soulevés de terre à vide': 'images/exercises/Good_morning_léger.webp',
  'Étirement ischio dynamique': 'images/exercises/Étirement_ischio_debout.webp',
  'Good Mornings à vide': 'images/exercises/Good_morning_léger.webp',
  'Élévations sur la pointe': 'images/exercises/Calf_Raises_debout.webp',
  'Plank 30 sec': 'images/exercises/Planche.webp',
  'Side Plank 20 sec': 'images/exercises/Planche_latérale.webp',
  'Marche rapide / vélo': 'images/exercises/Marche_sur_place.webp',
  'Mouvements articulaires': 'images/exercises/Rotations_de_cou.webp',
  // ── Alias de réutilisation (disciplines + variantes, v533) ──
  'Pompes': 'images/exercises/Pompes_classiques_v2.webp',
  'Planche (gainage)': 'images/exercises/Planche.webp',
  'Superman (extensions dorsales)': 'images/exercises/Superman.webp',
  'Dips entre deux appuis': 'images/exercises/Dips_sur_banc.webp',
  'Rotation thoracique': 'images/exercises/Rotations_thoraciques_v2.webp',
  'Traction sur barre fixe': 'images/exercises/Traction_sur_barre_fixe.webp',
  'Seated Calf Raises': 'images/exercises/Calf_raise_machine_assise.webp',
  'Presse à jambes horizontale': 'images/exercises/Leg_Press.webp',
  'Squat avant barre': 'images/exercises/Front_Squat.webp',
  'Russian twist': 'images/exercises/MB_Russian_twist.webp',
  'Russian Twist lesté': 'images/exercises/MB_Russian_twist.webp',
  'Romanian deadlift': 'images/exercises/Romanian_deadlift.webp',
  'Romanian Deadlift barre': 'images/exercises/Romanian_Deadlift_barre.webp',
  'Stiff Leg Deadlift': 'images/exercises/Stiff_Leg_Deadlift.webp',
  'Seated Row machine': 'images/exercises/Low_Cable_Row.webp',
  'Row machine Hammer Strength': 'images/exercises/Low_Cable_Row.webp',
  'T-Bar Row machine': 'images/exercises/Barbell_Row.webp',
  'Tirage dos poulie haute': 'images/exercises/Tirage_vertical_large.webp',
  'Tirage poitrine câble haut': 'images/exercises/Tirage_vertical_large.webp',
  'Tirage poulie haute face': 'images/exercises/Tirage_vertical_large.webp',
  'Tirage nuque poulie haute': 'images/exercises/Tirage_nuque_prise_large.webp',
  'Upright Row câble': 'images/exercises/Upright_Row_haltères.webp',
  'Tirage menton': 'images/exercises/Upright_Row_haltères.webp',
  // ── Nouveaux visuels (10 exercices, style Awakened) ──
  'Dips sur banc': 'images/exercises/Dips_sur_banc.webp',
  'Devil Press': 'images/exercises/Devil_Press.webp',
  'Curl pupitre': 'images/exercises/Curl_pupitre.webp',
  'Curl 21s': 'images/exercises/Curl_21s.webp',
  'Crunch oblique': 'images/exercises/Crunch_oblique.webp',
  'Crunch abdominaux machine': 'images/exercises/Crunch_abdominaux_machine.webp',
  'Clean and press': 'images/exercises/Clean_and_press.webp',
  'Calf raise machine assise': 'images/exercises/Calf_raise_machine_assise.webp',
  'Dips sur barres parallèles': 'images/exercises/Dips_sur_barres_parallèles.webp',
  // ── 2e lot (10 exercices) ──
  'Extension triceps machine': 'images/exercises/Extension_triceps_machine.webp',
  'Extension poulie haute': 'images/exercises/Extension_poulie_haute.webp',
  'Dragon Flag latéral': 'images/exercises/Dragon_Flag_latéral.webp',
  'Donkey Kicks': 'images/exercises/Donkey_Kicks.webp',
  'Donkey Calf Raises': 'images/exercises/Donkey_Calf_Raises.webp',
  'Fire hydrant': 'images/exercises/Fire_hydrant.webp',
  'Fentes KB overhead': 'images/exercises/Fentes_KB_overhead.webp',
  'Farmer Walk on Toes': 'images/exercises/Farmer_Walk_on_Toes.webp',
  'Face Pull câble': 'images/exercises/Face_Pull_câble.webp',
  // ── 3e lot (10 exercices) ──
  'Hyperextension machine': 'images/exercises/Hyperextension_machine.webp',
  'Hip thrust machine': 'images/exercises/Hip_thrust_machine.webp',
  'Hip thrust': 'images/exercises/Hip_thrust.webp',
  'Hip Thrust Smith machine': 'images/exercises/Hip_Thrust_Smith_machine.webp',
  'Hip Abduction machine': 'images/exercises/Hip_Abduction_machine.webp',
  'Halo KB': 'images/exercises/Halo_KB.webp',
  'Hack squat barre': 'images/exercises/Hack_squat_barre.webp',
  'Hack Squat': 'images/exercises/Hack_Squat.webp',
  'Glute machine abduction': 'images/exercises/Glute_machine_abduction.webp',
  'Glute Kickback machine': 'images/exercises/Glute_Kickback_machine.webp',
  // ── 4e lot (10 exercices) ──
  'Lateral walk élastique': 'images/exercises/Lateral_walk_élastique.webp',
  'Lateral Raise cable': 'images/exercises/Lateral_Raise_cable.webp',
  'Kickback fessiers élastique': 'images/exercises/Kickback_fessiers_élastique.webp',
  'Kickback fessiers câble': 'images/exercises/Kickback_fessiers_câble.webp',
  'KB windmill': 'images/exercises/KB_windmill.webp',
  'KB snatch': 'images/exercises/KB_snatch.webp',
  'KB clean': 'images/exercises/KB_clean.webp',
  'Incline Shrug (banc incliné)': 'images/exercises/Incline_Shrug__banc_incliné_.webp',
  // ── 5e lot (10 exercices) ──
  'MB Russian twist': 'images/exercises/MB_Russian_twist.webp',
  'Lunges Smith machine': 'images/exercises/Lunges_Smith_machine.webp',
  'Low Cable Row': 'images/exercises/Low_Cable_Row.webp',
  'Log Carry (portage de bûche)': 'images/exercises/Log_Carry__portage_de_bûche_.webp',
  'Leg Press 45°': 'images/exercises/Leg_Press_45_.webp',
  'Leg Press': 'images/exercises/Leg_Press.webp',
  'Leg Extension': 'images/exercises/Leg_Extension.webp',
  'Leg Curl couché': 'images/exercises/Leg_Curl_couché.webp',
  'Leg Curl assis': 'images/exercises/Leg_Curl_assis.webp',
  'Leg Curl Machine': 'images/exercises/Leg_Curl_Machine.webp',
  // ── 6e lot (10 exercices) ──
  'Calf Raises une jambe': 'images/exercises/Calf_Raises_une_jambe.webp',
  'Calf Raises debout': 'images/exercises/Calf_Raises_debout.webp',
  'Cable Squat': 'images/exercises/Cable_Squat.webp',
  'Cable Shrug': 'images/exercises/Cable_Shrug.webp',
  'Broad Jump (saut en longueur)': 'images/exercises/Broad_Jump__saut_en_longueur_.webp',
  'Box Jump sur banc/muret': 'images/exercises/Box_Jump_sur_banc_muret.webp',
  'Bounding (bondissements)': 'images/exercises/Bounding__bondissements_.webp',
  'Bear Crawl (marche de l\'ours)': 'images/exercises/Bear_Crawl__marche_de_l_ours_.webp',
  'Atlas Stone Lift (levée de pierre)': 'images/exercises/Atlas_Stone_Lift__levée_de_pierre_.webp',
  'Calf Stretch & Raise': 'images/exercises/Calf_Stretch___Raise.webp',
  // ── Alias visuels : variantes partageant l'image d'un exercice identique à l'écran ──
  'Planche latérale + rotation': 'images/exercises/Planche_latérale_avec_rotation.webp',
  'Mountain climbers rapides': 'images/exercises/Mountain_climbers.webp',
  'Mountain climbers lents': 'images/exercises/Mountain_climbers.webp',
  'Montées sur banc (step-up)': 'images/exercises/Step-Up_sur_banc.webp',
  'Pompes archer (assistées)': 'images/exercises/Pompes_archer.webp',
  'Pistol squat assisté': 'images/exercises/Pistol_squat.webp',
  'Kettlebell Swing extérieur': 'images/exercises/Kettlebell_Swing_extérieur.webp',
  'Swiss Ball Pike': 'images/exercises/Swiss_Ball_Pike.webp',
  'Curl sur banc incliné': 'images/exercises/Curl_sur_banc_incliné.webp',
  'Incline Bench Press': 'images/exercises/Incline_Bench_Press.webp',
  'Planche latérale': 'images/exercises/Planche_latérale.webp',
  'Medicine Ball V-Up': 'images/exercises/Medicine_Ball_V-Up.webp',
  'Finisher — pompes lentes': 'images/exercises/Finisher_pompes_lentes.webp',
  'Finisher — suspension active': 'images/exercises/Finisher_suspension_active.webp',
  'Hollow rocks': 'images/exercises/Hollow_rocks.webp',
  'Finisher — planche maximale': 'images/exercises/Finisher_planche_maximale.webp',
  'Finisher — planche': 'images/exercises/Finisher_planche.webp',
  'Curl barre': 'images/exercises/Curl_barre.webp',
  'Cable biceps curl': 'images/exercises/Cable_biceps_curl.webp',
  'Wrist Roller': 'images/exercises/Wrist_Roller.webp',
  'Wrist Curl haltères': 'images/exercises/Wrist_Curl_haltères.webp',
  'Finisher — gainage actif': 'images/exercises/Finisher_gainage_actif.webp',
  'Leg raises': 'images/exercises/Leg_raises.webp',
  'L-Sit Hold': 'images/exercises/L-Sit_Hold.webp',
  'Curl câble barre droite': 'images/exercises/Curl_câble_barre_droite.webp',
  'Curl biceps haltères': 'images/exercises/Curl_biceps_haltères.webp',
  'Randonnée (Hiking)':            'images/exercises/Randonnée_Hiking.webp',
  'Skater jumps':                  'images/exercises/Skater_jumps.webp',
  'Tapis roulant intervalles':     'images/exercises/Tapis_roulant_intervalles.webp',
  'Jump Rope Calf Focus':          'images/exercises/Jump_Rope_Calf_Focus.webp',
  'Mollets presse à jambes':       'images/exercises/Mollets_presse_à_jambes.webp',
  'Sauts mollets':                 'images/exercises/Sauts_mollets.webp',
  'Développé incliné barre':       'images/exercises/Développé_incliné_barre.webp',
  'Développé décliné barre':       'images/exercises/Développé_décliné_barre.webp',
  'TRX pistol squat':              'images/exercises/TRX_pistol_squat.webp',
  'Sandbag Clean & Press':         'images/exercises/Sandbag_Clean_Press.webp',
  'Élévations frontales':          'images/exercises/Élévations_frontales.webp',
  'Presse épaules unilatérale':    'images/exercises/Presse_épaules_unilatérale.webp',
  'Overhead Press barre':          'images/exercises/Overhead_Press_barre.webp',
  'Handstand push-ups':            'images/exercises/Handstand_push-ups.webp',
  'Développé Arnold':              'images/exercises/Développé_Arnold.webp',
  'Overhead Extension barre':      'images/exercises/Overhead_Extension_barre.webp',
  'Élévations latérales':          'images/exercises/Élévations_latérales.webp',
  'Kickback haltère':              'images/exercises/Kickback_haltère.webp',
  'Close-grip Bench Press':        'images/exercises/Close-Grip_Bench_Press.webp',
  'Upright Row haltères':          'images/exercises/Upright_Row_haltères.webp',
  'Tirage nuque prise large':      'images/exercises/Tirage_nuque_prise_large.webp',
  'Snatch Grip Shrug':             'images/exercises/Snatch_Grip_Shrug.webp',
  'Shrugs barre':                  'images/exercises/Shrugs_barre.webp',
  'Shrugs haltères':               'images/exercises/Shrugs_haltères.webp',
  'Extensions nuque haltère':      'images/exercises/Extensions_nuque_haltère.webp',
  'Fente basse (ouverture hanches)':'images/exercises/Fente_basse_ouverture_hanches.webp',
  'Kickback triceps câble':        'images/exercises/Kickback_triceps_câble.webp',
  'Crunch classique':              'images/exercises/Crunch_classique.webp',
  'Thruster':                      'images/exercises/Thruster.webp',
  'Kettlebell High Pull':          'images/exercises/Kettlebell_High_Pull.webp',
  'Rameur (rowing machine)':       'images/exercises/Rameur_Rowing_Machine.webp',
  'Front Squat':                   'images/exercises/Front_Squat.webp',
  'Fentes marchées barre':         'images/exercises/Fentes_marchées_barre.webp',
  'Fentes marchées':               'images/exercises/Fentes_marchées.webp',
  'Push Press':                    'images/exercises/Push_Press.webp',
  'Dips triceps':                  'images/exercises/Dips_Triceps.webp',
  'Rack Pull (demi-soulevé)':      'images/exercises/Rack_Pull_demi-soulevé.webp',
  'Glute Ham Raise':                'images/exercises/Glute_Ham_Raise.webp',
  'Sumo Deadlift':                  'images/exercises/Sumo_Deadlift.webp',
  'Step-ups':                       'images/exercises/Step-ups.webp',
  'Step-Up sur banc':               'images/exercises/Step-Up_sur_banc.webp',
  'Power Clean':                    'images/exercises/Power_Clean.webp',
  'TRX Chest Press':                'images/exercises/TRX_Chest_Press.webp',
  'Medicine Ball Chest Pass':       'images/exercises/Medicine_Ball_Chest_Pass.webp',
  'Planche latérale avec rotation': 'images/exercises/Planche_latérale_avec_rotation.webp',
  'Pec Deck (Butterfly)':           'images/exercises/Pec_Deck_Butterfly.webp',
  'Kettlebell swing':               'images/exercises/Kettlebell_swing.webp',
  'Pont / roue':                    'images/exercises/Pont_roue.webp',
  'Planche → chaturanga':           'images/exercises/Planche_chaturanga.webp',
  'Planche latérale yoga':          'images/exercises/Planche_latérale_yoga.webp',
  'Pince debout':                   'images/exercises/Pince_debout.webp',
  'Guerrier 3':                     'images/exercises/Guerrier_3.webp',
  'Guerrier':                       'images/exercises/Guerrier.webp',
  'Demi-lune':                      'images/exercises/Demi-lune.webp',
  'Chien tête en bas':              'images/exercises/Chien_tête_en_bas.webp',
  'Chaise tournée':                 'images/exercises/Chaise_tournée.webp',
  'Chaise':                         'images/exercises/Chaise.webp',
  'Posture du corbeau':             'images/exercises/Posture_du_corbeau.webp',
  "Posture de l'arbre":             'images/exercises/Posture_de_larbre.webp',
  'Guerrier 2 + triangle':          'images/exercises/Guerrier_2_triangle.webp',
  'Savasana':                       'images/exercises/Savasana.webp',
  'Respiration':                    'images/exercises/Respiration.webp',
  'Salutation dynamique':           'images/exercises/Salutation_dynamique.webp',
  'Salutation avancée':             'images/exercises/Salutation_avancée.webp',
  'Salutation au soleil B':         'images/exercises/Salutation_au_soleil_B.webp',
  'Salutation au soleil':           'images/exercises/Salutation_au_soleil.webp',
  'Posture du danseur':             'images/exercises/Posture_du_danseur.webp',
  'Plate Pinch':                    'images/exercises/Plate_Pinch.webp',
  'Reverse Curl barre':             'images/exercises/Reverse_Curl_barre.webp',
  'Reverse Wrist Curl':             'images/exercises/Reverse_Wrist_Curl.webp',
  'Planche':                        'images/exercises/Planche.webp',
  'Mountain climbers':              'images/exercises/Mountain_climbers.webp',
  'Decline Sit-up':                 'images/exercises/Decline_Sit-up.webp',
  'Good Morning':                   'images/exercises/Good_Morning.webp',
  'Fentes arrière':                 'images/exercises/Fentes_arrière.webp',
  'Planche latérale dynamique':     'images/exercises/Planche_latérale_dynamique.webp',
  'Elliptique entraînement':        'images/exercises/Elliptique_entraînement.webp',
  'High knees':                     'images/exercises/High_knees.webp',
  'Hill Sprints (sprints en côte)': 'images/exercises/Hill_Sprints__sprints_en_côte_.webp',
  'Cable Wrist Curl':               'images/exercises/Cable_Wrist_Curl.webp',
  'Hip Adduction machine':          'images/exercises/Hip_Adduction_machine.webp',
  'Curl Marteau':                   'images/exercises/Curl_Marteau.webp',
  'Dead Hang (suspension)':         'images/exercises/Dead_Hang__suspension_.webp',
  "Farmer's Walk":                  "images/exercises/Farmer_s_Walk.webp",
  'Barbell Row prise large':        'images/exercises/Barbell_Row_prise_large.webp',  // partagée
  'Glute Bridge':                   'images/exercises/Glute_bridge_léger.webp',  // partagée
  'Rowing Sprint':                 'images/exercises/Rowing_sprint.webp',
  'Curl incliné':                  'images/exercises/Curl_incliné.webp',
  'Curl câble unilatéral':         'images/exercises/Curl_câble_unilatéral.webp',
  'Étirement ischio assis':        'images/exercises/Étirement_ischio_assis.webp',
  'Étirement ischio debout':       'images/exercises/Étirement_ischio_debout.webp',
  'Ab Wheel Knee Rollout':         'images/exercises/Ab_Wheel_Knee_Rollout.webp',
  'Ab Wheel Rollout':              'images/exercises/Ab_Wheel_Rollout.webp',
  'Abduction machine (fessiers)':  'images/exercises/Abduction_machine__fessiers_.webp',
  'Adduction machine (intérieur)': 'images/exercises/Adduction_machine__intérieur_.webp',
  'Balancements de hanche latéraux': 'images/exercises/Balancements_de_hanche_latéraux.webp',
  'Balancements jambe arrière':    'images/exercises/Balancements_jambe_arrière.webp',
  'Ball back extension':           'images/exercises/Ball_back_extension.webp',
  'Ball chest press':              'images/exercises/Ball_chest_press.webp',
  'Ball crunch':                   'images/exercises/Ball_crunch.webp',
  'Ball hamstring curl':           'images/exercises/Ball_hamstring_curl.webp',
  'Ball leg raise':                'images/exercises/Ball_leg_raise.webp',
  'Ball pike':                     'images/exercises/Ball_Pike.webp',
  'Ball Russian twist':            'images/exercises/Ball_Russian_twist.webp',
  'Ball planche':                  'images/exercises/Ball_planche.webp',
  'Ball push-up':                  'images/exercises/Ball_push_up.webp',
  'Ball wall squat':               'images/exercises/Ball_wall_squat.webp',
  'Band Chest Press':              'images/exercises/Band_Chest_Press.webp',
  'Band Face Pull':                'images/exercises/Band_Face_Pull.webp',
  'Band Pull Apart':               'images/exercises/Band_Pull_Apart.webp',
  'Banded Deadlift':               'images/exercises/Banded_Deadlift.webp',
  'Banded Glute Bridge':           'images/exercises/Banded_Glute_Bridge.webp',
  'Banded Squats':                 'images/exercises/Banded_Squats.webp',
  'Barbell Row':                   'images/exercises/Barbell_Row.webp',
  'Battle ropes gym':              'images/exercises/Battle_ropes_gym.webp',
  'Bear crawl':                    'images/exercises/Bear_crawl.webp',
  'Bench Press':                   'images/exercises/Bench_Press.webp',
  'Bench Press Smith machine':     'images/exercises/Bench_Press_Smith_machine.webp',
  'Bench Step-up':                 'images/exercises/Bench_Step_up.webp',
  'Bent-over row prise large':     'images/exercises/Bent-over_row_prise_large.webp',
  'Bicep Curl machine':            'images/exercises/Biceps_curl_machine.webp',
  'Curl élastique':         'images/exercises/Biceps_curl_élastique.webp',
  'Bicycle crunch':                'images/exercises/Bicycle_crunch.webp',
  'Box Jump - Emphasis Mollets':   'images/exercises/Box_Jump_Emphasis_Mollets.webp',
  'Box jumps':                     'images/exercises/Box_jumps.webp',
  'Bras croisés poitrine':         'images/exercises/Bras_croisés_poitrine.webp',
  'Burpees':                       'images/exercises/Burpees.webp',
  'Burpees légers':                'images/exercises/Burpees_légers.webp',
  'Cable Crossover':               'images/exercises/Cable_Crossover.webp',
  'Cable Crunch':                  'images/exercises/Cable_Crunch.webp',
  'Cable Crunch à genoux':         'images/exercises/Cable_Crunch_a_genoux.webp',
  'Cable Fly':                     'images/exercises/Cable_Fly.webp',
  'Cable Fly bas vers haut':       'images/exercises/Cable_Fly_bas_vers_haut.webp',
  'Cable Fly haut vers bas':       'images/exercises/Cable_Fly_haut_vers_bas.webp',
  'Cable Front Raise':             'images/exercises/Cable_Front_Raise.webp',
  'Cable Hammer Curl':             'images/exercises/Cable_Hammer_Curl.webp',
  'Cable Kickbacks':               'images/exercises/Cable_Kickbacks.webp',
  'Cable Pull Through':            'images/exercises/Cable_Pull_Through.webp',
  'Cable Romanian Deadlift':       'images/exercises/Cable_Romanian_Deadlift.webp',
  'Cat-Cow':                       'images/exercises/Chat-vache.webp',
  'Chat-dos rond':                 'images/exercises/Chat_dos_rond.webp',
  'Chat-vache':                    'images/exercises/Chat-vache.webp',
  'Chat-vache (mobilité dos)':     'images/exercises/Chat-vache.webp',
  'Jambes contre le mur':          'images/exercises/Jambes_contre_le_mur.webp',
  'Papillon':                      'images/exercises/Papillon.webp',
  'Pince assise':                  'images/exercises/Pince_assise.webp',
  'Pont doux':                     'images/exercises/Pont_doux.webp',
  'Étirement cou & épaules':       'images/exercises/Étirement_cou_épaules.webp',
  "Posture de l'enfant":           'images/exercises/Posture_enfant_v2.webp',
  'Torsion allongée':              'images/exercises/Torsion_spinale_allongée_v2.webp',
  'Fente des hanches':             'images/exercises/Fente_basse_étirement.webp',
  'Posture du cobra':              'images/exercises/Cobra.webp',
  'Cobra':                         'images/exercises/Cobra.webp',
  'Chest press incliné câble':       'images/exercises/Chest_press_incliné_câble.webp',
  'Chest Press machine':             'images/exercises/Chest_Press_machine.webp',
  'Decline Chest Press machine':     'images/exercises/Chest_Press_machine.webp',
  'Développé incliné machine':       'images/exercises/Chest_Press_machine.webp',
  'Overhead squat':                  'images/exercises/Overhead_squat.webp',
  'Vélo stationnaire':               'images/exercises/Vélo_stationnaire.webp',
  'Jump Rope HIIT':                  'images/exercises/Jump_Rope_Calf_Focus.webp',
  'Jump Rope Double Under':          'images/exercises/Jump_Rope_Calf_Focus.webp',
  'Soulevé de terre':                'images/exercises/Soulevé_de_terre.webp',
  'Curl Zottman':                    'images/exercises/Curl_Zottman.webp',
  'Curl alternés':                   'images/exercises/Curl_alternés.webp',
  'Sledgehammer sur pneu':           'images/exercises/Sledgehammer_sur_pneu.webp',
  'Oiseau inversé':                  'images/exercises/Oiseau_inversé.webp',
  'Pistol squat':                    'images/exercises/Pistol_squat.webp',
  'Escalade / Grimper':              'images/exercises/Escalade_Grimper.webp',
  'TRX Atomic Push-up':              'images/exercises/TRX_Atomic_Push-up.webp',
  'Développé couché barre':          'images/exercises/Développé_couché_barre.webp',
  'Jump squat':                      'images/exercises/Jump_squat.webp',
  'Face Pull (trapèzes)':            'images/exercises/Face_Pull_trapèzes.webp',
  'Extensions couché barre':         'images/exercises/Extensions_couché_barre.webp',
  'Développé militaire haltères':    'images/exercises/Développé_militaire_haltères.webp',
  'TRX planche':                     'images/exercises/TRX_planche.webp',
  'Towel Pull-Up grip':              'images/exercises/Towel_Pull-Up_grip.webp',
  'Curl concentré':                  'images/exercises/Curl_concentré.webp',
  'Curl barre EZ':                   'images/exercises/Curl_barre_EZ.webp',
  'Dead bug lent':                 'images/exercises/Dead_bug_lent_v2.webp',
  'Développé couché haltères':     'images/exercises/Developpe_couche_halteres.webp',
  'Dips pectoraux':                'images/exercises/Dips_pectoraux.webp',
  'Écarté couché haltères':        'images/exercises/Ecarte_couche_halteres.webp',
  'Aquajogging':                   'images/exercises/Aquajogging.webp',
  'Cercles chevilles':             'images/exercises/Cercles_chevilles.webp',
  'Cercles de bras':               'images/exercises/Cercles_de_bras.webp',
  'Cercles hanche':                'images/exercises/Cercles_hanche.webp',
  'Course longue (Endurance Run)': 'images/exercises/Course_longue__Endurance_Run_.webp',
  'Montées sur pointes':           'images/exercises/Montées_sur_pointes.webp',
  'Moulinets bras':                'images/exercises/Moulinets_bras.webp',
  'Ouvertures dynamiques pectoraux': 'images/exercises/Ouvertures_dynamiques_pectoraux.webp',
  'Pigeon pose':                   'images/exercises/Pigeon_pose.webp',
  'Pompes genoux lentes':          'images/exercises/Pompes_genoux_lentes.webp',
  'Rotations de cou':              'images/exercises/Rotations_de_cou.webp',
  'Shrugs dynamiques':             'images/exercises/Shrugs_dynamiques.webp',
  'Squats poids corps légers':     'images/exercises/Squats_poids_corps_légers.webp',
  'Torsion assise':                'images/exercises/Torsion_assise_v2.webp',
  'Fente basse étirement':         'images/exercises/Fente_basse_étirement.webp',
  'Fentes dynamiques':             'images/exercises/Fentes_dynamiques_v2.webp',
  'Flexions jambes alternées':     'images/exercises/Flexions_jambes_alternées.webp',
  'Glute bridge léger':            'images/exercises/Glute_bridge_léger.webp',
  'Good morning léger':            'images/exercises/Good_morning_léger.webp',
  'Mobilité chevilles dorsiflexion': 'images/exercises/Mobilité_chevilles_dorsiflexion.webp',
  'Mobilité hanches 90/90':        'images/exercises/Mobilité_hanches_90_90.webp',
  'Montées de genoux sur place':   'images/exercises/Montées_de_genoux_sur_place.webp',
  'Étirement adducteurs assis':    'images/exercises/Étirement_adducteurs_assis.webp',
  'Étirement bras croisés':        'images/exercises/Étirement_bras_croisés.webp',
  'Étirement épaule croisée':      'images/exercises/Étirement_épaule_croisée.webp',
  'Étirement fessier allongé':     'images/exercises/Étirement_fessier_allongé.webp',
  'Étirement adducteurs latéral':  'images/exercises/Étirement_adducteurs_latéral.webp',
  'Étirement avant-bras extenseurs': 'images/exercises/Étirement_avant-bras_extenseurs.webp',
  'Étirement avant-bras fléchisseurs': 'images/exercises/Étirement_avant-bras_fléchisseurs.webp',
  'Étirement biceps mur':          'images/exercises/Étirement_biceps_mur.webp',
  'Étirement biceps mur étendu':   'images/exercises/Étirement_biceps_mur_étendu.webp',
  'Étirement complet debout':      'images/exercises/Étirement_complet_debout.webp',
  'Étirement latéral debout':      'images/exercises/Étirement_latéral_debout.webp',
  'Étirement mollets genou plié':  'images/exercises/Étirement_mollets_genou_plié.webp',
  'Étirement mollets mur':         'images/exercises/Étirement_mollets_mur.webp',
  'Étirement obliques debout':     'images/exercises/Étirement_obliques_debout.webp',
  'Étirement pectoraux porte':     'images/exercises/Étirement_pectoraux_porte.webp',
  'Étirement quadriceps debout':   'images/exercises/Étirement_quadriceps_debout.webp',
  'Étirement trapèzes nuque':      'images/exercises/Étirement_trapèzes_nuque.webp',
  'Étirement trapèzes rotation':   'images/exercises/Étirement_trapèzes_rotation.webp',
  'Étirement triceps':             'images/exercises/Étirement_triceps.webp',
  'Étirement triceps coude haut':  'images/exercises/Étirement_triceps_coude_haut.webp',
  'Flexions de poignets':          'images/exercises/Flexions_de_poignets.webp',
  'Flexions extensions bras':      'images/exercises/Flexions_extensions_bras.webp',
  'Jump Rope Basic':               'images/exercises/Jump_Rope_Calf_Focus.webp',
  // v1298 : noms du cardio d'échauffement (écran « Prépare-toi »)
  'Corde à sauter':                'images/exercises/Jump_Rope_Calf_Focus.webp',
  'Tapis roulant':                 'images/exercises/Tapis_roulant_intervalles.webp',
  'Rameur':                        'images/exercises/Rameur_Rowing_Machine.webp',
  'Elliptique':                    'images/exercises/Elliptique_entraînement.webp',
  'Inchworm':                      'images/exercises/Inchworm.webp',
  'Inchworm avec pompe':           'images/exercises/Inchworm_avec_pompe.webp',
  'Jumping Jacks légers':          'images/exercises/Jumping_jacks.webp',
  'Jumping jacks':                 'images/exercises/Jumping_jacks.webp',
  'Kettlebell Clean':              'images/exercises/Kettlebell_Clean.webp',
  'Goblet Squat':                  'images/exercises/Kettlebell_Goblet_Squat.webp',
  'Kettlebell Snatch':             'images/exercises/Kettlebell_Snatch.webp',
  'Kettlebell Windmill':           'images/exercises/Kettlebell_Windmill.webp',
  'Marche sur place':              'images/exercises/Marche_sur_place.webp',
  'Medicine Ball Push-up':         'images/exercises/Medicine_Ball_Push-up.webp',
  'MB push-up':                    'images/exercises/Medicine_Ball_Push-up.webp',
  'Dead bug':                      'images/exercises/Dead_bug_lent_v2.webp',
  'Medicine Ball Slam':            'images/exercises/Medicine_Ball_Slam.webp',
  'Medicine Ball Twist':           'images/exercises/Medicine_Ball_Twist.webp',
  'Oiseau haltères':               'images/exercises/Oiseau_halteres.webp',
  'Overhead Slam':                 'images/exercises/Overhead_Slam.webp',
  'Posture enfant':                'images/exercises/Posture_enfant_v2.webp',
  'Planche courte':                'images/exercises/Planche_courte.webp',
  'Pompes archer':                 'images/exercises/Pompes_archer.webp',
  'Pompes classiques':             'images/exercises/Pompes_classiques_v2.webp',
  'Pompes déclinées':              'images/exercises/Pompes_declinees.webp',
  'Pompes diamant':                'images/exercises/Pompes_diamant_v2.webp',
  'Diamond Push-ups':              'images/exercises/Pompes_diamant_v2.webp',
  'Pompes explosives':             'images/exercises/Pompes_explosives.webp',
  'Pompes larges':                 'images/exercises/Pompes_larges.webp',
  'Pull-over haltère':             'images/exercises/Pull-over_haltere.webp',
  'Respiration profonde':          'images/exercises/Respiration_profonde_v2.webp',
  'Rotations poignets':            'images/exercises/Rotations_poignets_v2.webp',
  'Rotations thoraciques':         'images/exercises/Rotations_thoraciques_v2.webp',
  'Rotations tronc':               'images/exercises/Rotations_tronc_v2.webp',
  'Rowing haltère un bras':        'images/exercises/Rowing_haltere_un_bras.webp',
  'Rowing Steady State':           'images/exercises/Rowing_Steady_State.webp',
  'Superman':                      'images/exercises/Superman_v2.webp',
  'Superman dynamique':            'images/exercises/Superman_dynamique_v2.webp',
  'Swiss Ball Crunch':             'images/exercises/Swiss_Ball_Crunch.webp',
  'Tirage vertical large':         'images/exercises/Tirage_vertical_large.webp',
  'Lat Pulldown':                  'images/exercises/Tirage_vertical_large.webp',
  'Lat pulldown prise neutre':     'images/exercises/Tirage_vertical_large.webp',
  'Lat Pulldown prise large':      'images/exercises/Tirage_vertical_large.webp',
  'Lat Pulldown prise serrée':     'images/exercises/Tirage_vertical_large.webp',
  'Reverse Grip Pulldown':         'images/exercises/Tirage_vertical_large.webp',
  'Torsion spinale allongée':      'images/exercises/Torsion_spinale_allongée_v2.webp',
  'Tractions pronation':           'images/exercises/Tractions_pronation.webp',
  'Tractions supination':          'images/exercises/Tractions_supination.webp',
  'Treadmill HIIT':                'images/exercises/Treadmill_HIIT.webp',
  'Treadmill Sprint':              'images/exercises/Treadmill_Sprint.webp',
  'Treadmill Incline Walk':        'images/exercises/Treadmill_Incline_Walk.webp',
  'TRX Push-up':                   'images/exercises/TRX_Push_up.webp',
  'TRX Row':                       'images/exercises/TRX_Row.webp',
  'TRX Squat':                     'images/exercises/TRX_Squat.webp',
  'TRX Pike':                      'images/exercises/TRX_Pike.webp',
  'TRX Hamstring Curl':            'images/exercises/TRX_Hamstring_Curl.webp',
  'Wall Ball':                     'images/exercises/Wall_Ball.webp',
  "World's Greatest Stretch":      "images/exercises/World's_Greatest_Stretch.webp",

  // 🧘 PILATES — images livrées le 23/08 (bandeau de titre retiré)
  'Boomerang': 'images/exercises/Boomerang.webp',
  'Double coup de pied (Double Leg Kick)': 'images/exercises/Double_coup_de_pied_Double_Leg_Kick.webp',
  'Coup de pied latéral en série': 'images/exercises/Coup_de_pied_latéral_en_série.webp',
  'Grand contrôle (Control Balance)': 'images/exercises/Grand_contrôle_Control_Balance.webp',
  'Sirène (Mermaid)': 'images/exercises/Sirène_Mermaid.webp',
  'Coléoptère (Dead Bug)': 'images/exercises/Coléoptère_Dead_Bug.webp',
  'Tire-bouchon (Corkscrew)': 'images/exercises/Tire-bouchon_Corkscrew.webp',
  'Jackknife (Canif)': 'images/exercises/Jackknife_Canif.webp',
  'Neck Pull': 'images/exercises/Neck_Pull.webp',
  'Teaser complet': 'images/exercises/Teaser_complet.webp',

  // v1334 : nouveaux exercices au poids du corps (images à venir)
  "Rowing à la serviette (porte)": 'images/exercises/Towel_Door_Row.webp',
  "Snow angels inversés": 'images/exercises/Reverse_Snow_Angels.webp',
  "Nageur au sol": 'images/exercises/Prone_Swimmers.webp',
  "Rowing un bras au sac à dos": 'images/exercises/Backpack_Row.webp',
  "Pompes coudes serrés": 'images/exercises/Close_Grip_Push_Up.webp',
  "Pompes coudes serrés sur genoux": 'images/exercises/Knee_Close_Grip_Push_Up.webp',
  "Sphinx push-up": 'images/exercises/Sphinx_Push_Up.webp',
  "Extension triceps sur table": 'images/exercises/Bodyweight_Triceps_Extension.webp',
  "Pompes hindoues": 'images/exercises/Hindu_Push_Up.webp',
  "Pompes pique sur genoux": 'images/exercises/Kneeling_Pike_Push_Up.webp',
  "Shoulder taps en planche": 'images/exercises/Plank_Shoulder_Taps.webp',
  "Marche au mur (wall walk)": 'images/exercises/Wall_Walk.webp',
  "Curl au sac à dos": 'images/exercises/Backpack_Curl.webp',
  "Élévations de jambe en appui latéral": 'images/exercises/Side_Plank_Leg_Raise.webp',
  "Essuie-glaces": 'images/exercises/Windshield_Wipers.webp',
  "Crunch latéral debout": 'images/exercises/Standing_Side_Crunch.webp',
  "Pont fessier sur talons": 'images/exercises/Heel_Glute_Bridge.webp',
  "Curl ischio glissé sur serviette": 'images/exercises/Towel_Slide_Leg_Curl.webp',
  "Pont fessier marché": 'images/exercises/Glute_Bridge_Walkout.webp',
  "Shrugs au sac à dos": 'images/exercises/Backpack_Shrug.webp',
  "Face pull à la serviette (porte)": 'images/exercises/Towel_Face_Pull.webp',
  "Essorage de serviette": 'images/exercises/Towel_Wring.webp',
  "Marche du crabe": 'images/exercises/Crab_Walk.webp',
  "Sauts de grenouille": 'images/exercises/Frog_Jumps.webp',
  "Équilibre sur une jambe": 'images/exercises/Single_Leg_Balance.webp',
  "Avion sur une jambe": 'images/exercises/Airplane_Balance.webp',
  "Marche talon-pointe": 'images/exercises/Heel_To_Toe_Walk.webp',
  "Bird dog": 'images/exercises/Bird_Dog.webp',
  "Sautillements sur une jambe": 'images/exercises/Single_Leg_Hops.webp',
  "Marelle sur place": 'images/exercises/Hopscotch_In_Place.webp',
  "Sauts latéraux par-dessus une ligne": 'images/exercises/Line_Lateral_Jumps.webp',
  "Skipping (pas sautés)": 'images/exercises/Skipping.webp',
  "Étoile sautée": 'images/exercises/Star_Jump.webp',
  "Pompes au mur": 'images/exercises/Wall_Push_Up.webp',
  // v1354 : variantes qui réutilisent une image existante (même mouvement)
  "Pike push-up surélevé": 'images/exercises/Pike_push_up.webp',
  "L-sit (tenue)": 'images/exercises/L-Sit_Hold.webp',
  "Single leg deadlift au poids du corps": 'images/exercises/Single_leg_deadlift.webp',
  "Good morning au poids du corps": 'images/exercises/Good_morning_léger.webp',
  "Tractions serrées": 'images/exercises/Tractions_pronation.webp',
  "Tractions supination serrées": 'images/exercises/Tractions_supination.webp',
  "Finisher — Enfer": 'images/exercises/Burpees.webp',
  "Tabata Burpees — round 1/8": 'images/exercises/Burpees.webp',
  "Tabata Squats sautés — round 1/8": 'images/exercises/Jump_squat.webp',
  "Tabata Burpees — round 2/8": 'images/exercises/Burpees.webp',
  "Tabata Squats sautés — round 2/8": 'images/exercises/Jump_squat.webp',
  "Tabata Burpees — round 3/8": 'images/exercises/Burpees.webp',
  "Tabata Squats sautés — round 3/8": 'images/exercises/Jump_squat.webp',
  "Tabata Burpees — round 4/8": 'images/exercises/Burpees.webp',
  "Tabata Squats sautés — round 4/8": 'images/exercises/Jump_squat.webp',
  "Tabata Burpees — round 5/8": 'images/exercises/Burpees.webp',
  "Tabata Squats sautés — round 5/8": 'images/exercises/Jump_squat.webp',
  "Tabata Burpees — round 6/8": 'images/exercises/Burpees.webp',
  "Tabata Squats sautés — round 6/8": 'images/exercises/Jump_squat.webp',
  "Tabata Burpees — round 7/8": 'images/exercises/Burpees.webp',
  "Tabata Squats sautés — round 7/8": 'images/exercises/Jump_squat.webp',
  "Tabata Burpees — round 8/8": 'images/exercises/Burpees.webp',
  "Tabata Squats sautés — round 8/8": 'images/exercises/Jump_squat.webp',
};

function hasExerciseImage(name) {
  return !!(name && EXERCISE_IMAGES[name]);
}

// ── LAZY LOADING avec IntersectionObserver ──────────────────────────
// Les images ne sont téléchargées que lorsqu'elles entrent dans la vue
// + placeholder pendant le chargement
var LAZY_OBSERVER = null;



// Crée un <img> en lazy loading
function _buildLazyImg(src, name, extraStyle) {
  // Lazy loading natif du navigateur — fiable et simple
  var baseStyle = 'width:100%;height:100%;object-fit:contain;display:block;background:#0d1220;' + (extraStyle || '');
  var safeName = (name || '').replace(/"/g, '&quot;');
  // Encoder l'URL pour les caractères spéciaux (é, è, à, etc.) — encode chaque segment de path
  var safeSrc = src.split('/').map(function(seg, i) {
    return i === 0 ? seg : encodeURIComponent(seg).replace(/'/g, '%27');
  }).join('/');
  // ⚠️ onerror : AVANT, on cachait l'image ET son parent → échec 100% invisible
  // (ni image, ni repli, ni indice : impossible de diagnostiquer un fichier absent).
  // Maintenant : on log l'URL fautive en console et on affiche un repli lisible
  // à la place, pour que le problème soit visible et débogable.
  var onerr = "console.warn('[IMG 404] introuvable:', this.getAttribute('src'));"
            + "this.style.display='none';"
            + "var p=this.parentElement;"
            + "try{var bx=p&&p.closest&&p.closest('.awak-vis-carre');if(bx)bx.classList.add('awak-vis-absente');}catch(e){}"
            + "if(p){p.innerHTML='<div style=\\'padding:22px 14px;text-align:center;color:#8391a7;font-size:0.78em;line-height:1.5;\\'>"
            + "<svg width=\\'34\\' height=\\'34\\' viewBox=\\'0 0 24 24\\' fill=\\'none\\' stroke=\\'currentColor\\' stroke-width=\\'1.6\\' style=\\'opacity:0.5;display:block;margin:0 auto 6px;\\'><rect x=\\'3\\' y=\\'4\\' width=\\'18\\' height=\\'16\\' rx=\\'2\\'/><circle cx=\\'9\\' cy=\\'10\\' r=\\'1.6\\'/><path d=\\'M21 16l-5-5-8 9\\'/></svg>"
            + "Image à venir<div style=\\'font-size:0.85em;color:#7c8aa0;margin-top:3px;\\'>' + (this.getAttribute('alt')||'') + '</div></div>';}";
  return '<img src="' + safeSrc + '" alt="' + safeName + '" style="' + baseStyle + '" loading="lazy" decoding="async" onerror="' + onerr + '"/>';
}

function toImgHTML(src, name) {
  // Encoder l'URL (accents dans les noms de fichiers) — sinon image cassée.
  var safe = String(src || '').split('/').map(function(seg, i) {
    return i === 0 ? seg : encodeURIComponent(seg).replace(/'/g, '%27');
  }).join('/');
  return '<img src="'+safe+'" alt="'+(name||'')+'" style="width:220px;height:220px;object-fit:contain;background:#0a0e18;border-radius:12px;display:block;" loading="lazy"/>';
}

// ── MAIN DISPATCHER — couvre les 436 exercices ───────────────────────
function _legacyGetExerciseVisual(name, muscle, phase) {
  // ── Vrai image si disponible ──────────────────────────────────────
  if (name && EXERCISE_IMAGES[name]) {
    return toImgHTML(EXERCISE_IMAGES[name], name);
  }

  var n=(name||'').toLowerCase();
  phase=phase||'start';

  // ── PECTORAUX ─────────────────────────────────────────────────────
  if(/pompe|push.?up|push up/.test(n)) return pushup(phase);
  if(/développé.*(couché|incliné|décliné|barre|haltère|smith)|bench.?press|close.?grip.?bench|chest.?press|incline.*press|decline.*press|band.*chest|ball.*chest|presse.*(pecto|poitrine)/.test(n)) return bench_press(phase);
  if(/écarté|cable.*(fly|crossover|cross)|cable fly|pec.?deck|butterfly|fly.*câble|chest.*fly/.test(n)) return cable_fly(phase);
  if(/dip.*(pecto|tricep|banc)|parallel.?bar.?dip/.test(n)) return dip(phase);
  if(/pull.?over/.test(n)) return bench_press(phase);

  // ── DOS ───────────────────────────────────────────────────────────
  if(/traction|pull.?up|chin.?up|towel.*pull/.test(n)) return pullup(phase);
  if(/lat.?pulldown|tirage.*(haute|nuque|vertical|poulie|menton|face|basse|poitrine|unilatéral)|reverse.?grip.?pulldown|tirage.*(dos|large|serrée)|straight.?arm.?push/.test(n)) return lat_pulldown(phase);
  if(/rowing|row|tirage.*(horizontal|machine)|bent.?over|barbell.?row|t.?bar|renegade|seate.*row/.test(n)) return row_machine(phase);
  if(/soulevé.*(terre|barre)|deadlift|stiff|rack.?pull|rdl/.test(n)) return deadlift(phase);
  if(/hyperextension|back.?extension|ball.*back|superman/.test(n)) return superman(phase);
  if(/face.?pull|rear.?delt|oiseau/.test(n)) return lateral_raise(phase);
  if(/good.?morning/.test(n)) return deadlift(phase);

  // ── JAMBES / FESSIERS ─────────────────────────────────────────────
  if(/squat(?!.*machine.*)|goblet|front.?squat|hack.?squat(?!.*machine)|overhead.?squat|banded.?squat|ball.?wall.?squat|squat.*avant|squat.*barre|squat.*sumo|sissy.?squat(?!.*machine)|jump.?squat|pistol.?squat/.test(n)) return squat(phase);
  if(/squat.*(machine|smith)|leg.?press|presse.*(jambe)|hack.?squat.?machine|sissy.?squat.?machine/.test(n)) return leg_press(phase);
  if(/fente|lunge|step.?up|bench.?step/.test(n)) return lunge(phase);
  if(/hip.?thrust|banded.?glute.?bridge|single.?leg.?glute|glute.?bridge(?!.*(machine|abduction))|pont.*(fess|glute)|glute(?!.*machine|.*kickback|.*abduction)/.test(n)) return hip_thrust(phase);
  if(/glute.?bridge/.test(n)) return glute_bridge(phase);
  if(/hip.*abduction|abduction.*machine|glute.*machine.*abduction|lateral.?walk|monster.?walk|fire.?hydrant/.test(n)) return lateral_raise(phase);
  if(/kickback.*(fess|glute)|donkey.?kick|balancement.*jambe/.test(n)) return hip_thrust(phase);
  if(/leg.?curl|curl.*(machine|assis|couché|allongé)|hamstring.?curl|ball.*hamstring|swiss.*hamstring|nordic/.test(n)) return leg_curl(phase);
  if(/leg.?extension/.test(n)) return leg_extension(phase);
  if(/calf|mollet|calf.raise|seate.*calf|donkey.?calf|sauts.*mollet|jump.?rope.*calf|montée.*pointe|farmer.*toe/.test(n)) return calf_raise(phase);
  if(/hip.?adduction|adduction.*machine/.test(n)) return leg_curl(phase);
  if(/romanian/.test(n)) return deadlift(phase);
  if(/sumo.?deadlift/.test(n)) return deadlift(phase);

  // ── ÉPAULES ───────────────────────────────────────────────────────
  if(/développé.*(militaire|épaule|overhead|arnold)|overhead.?press|shoulder.*press|push.?press|presse.*(épaule)|élévation.*y|upright.?row|clean.?and.?press/.test(n)) return shoulder_press(phase);
  if(/élévation.*(latéral|lateral)|lateral.?raise|cable.*(lateral|latéral)|band.*(face|pull.?apart)/.test(n)) return lateral_raise(phase);
  if(/élévation.*(front|frontale)|front.?raise|cable.?front/.test(n)) return front_raise(phase);
  if(/shrug|haussement|trapèze.*machine|snatch.?grip.?shrug|incline.*shrug/.test(n)) return shrug(phase);

  // ── BRAS ──────────────────────────────────────────────────────────
  if(/curl|bicep|21s|zottman|preacher|concentré|marteau|hammer.?curl/.test(n)) return curl(phase);
  if(/extension.*(tricep|nuque|couché|overhead)|tricep|pushdown|kickback.*tricep|tricep.*machine|overhead.*tricep/.test(n)) return tricep_pushdown(phase);
  if(/cable.*tricep|push.?down|cable.*push/.test(n)) return tricep_pushdown(phase);
  if(/reverse.?curl|wrist.?curl|wrist.?roller|rice.?bucket|plate.?pinch/.test(n)) return curl(phase);

  // ── ABDOMINAUX / CORE ─────────────────────────────────────────────
  if(/planche|plank|gainage(?!.*latéral)|ball.*planche|trx.*(planche|plank|rollout|pike)|l.?sit/.test(n)) return plank(phase);
  if(/planche.?latérale|side.?plank/.test(n)) return plank(phase);
  if(/crunch|sit.?up|relevé.*(buste|tronc)|decline.?sit|dead.?bug|hollow/.test(n)) return crunch(phase);
  if(/ab.?wheel|rollout|dragon.?flag/.test(n)) return ab_wheel(phase);
  if(/leg.?raise|relevé.*jambe|parallel.*knee|knee.*raise|mountain.?climber|v.?up|bicycle/.test(n)) return crunch(phase);
  if(/russian.?twist|woodchop|pallof|rotation|torsion/.test(n)) return crunch(phase);
  if(/cable.?crunch/.test(n)) return crunch(phase);

  // ── CARDIO ────────────────────────────────────────────────────────
  if(/run|course|sprint|treadmill|tapis/.test(n)) return run(phase);
  if(/jump(?!.*rope|.*squat|.*lunge)|saut(?!.*mollet)|box.?jump|skater|burpee/.test(n)) return jump(phase);
  if(/jump.?rope|corde.?saut/.test(n)) return jump(phase);
  if(/high.?knee|mountain.?climb|jumping.?jack|jumping jacks|marche.*place|montées.*(genou|place)/.test(n)) return run(phase);
  if(/battle.?rope/.test(n)) return battle_ropes(phase);
  if(/elliptique|vélo|rowing.*machine|rameur|stairmaster|escalier/.test(n)) return run(phase);
  if(/inchworm|bear.?crawl|sprawl|man.?maker/.test(n)) return run(phase);

  // ── KETTELBELL ────────────────────────────────────────────────────
  if(/kb.*(swing|snatch|clean|windmill|high.pull|goblet)|kettlebell.*(swing|snatch|clean|windmill|high|goblet)|halo/.test(n)) return kb_swing(phase);
  if(/turkish.?get.?up|thruster|devil.?press|power.?clean/.test(n)) return kb_swing(phase);

  // ── ÉTIREMENTS ────────────────────────────────────────────────────
  if(/étirement|stretch|cobra|cat.?cow|chat.?dos|pigeon|posture.*enfant|torsion.*spinale|torsion.*assis|flexion.*extension.*bras|cercle|rotation|mouvement|respiration/.test(n)) return stretch(phase);

  // ── DIVERS ────────────────────────────────────────────────────────
  if(/farmer|atlas/.test(n)) return farmer_walk(phase);
  if(/trx/.test(n)) return pullup(phase);
  if(/band|élastique/.test(n)) { if(muscle==='Dos'||muscle==='Ischio-jambiers') return row_machine(phase); if(muscle==='Biceps') return curl(phase); return generic_muscle(muscle,phase); }
  if(/ball|swiss.?ball|medicine.?ball|mb /.test(n)) { if(muscle==='Abdominaux') return crunch(phase); if(muscle==='Pectoraux') return pushup(phase); if(muscle==='Dos') return row_machine(phase); return squat(phase); }
  if(/cable/.test(n)) { if(muscle==='Pectoraux') return cable_fly(phase); if(muscle==='Dos') return lat_pulldown(phase); if(muscle==='Biceps') return curl(phase); if(muscle==='Triceps') return tricep_pushdown(phase); if(muscle==='Épaules') return lateral_raise(phase); return generic_muscle(muscle,phase); }
  if(/machine/.test(n)) { if(muscle==='Quadriceps') return leg_extension(phase); if(muscle==='Ischio-jambiers') return leg_curl(phase); if(muscle==='Mollets') return calf_raise(phase); if(muscle==='Dos') return lat_pulldown(phase); if(muscle==='Pectoraux') return bench_press(phase); if(muscle==='Épaules') return shoulder_press(phase); return generic_muscle(muscle,phase); }
  if(/smith/.test(n)) { if(muscle==='Quadriceps') return squat(phase); if(muscle==='Pectoraux') return bench_press(phase); if(muscle==='Épaules') return shoulder_press(phase); return squat(phase); }

  // ── FALLBACK BY MUSCLE ────────────────────────────────────────────
  if(muscle==='Pectoraux') return bench_press(phase);
  if(muscle==='Dos') return row_machine(phase);
  if(muscle==='Quadriceps') return squat(phase);
  if(muscle==='Fessiers') return hip_thrust(phase);
  if(muscle==='Ischio-jambiers') return leg_curl(phase);
  if(muscle==='Mollets') return calf_raise(phase);
  if(muscle==='Abdominaux') return crunch(phase);
  if(muscle==='Biceps') return curl(phase);
  if(muscle==='Triceps') return tricep_pushdown(phase);
  if(muscle==='Épaules') return shoulder_press(phase);
  if(muscle==='Trapèzes') return shrug(phase);
  if(muscle==='Cardio') return run(phase);

  return generic_muscle(muscle, phase);
}

window._legacyGetExerciseVisual = _legacyGetExerciseVisual;
window.hasExerciseImage   = hasExerciseImage;
window.EXERCISE_IMAGES    = EXERCISE_IMAGES;
window.buildLazyImg       = _buildLazyImg;

// v1415 — NOUVELLES IMAGES (décor de jour, carrées, sans nom gravé en bas).
// Les anciennes portent le nom de l'exercice dans un bandeau en bas, rogné par
// le CSS (clip-path 15 %, v660). Les nouvelles n'en ont pas : on ne les rogne
// pas. ▸ Ajouter ici le nom de fichier de chaque nouvelle image reçue.
var EXERCISE_IMAGES_V2 = [
  'Crab_Walk.webp',
  'Side_Plank_Leg_Raise.webp',
  'Close_Grip_Push_Up.webp',
  'Heel_To_Toe_Walk.webp',      // v1428
  'Bird_Dog.webp',
  'Airplane_Balance.webp',
  // v1651 : nouvelles images (style jour)
  'Towel_Door_Row.webp', 'Heel_Glute_Bridge.webp', 'Standing_Side_Crunch.webp', 'Windshield_Wipers.webp',
  'Backpack_Row.webp', 'Prone_Swimmers.webp', 'Reverse_Snow_Angels.webp', 'Pompes_classiques_v2.webp', 'Pompes_diamant_v2.webp'
];
window.EXERCISE_IMAGES_V2 = EXERCISE_IMAGES_V2;
// v1416 : images dont les deux positions sont l'une SOUS l'autre (et non côte à côte)
var EXERCISE_IMAGES_V2_HAUT_BAS = ['Crab_Walk.webp'];
window.EXERCISE_IMAGES_V2_HAUT_BAS = EXERCISE_IMAGES_V2_HAUT_BAS;
// v1428 : images 3:2 (deux cases en portrait 3:4 côte à côte) — le cadre animé
// passe en 3:4 pour montrer chaque position en entier, sans déformer.
var EXERCISE_IMAGES_V2_34 = ['Heel_To_Toe_Walk.webp', 'Bird_Dog.webp', 'Airplane_Balance.webp', 'Prone_Swimmers.webp', 'Reverse_Snow_Angels.webp'];
// v1651 : images 2:1 (deux cases carrées côte à côte) — cadre animé carré, chaque case entière
var EXERCISE_IMAGES_V2_11 = ['Heel_Glute_Bridge.webp'];
window.EXERCISE_IMAGES_V2_11 = EXERCISE_IMAGES_V2_11;
// v1865 : NOUVELLES images assemblées (décor fixe de l'appartement + personnage détouré),
// format 2:1 = deux cases carrées côte à côte (début | fin). Nom de l'exercice → fichier.
// ▸ Ajouter ici chaque nouvelle image du lot ChatGPT : elle est alors branchée,
//   animée début/fin en séance, et ses vignettes montrent la case de début.
var EXERCISE_IMAGES_V3 = {
  // v1867 : lot pilote V2 (image entière dessinée d'un bloc, 2:1)
  "Aiguille (thread the needle)": "Aiguille_thread_the_needle.webp",
  "Mains jointes dans le dos": "Mains_jointes_dans_le_dos.webp",
  "Étirement latéral assis": "Etirement_lateral_assis.webp",
  "Barrière à genoux (gate pose)": "Barriere_a_genoux_gate_pose.webp",
  "Triceps au mur": "Triceps_au_mur.webp",
  "Sphinx": "Sphinx.webp",
  "Quadriceps couché sur le côté": "Quadriceps_couche_sur_le_cote.webp",
  "Ischios allongé jambe tendue": "Ischios_allonge_jambe_tendue.webp",
  "Inclinaison de la tête": "Inclinaison_de_la_tete.webp",
  "Fléchisseurs du poignet": "Flechisseurs_du_poignet.webp",
  "Grenouille": "Grenouille.webp",
  "Pectoraux au sol en rotation": "Pectoraux_au_sol_en_rotation.webp",
  "Rouleau quadriceps": "Rouleau_quadriceps.webp",
  "Rouleau ischio-jambiers": "Rouleau_ischio_jambiers.webp",
  "Rouleau mollets": "Rouleau_mollets.webp",
  "Rouleau fessiers": "Rouleau_fessiers.webp",
  "Rouleau haut du dos": "Rouleau_haut_du_dos.webp",
  "Rouleau grand dorsal": "Rouleau_grand_dorsal.webp",
  "Rouleau adducteurs": "Rouleau_adducteurs.webp",
  "Rouleau extérieur de cuisse": "Rouleau_exterieur_de_cuisse.webp",
  "Ouverture thoracique sur rouleau": "Ouverture_thoracique_sur_rouleau.webp",
  "Balle sous le pied": "Balle_sous_le_pied.webp",
  "Balle fessier (piriforme)": "Balle_fessier_piriforme.webp",
  "Balle arrière d'épaule au mur": "Balle_arriere_d_epaule_au_mur.webp",
  "Balle pectoraux au mur": "Balle_pectoraux_au_mur.webp",
  "Balle haut du dos au mur": "Balle_haut_du_dos_au_mur.webp",
  "Balle avant-bras": "Balle_avant_bras.webp",
  "Balle mollet": "Balle_mollet.webp",
  "Ischio-jambiers à la sangle": "Ischio_jambiers_a_la_sangle.webp",
  "Quadriceps couché à la sangle": "Quadriceps_couche_a_la_sangle.webp",
  "Mollet assis à la sangle": "Mollet_assis_a_la_sangle.webp",
  "Adducteurs à la sangle": "Adducteurs_a_la_sangle.webp",
  "Passage d'épaules à la sangle": "Passage_d_epaules_a_la_sangle.webp",
  "Triceps à la sangle": "Triceps_a_la_sangle.webp",
  "Pigeon sur bloc": "Pigeon_sur_bloc.webp",
  "Fente basse avec blocs": "Fente_basse_avec_blocs.webp",
  "Pince avant sur blocs": "Pince_avant_sur_blocs.webp",
  "Pont soutenu sur bloc": "Pont_soutenu_sur_bloc.webp",
  "Ouverture de poitrine sur bloc": "Ouverture_de_poitrine_sur_bloc.webp",
  "Papillon sur blocs": "Papillon_sur_blocs.webp",
  "Passage d'épaules au bâton": "Passage_d_epaules_au_baton.webp",
  "Rotation du tronc au bâton": "Rotation_du_tronc_au_baton.webp",
  "Inclinaison latérale au bâton": "Inclinaison_laterale_au_baton.webp",
  "Écartés à l'élastique": "Ecartes_a_l_elastique.webp",
  "Rotations externes à l'élastique": "Rotations_externes_a_l_elastique.webp",
  "Marche latérale avec élastique": "Marche_laterale_avec_elastique.webp",
  "Pont fessier élastique aux genoux": "Pont_fessier_elastique_aux_genoux.webp",
  "Passages d'épaules à l'élastique": "Passages_d_epaules_a_l_elastique.webp",
  "Tirage visage à l'élastique": "Tirage_visage_a_l_elastique.webp",
  "Curl léger à l'élastique": "Curl_leger_a_l_elastique.webp",
  "Extension triceps à l'élastique": "Extension_triceps_a_l_elastique.webp",
  "Halo au kettlebell": "Halo_au_kettlebell.webp",
  "Squat gobelet léger avec pause": "Squat_gobelet_leger_avec_pause.webp",
  "Swing léger au kettlebell": "Swing_leger_au_kettlebell.webp",
  "Good morning au kettlebell": "Good_morning_au_kettlebell.webp",
  "Cercles d'épaules aux haltères légers": "Cercles_d_epaules_aux_halteres_legers.webp",
  "Soulevé de terre roumain léger": "Souleve_de_terre_roumain_leger.webp",
  "Fentes marchées légères": "Fentes_marchees_legeres.webp",
  "Développé Arnold léger": "Developpe_Arnold_leger.webp",
  "Curl marteau léger": "Curl_marteau_leger.webp",
  "Pompes inclinées sur haltères": "Pompes_inclinees_sur_halteres.webp",
  "Squat bâton au-dessus de la tête": "Squat_baton_au_dessus_de_la_tete.webp",
  "Charnière de hanche au bâton": "Charniere_de_hanche_au_baton.webp",
  "Pompes coudes serrés sur genoux": "Knee_Close_Grip_Push_Up.webp",
  "Sphinx push-up": "Sphinx_Push_Up.webp",
  "Extension triceps sur table": "Bodyweight_Triceps_Extension.webp",
  "Pompes hindoues": "Hindu_Push_Up.webp",
  "Pompes pique sur genoux": "Kneeling_Pike_Push_Up.webp",
  "Shoulder taps en planche": "Plank_Shoulder_Taps.webp",
  "Marche au mur (wall walk)": "Wall_Walk.webp",
  "Curl au sac à dos": "Backpack_Curl.webp",
  "Curl ischio glissé sur serviette": "Towel_Slide_Leg_Curl.webp",
  "Pont fessier marché": "Glute_Bridge_Walkout.webp",
  "Shrugs au sac à dos": "Backpack_Shrug.webp",
  "Face pull à la serviette (porte)": "Towel_Face_Pull.webp",
  "Essorage de serviette": "Towel_Wring.webp",
  "Sauts de grenouille": "Frog_Jumps.webp",
  "Équilibre sur une jambe": "Single_Leg_Balance.webp",
  "Sautillements sur une jambe": "Single_Leg_Hops.webp",
  "Marelle sur place": "Hopscotch_In_Place.webp",
  "Sauts latéraux par-dessus une ligne": "Line_Lateral_Jumps.webp",
  "Skipping (pas sautés)": "Skipping.webp",
  "Étoile sautée": "Star_Jump.webp",
  "Pompes au mur": "Wall_Push_Up.webp",
  "Sautillements en garde": "Boxing_Guard_Bounce.webp",
  "Rafale de directs": "Straight_Punch_Flurry.webp",
  "Crochets + esquive": "Hooks_And_Slip.webp",
  "Genoux hauts en garde": "Guard_High_Knees.webp",
  "Uppercuts rapides": "Fast_Uppercuts.webp",
  "Shadow en mouvement": "Moving_Shadowboxing.webp",
  "Garde et pas chassés": "Guard_Shuffle_Steps.webp",
  "Rouler sous un crochet (bobbing)": "Bob_And_Weave.webp",
  "Parades (blocages)": "Boxing_Blocks.webp",
  "Pivots et angles": "Pivots_And_Angles.webp",
  "Esquive et riposte": "Slip_And_Counter.webp",
  "Shadow défensif": "Defensive_Shadowboxing.webp",
  "Sac — directs (1-2)": "Heavy_Bag_Jab_Cross.webp",
  "Sac — crochets au corps": "Heavy_Bag_Body_Hooks.webp",
  "Sac — combo 1-2-3-2": "Heavy_Bag_Combo.webp",
  "Sac — rafales 20/10": "Heavy_Bag_Flurries.webp",
  "Sac — mouvement et combos": "Heavy_Bag_Movement.webp",
  "Shrugs élastique": "Band_Shrug.webp",
  "Pont scapulaire": "Scapular_Bridge.webp",
  "Shrugs en appui (dips au sol)": "Floor_Dip_Shrug.webp",
  "Curl isométrique (auto-résistance)": "Isometric_Self_Curl.webp",
  "Curl isométrique table": "Table_Isometric_Curl.webp",
  "Rowing australien": "Australian_Pull_Up.webp",
  "Rowing australien pieds surélevés": "Feet_Elevated_Australian_Pull_Up.webp",
  "Superman rowing": "Superman_Row.webp",
  "Scapular pull-ups": "Scapular_Pull_Up.webp",
  "Abduction machine (fessiers)": "Abduction_machine__fessiers_.webp",
  "Adduction machine (intérieur)": "Adduction_machine__intérieur_.webp",
  "Archer push-ups": "Archer_push_ups.webp",
  "Atlas Stone Lift (levée de pierre)": "Atlas_Stone_Lift__levée_de_pierre_.webp",
  "Ball back extension": "Ball_back_extension.webp",
  "Ball chest press": "Ball_chest_press.webp",
  "Ball crunch": "Ball_crunch.webp",
  "Ball leg raise": "Ball_leg_raise.webp",
  "Ball pike": "Ball_Pike.webp",
  "Ball planche": "Ball_planche.webp",
  "Ball push-up": "Ball_push_up.webp",
  "Ball wall squat": "Ball_wall_squat.webp",
  "Band Pull Apart": "Band_Pull_Apart.webp",
  "Banded Deadlift": "Banded_Deadlift.webp",
  "Banded Squats": "Banded_Squats.webp",
  "Barbell Row prise large": "Barbell_Row_prise_large.webp",
  "Battle ropes gym": "Battle_ropes_gym.webp",
  "Bear crawl": "Bear_crawl.webp",
  "Bear Crawl (marche de l'ours)": "Bear_Crawl__marche_de_l_ours_.webp",
  "Bent-over row prise large": "Bent-over_row_prise_large.webp",
  "Bicep Curl machine": "Biceps_curl_machine.webp",
  "Bounding (bondissements)": "Bounding__bondissements_.webp",
  "Box Jump - Emphasis Mollets": "Box_Jump_Emphasis_Mollets.webp",
  "Box Jump sur banc/muret": "Box_Jump_sur_banc_muret.webp",
  "Broad Jump (saut en longueur)": "Broad_Jump__saut_en_longueur_.webp",
  "Burpees légers": "Burpees_légers.webp",
  "Burpees": "Burpees.webp",
  "Cable biceps curl": "Cable_biceps_curl.webp",
  "Cable Crunch": "Cable_Crunch.webp",
  "Cable Fly": "Cable_Fly.webp",
  "Cable Fly haut vers bas": "Cable_Fly_haut_vers_bas.webp",
  "Cable Kickbacks": "Cable_Kickbacks.webp",
  "Cable Pull Through": "Cable_Pull_Through.webp",
  "Cable Romanian Deadlift": "Cable_Romanian_Deadlift.webp",
  "Cable Shrug": "Cable_Shrug.webp",
  "Calf Raises debout": "Calf_Raises_debout.webp",
  "Calf Raises une jambe": "Calf_Raises_une_jambe.webp",
  "Calf Stretch & Raise": "Calf_Stretch___Raise.webp",
  "Chat-dos rond": "Chat_dos_rond.webp",
  "Clean and press": "Clean_and_press.webp",
  "Close-grip Bench Press": "Close-Grip_Bench_Press.webp",
  "Coup de pied latéral en série": "Coup_de_pied_latéral_en_série.webp",
  "Crow pose (corbeau)": "Crow_pose__corbeau_.webp",
  "Crunch abdominaux machine": "Crunch_abdominaux_machine.webp",
  "Crunch classique": "Crunch_classique.webp",
  "Crunch oblique": "Crunch_oblique.webp",
  "Cuisses internes (adducteurs)": "Cuisses_internes__adducteurs_.webp",
  "Curl 21s": "Curl_21s.webp",
  "Curl alternés": "Curl_alternés.webp",
  "Curl barre": "Curl_barre.webp",
  "Curl barre EZ": "Curl_barre_EZ.webp",
  "Curl biceps haltères": "Curl_biceps_haltères.webp",
  "Curl câble barre droite": "Curl_câble_barre_droite.webp",
  "Curl câble unilatéral": "Curl_câble_unilatéral.webp",
  "Curl concentré": "Curl_concentré.webp",
  "Curl élastique": "Biceps_curl_élastique.webp",
  "Curl incliné": "Curl_incliné.webp",
  "Curl Marteau": "Curl_Marteau.webp",
  "Curl pupitre": "Curl_pupitre.webp",
  "Curl sur banc incliné": "Curl_sur_banc_incliné.webp",
  "Curl Zottman": "Curl_Zottman.webp",
  "Dead Hang (suspension)": "Dead_Hang__suspension_.webp",
  "Decline Sit-up": "Decline_Sit-up.webp",
  "Développé Arnold": "Développé_Arnold.webp",
  "Développé couché barre": "Développé_couché_barre.webp",
  "Développé décliné barre": "Développé_décliné_barre.webp",
  "Développé incliné barre": "Développé_incliné_barre.webp",
  "Développé incliné machine": "Développé_incliné_machine.webp",
  "Développé militaire haltères": "Développé_militaire_haltères.webp",
  "Devil Press": "Devil_Press.webp",
  "Dips pectoraux": "Dips_pectoraux.webp",
  "Dips sur banc": "Dips_sur_banc.webp",
  "Dips sur barres parallèles": "Dips_sur_barres_parallèles.webp",
  "Dips triceps": "Dips_Triceps.webp",
  "Développé couché haltères": "Developpe_couche_halteres.webp",
  "Donkey Calf Raises": "Donkey_Calf_Raises.webp",
  "Donkey Kicks": "Donkey_Kicks.webp",
  "Drapeau — appui vertical": "Drapeau___appui_vertical.webp",
  "Élévations frontales": "Élévations_frontales.webp",
  "Élévations frontales câble": "Élévations_frontales_câble.webp",
  "Élévations latérales": "Élévations_latérales.webp",
  "Extensions couché barre": "Extensions_couché_barre.webp",
  "Farmer Walk on Toes": "Farmer_Walk_on_Toes.webp",
  "Farmer's Walk": "Farmer_s_Walk.webp",
  "Fente basse (ouverture hanches)": "Fente_basse_ouverture_hanches.webp",
  "Fentes arrière": "Fentes_arrière.webp",
  "Fentes KB overhead": "Fentes_KB_overhead.webp",
  "Fentes marchées barre": "Fentes_marchées_barre.webp",
  "Fentes marchées": "Fentes_marchées.webp",
  "Finisher — gainage actif": "Finisher_gainage_actif.webp",
  "Finisher — planche": "Finisher_planche.webp",
  "Finisher — planche maximale": "Finisher_planche_maximale.webp",
  "Finisher — pompes lentes": "Finisher_pompes_lentes.webp",
  "Fire hydrant": "Fire_hydrant.webp",
  "Flexions de poignets": "Flexions_de_poignets.webp",
  "Flexions extensions bras": "Flexions_extensions_bras.webp",
  "Front lever groupé": "Front_lever_groupé.webp",
  "Glute Ham Raise": "Glute_Ham_Raise.webp",
  "Glute machine abduction": "Glute_machine_abduction.webp",
  "Goblet Squat": "Kettlebell_Goblet_Squat.webp",
  "Good Morning": "Good_Morning.webp",
  "Good morning léger": "Good_morning_léger.webp",
  "Hack Squat": "Hack_Squat.webp",
  "Hack squat barre": "Hack_squat_barre.webp",
  "Hip Abduction machine": "Hip_Abduction_machine.webp",
  "Hip Adduction machine": "Hip_Adduction_machine.webp",
  "Hip thrust machine": "Hip_thrust_machine.webp",
  "Hollow hold": "Hollow_hold.webp",
  "Hollow rocks": "Hollow_rocks.webp",
  "Hyperextension machine": "Hyperextension_machine.webp",
  "Inchworm avec pompe": "Inchworm_avec_pompe.webp",
  "Incline Bench Press": "Incline_Bench_Press.webp",
  "Incline Shrug (banc incliné)": "Incline_Shrug__banc_incliné_.webp",
  "Jackknife (Canif)": "Jackknife_Canif.webp",
  "Jump Rope Basic": "Jump_Rope_Calf_Focus.webp",
  "Jump squat": "Jump_squat.webp",
  "Kettlebell Clean": "Kettlebell_Clean.webp",
  "Kettlebell High Pull": "Kettlebell_High_Pull.webp",
  "Kettlebell Snatch": "Kettlebell_Snatch.webp",
  "Kettlebell swing": "Kettlebell_swing.webp",
  "Kettlebell Windmill": "Kettlebell_Windmill.webp",
  "Kickback haltère": "Kickback_haltère.webp",
  "Kickback triceps câble": "Kickback_triceps_câble.webp",
  "L-sit groupé (tenue)": "L_sit_groupé__tenue_.webp",
  "L-sit groupé → tendu": "L_sit_groupé___tendu.webp",
  "L-Sit Hold": "L-Sit_Hold.webp",
  "Leg raises": "Leg_raises.webp",
  "Man maker": "Man_maker.webp",
  "Medicine Ball Slam rotatif": "Medicine_Ball_Slam_rotatif.webp",
  "Medicine Ball V-Up": "Medicine_Ball_V-Up.webp",
  "Mobilité hanches 90/90": "Mobilité_hanches_90_90.webp",
  "Mollets debout machine": "Mollets_debout_machine.webp",
  "Monster walk": "Monster_walk.webp",
  "Mountain climbers": "Mountain_climbers.webp",
  "Muscle-Up": "Muscle_Up.webp",
  "Navette (Shuttle Run)": "Navette__Shuttle_Run_.webp",
  "Neck Pull": "Neck_Pull.webp",
  "Nordic hamstring curl": "Nordic_hamstring_curl.webp",
  "Oiseau haltères": "Oiseau_halteres.webp",
  "Oiseau inversé": "Oiseau_inversé.webp",
  "Overhead Extension barre": "Overhead_Extension_barre.webp",
  "Overhead Press barre": "Overhead_Press_barre.webp",
  "Overhead press élastique": "Overhead_press_élastique.webp",
  "Overhead Slam": "Overhead_Slam.webp",
  "Overhead squat": "Overhead_squat.webp",
  "Overhead Tricep câble": "Overhead_Tricep_câble.webp",
  "Pallof Press": "Pallof_Press.webp",
  "Parallel Bar Knee Raises": "Parallel_Bar_Knee_Raises.webp",
  "Pec Deck (Butterfly)": "Pec_Deck_Butterfly.webp",
  "Pigeon pose": "Pigeon_pose.webp",
  "Pike push-ups": "Pike_push_up.webp",
  "Pistol squat": "Pistol_squat.webp",
  "Planche courte": "Planche_courte.webp",
  "Planche latérale avec rotation": "Planche_latérale_avec_rotation.webp",
  "Planche latérale dynamique": "Planche_latérale_dynamique.webp",
  "Planche latérale": "Planche_latérale.webp",
  "Planche": "Planche.webp",
  "Plate Pinch": "Plate_Pinch.webp",
  "Pliés pulsés": "Pliés_pulsés.webp",
  "Pompes classiques": "Pompes_classiques.webp",
  "Pompes déclinées": "Pompes_declinees.webp",
  "Pompes diamant": "Pompes_diamant.webp",
  "Diamond Push-ups": "Pompes_diamant.webp",
  "Pompes": "Pompes_classiques.webp",
  "Pompes équilibre (mur)": "Pompes_équilibre__mur_.webp",
  "Pompes explosives": "Pompes_explosives.webp",
  "Pompes genoux lentes": "Pompes_genoux_lentes.webp",
  "Pompes larges": "Pompes_larges.webp",
  "Power Clean": "Power_Clean.webp",
  "Presse épaules unilatérale": "Presse_épaules_unilatérale.webp",
  "Pseudo-planche push-up": "Pseudo_planche_push_up.webp",
  "Pull-over haltère": "Pull-over_haltere.webp",
  "Pullover machine": "Pullover_machine.webp",
  "Push Press": "Push_Press.webp",
  "Rack Pull (demi-soulevé)": "Rack_Pull_demi-soulevé.webp",
  "Rear Delt machine": "Rear_Delt_machine.webp",
  "Relevé de jambes machine": "Relevé_de_jambes_machine.webp",
  "Reverse Curl barre": "Reverse_Curl_barre.webp",
  "Reverse Wrist Curl": "Reverse_Wrist_Curl.webp",
  "Romanian deadlift": "Romanian_deadlift.webp",
  "Romanian Deadlift barre": "Romanian_Deadlift_barre.webp",
  "Rotation obliques machine": "Rotation_obliques_machine.webp",
  "Rowing élastique": "Rowing_élastique.webp",
  "Rowing haltère un bras": "Rowing_haltere_un_bras.webp",
  "Rowing KB renegade": "Rowing_KB_renegade.webp",
  "Rowing Sprint": "Rowing_sprint.webp",
  "Rowing Steady State": "Rowing_Steady_State.webp",
  "Sandbag Carry (portage sac de sable)": "Sandbag_Carry__portage_sac_de_sable_.webp",
  "Sandbag Clean & Press": "Sandbag_Clean_Press.webp",
  "Sauts mollets": "Sauts_mollets.webp",
  "Seated Calf Raises": "Calf_raise_machine_assise.webp",
  "Shoulder Press Smith machine": "Shoulder_Press_Smith_machine.webp",
  "Shrug machine trapèzes": "Shrug_machine_trapèzes.webp",
  "Shrugs barre": "Shrugs_barre.webp",
  "Shrugs en marche (Atlas Stones imitation)": "Shrugs_en_marche__Atlas_Stones_imitation_.webp",
  "Shrugs haltères": "Shrugs_haltères.webp",
  "Side Crunch au sol": "Side_Crunch_au_sol.webp",
  "Single leg deadlift": "Single_leg_deadlift.webp",
  "Single Leg Glute Bridge": "Single_Leg_Glute_Bridge.webp",
  "Sirène (Mermaid)": "Sirène_Mermaid.webp",
  "Sissy Squat": "Sissy_Squat.webp",
  "Skater jumps": "Skater_jumps.webp",
  "Sled Pull (tirage traîneau)": "Sled_Pull__tirage_traîneau_.webp",
  "Sled Push (poussée traîneau)": "Sled_Push__poussée_traîneau_.webp",
  "Sledgehammer sur pneu": "Sledgehammer_sur_pneu.webp",
  "Snatch Grip Shrug": "Snatch_Grip_Shrug.webp",
  "Sprawl": "Sprawl.webp",
  "Sprint Intervals (fractionné)": "Sprint_Intervals__fractionné_.webp",
  "Squat bulgare": "Squat_bulgare.webp",
  "Squat classique": "Squat_classique.webp",
  "Squat élastique": "Squat_élastique.webp",
  "Squat KB sumo": "Squat_KB_sumo.webp",
  "Squat Smith machine": "Squat_Smith_machine.webp",
  "Squat sumo": "Squat_sumo.webp",
  "Squats au poids du corps": "Squats_au_poids_du_corps.webp",
  "Step-Up sur banc": "Step-Up_sur_banc.webp",
  "Step-ups": "Step-ups.webp",
  "Stiff Leg Deadlift": "Stiff_Leg_Deadlift.webp",
  "Swiss Ball Crunch": "Swiss_Ball_Crunch.webp",
  "Swiss Ball Pike": "Swiss_Ball_Pike.webp",
  "Tapis roulant intervalles": "Tapis_roulant_intervalles.webp",
  "Thruster": "Thruster.webp",
  "Tirage menton": "Upright_Row_haltères.webp",
  "Tirage nuque poulie haute": "Tirage_nuque_prise_large.webp",
  "Tirage poulie basse câble": "Tirage_poulie_basse_câble.webp",
  "Tirage unilatéral câble": "Tirage_unilatéral_câble.webp",
  "Tirage vertical large": "Tirage_vertical_large.webp",
  "Tire Flip (retourné de pneu)": "Tire_Flip__retourné_de_pneu_.webp",
  "Traction sur barre fixe": "Traction_sur_barre_fixe.webp",
  "Tractions supination": "Tractions_supination.webp",
  "Treadmill HIIT": "Treadmill_HIIT.webp",
  "Treadmill Incline Walk": "Treadmill_Incline_Walk.webp",
  "Treadmill Sprint": "Treadmill_Sprint.webp",
  "Tricep Pushdown corde": "Tricep_Pushdown_corde.webp",
  "TRX Atomic Push-up": "TRX_Atomic_Push-up.webp",
  "TRX Hamstring Curl": "TRX_Hamstring_Curl.webp",
  "TRX Pike": "TRX_Pike.webp",
  "TRX pistol squat": "TRX_pistol_squat.webp",
  "TRX Push-up": "TRX_Push_up.webp",
  "Tuck front lever (tenue)": "Tuck_front_lever__tenue_.webp",
  "Tuck Jump (saut groupé)": "Tuck_Jump__saut_groupé_.webp",
  "Tuck planche (tenue)": "Tuck_planche__tenue_.webp",
  "Tuck planche avancée (tenue)": "Tuck_planche_avancée__tenue_.webp",
  "V-ups": "V_ups.webp"
};
window.EXERCISE_IMAGES_V3 = EXERCISE_IMAGES_V3;
Object.keys(EXERCISE_IMAGES_V3).forEach(function (n) {
  var f = EXERCISE_IMAGES_V3[n];
  EXERCISE_IMAGES[n] = 'images/exercises/' + f;
  if (EXERCISE_IMAGES_V2.indexOf(f) < 0) EXERCISE_IMAGES_V2.push(f);
  if (EXERCISE_IMAGES_V2_11.indexOf(f) < 0) EXERCISE_IMAGES_V2_11.push(f);
});
// Vignette carrée d'une image 2:1 : montrer la case de DÉBUT (sinon le centre tombe sur la jonction)
window.awakImg21 = function (src) {
  var f = String(src || '').split('/').pop().split('?')[0];
  try { f = decodeURIComponent(f); } catch (e) { _awkE(e); }
  return EXERCISE_IMAGES_V2_11.indexOf(f) >= 0;
};
// v2066 : l'exercice a une nouvelle image 2:1 animée (début | fin) ?
// Sert à préférer les étirements animés tant que les anciennes images néon ne sont pas refaites.
window.awakImgAnimee = function (ex) {
  try {
    var s = ex && (EXERCISE_IMAGES[ex._baseName || ex.name] || EXERCISE_IMAGES[ex.name]);
    return !!(s && window.awakImg21(s));
  } catch (e) { return false; }
};
// Garde les éléments animés de la liste s'il y en a, sinon la liste entière.
window.awakPreferAnimes = function (l) {
  if (!Array.isArray(l) || !l.length) return l;
  var a = l.filter(window.awakImgAnimee);
  return a.length ? a : l;
};
// v1651 : images carrées où le personnage DEBOUT occupe toute la hauteur — cadre 2:3 (sinon tête ou pieds coupés)
var EXERCISE_IMAGES_V2_23 = ['Towel_Door_Row.webp', 'Standing_Side_Crunch.webp'];
window.EXERCISE_IMAGES_V2_23 = EXERCISE_IMAGES_V2_23;
// v1653 : postures de yoga (2 cases côte à côte + titre en bas) — cadre 2:3 calé au-dessus du titre
var EXERCISE_IMAGES_V2_YOGA = ['Respiration.webp', 'Chien_tête_en_bas.webp', 'Guerrier.webp', 'Posture_de_larbre.webp', 'Torsion_assise_v2.webp', 'Savasana.webp', 'Guerrier_2_triangle.webp', 'Chaise_tournée.webp', 'Demi-lune.webp', 'Pince_debout.webp', 'Respiration_profonde_v2.webp', 'Salutation_avancée.webp', 'Posture_du_corbeau.webp', 'Planche_latérale_yoga.webp', 'Posture_du_danseur.webp', 'Pont_roue.webp', 'Chaise.webp', 'Guerrier_3.webp', 'Planche_chaturanga.webp', 'Chat-vache.webp', 'Posture_enfant_v2.webp', 'Torsion_spinale_allongée_v2.webp', 'Pince_assise.webp', 'Jambes_contre_le_mur.webp', 'Étirement_cou_épaules.webp', 'Pont_doux.webp', 'Papillon.webp'];
window.EXERCISE_IMAGES_V2_YOGA = EXERCISE_IMAGES_V2_YOGA;
var EXERCISE_IMAGES_PILATES_BAS = {"Boomerang.webp": [0.5, 1], "Cercles_de_jambe.webp": [0.47, 0.89], "Ciseaux_Scissors.webp": [0.5, 1], "Coléoptère_Dead_Bug.webp": [0.5, 1], "Coup_de_pied_latéral_en_série.webp": [0.5, 1], "Criss_Cross_v2.webp": [0.5, 1], "Double_Leg_Stretch.webp": [0.5, 1], "Double_coup_de_pied_Double_Leg_Kick.webp": [0.5, 1], "Glute_bridge_léger.webp": [0.47, 0.89], "Grand_contrôle_Control_Balance.webp": [0.5, 1], "Jackknife_Canif.webp": [0.5, 1], "La_Scie_Saw.webp": [0.5, 1], "Le_Cent.webp": [0.47, 0.89], "Le_Cygne_Swan.webp": [0.5, 1], "Neck_Pull.webp": [0.5, 1], "Planche.webp": [0.47, 0.89], "Pont_sur_une_jambe.webp": [0.5, 1], "Roll_up.webp": [0.47, 0.89], "Rotation_assise.webp": [0.5, 1], "Roule_en_boule.webp": [0.5, 1], "Side_Kick.webp": [0.47, 0.89], "Single_Leg_Stretch.webp": [0.47, 0.89], "Sirène_Mermaid.webp": [0.5, 1], "Swimming.webp": [0.47, 0.89], "Teaser.webp": [0.47, 0.87], "Teaser_complet.webp": [0.5, 1], "Tire-bouchon_Corkscrew.webp": [0.5, 1], "Étirement_de_la_colonne.webp": [0.47, 0.89]};
window.EXERCISE_IMAGES_PILATES_BAS = EXERCISE_IMAGES_PILATES_BAS;
// v2030 : une image refaite en 2:1 (V3, début|fin côte à côte) n'est plus une image pilates
// en deux cases superposées : sinon on n'en montrait que la moitié du bas (Planche, Neck Pull,
// Jackknife, Coup de pied latéral, Sirène).
Object.keys(EXERCISE_IMAGES_V3).forEach(function (n) { delete EXERCISE_IMAGES_PILATES_BAS[EXERCISE_IMAGES_V3[n]]; });
EXERCISE_IMAGES_V2_YOGA.forEach(function (f) { if (EXERCISE_IMAGES_V2.indexOf(f) < 0) EXERCISE_IMAGES_V2.push(f); });
window.EXERCISE_IMAGES_V2_34 = EXERCISE_IMAGES_V2_34;
// Séance : la nouvelle image s'anime — on voit la position de DÉBUT en grand,
// puis celle de FIN, en boucle (fondu). Toucher = image entière en plein écran.
// Mouvement réduit demandé par le téléphone → image fixe entière (null).
window.awakAnimHTML = function (src, srcEnc) {
  // v1663 : yoga — pas d'animation : seulement la case qui montre la posture (à droite),
  // sans le bandeau-titre du bas.
  try {
    var _fy = String(src).split('/').pop();
    // v1664 : pilates — images en deux cases l'une SOUS l'autre : on garde la case du bas
    // (la posture), sans le bandeau-titre. [haut, bas] = portion de l'image à montrer.
    var _pb = EXERCISE_IMAGES_PILATES_BAS[_fy];
    if (_pb) {
      var _up = String(srcEnc || src).replace(/"/g, '&quot;').replace(/'/g, '%27');
      var _h = _pb[1] - _pb[0], _py = _h >= 1 ? 0 : Math.round(_pb[0] / (1 - _h) * 1000) / 10;
      return '<div class="awak-vis-carre awak-fixe-bas" onclick="window.awakZoomImage && awakZoomImage(this)" data-raw="' + String(src).replace(/"/g, '&quot;') + '" data-src="' + _up + '" '
        + 'style="--ar:' + (Math.round(1 / _h * 100) / 100) + ';position:relative;overflow:hidden;cursor:zoom-in;border-radius:14px;background-image:url(\'' + _up + '\');background-repeat:no-repeat;background-size:100% auto;background-position:0 ' + _py + '%;"></div>';
    }
    if (EXERCISE_IMAGES_V2_YOGA.indexOf(_fy) >= 0 || _fy === 'Respiration___centrage.webp') {
      var _uy = String(srcEnc || src).replace(/"/g, '&quot;').replace(/'/g, '%27');
      return '<div class="awak-vis-carre awak-yoga-fixe" onclick="window.awakZoomImage && awakZoomImage(this)" data-raw="' + String(src).replace(/"/g, '&quot;') + '" data-src="' + _uy + '" '
        + 'style="position:relative;overflow:hidden;cursor:zoom-in;background-image:url(\'' + _uy + '\');background-repeat:no-repeat;"></div>';
    }
  } catch (e) { _awkE(e); }
  try {
    if (!window.awakImageV2(src)) return null;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
    if (localStorage.getItem('awakImgFixe') === '1') return null;
  } catch (e) { return null; }
  var f = String(src).split('/').pop();
  var hb = EXERCISE_IMAGES_V2_HAUT_BAS.indexOf(f) >= 0;
  var p34 = EXERCISE_IMAGES_V2_34.indexOf(f) >= 0;
  var p11 = EXERCISE_IMAGES_V2_11.indexOf(f) >= 0;
  var p23 = EXERCISE_IMAGES_V2_23.indexOf(f) >= 0;
  var pYo = EXERCISE_IMAGES_V2_YOGA.indexOf(f) >= 0;
  var u = String(srcEnc || src).replace(/"/g, '&quot;').replace(/'/g, '%27');
  var fond = 'background-image:url(\'' + u + '\');';
  return '<div class="awak-vis-carre awak-anim' + (hb ? ' awak-anim-hb' : '') + (p34 ? ' awak-anim-34' : '') + (p11 ? ' awak-anim-11' : '') + (p23 ? ' awak-anim-23' : '') + (pYo ? ' awak-anim-23 awak-anim-yoga' : '') + '" onclick="window.awakZoomImage && awakZoomImage(this)" data-raw="' + String(src).replace(/"/g, '&quot;') + '" data-src="' + u + '" style="position:relative;width:100%;overflow:hidden;cursor:zoom-in;">'
    + '<div class="awak-ph awak-ph-a" style="' + fond + '"></div>'
    + '<div class="awak-ph awak-ph-b" style="' + fond + '"></div>'
    + '<div class="awak-ph-lbl" aria-hidden="true"><span class="a">Début</span><span class="b">Fin</span></div>'
    + window.awakAnimBouton(true)
    + '</div>';
};
// v1437 : bouton « Animation » (bas à droite de l'image) — arrête ou relance
// l'enchaînement début / fin. Le choix est mémorisé (awakImgFixe), comme
// l'interrupteur de Réglages › Entraînement.
window.awakAnimBouton = function (anime) {
  var ico = anime
    ? '<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>'
    : '<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>';
  return '<button type="button" class="awak-anim-btn" aria-label="' + (anime ? 'Arrêter l\'animation' : 'Animer l\'image') + '" onclick="event.stopPropagation();window.awakBasculerAnim(this)">' + ico + '<span>Animation</span></button>';
};
window.awakSetImgAnim = function (on) {
  try { if (on) localStorage.removeItem('awakImgFixe'); else localStorage.setItem('awakImgFixe', '1'); } catch (e) { _awkE(e); }
};
window.awakBasculerAnim = function (btn) {
  try {
    var box = btn.closest('.awak-vis-carre'); if (!box) return;
    var raw = box.getAttribute('data-raw') || '', u = box.getAttribute('data-src') || '';
    var anime = box.classList.contains('awak-anim');
    window.awakSetImgAnim(!anime);
    var html;
    if (anime) {
      // image fixe entière (les deux positions côte à côte)
      html = '<div class="awak-vis-carre" onclick="window.awakZoomImage && awakZoomImage(this)" data-raw="' + raw.replace(/"/g, '&quot;') + '" data-src="' + u + '" style="position:relative;width:100%;overflow:hidden;cursor:zoom-in;">'
        + '<div style="position:relative;z-index:1;width:100%;height:100%;display:flex;align-items:center;justify-content:center;">'
        + '<img src="' + u + '" alt="" style="width:100%;height:100%;object-fit:contain;display:block;"></div>'
        + window.awakAnimBouton(false) + '</div>';
    } else {
      html = window.awakAnimHTML(raw, u);
      if (!html) { try { if (window.showToast) showToast('Animation coupée : le téléphone demande moins de mouvement.', 'info', 3000); } catch (e) { _awkE(e); } return; }
    }
    box.outerHTML = html;
  } catch (e) { _awkE(e); }
};
window.awakImageV2 = function (src) {
  var f = String(src || '').split('/').pop().split('?')[0];
  try { f = decodeURIComponent(f); } catch (e) { _awkE(e); }
  return EXERCISE_IMAGES_V2.indexOf(f) >= 0;
};
(function () {
  try {
    var css = EXERCISE_IMAGES_V2.map(function (f) {
      var e = encodeURIComponent(f).replace(/'/g, '%27');
      return 'img[src*="images/exercises/' + f + '"],img[src*="images/exercises/' + e + '"]';
    }).join(',') + '{-webkit-clip-path:none!important;clip-path:none!important;filter:none!important;}';
    var st = document.createElement('style'); st.id = 'awakImagesV2'; st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  } catch (e) { _awkE(e); }
})();

})();

// v1623 : PRÉCHARGEMENT HORS LIGNE des images d'exercices qu'on risque de voir
// (historique, routines, programme du mentor actif…) : une fois par jour, en ligne,
// 25 s après l'ouverture. Elles passent par le service worker → cache durable.
// Une salle sans réseau affiche ainsi les images de la séance.
window.awakPrechargerImages = function (force, source) {
  try {
    if (!('caches' in window) || navigator.onLine === false) return;
    if (navigator.connection && navigator.connection.saveData) return;
    var jour = new Date().toISOString().slice(0, 10);
    if (!source && !force && localStorage.getItem('awakPrechargeImg') === jour) return;
    var noms = {};
    var marcher = function (o, prof) {
      if (!o || prof > 9) return;
      if (Array.isArray(o)) { for (var i = 0; i < o.length; i++) marcher(o[i], prof + 1); return; }
      if (typeof o !== 'object') return;
      for (var k in o) {
        var v = o[k];
        if ((k === 'name' || k === '_baseName' || k === 'exercise' || k === 'nom') && typeof v === 'string' && window.EXERCISE_IMAGES[v]) noms[v] = 1;
        else if (v && typeof v === 'object') marcher(v, prof + 1);
      }
    };
    if (source) marcher(source, 0);   // v1623 : séance qui démarre → ses images (et celles du remplacement)
    else for (var i = 0; i < localStorage.length; i++) {
      var cle = localStorage.key(i), val = localStorage.getItem(cle);
      if (!val || val.length > 3000000 || (val.charAt(0) !== '[' && val.charAt(0) !== '{')) continue;
      try { marcher(JSON.parse(val), 0); } catch (e) { /* valeur non JSON */ }
    }
    if (!source) try { if (typeof getActiveCelebrity === 'function') marcher(getActiveCelebrity(), 0); } catch (e) { _awkE(e); }
    var urls = Object.keys(noms).slice(0, 200).map(function (n) {
      return new URL(window.EXERCISE_IMAGES[n].split('/').map(function (seg, j) { return j === 0 ? seg : encodeURIComponent(seg).replace(/'/g, '%27'); }).join('/'), location.href).href;
    }).filter(function (u, j, t) { return t.indexOf(u) === j; });
    var n = 0, faits = 0;
    var suivant = function () {
      if (n >= urls.length) return;
      var u = urls[n++];
      caches.match(u, { ignoreSearch: true }).then(function (deja) {
        if (deja) return;
        return fetch(u).then(function () { faits++; });
      }).catch(function () {}).then(suivant);
    };
    for (var c = 0; c < 4; c++) suivant();
    if (!source) localStorage.setItem('awakPrechargeImg', jour);
  } catch (e) { _awkE(e); }
};
window.addEventListener('load', function () { setTimeout(function () { window.awakPrechargerImages(); }, 25000); });
