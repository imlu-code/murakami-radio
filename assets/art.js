'use strict';
/* 网点插画引擎（代码绘制，无图片素材） */
const MR_ART = (() => {
// ===== 网点花卉：先把形状画进遮罩，再按浓度在网格上打点 =====
const INK='60,74,72';
function leaf(g,x,y,len,wid,ang){g.save();g.translate(x,y);g.rotate(ang);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(wid,-len*.5,0,-len);g.quadraticCurveTo(-wid,-len*.5,0,0);g.restore();}
const kinds={
 lily(g,w,h,lines){ // 铃兰
  g.fillStyle='rgba(0,0,0,.75)';leaf(g,w*.38,h*.95,h*.62,w*.2,-.12);g.fill();
  g.fillStyle='rgba(0,0,0,.45)';leaf(g,w*.5,h*.97,h*.4,w*.15,.5);g.fill();
  lines.push(g=>{g.beginPath();g.moveTo(w*.48,h*.95);g.bezierCurveTo(w*.46,h*.55,w*.5,h*.32,w*.68,h*.3);g.bezierCurveTo(w*.8,h*.29,w*.88,h*.34,w*.9,h*.38);g.stroke();});
  [[.46,.6,1],[.5,.5,.9],[.55,.42,.85],[.62,.36,.75],[.72,.33,.65],[.82,.36,.5]].forEach(([bx,by,s])=>{
   g.fillStyle='rgba(0,0,0,.35)';g.beginPath();const r=w*.055*s;g.moveTo(w*bx-r,h*by+r*1.6);g.quadraticCurveTo(w*bx-r,h*by,w*bx,h*by);g.quadraticCurveTo(w*bx+r,h*by,w*bx+r,h*by+r*1.6);g.closePath();g.fill();});
 },
 bloom(g,w,h,lines){ // 大花：中心深、外缘浅
  const cx=w*.52,cy=h*.3,R=w*.3;
  for(let i=0;i<9;i++){const a=i/9*Math.PI*2;g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.ellipse(cx+Math.cos(a)*R*.55,cy+Math.sin(a)*R*.5,R*.42,R*.3,a,0,7);g.fill();}
  const gr=g.createRadialGradient(cx-R*.2,cy,0,cx,cy,R*.7);gr.addColorStop(0,'rgba(0,0,0,.9)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.arc(cx,cy,R*.7,0,7);g.fill();
  g.fillStyle='rgba(0,0,0,.3)';[[.42,.52,-1.9],[.6,.62,1.6],[.38,.75,-1.8]].forEach(([x,y,a])=>{leaf(g,w*x+(a>0?-w*.1:w*.12),h*y,w*.28,w*.08,a);g.fill();});
  lines.push(g=>{g.beginPath();g.moveTo(cx,cy+R*.6);g.bezierCurveTo(w*.44,h*.55,w*.5,h*.7,w*.47,h*.92);g.stroke();});
 },
 rose(g,w,h,lines){ // 玫瑰
  const cx=w*.48,cy=h*.25,R=w*.24;
  g.fillStyle='rgba(0,0,0,.35)';g.beginPath();for(let i=0;i<=12;i++){const a=i/12*Math.PI*2,r=R*(i%2?.85:1);g.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r*.85);}g.fill();
  const gr=g.createRadialGradient(cx,cy,0,cx,cy,R*.6);gr.addColorStop(0,'rgba(0,0,0,.85)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.arc(cx,cy,R*.6,0,7);g.fill();
  g.fillStyle='rgba(0,0,0,.4)';[[.47,.42,-1.2],[.49,.48,1.3],[.47,.62,-1.4],[.5,.72,.7]].forEach(([x,y,a])=>{leaf(g,w*x,h*y,w*.22,w*.08,a);g.fill();});
  g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(w*.64,h*.93,w*.06,w*.025,0,0,7);g.fill();
  lines.push(g=>{g.beginPath();g.moveTo(cx,cy+R*.8);g.lineTo(w*.47,h*.9);g.stroke();});
 }};

// ===== 更多植物 =====
const curve=(g,p)=>{g.beginPath();g.moveTo(p[0][0],p[0][1]);g.bezierCurveTo(p[1][0],p[1][1],p[2][0],p[2][1],p[3][0],p[3][1]);g.stroke();};
const K=a=>'rgba(0,0,0,'+a+')';
Object.assign(kinds,{
 tulip(g,w,h,L){const cx=w*.5,cy=h*.28,r=w*.15;g.fillStyle=K(.6);g.beginPath();g.moveTo(cx-r,cy-r*.6);g.lineTo(cx-r*.4,cy-r*.05);g.lineTo(cx,cy-r*.9);g.lineTo(cx+r*.4,cy-r*.05);g.lineTo(cx+r,cy-r*.6);g.quadraticCurveTo(cx+r*1.1,cy+r*1.3,cx,cy+r*1.25);g.quadraticCurveTo(cx-r*1.1,cy+r*1.3,cx-r,cy-r*.6);g.fill();
  g.fillStyle=K(.35);leaf(g,w*.5,h*.95,h*.46,w*.12,-.35);g.fill();leaf(g,w*.5,h*.95,h*.36,w*.1,.5);g.fill();
  L.push(g=>curve(g,[[cx,cy+r*1.2],[w*.53,h*.5],[w*.48,h*.75],[w*.5,h*.95]]));},
 fern(g,w,h,L){const P=t=>{const u=1-t;return[u*u*w*.42+2*u*t*w*.25+t*t*w*.66,u*u*h*.96+2*u*t*h*.38+t*t*h*.08]};
  for(let i=2;i<26;i++){const t=i/26,q=P(t),s=(1-t)*.85+.15;g.fillStyle=K(.22+.3*t);leaf(g,q[0],q[1],w*.22*s,w*.04*s,-1.35+t*.5);g.fill();leaf(g,q[0],q[1],w*.22*s,w*.04*s,1.05+t*.4);g.fill();}
  L.push(g=>{g.beginPath();for(let t=0;t<=1;t+=.02){const q=P(t);g.lineTo(q[0],q[1]);}g.stroke();});},
 dandelion(g,w,h,L){const cx=w*.5,cy=h*.27,R=w*.24;const gr=g.createRadialGradient(cx,cy,R*.15,cx,cy,R);gr.addColorStop(0,K(.75));gr.addColorStop(.25,K(.12));gr.addColorStop(.85,K(.4));gr.addColorStop(1,K(0));g.fillStyle=gr;g.beginPath();g.arc(cx,cy,R,0,7);g.fill();
  g.fillStyle=K(.5);[[.78,.15],[.84,.24],[.88,.1]].forEach(p=>{g.beginPath();g.arc(w*p[0],h*p[1],w*.018,0,7);g.fill();});
  g.fillStyle=K(.3);leaf(g,w*.48,h*.96,h*.25,w*.07,-.7);g.fill();leaf(g,w*.5,h*.96,h*.22,w*.07,.8);g.fill();
  L.push(g=>{curve(g,[[cx,cy+R*.2],[w*.47,h*.5],[w*.52,h*.75],[w*.49,h*.96]]);g.save();g.lineWidth*=.35;for(let i=0;i<48;i++){const a=i/48*Math.PI*2;g.beginPath();g.moveTo(cx+Math.cos(a)*R*.18,cy+Math.sin(a)*R*.18);g.lineTo(cx+Math.cos(a)*R*.95,cy+Math.sin(a)*R*.95);g.stroke();}g.restore();});},
 wheat(g,w,h,L){for(let i=0;i<13;i++){const y=h*(.1+i*.028),x=w*(.55-i*.008);g.fillStyle=K(.75-i*.03);g.save();g.translate(x,y);[-.5,.5].forEach(a=>{g.save();g.rotate(a);g.beginPath();g.ellipse(0,-w*.03,w*.026,w*.05,0,0,7);g.fill();g.restore();});g.restore();}
  g.fillStyle=K(.3);leaf(g,w*.48,h*.75,h*.4,w*.05,.45);g.fill();
  L.push(g=>curve(g,[[w*.55,h*.08],[w*.5,h*.4],[w*.5,h*.7],[w*.46,h*.96]]));},
 ginkgo(g,w,h,L){const fan=(x,y,a,r,al)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=K(al);g.beginPath();g.moveTo(0,0);g.arc(0,0,r,-Math.PI/2-.75,-Math.PI/2-.04);g.lineTo(0,-r*.7);g.arc(0,0,r,-Math.PI/2+.04,-Math.PI/2+.75);g.closePath();g.fill();g.restore();};
  [[.6,.2,-.2,.17,.7],[.42,.32,-.9,.14,.5],[.7,.4,.7,.15,.45],[.46,.55,-.6,.13,.35],[.62,.62,.9,.11,.4]].forEach(p=>fan(w*p[0],h*p[1],p[2],w*p[3]*1.4,p[4]));
  L.push(g=>curve(g,[[w*.6,h*.22],[w*.5,h*.5],[w*.58,h*.7],[w*.5,h*.95]]));},
 daisy(g,w,h,L){const cx=w*.5,cy=h*.26,R=w*.2;for(let i=0;i<18;i++){const a=i/18*Math.PI*2;g.save();g.translate(cx+Math.cos(a)*R*.55,cy+Math.sin(a)*R*.44);g.rotate(a);g.fillStyle=K(.22);g.beginPath();g.ellipse(0,0,R*.48,R*.09,0,0,7);g.fill();g.restore();}
  g.fillStyle=K(.95);g.beginPath();g.arc(cx,cy,R*.2,0,7);g.fill();g.fillStyle=K(.3);leaf(g,w*.5,h*.7,w*.25,w*.06,-1.1);g.fill();leaf(g,w*.5,h*.82,w*.22,w*.06,1.2);g.fill();
  L.push(g=>curve(g,[[cx,cy+R*.2],[w*.52,h*.5],[w*.48,h*.75],[w*.5,h*.95]]));},
 poppy(g,w,h,L){const cx=w*.56,cy=h*.24,R=w*.2;[[-.4,-.1],[.4,-.15],[-.25,.35],[.3,.3]].forEach(p=>{g.fillStyle=K(.5);g.beginPath();g.arc(cx+p[0]*R,cy+p[1]*R,R*.62,0,7);g.fill();});
  g.fillStyle=K(.95);g.beginPath();g.arc(cx,cy+R*.05,R*.18,0,7);g.fill();g.fillStyle=K(.45);g.beginPath();g.ellipse(w*.3,h*.4,w*.04,w*.065,.4,0,7);g.fill();
  L.push(g=>{curve(g,[[cx,cy+R*.3],[w*.6,h*.55],[w*.45,h*.75],[w*.5,h*.95]]);curve(g,[[w*.3,h*.44],[w*.28,h*.55],[w*.42,h*.7],[w*.49,h*.78]]);});},
 olive(g,w,h,L){for(let i=0;i<8;i++){const t=i/8,x=w*(.3+t*.45),y=h*(.85-t*.7);g.fillStyle=K(.25+t*.3);leaf(g,x,y,w*.2,w*.03,-1.9+t*.2);g.fill();leaf(g,x,y,w*.2,w*.03,.6-t*.2);g.fill();}
  g.fillStyle=K(.85);[[.42,.56],[.47,.6],[.6,.4]].forEach(p=>{g.beginPath();g.ellipse(w*p[0],h*p[1],w*.035,w*.05,.3,0,7);g.fill();});
  L.push(g=>curve(g,[[w*.28,h*.92],[w*.4,h*.6],[w*.6,h*.4],[w*.78,h*.12]]));}
});

// ===== A6 爵士物件 =====
Object.assign(kinds,{
 piano(g,w,h,L){g.save();g.translate(w*.5,h*.52);g.rotate(-.45);const kw=w*.07,n=11,x0=-kw*n/2,kh=h*.42;for(let i=0;i<n;i++){g.fillStyle=K(.16);g.fillRect(x0+i*kw+1,-kh/2,kw-2,kh);}[0,1,3,4,5,7,8].forEach(i=>{g.fillStyle=K(.92);g.fillRect(x0+(i+1)*kw-kw*.3,-kh/2,kw*.6,kh*.6);});g.fillStyle=K(.6);g.fillRect(x0-kw*.3,-kh/2-h*.06,kw*(n+.6),h*.06);g.restore();},
 sax(g,w,h,L){g.lineCap='round';g.lineJoin='round';g.strokeStyle=K(.55);g.lineWidth=w*.085;g.beginPath();g.moveTo(w*.5,h*.2);g.lineTo(w*.48,h*.68);g.quadraticCurveTo(w*.47,h*.86,w*.6,h*.85);g.quadraticCurveTo(w*.7,h*.84,w*.7,h*.7);g.stroke();g.fillStyle=K(.7);g.beginPath();g.ellipse(w*.71,h*.66,w*.1,w*.04,-.2,0,7);g.fill();g.lineWidth=w*.03;g.beginPath();g.moveTo(w*.5,h*.2);g.quadraticCurveTo(w*.5,h*.1,w*.38,h*.1);g.stroke();g.fillStyle=K(.95);for(let i=0;i<6;i++){g.beginPath();g.arc(w*.47,h*(.3+i*.06),w*.018,0,7);g.fill();}},
 trumpet(g,w,h,L){g.save();g.translate(w*.5,h*.5);g.rotate(-.35);g.fillStyle=K(.55);g.fillRect(-w*.38,-w*.025,w*.6,w*.05);g.fillRect(-w*.2,w*.05,w*.38,w*.05);g.beginPath();g.moveTo(w*.2,-w*.03);g.lineTo(w*.38,-w*.12);g.lineTo(w*.38,w*.12);g.lineTo(w*.2,w*.03);g.fill();g.fillStyle=K(.85);for(let i=0;i<3;i++)g.fillRect(-w*.1+i*w*.07,-w*.12,w*.035,w*.22);g.fillStyle=K(.7);g.fillRect(-w*.42,-w*.015,w*.05,w*.03);g.restore();},
 bass(g,w,h,L){const cx=w*.5;g.fillStyle=K(.45);g.beginPath();g.ellipse(cx,h*.52,w*.17,h*.12,0,0,7);g.fill();g.beginPath();g.ellipse(cx,h*.75,w*.22,h*.15,0,0,7);g.fill();g.fillStyle=K(.85);g.fillRect(cx-w*.025,h*.1,w*.05,h*.45);g.beginPath();g.arc(cx,h*.08,w*.04,0,7);g.fill();L.push(g=>{g.save();g.lineWidth*=.4;for(let i=-1.5;i<=1.5;i++){g.beginPath();g.moveTo(cx+i*w*.01,h*.12);g.lineTo(cx+i*w*.025,h*.82);g.stroke();}g.restore();[-1,1].forEach(s=>{g.beginPath();g.moveTo(cx+s*w*.09,h*.6);g.bezierCurveTo(cx+s*w*.06,h*.65,cx+s*w*.12,h*.7,cx+s*w*.09,h*.76);g.stroke();});g.beginPath();g.moveTo(cx,h*.9);g.lineTo(cx,h*.97);g.stroke();});},
 cat(g,w,h,L){g.fillStyle=K(.6);g.beginPath();g.ellipse(w*.5,h*.7,w*.2,h*.2,0,0,7);g.fill();g.beginPath();g.arc(w*.5,h*.38,w*.13,0,7);g.fill();g.beginPath();g.moveTo(w*.39,h*.33);g.lineTo(w*.4,h*.2);g.lineTo(w*.47,h*.28);g.fill();g.beginPath();g.moveTo(w*.61,h*.33);g.lineTo(w*.6,h*.2);g.lineTo(w*.53,h*.28);g.fill();g.globalCompositeOperation='destination-out';[.45,.55].forEach(x=>{g.beginPath();g.ellipse(w*x,h*.38,w*.014,w*.028,0,0,7);g.fill();});g.globalCompositeOperation='source-over';L.push(g=>{g.save();g.lineWidth*=3;curve(g,[[w*.68,h*.82],[w*.85,h*.85],[w*.86,h*.65],[w*.78,h*.55]]);g.restore();});},
 shoe(g,w,h,L){g.fillStyle=K(.35);g.beginPath();g.moveTo(w*.15,h*.62);g.quadraticCurveTo(w*.2,h*.42,w*.4,h*.44);g.lineTo(w*.5,h*.38);g.quadraticCurveTo(w*.6,h*.42,w*.66,h*.5);g.quadraticCurveTo(w*.85,h*.55,w*.88,h*.64);g.lineTo(w*.15,h*.66);g.fill();g.fillStyle=K(.85);g.fillRect(w*.13,h*.64,w*.77,h*.04);g.fillStyle=K(.7);g.beginPath();g.moveTo(w*.3,h*.6);g.lineTo(w*.55,h*.46);g.lineTo(w*.6,h*.5);g.lineTo(w*.38,h*.62);g.fill();L.push(g=>{for(let i=0;i<4;i++){g.beginPath();g.moveTo(w*(.44+i*.035),h*(.44+i*.012));g.lineTo(w*(.47+i*.035),h*(.47+i*.012));g.stroke();}});},
 coffee(g,w,h,L){g.fillStyle=K(.5);g.beginPath();g.moveTo(w*.32,h*.45);g.lineTo(w*.64,h*.45);g.lineTo(w*.6,h*.68);g.quadraticCurveTo(w*.48,h*.72,w*.36,h*.68);g.fill();g.fillStyle=K(.9);g.beginPath();g.ellipse(w*.48,h*.45,w*.16,w*.035,0,0,7);g.fill();g.fillStyle=K(.3);g.beginPath();g.ellipse(w*.48,h*.72,w*.27,w*.05,0,0,7);g.fill();L.push(g=>{g.beginPath();g.ellipse(w*.66,h*.54,w*.05,h*.05,0,-1.5,1.5);g.stroke();[.42,.52].forEach(x=>curve(g,[[w*x,h*.4],[w*(x-.04),h*.33],[w*(x+.04),h*.28],[w*x,h*.2]]));});},
 player(g,w,h,L){g.fillStyle=K(.7);g.beginPath();g.arc(w*.42,h*.24,w*.07,0,7);g.fill();g.beginPath();g.moveTo(w*.3,h*.35);g.quadraticCurveTo(w*.42,h*.3,w*.54,h*.36);g.lineTo(w*.58,h*.92);g.lineTo(w*.28,h*.92);g.closePath();g.fill();g.save();g.translate(w*.48,h*.26);g.rotate(-.45);g.fillStyle=K(.9);g.fillRect(0,-w*.015,w*.28,w*.03);g.beginPath();g.moveTo(w*.26,0);g.lineTo(w*.36,-w*.07);g.lineTo(w*.36,w*.07);g.fill();g.restore();g.strokeStyle=K(.7);g.lineWidth=w*.05;g.lineCap='round';g.beginPath();g.moveTo(w*.5,h*.4);g.lineTo(w*.6,h*.3);g.stroke();L.push(g=>{g.beginPath();g.moveTo(w*.15,h*.95);g.lineTo(w*.85,h*.95);g.stroke();});}
});

// ===== 首屏：三角钢琴（俯视，琴盖支起） =====
kinds.grand=function(g,w,h,L){
  const kx=w*.2,kw=w*.6,ky=h*.74;           // 键盘左端、宽度、位置
  // 琴身：直边在左，弧形尾部向上收
  g.fillStyle=K(.62);g.beginPath();
  g.moveTo(kx,ky);g.lineTo(kx,h*.14);
  g.quadraticCurveTo(kx,h*.05,kx+w*.1,h*.06);
  g.bezierCurveTo(kx+w*.26,h*.08,kx+w*.22,h*.36,kx+w*.4,h*.44);
  g.bezierCurveTo(kx+w*.56,h*.5,kx+kw,h*.55,kx+kw,ky);g.closePath();g.fill();
  // 支起的琴盖：更深的一片，盖住右半边
  g.fillStyle=K(.88);g.beginPath();
  g.moveTo(kx+w*.06,ky-h*.04);g.lineTo(kx+w*.03,h*.15);
  g.bezierCurveTo(kx+w*.2,h*.12,kx+w*.3,h*.38,kx+w*.5,h*.47);
  g.lineTo(kx+kw-w*.03,ky-h*.04);g.closePath();g.fill();
  // 键盘：白键浅、黑键深
  g.fillStyle=K(.18);g.fillRect(kx,ky,kw,h*.06);
  const n=22,kk=kw/n;
  // 琴凳
  g.fillStyle=K(.5);g.fillRect(kx+w*.15,h*.86,w*.3,h*.035);
  L.push(g=>{
    g.save();g.lineWidth*=.6;g.beginPath();g.moveTo(kx+w*.03,h*.15);g.bezierCurveTo(kx+w*.2,h*.12,kx+w*.3,h*.38,kx+w*.5,h*.47);g.lineTo(kx+kw-w*.03,ky-h*.04);g.stroke();g.restore();   // 琴盖边线
    g.save();g.lineWidth*=1.8;for(let i=0;i<n-1;i++){const m=i%7;if(m===2||m===6)continue;const x=kx+(i+1)*kk;g.beginPath();g.moveTo(x,ky);g.lineTo(x,ky+h*.035);g.stroke();}g.restore();   // 黑键
    g.save();g.lineWidth*=.5;for(let i=0;i<=n;i++){g.beginPath();g.moveTo(kx+i*kk,ky);g.lineTo(kx+i*kk,ky+h*.06);g.stroke();}g.restore();
    [[.04,.81],[.56,.81]].forEach(q=>{g.beginPath();g.moveTo(kx+w*q[0],ky+h*.06);g.lineTo(kx+w*q[0],h*q[1]+h*.05);g.stroke();});  // 琴腿
    [[.18,.895],[.42,.895]].forEach(q=>{g.beginPath();g.moveTo(kx+w*q[0],h*q[1]);g.lineTo(kx+w*q[0],h*.95);g.stroke();});      // 凳腿
    g.beginPath();g.moveTo(w*.05,h*.96);g.lineTo(w*.95,h*.96);g.stroke();            // 地线
  });
};

// ===== 村上作品物件 =====
kinds.moons=function(g,w,h,L){g.fillStyle=K(.75);g.beginPath();g.arc(w*.42,h*.36,w*.17,0,7);g.fill();g.fillStyle=K(.35);g.beginPath();g.arc(w*.66,h*.5,w*.1,0,7);g.fill();g.fillStyle=K(.25);g.fillRect(w*.1,h*.82,w*.8,h*.04);L.push(g=>{g.beginPath();g.moveTo(w*.1,h*.8);g.lineTo(w*.9,h*.8);g.stroke();});};
kinds.well=function(g,w,h,L){g.fillStyle=K(.5);g.beginPath();g.ellipse(w*.5,h*.62,w*.28,h*.07,0,0,7);g.fill();g.fillRect(w*.22,h*.62,w*.56,h*.22);g.beginPath();g.ellipse(w*.5,h*.84,w*.28,h*.07,0,0,7);g.fill();g.fillStyle=K(.98);g.beginPath();g.ellipse(w*.5,h*.62,w*.22,h*.05,0,0,7);g.fill();L.push(g=>{[[.3,.62],[.7,.62]].forEach(q=>{g.beginPath();g.moveTo(w*q[0],h*q[1]);g.lineTo(w*q[0],h*.3);g.stroke();});g.beginPath();g.moveTo(w*.26,h*.3);g.lineTo(w*.74,h*.3);g.stroke();g.beginPath();g.moveTo(w*.5,h*.3);g.lineTo(w*.5,h*.55);g.stroke();});};

// ===== 更多乐器 =====
kinds.guitar=function(g,w,h,L){g.save();g.translate(w*.5,h*.55);g.rotate(.35);g.fillStyle=K(.5);g.beginPath();g.ellipse(0,h*.14,w*.2,h*.15,0,0,7);g.fill();g.beginPath();g.ellipse(0,-h*.04,w*.15,h*.11,0,0,7);g.fill();g.fillStyle=K(.98);g.beginPath();g.arc(0,h*.04,w*.055,0,7);g.fill();g.fillStyle=K(.85);g.fillRect(-w*.025,-h*.45,w*.05,h*.36);g.fillRect(-w*.04,-h*.5,w*.08,h*.07);g.fillRect(-w*.07,h*.2,w*.14,h*.025);g.restore();};
kinds.drums=function(g,w,h,L){g.fillStyle=K(.45);g.beginPath();g.ellipse(w*.5,h*.66,w*.24,h*.17,0,0,7);g.fill();g.fillStyle=K(.7);g.beginPath();g.ellipse(w*.5,h*.66,w*.1,h*.07,0,0,7);g.fill();g.fillStyle=K(.55);[[.27,.42],[.73,.42]].forEach(q=>{g.beginPath();g.ellipse(w*q[0],h*q[1],w*.1,h*.04,0,0,7);g.fill();g.fillRect(w*(q[0]-.1),h*q[1],w*.2,h*.07);});g.fillStyle=K(.35);g.beginPath();g.ellipse(w*.82,h*.22,w*.14,h*.025,-.15,0,7);g.fill();L.push(g=>{g.beginPath();g.moveTo(w*.82,h*.22);g.lineTo(w*.84,h*.9);g.stroke();[[.35,.15,.48,.38],[.62,.12,.55,.38]].forEach(q=>{g.beginPath();g.moveTo(w*q[0],h*q[1]);g.lineTo(w*q[2],h*q[3]);g.stroke();});});};
kinds.violin=function(g,w,h,L){g.save();g.translate(w*.5,h*.55);g.rotate(-.3);g.fillStyle=K(.55);g.beginPath();g.ellipse(0,-h*.08,w*.13,h*.1,0,0,7);g.fill();g.beginPath();g.ellipse(0,h*.14,w*.16,h*.12,0,0,7);g.fill();g.fillStyle=K(.15);g.fillRect(-w*.06,h*.02,w*.12,h*.03);g.fillStyle=K(.9);g.fillRect(-w*.018,-h*.42,w*.036,h*.36);g.beginPath();g.arc(0,-h*.43,w*.03,0,7);g.fill();g.restore();L.push(g=>{g.beginPath();g.moveTo(w*.2,h*.2);g.lineTo(w*.86,h*.88);g.stroke();});};
kinds.clarinet=function(g,w,h,L){g.save();g.translate(w*.5,h*.5);g.rotate(.5);g.fillStyle=K(.8);g.fillRect(-w*.03,-h*.42,w*.06,h*.74);g.beginPath();g.moveTo(-w*.03,h*.32);g.lineTo(-w*.09,h*.44);g.lineTo(w*.09,h*.44);g.lineTo(w*.03,h*.32);g.fill();g.fillStyle=K(.4);for(let i=0;i<5;i++)g.fillRect(-w*.05,-h*.3+i*h*.12,w*.1,h*.012);g.restore();};

kinds.mic=function(g,w,h,L){g.fillStyle=K(.7);g.beginPath();g.ellipse(w*.5,h*.3,w*.13,h*.15,0,0,7);g.fill();g.fillStyle=K(.3);g.fillRect(w*.47,h*.45,w*.06,h*.08);L.push(g=>{g.beginPath();g.moveTo(w*.5,h*.53);g.lineTo(w*.5,h*.9);g.stroke();g.beginPath();g.moveTo(w*.34,h*.92);g.lineTo(w*.66,h*.92);g.stroke();g.beginPath();g.arc(w*.5,h*.32,w*.2,.25,Math.PI-.25);g.stroke();});};
kinds.record=function(g,w,h,L){const cx=w*.5,cy=h*.5,R=w*.36;g.fillStyle=K(.85);g.beginPath();g.arc(cx,cy,R,0,7);g.fill();g.fillStyle=K(.3);g.beginPath();g.arc(cx,cy,R*.33,0,7);g.fill();L.push(g=>{g.save();g.lineWidth*=.4;for(let r=R*.45;r<R*.95;r+=R*.12){g.beginPath();g.arc(cx,cy,r,0,7);g.stroke();}g.restore();});};

// ===== 第二批乐器 / 物件 =====
kinds.ukulele=function(g,w,h,L){g.save();g.translate(w*.5,h*.56);g.rotate(-.4);g.fillStyle=K(.5);g.beginPath();g.ellipse(0,h*.12,w*.15,h*.11,0,0,7);g.fill();g.beginPath();g.ellipse(0,-h*.02,w*.11,h*.08,0,0,7);g.fill();g.fillStyle=K(.98);g.beginPath();g.arc(0,h*.04,w*.045,0,7);g.fill();g.fillStyle=K(.85);g.fillRect(-w*.02,-h*.32,w*.04,h*.26);g.fillRect(-w*.035,-h*.38,w*.07,h*.07);g.restore();};
kinds.cello=function(g,w,h,L){const cx=w*.5;g.fillStyle=K(.55);g.beginPath();g.ellipse(cx,h*.42,w*.14,h*.11,0,0,7);g.fill();g.beginPath();g.ellipse(cx,h*.66,w*.18,h*.14,0,0,7);g.fill();g.fillStyle=K(.9);g.fillRect(cx-w*.02,h*.08,w*.04,h*.34);g.beginPath();g.arc(cx,h*.07,w*.035,0,7);g.fill();L.push(g=>{g.beginPath();g.moveTo(cx,h*.8);g.lineTo(cx,h*.95);g.stroke();g.beginPath();g.moveTo(w*.14,h*.48);g.lineTo(w*.88,h*.6);g.stroke();});};
kinds.baton=function(g,w,h,L){g.fillStyle=K(.8);g.beginPath();g.ellipse(w*.3,h*.72,w*.05,w*.035,-.7,0,7);g.fill();L.push(g=>{g.beginPath();g.moveTo(w*.3,h*.72);g.lineTo(w*.78,h*.22);g.stroke();g.save();g.lineWidth*=.5;g.setLineDash([2,5]);g.beginPath();g.arc(w*.55,h*.4,w*.3,-2.6,-.4);g.stroke();g.beginPath();g.arc(w*.55,h*.45,w*.38,-2.4,-.6);g.stroke();g.restore();});};
kinds.whistle=function(g,w,h,L){g.fillStyle=K(.7);g.beginPath();g.ellipse(w*.32,h*.55,w*.11,w*.07,0,0,7);g.fill();g.globalCompositeOperation='destination-out';g.beginPath();g.arc(w*.4,h*.55,w*.025,0,7);g.fill();g.globalCompositeOperation='source-over';g.fillStyle=K(.85);[[.6,.42,1],[.74,.3,.8],[.7,.56,.7]].forEach(q=>{g.beginPath();g.ellipse(w*q[0],h*q[1],w*.04*q[2],w*.03*q[2],-.4,0,7);g.fill();});L.push(g=>{[[.6,.42,1],[.74,.3,.8],[.7,.56,.7]].forEach(q=>{g.beginPath();g.moveTo(w*(q[0]+.035*q[2]),h*q[1]);g.lineTo(w*(q[0]+.035*q[2]),h*(q[1]-.14*q[2]));g.stroke();});});};
kinds.bells=function(g,w,h,L){const b=(x,y,s,a)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=K(.6);g.beginPath();g.moveTo(-w*.1*s,h*.12*s);g.quadraticCurveTo(-w*.09*s,-h*.1*s,0,-h*.11*s);g.quadraticCurveTo(w*.09*s,-h*.1*s,w*.1*s,h*.12*s);g.closePath();g.fill();g.fillStyle=K(.9);g.beginPath();g.arc(0,h*.14*s,w*.025*s,0,7);g.fill();g.restore();};b(w*.4,h*.55,1,-.25);b(w*.62,h*.58,.9,.25);g.fillStyle=K(.4);leaf(g,w*.5,h*.38,w*.18,w*.05,-1);g.fill();leaf(g,w*.5,h*.38,w*.18,w*.05,1);g.fill();};
kinds.radio=function(g,w,h,L){g.fillStyle=K(.45);g.beginPath();g.roundRect(w*.16,h*.36,w*.68,h*.38,w*.05);g.fill();g.fillStyle=K(.85);g.beginPath();g.arc(w*.36,h*.56,w*.11,0,7);g.fill();g.fillStyle=K(.15);g.fillRect(w*.54,h*.44,w*.22,h*.07);g.fillStyle=K(.8);[.6,.7].forEach(x=>{g.beginPath();g.arc(w*x,h*.64,w*.03,0,7);g.fill();});L.push(g=>{g.beginPath();g.moveTo(w*.7,h*.36);g.lineTo(w*.82,h*.12);g.stroke();g.beginPath();g.moveTo(w*.3,h*.74);g.lineTo(w*.28,h*.8);g.moveTo(w*.7,h*.74);g.lineTo(w*.72,h*.8);g.stroke();});};
kinds.headphones=function(g,w,h,L){g.fillStyle=K(.8);[.26,.74].forEach(x=>{g.beginPath();g.roundRect(w*x-w*.08,h*.5,w*.16,h*.22,w*.05);g.fill();});L.push(g=>{g.save();g.lineWidth*=3.2;g.beginPath();g.arc(w*.5,h*.52,w*.25,Math.PI,0);g.stroke();g.restore();});};
kinds.metronome=function(g,w,h,L){g.fillStyle=K(.55);g.beginPath();g.moveTo(w*.38,h*.18);g.lineTo(w*.62,h*.18);g.lineTo(w*.74,h*.84);g.lineTo(w*.26,h*.84);g.closePath();g.fill();g.fillStyle=K(.15);g.beginPath();g.moveTo(w*.42,h*.3);g.lineTo(w*.58,h*.3);g.lineTo(w*.64,h*.66);g.lineTo(w*.36,h*.66);g.closePath();g.fill();g.fillStyle=K(.95);g.fillRect(w*.53,h*.36,w*.06,h*.04);L.push(g=>{g.save();g.lineWidth*=1.6;g.beginPath();g.moveTo(w*.5,h*.66);g.lineTo(w*.6,h*.24);g.stroke();g.restore();});};
kinds.harmonica=function(g,w,h,L){g.save();g.translate(w*.5,h*.5);g.rotate(-.2);g.fillStyle=K(.4);g.fillRect(-w*.34,-h*.07,w*.68,h*.14);g.fillStyle=K(.85);g.fillRect(-w*.34,-h*.07,w*.68,h*.035);g.fillRect(-w*.34,h*.035,w*.68,h*.035);g.fillStyle=K(.95);for(let i=0;i<10;i++)g.fillRect(-w*.31+i*w*.064,-h*.02,w*.03,h*.04);g.restore();};
kinds.accordion=function(g,w,h,L){g.fillStyle=K(.75);g.fillRect(w*.14,h*.3,w*.16,h*.42);g.fillRect(w*.7,h*.3,w*.16,h*.42);for(let i=0;i<7;i++){g.fillStyle=K(i%2?.25:.5);g.beginPath();const x=w*(.3+i*.057);g.moveTo(x,h*.3);g.lineTo(x+w*.057,h*.33);g.lineTo(x+w*.057,h*.69);g.lineTo(x,h*.72);g.closePath();g.fill();}g.fillStyle=K(.98);for(let i=0;i<5;i++){g.beginPath();g.arc(w*.78,h*(.36+i*.07),w*.018,0,7);g.fill();}};
kinds.flute=function(g,w,h,L){g.save();g.translate(w*.5,h*.5);g.rotate(-.55);g.fillStyle=K(.7);g.fillRect(-w*.42,-w*.022,w*.84,w*.044);g.fillStyle=K(.98);for(let i=0;i<7;i++){g.beginPath();g.arc(-w*.1+i*w*.065,0,w*.014,0,7);g.fill();}g.fillStyle=K(.95);g.beginPath();g.ellipse(-w*.33,0,w*.02,w*.012,0,0,7);g.fill();g.restore();};
kinds.trombone=function(g,w,h,L){g.save();g.translate(w*.5,h*.5);g.rotate(-.3);g.fillStyle=K(.55);g.fillRect(-w*.4,-h*.1,w*.62,w*.035);g.fillRect(-w*.4,h*.04,w*.62,w*.035);g.fillRect(-w*.42,-h*.1,w*.035,h*.18);g.beginPath();g.moveTo(w*.2,-h*.1);g.lineTo(w*.4,-h*.2);g.lineTo(w*.4,h*.02);g.lineTo(w*.2,-h*.06);g.fill();g.restore();};
kinds.vibes=function(g,w,h,L){for(let i=0;i<9;i++){const bh=h*(.32-i*.022);g.fillStyle=K(i%2?.55:.75);g.fillRect(w*(.14+i*.08),h*.42-bh/2,w*.06,bh);}L.push(g=>{g.beginPath();g.moveTo(w*.12,h*.66);g.lineTo(w*.88,h*.6);g.stroke();[[.3,.15,.4,.32],[.62,.12,.55,.3]].forEach(q=>{g.beginPath();g.moveTo(w*q[0],h*q[1]);g.lineTo(w*q[2],h*q[3]);g.stroke();g.beginPath();g.arc(w*q[2],h*q[3],w*.025,0,7);g.stroke();});});};

// ===== 主题物件 =====
kinds.letter=function(g,w,h,L){g.save();g.translate(w*.5,h*.52);g.rotate(-.12);g.fillStyle=K(.35);g.fillRect(-w*.34,-h*.2,w*.68,h*.4);g.fillStyle=K(.6);g.beginPath();g.moveTo(-w*.34,-h*.2);g.lineTo(0,h*.04);g.lineTo(w*.34,-h*.2);g.closePath();g.fill();g.fillStyle=K(.85);g.fillRect(w*.16,-h*.17,w*.12,h*.1);g.restore();L.push(g=>{g.save();g.translate(w*.5,h*.52);g.rotate(-.12);g.strokeRect(-w*.34,-h*.2,w*.68,h*.4);g.restore();});};
kinds.book=function(g,w,h,L){g.fillStyle=K(.45);g.beginPath();g.moveTo(w*.5,h*.36);g.quadraticCurveTo(w*.32,h*.28,w*.12,h*.32);g.lineTo(w*.12,h*.72);g.quadraticCurveTo(w*.32,h*.68,w*.5,h*.76);g.fill();g.fillStyle=K(.3);g.beginPath();g.moveTo(w*.5,h*.36);g.quadraticCurveTo(w*.68,h*.28,w*.88,h*.32);g.lineTo(w*.88,h*.72);g.quadraticCurveTo(w*.68,h*.68,w*.5,h*.76);g.fill();L.push(g=>{g.beginPath();g.moveTo(w*.5,h*.36);g.lineTo(w*.5,h*.76);g.stroke();g.save();g.lineWidth*=.5;for(let i=0;i<5;i++){const y=h*(.42+i*.06);g.beginPath();g.moveTo(w*.18,y);g.lineTo(w*.44,y+h*.01);g.moveTo(w*.56,y+h*.01);g.lineTo(w*.82,y);g.stroke();}g.restore();});};
kinds.film=function(g,w,h,L){g.fillStyle=K(.8);g.beginPath();g.arc(w*.36,h*.3,w*.12,0,7);g.fill();g.beginPath();g.arc(w*.62,h*.3,w*.12,0,7);g.fill();g.fillStyle=K(.6);g.fillRect(w*.22,h*.44,w*.46,h*.24);g.beginPath();g.moveTo(w*.68,h*.52);g.lineTo(w*.84,h*.44);g.lineTo(w*.84,h*.68);g.lineTo(w*.68,h*.6);g.fill();g.globalCompositeOperation='destination-out';[.36,.62].forEach(x=>{g.beginPath();g.arc(w*x,h*.3,w*.03,0,7);g.fill();});g.globalCompositeOperation='source-over';};
kinds.globe=function(g,w,h,L){g.fillStyle=K(.4);g.beginPath();g.arc(w*.5,h*.42,w*.26,0,7);g.fill();g.fillStyle=K(.75);g.beginPath();g.ellipse(w*.42,h*.36,w*.09,h*.07,.5,0,7);g.fill();g.beginPath();g.ellipse(w*.6,h*.5,w*.07,h*.09,-.3,0,7);g.fill();L.push(g=>{g.beginPath();g.arc(w*.5,h*.42,w*.32,.6,Math.PI-.6);g.stroke();g.beginPath();g.moveTo(w*.5,h*.72);g.lineTo(w*.5,h*.86);g.moveTo(w*.38,h*.88);g.lineTo(w*.62,h*.88);g.stroke();});};
kinds.shoe=function(g,w,h,L){g.fillStyle=K(.35);g.beginPath();g.moveTo(w*.15,h*.62);g.quadraticCurveTo(w*.2,h*.42,w*.4,h*.44);g.lineTo(w*.5,h*.38);g.quadraticCurveTo(w*.6,h*.42,w*.66,h*.5);g.quadraticCurveTo(w*.85,h*.55,w*.88,h*.64);g.lineTo(w*.15,h*.66);g.fill();g.fillStyle=K(.85);g.fillRect(w*.13,h*.64,w*.77,h*.04);g.fillStyle=K(.7);g.beginPath();g.moveTo(w*.3,h*.6);g.lineTo(w*.55,h*.46);g.lineTo(w*.6,h*.5);g.lineTo(w*.38,h*.62);g.fill();L.push(g=>{for(let i=0;i<4;i++){g.beginPath();g.moveTo(w*(.44+i*.035),h*(.44+i*.012));g.lineTo(w*(.47+i*.035),h*(.47+i*.012));g.stroke();}});};
kinds.cat=function(g,w,h,L){g.fillStyle=K(.6);g.beginPath();g.ellipse(w*.5,h*.7,w*.2,h*.2,0,0,7);g.fill();g.beginPath();g.arc(w*.5,h*.38,w*.13,0,7);g.fill();g.beginPath();g.moveTo(w*.39,h*.33);g.lineTo(w*.4,h*.2);g.lineTo(w*.47,h*.28);g.fill();g.beginPath();g.moveTo(w*.61,h*.33);g.lineTo(w*.6,h*.2);g.lineTo(w*.53,h*.28);g.fill();g.globalCompositeOperation='destination-out';[.45,.55].forEach(x=>{g.beginPath();g.ellipse(w*x,h*.38,w*.014,w*.028,0,0,7);g.fill();});g.globalCompositeOperation='source-over';L.push(g=>{g.save();g.lineWidth*=3;g.beginPath();g.moveTo(w*.68,h*.82);g.bezierCurveTo(w*.85,h*.85,w*.86,h*.65,w*.78,h*.55);g.stroke();g.restore();});};
kinds.coffee=function(g,w,h,L){g.fillStyle=K(.5);g.beginPath();g.moveTo(w*.32,h*.45);g.lineTo(w*.64,h*.45);g.lineTo(w*.6,h*.68);g.quadraticCurveTo(w*.48,h*.72,w*.36,h*.68);g.fill();g.fillStyle=K(.9);g.beginPath();g.ellipse(w*.48,h*.45,w*.16,w*.035,0,0,7);g.fill();g.fillStyle=K(.3);g.beginPath();g.ellipse(w*.48,h*.72,w*.27,w*.05,0,0,7);g.fill();L.push(g=>{g.beginPath();g.ellipse(w*.66,h*.54,w*.05,h*.05,0,-1.5,1.5);g.stroke();[.42,.52].forEach(x=>{g.beginPath();g.moveTo(w*x,h*.4);g.bezierCurveTo(w*(x-.04),h*.33,w*(x+.04),h*.28,w*x,h*.2);g.stroke();});});};
/* 网点位图按「主题 + 尺寸」缓存：同一图案只算一次，列表重渲染时只做一次 drawImage */
const DEFAULT_KIND = 'trumpet';
const artCache = new Map();
const CACHE_MAX = 48;

function motifMask(kind, w, h) {
  const m = document.createElement('canvas');
  m.width = w; m.height = h;
  const mg = m.getContext('2d'), lines = [];
  const draw = kinds[kind];
  if (draw) {
    try { draw(mg, w, h, lines); return { mg, lines }; }
    catch (err) { console.warn('motif "' + kind + '" failed, using default', err); }
    mg.clearRect(0, 0, w, h);
    lines.length = 0;
  }
  kinds[DEFAULT_KIND](mg, w, h, lines);
  return { mg, lines };
}

function paint(kind, w, h, dpr) {
  const key = kind + '@' + w + 'x' + h + '@' + dpr;
  const hit = artCache.get(key);
  if (hit) return hit;
  const { mg, lines } = motifMask(kind, w, h);
  const out = document.createElement('canvas');
  out.width = w; out.height = h;
  const data = mg.getImageData(0, 0, w, h).data, g = out.getContext('2d');
  const step = Math.max(1.8 * dpr, w / (w < 160 ? 34 : 105)), ang = .35, c = Math.cos(ang), s = Math.sin(ang);
  g.fillStyle = `rgba(${INK},.88)`;
  const D = Math.hypot(w, h);
  for (let u = -D; u < D; u += step) for (let v = -D; v < D; v += step) {
    const x = Math.round(u * c - v * s + w / 2), y = Math.round(u * s + v * c + h / 2);
    if (x < 0 || y < 0 || x >= w || y >= h) continue;
    const a = data[(y * w + x) * 4 + 3] / 255; if (a < .04) continue;
    const r = step * .5 * Math.sqrt(a) * (.85 + Math.random() * .3);
    g.beginPath(); g.arc(x + (Math.random() - .5) * .6, y, r, 0, 7); g.fill();
  }
  g.lineCap = 'round'; g.strokeStyle = `rgba(${INK},.85)`; g.lineWidth = 1.3 * dpr; lines.forEach(f => f(g));
  if (artCache.size >= CACHE_MAX) artCache.clear();
  artCache.set(key, out);
  return out;
}

function halftone(cv) {
  if (!cv) return;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr);
  if (!w || !h) return;
  cv.width = w; cv.height = h;
  const g = cv.getContext('2d');
  g.clearRect(0, 0, w, h);
  g.drawImage(paint(cv.dataset.kind, w, h, dpr), 0, 0);
}

return { kinds, halftone };
})();

/* ===== 主题 → 封面乐器（按官方标题关键词） ===== */
const MOTIFS = [
  [/RUN|走/i, 'shoe', 'Running Shoes'],
  [/猫/, 'cat', 'The Cat'],
  [/映画|アカデミー/, 'film', 'Cinema'],
  [/村上作品|Music in MURAKAMI/i, 'book', 'Music in Murakami'],
  [/フェイバリット|お便り|リスナー|ラジオネーム|聞いてみよう/, 'letter', 'Letters'],
  [/クラリネット/, 'clarinet', 'Clarinet'],
  [/口笛/, 'whistle', 'Whistling'],
  [/クリスマス/, 'bells', 'Sleigh Bells'],
  [/小澤/, 'baton', "Conductor's Baton"],
  [/ワルツ/, 'violin', 'Violin · 3/4'],
  [/クラシック|素数/, 'cello', 'Cello'],
  [/ボサノヴァ/, 'guitar', 'Nylon-String Guitar'],
  [/ビーチ|サーフィン/, 'ukulele', 'Ukulele'],
  [/山下洋輔|トリオ/, 'grand', 'Grand Piano'],
  [/スタン・ゲッツ/, 'sax', 'Tenor Saxophone'],
  [/RAY CHARLES|モーズ・アリソン|カーマイケル|マット・デニス/i, 'piano', 'Piano'],
  [/ディラン/, 'harmonica', 'Harmonica'],
  [/ペパーズ/, 'trombone', 'Brass Band'],
  [/ペット・サウンズ|ブライアン/, 'vibes', 'Vibraphone'],
  [/ギタリスト|サイモン|ストーンズ|ローラ・ニーロ|ビートル|BEATLE|ラバー・ソウル|ホワイト・アルバム|カバー/i, 'guitar', 'Guitar'],
  [/アナログ|レコード|カッティング|在庫/, 'record', 'Long Playing'],
  [/世間話/, 'radio', 'Wireless'],
  [/翻訳|訳して|仮定法/, 'book', 'Translation'],
  [/英語|言語/, 'globe', 'Language'],
  [/ソウル/, 'trombone', 'Trombone'],
  [/楽器|メドレー|花|春/, 'accordion', 'Accordion'],
  [/エレベーター/, 'vibes', 'Vibraphone'],
  [/戦争/, 'flute', 'Peace Flute'],
  [/ステイホーム|あした/, 'coffee', 'Stay Home'],
  [/ヴォーカル|歌う|アカペラ|歌詞|日本語|お色気|安井|映画スター|ソングズ|SONGS/i, 'mic', 'Microphone'],
  [/JAM|ライブ|フュージョン|バブルガム|ヒットソング|オールディーズ/i, 'drums', 'Drum Kit'],
  [/ジャズ/, 'sax', 'Saxophone'],
];
const FALLBACK = [['trumpet', 'Trumpet'], ['bass', 'Contrabass'], ['piano', 'Piano'], ['sax', 'Saxophone'], ['flute', 'Flute'], ['vibes', 'Vibraphone']];
const PLANTS = ['lily', 'bloom', 'rose', 'tulip', 'fern', 'dandelion', 'wheat', 'ginkgo', 'daisy', 'poppy', 'olive'];
const LABEL_COLORS = ['#d6a75a', '#a83a24', '#5f8f8a', '#3c4a6b', '#e0d6c2', '#7a5a8c'];
function motifFor(e) {
  for (const [re, kind, cap] of MOTIFS) if (re.test(e.title)) return { kind, cap };
  const f = FALLBACK[e.no % FALLBACK.length];
  return { kind: f[0], cap: f[1] };
}
EPS.forEach(e => { const m = motifFor(e); e.motif = m.kind; e.motifCap = m.cap; });
const capFig = document.getElementById('capFig');
if (capFig) capFig.textContent = `FIG. ${LATEST.no} — ${LATEST.motifCap}`;

function pick6() {
  const a = EPS.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, 6).sort((x, y) => y.no - x.no);
}
function openEpisode(e) {
  if (episodeVideos(e).length) playEpisode(e);
  else if (paidEpisodeVideos(e).length) playEpisode(e, 0, true);
  else window.open(BASE + e.path, '_blank', 'noopener');
}
function renderCards() {
  const box = document.getElementById('cards');
  if (!box) return;
  box.textContent = '';
  pick6().forEach((e, i) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', '播放第' + e.no + '回 ' + e.title);
    const pad = String(e.no).padStart(3, '0');
    card.innerHTML =
      '<div class="jk"><div class="vn" style="--c:' + LABEL_COLORS[i % LABEL_COLORS.length] + '"></div>' +
      '<div class="sl"><canvas data-kind="' + e.motif + '" aria-hidden="true"></canvas><span class="no mono">' + pad + '</span><span class="lp mono">LP · 33⅓</span></div></div>' +
      '<small class="mono">' + pad + ' · ' + e.date + '</small><h3 lang="ja"></h3><div class="pl">Fig. ' + e.no + ' — ' + e.motifCap + '</div>';
    card.querySelector('h3').textContent = e.title;
    card.addEventListener('click', () => openEpisode(e));
    card.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); openEpisode(e); } });
    box.append(card);
  });
  requestAnimationFrame(() => box.querySelectorAll('canvas').forEach(MR_ART.halftone));
  box.classList.remove('in'); void box.offsetWidth; box.classList.add('in');
}

const listEl = document.getElementById('list');
function decorateRows() {
  const fresh = [];
  listEl.querySelectorAll('.row').forEach(row => {
    if (row.querySelector('.thumb')) return;
    const no = +row.id.slice(3);
    const c = document.createElement('canvas');
    c.className = 'thumb';
    c.dataset.kind = PLANTS[no % PLANTS.length];
    c.setAttribute('aria-hidden', 'true');
    row.prepend(c);
    fresh.push(c);
  });
  if (fresh.length) requestAnimationFrame(() => fresh.forEach(MR_ART.halftone));
}
if (listEl) { new MutationObserver(decorateRows).observe(listEl, { childList: true }); decorateRows(); }

const heroArt = document.querySelector('.hero .flower');
if (heroArt) MR_ART.halftone(heroArt);
renderCards();
document.getElementById('shuffle')?.addEventListener('click', renderCards);
let artResize, lastArtW = innerWidth;
addEventListener('resize', () => {
  if (innerWidth === lastArtW) return;
  lastArtW = innerWidth;
  clearTimeout(artResize);
  artResize = setTimeout(() => document.querySelectorAll('canvas[data-kind]').forEach(MR_ART.halftone), 250);
});

/* ===== 迷你收听条 ↔ 唱机 =====
   唱针放下：载入当前回（尽量自动播放；被拦就展开小窗点一下 ▶）
   唱针抬起：停掉播放器 = 暂停，并记住大致位置，下次放针从那里接着放 */
(() => {
  const shell = document.getElementById('playerShell');
  const frame = document.getElementById('episodeFrame');
  const state = document.getElementById('audioState');
  const reveal = document.getElementById('audioReveal');
  const listen = document.getElementById('listen');
  if (!frame) return;
  frame.removeAttribute('src');
  let cur = null, offset = 0, startedAt = 0, playing = false, lastSet = '';
  const tell = on => dispatchEvent(new CustomEvent('mr:audio', { detail: on }));
  const ui = () => {
    listen.classList.toggle('is-playing', playing);
    state.textContent = (playing ? '♪ ' : '❚❚ ') + nowTitle.textContent;
  };
  const load = url => { lastSet = url; frame.setAttribute('src', url); };
  new MutationObserver(() => {           // 从卡片 / 目次选了新一回
    const s = frame.getAttribute('src');
    if (!s || s === lastSet || s === 'about:blank') return;
    lastSet = s; cur = activeBvid; offset = 0; startedAt = Date.now(); playing = true;
    ui(); tell(true);
  }).observe(frame, { attributes: true, attributeFilter: ['src'] });
  function pause() {
    if (!playing) return;
    offset += (Date.now() - startedAt) / 1000;
    playing = false; load('about:blank'); ui(); tell(false);
  }
  function resume() {
    if (playing) return;
    if (!cur) { cur = activeBvid; offset = 0; }
    playing = true; startedAt = Date.now();
    load(biliEmbed(cur, ++reloadKey, 1) + (offset > 2 ? '&t=' + Math.floor(offset) : ''));
    ui(); tell(true);
  }
  addEventListener('mr:deck', e => (e.detail ? resume() : pause()));
  reveal.addEventListener('click', () => {
    const hidden = shell.classList.toggle('mini-hidden');
    reveal.textContent = hidden ? '小窗 ▾' : '收起 ▴';
    reveal.setAttribute('aria-expanded', String(!hidden));
  });
  state.textContent = '放下唱针开始收听';
})();

/* ===== 关灯模式 ===== */
(() => {
  const btn = document.getElementById('lights');
  if (!btn) return;
  const set = (dark, save) => {
    document.body.classList.toggle('dark', dark);
    btn.textContent = dark ? '☀ 开灯' : '☾ 关灯';
    btn.setAttribute('aria-pressed', String(dark));
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0d0e10' : '#e4e8e6');
    window.MR_DARK = dark;
    dispatchEvent(new CustomEvent('mr:lights', { detail: dark }));
    if (save) try { localStorage.setItem('mr-dark', dark ? '1' : '0'); } catch {}
  };
  let saved = false;
  try { saved = localStorage.getItem('mr-dark') === '1'; } catch {}
  set(saved, false);
  btn.addEventListener('click', () => set(!document.body.classList.contains('dark'), true));
})();
