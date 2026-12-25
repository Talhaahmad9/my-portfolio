// Ported from the approved preview: the drawing and its timing are unchanged.
import { kit, H, R, O, CR, SKY, type Scene } from "./shared";

const scene: Scene = {
  still: 3.1,
  alt: "Drawing: a link, a photo and a note drop into a phone, then sort themselves into folders.",
  svg: () => {const it=[`${R(-62,-42,124,84,14,SKY)}<path d="M-20 0H20M-10-14H-22a14 14 0 0 0 0 28H-10M10-14H22a14 14 0 0 1 0 28H10" fill="none" stroke="var(--color-page)" stroke-width="8" stroke-linecap="round"/>`,`${R(-62,-42,124,84,14,O)}<path d="M-46 28-14-10 8 14 22 0 46 28Z" fill="var(--color-on-orange)"/><circle cx="26" cy="-20" r="9" fill="var(--color-on-orange)"/>`,`${R(-62,-42,124,84,14,CR)}<path d="M-40-16H40M-40 4H40M-40 24H8" stroke="var(--color-on-orange)" stroke-width="8" stroke-linecap="round"/>`];return `<g class="fo">${[SKY,O,CR].map((c,i)=>`<path d="M600 ${130+i*150}v-20q0-12 12-12h44l16 18h76q12 0 12 12v72q0 12-12 12H612q-12 0-12-12Z" fill="none" stroke="${c}" stroke-width="8" stroke-linejoin="round"/>`).join('')}</g>${R(290,50,224,470,34,'var(--color-panel)',`stroke="${CR}" stroke-width="9"`)}<path d="M372 80H432" stroke="${CR}" stroke-width="9" stroke-linecap="round"/>${it.map((x,i)=>`<g class="it2 i${i}">${x}</g>`).join('')}${H(46,150,54,'Save now','class="a1"')}${H(46,150,54,'Sort later','class="a2"')}`},
  go(tl, s) {const k=kit(tl,s);tl.set(k.$q('.a2'),{autoAlpha:0},0);k.pop('.a1',.2,{ease:'power2.out'});[0,1,2].forEach(i=>{const e=k.$q('.i'+i);tl.fromTo(e,{x:-90,y:230+i*110,rotation:-14,autoAlpha:1},{x:402,y:180+i*118,rotation:0,duration:.75,ease:'power2.out'},.5+i*.55);tl.to(e,{x:680,y:174+i*150,scale:.62,transformOrigin:'50% 50%',duration:.6,ease:'power2.inOut'},4+i*.45);});k.hide('.a1',3.4,.15);k.pop('.a2',3.5,{ease:'power2.out'});tl.to(k.$q('.fo path'),{scale:1.08,transformOrigin:'50% 50%',duration:.14,repeat:1,yoyo:true,stagger:.45},4.6);tl.to(k.$q('.it2,.a2'),{autoAlpha:0,duration:.3},7);tl.to({},{duration:.2},7.4);},
};

export default scene;
