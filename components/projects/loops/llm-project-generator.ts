// Ported from the approved preview: the drawing and its timing are unchanged.
import { kit, T, H, M, O, Y, type Scene } from "./shared";

const scene: Scene = {
  still: 6.4,
  alt: "Drawing: one typed command, a choice of AI provider, and a finished project folder.",
  svg: () => `<g fill="var(--color-track)"><circle cx="56" cy="50" r="11"/><circle cx="90" cy="50" r="11"/><circle cx="124" cy="50" r="11"/></g>${M(44,128,26,'$',`style="fill:${O}"`)}${M(76,128,26,'uvx llm-project-generator init my-chatbot','class="cmd"')}<g class="opts">${H(44,206,44,'Which AI should it use?')}<rect class="sel" x="36" y="232" width="380" height="56" rx="10" fill="var(--color-cobalt)"/>${['Groq','Google Gemini','OpenAI','Anthropic Claude'].map((t,i)=>M(66,270+i*60,30,t)).join('')}</g><g class="fold"><path d="M480 300V262Q480 244 498 244H570L594 270H722Q740 270 740 288V430Q740 448 722 448H498Q480 448 480 430Z" fill="${O}"/><path d="M480 320H740V430Q740 448 722 448H498Q480 448 480 430Z" fill="${Y}"/><path class="ck" pathLength="100" d="M568 384 600 414 656 352" fill="none" stroke="var(--color-on-orange)" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/></g>${T(610,500,32,'my-chatbot','class="nm2" text-anchor="middle"')}${H(610,552,46,'ready to run','class="rd" text-anchor="middle"')}`,
  go(tl, s) {const k=kit(tl,s);k.type('.cmd',.3,2);tl.fromTo(k.$q('.opts'),{autoAlpha:0,y:16},{autoAlpha:1,y:0,duration:.3},2.6);tl.fromTo(k.$q('.sel'),{y:0},{y:60,duration:.12},3.3);tl.to(k.$q('.sel'),{y:120,duration:.12},3.7);tl.to(k.$q('.sel'),{y:60,duration:.12},4.2);tl.to(k.$q('.sel'),{autoAlpha:.3,duration:.1,repeat:3,yoyo:true},4.5);k.pop('.fold',5);k.draw('.ck',5.4,.4);tl.set(k.$q('.ck'),{autoAlpha:0},0);tl.fromTo(k.$q('.nm2,.rd'),{autoAlpha:0},{autoAlpha:1,duration:.3,stagger:.2},5.4);tl.to(k.$q('.fold,.nm2,.rd,.opts'),{autoAlpha:0,duration:.3},8.4);tl.to({},{duration:.2},8.7);},
};

export default scene;
