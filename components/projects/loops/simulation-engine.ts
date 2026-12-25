// Ported from the approved preview: the drawing and its timing are unchanged.
import { kit, T, R, bub, face, O, Y, CR, SKY, BL, type Scene } from "./shared";

const scene: Scene = {
  still: 5.2,
  alt: "Drawing: a director picks which AI character acts, and a map changes hands.",
  svg: () => `${R(270,46,260,84,20,O)}${T(400,102,40,'Director','text-anchor="middle" style="fill:var(--color-on-orange)"')}<g fill="none" stroke-width="8" stroke-linecap="round"><path d="M340 130C340 230 150 210 150 300M400 130V300M460 130C460 230 650 210 650 300" stroke="var(--color-track)"/><path class="p1" pathLength="100" d="M340 130C340 230 150 210 150 300" stroke="${Y}"/><path class="p2" pathLength="100" d="M400 130V300" stroke="${Y}"/><path class="p3" pathLength="100" d="M460 130C460 230 650 210 650 300" stroke="${Y}"/></g>${face('f1',150,386,CR,`<path d="M-62-24Q-54-78 0-78T62-24Z" fill="${BL}"/>`)}${face('f2',400,386,Y,`<circle cy="-76" r="22" fill="#e5e5e5"/>`)}${face('f3',650,386,SKY,`<path d="M-30-62-40-90M0-68V-98M30-62 40-90" stroke="${CR}" stroke-width="9" stroke-linecap="round"/>`)}<g class="map"><rect x="114" y="452" width="72" height="52" rx="6" fill="${O}"/><path d="M126 490 146 468 160 484 174 464" fill="none" stroke="var(--color-on-orange)" stroke-width="6"/></g>${bub('s1',40,226,236,'I hid the map.',90)}${bub('s2',290,226,226,'Who took it?',90)}${bub('s3',524,226,236,'I found it!',110)}${T(60,562,34,'The map belongs to:')}${T(396,562,34,'Ali','class="own" style="fill:'+O+'"')}`,
  go(tl, s) {const k=kit(tl,s);k.set('.own',0,'character one');[[1,.3],[2,2.3],[3,4.3]].forEach(([i,t])=>{tl.set(k.$q('.p'+i),{autoAlpha:0},0);tl.fromTo(k.$q('.p'+i),{strokeDashoffset:100,autoAlpha:1},{strokeDashoffset:0,autoAlpha:1,autoRound:false,duration:.5,ease:'power1.inOut',immediateRender:false},t);k.pop('.s'+i,t+.5);tl.to(k.$q('.f'+i+' .mo'),{scaleY:.3,transformOrigin:'50% 50%',duration:.09,repeat:7,yoyo:true},t+.5);k.hide('.s'+i,t+1.9);k.hide('.p'+i,t+1.9);});tl.fromTo(k.$q('.map'),{x:0,y:0},{x:500,duration:.9,ease:'power2.inOut'},4.6);k.set('.own',5.3,'character three');tl.to(k.$q('.map'),{autoAlpha:0,duration:.2},7.6);tl.to({},{duration:.3},7.8);},
};

export default scene;
