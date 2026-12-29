// Ported from the approved preview: the drawing and its timing are unchanged.
import { kit, T, H, R, bub, O, Y, CR, SKY, BL, type Scene } from "./shared";

const scene: Scene = {
  still: 5.6,
  alt: "Drawing: a price line moves while players buy and sell, then the round ends.",
  svg: () => {const P=[[60,400],[140,350],[200,385],[290,250],[350,310],[430,210],[500,270],[580,150],[650,215],[740,120]];return `<g stroke="#ffffff1c" stroke-width="3">${[160,250,340,430].map(y=>`<path d="M60 ${y}H740"/>`).join('')}</g>${T(60,86,46,'Round 1')}${T(740,86,46,'0:10',`class="tm2" text-anchor="end" style="fill:${O}"`)}<path class="ln" pathLength="100" d="M${P.map(p=>p.join(' ')).join('L')}" fill="none" stroke="${O}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/><circle class="hd2" r="17" fill="${CR}"/><g class="crowd">${[CR,SKY,Y,BL,'#6fd694',CR,Y,SKY].map((c,i)=>`<circle class="pl2" cx="${95+i*87}" cy="528" r="27" fill="${c}"/>`).join('')}</g>${bub('b1',120,420,106,'Buy!',20)}${bub('b2',470,420,106,'Sell!',20)}${bub('b3',300,420,106,'Buy!',20)}<g class="over">${R(130,190,540,190,22,'var(--color-panel)',`stroke="${O}" stroke-width="6"`)}${T(400,272,52,'Round over','text-anchor="middle"')}${H(400,336,44,'every screen, same second','text-anchor="middle"')}</g>`},
  go(tl, s) {const k=kit(tl,s),l=k.$q<SVGPathElement>('.ln')[0],n=l.getTotalLength(),p={v:0},h=k.$q('.hd2')[0],c=k.$q('.tm2')[0];k.draw('.ln',.2,5);tl.fromTo(p,{v:0},{v:1,duration:5,ease:'none',onUpdate:()=>{const a=l.getPointAtLength(n*p.v);h.setAttribute('cx',String(a.x));h.setAttribute('cy',String(a.y));c.textContent='0:'+String(Math.ceil(10*(1-p.v))).padStart(2,'0');}},.2);
 tl.fromTo(k.$q('.pl2'),{y:0},{y:-24,duration:.25,repeat:19,yoyo:true,stagger:{each:.08},ease:'sine.out'},.2);([['.b1',1],['.b2',2.2],['.b3',3.5]] as const).forEach(([q,t])=>{k.pop(q,t);k.hide(q,t+1);});k.pop('.over',5.3);tl.to(k.$q('.over'),{autoAlpha:0,duration:.3},8);tl.to({},{duration:.3},8.2);},
};

export default scene;
