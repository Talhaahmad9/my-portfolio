import DrawingPlayer from "./drawing-player";

// Colours only the avatar uses (DESIGN.md). Everything else is a theme token.
const HOODIE = "#1d4f97";
const SEAM = "#153c76";
const LAPTOP = "#0c2a52";
const LAPTOP_EDGE = "#2f64ad";
const INK = "#04152d";
const SKIN = "#dda06f";
const SKIN_SHADE = "#b9835a";
const MOUTH = "#d9764f";
const TEETH = "#f1ecd0";
const LIGHT_GREY = "#d9dde5";

/** A line that draws itself: the animation slides its one dash along the path. */
const DASH = { pathLength: 100, strokeDasharray: "100 130" };

function Wire({ part, d }: { part: string; d: string }) {
  return <path data-story data-wire={part} {...DASH} d={d} fill="none" className="stroke-gold" strokeWidth={11} strokeLinecap="round" />;
}

/**
 * Talha at the laptop. As sent by the server it is the still picture: app built, chat answered,
 * rocket standing (10.45s into the story). Parts with opacity 0 only show while it plays.
 */
export default function HeroDrawing() {
  return (
    <DrawingPlayer>
      <svg
        viewBox="-270 -350 1560 1310"
        role="img"
        aria-label="Drawing of Talha typing on a laptop. A line leaves the laptop and becomes a sketch, a working app, an AI chat and a rocket that launches."
        // The rocket flies across the buttons and links: it must not take their clicks.
        className="pointer-events-none block h-auto w-full overflow-visible"
      >
        <circle cx={510} cy={500} r={402} className="fill-gold" />

        <g data-torso>
          <path d="M144 925C160 840 190 760 225 705C250 665 290 635 335 622C345 590 370 565 412 562H600C645 565 668 590 682 622C735 640 775 665 800 712C830 775 855 850 872 925Z" fill={HOODIE} />
          <path d="M335 622C360 700 440 742 508 742S655 700 682 622" fill="none" stroke={SEAM} strokeWidth={13} strokeLinecap="round" />
          <path d="M412 545V600C425 695 590 695 602 600V545Z" fill={SKIN} />
          <path d="M412 575V600C440 662 575 662 602 600V575Z" fill={SKIN_SHADE} />
        </g>

        <g data-head>
          <g stroke={INK} strokeWidth={15} fill={SKIN}>
            <ellipse cx={324} cy={408} rx={35} ry={56} />
            <ellipse cx={692} cy={408} rx={35} ry={56} />
          </g>
          <path d="M313 300C305 190 400 120 510 118C560 118 590 129 612 128C640 132 646 160 643 178C690 205 703 250 699 300L690 400C685 520 610 612 510 612S335 520 326 400Z" fill={INK} />
          <path d="M352 330C352 250 400 216 500 216C550 216 590 222 616 228C628 265 640 285 662 310C663 390 655 445 622 495C616 455 590 438 552 440C535 446 480 446 464 440C425 438 400 455 396 495C362 445 352 390 352 330Z" fill={SKIN} />
          <g fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round">
            <path d="M468 426C478 442 493 437 508 437S538 442 548 426" strokeWidth={13} />
            <g data-brow strokeWidth={21}>
              <path d="M389 340C402 308 452 308 470 329" />
              <path d="M546 329C562 308 614 308 630 340" />
            </g>
            <g data-arcs opacity={0} strokeWidth={12}>
              <path d="M403 388C415 368 450 368 464 388" />
              <path d="M553 388C566 368 600 368 611 388" />
            </g>
          </g>
          <g data-dots fill={INK}>
            <g data-look transform="translate(13 4)">
              <ellipse cx={434} cy={382} rx={14} ry={19} />
              <ellipse cx={582} cy={382} rx={14} ry={19} />
            </g>
          </g>
          <g data-mouth>
            <path d="M436 467C480 473 535 473 578 466C566 545 452 550 436 467Z" fill={MOUTH} />
            <path d="M436 467C480 473 535 473 578 466C566 522 452 526 436 467Z" fill={TEETH} />
          </g>
        </g>

        <g data-laptop>
          <path d="M318 700H698Q726 700 724 728L712 900Q710 925 686 925H330Q306 925 304 900L292 728Q290 700 318 700Z" fill={LAPTOP} stroke={LAPTOP_EDGE} strokeWidth={7} />
          <g data-code fill="none" className="stroke-text" strokeWidth={17} strokeLinecap="round" strokeLinejoin="round">
            <path d="M470 786 426 814 470 842M548 786 592 814 548 842" />
            <path d="M526 758 494 870" />
          </g>
        </g>

        <path d="M-140 925H1262" className="stroke-text" strokeWidth={11} strokeLinecap="round" />

        <Wire part="1" d="M300 925H-130C-240 925 -240 815 -150 750C-50 680 -20 560 -20 134" />
        <Wire part="2" d="M214 -60C330 -60 330 -190 470 -190C540 -190 560 -170 636 -170" />
        <Wire part="3" d="M1100 -42C1100 90 1212 140 1212 340C1212 460 1110 430 1110 520" />

        <g data-story data-win>
          <g data-sketch opacity={0} fill="none" className="stroke-text" strokeWidth={9} strokeLinecap="round" strokeDasharray="22 17">
            <rect x={-250} y={-240} width={460} height={370} rx={26} />
            <path d="M-250-172H210M-214-130H-20V36H-214ZM24-120H170M24-76H130M-214 86H170" />
          </g>
          <g data-real>
            <rect x={-250} y={-240} width={460} height={370} rx={26} className="fill-text" />
            <path d="M-250-172V-214Q-250-240-224-240H184Q210-240 210-214V-172Z" className="fill-cobalt" />
            <g className="fill-text">
              <circle cx={-214} cy={-206} r={10} />
              <circle cx={-182} cy={-206} r={10} />
              <circle cx={-150} cy={-206} r={10} />
            </g>
            <g data-block>
              <rect x={-214} y={-134} width={196} height={172} rx={14} className="fill-sky" />
              <path d="M-196 20L-140-52L-104-8L-76-40L-36 20Z" className="fill-cobalt" />
              <circle cx={-66} cy={-92} r={18} className="fill-gold" />
            </g>
            <rect data-block x={18} y={-128} width={156} height={24} rx={12} className="fill-page" />
            <rect data-block x={18} y={-84} width={112} height={20} rx={10} className="fill-text-soft" />
            <rect data-block x={18} y={-46} width={136} height={20} rx={10} className="fill-text-soft" />
            <g data-block>
              <rect x={18} y={-6} width={156} height={50} rx={12} className="fill-orange" />
              <path d="M56 19H132" className="stroke-on-orange" strokeWidth={10} strokeLinecap="round" />
            </g>
            <g data-block>
              <rect x={-214} y={66} width={388} height={38} rx={10} fill={LIGHT_GREY} />
              <rect data-bar x={-214} y={66} width={388} height={38} rx={10} className="fill-mint" />
            </g>
          </g>
        </g>

        <g data-story data-chat>
          <path d="M676-310H1084Q1124-310 1124-270V-82Q1124-42 1084-42H760L706 16V-42H676Q636-42 636-82V-270Q636-310 676-310Z" className="fill-panel stroke-text" strokeWidth={9} strokeLinejoin="round" />
          <g data-think opacity={0} className="fill-gold">
            <circle cx={800} cy={-176} r={19} />
            <circle cx={880} cy={-176} r={19} />
            <circle cx={960} cy={-176} r={19} />
          </g>
          <g data-answer fill="none" strokeLinecap="round" strokeWidth={20}>
            <path {...DASH} d="M806-240H1062" className="stroke-text" />
            <path {...DASH} d="M806-180H1010" className="stroke-text" />
            <path {...DASH} d="M806-120H1042" className="stroke-orange" />
          </g>
          <path data-spark d="M722-240Q730-188 780-180Q730-172 722-120Q714-172 664-180Q714-188 722-240Z" className="fill-gold" />
        </g>

        <g data-story data-rocket>
          <g data-flame opacity={0}>
            <path d="M1074 868Q1062 950 1110 1010Q1158 950 1146 868Z" className="fill-orange" />
            <path d="M1090 868Q1084 915 1110 950Q1136 915 1130 868Z" className="fill-text" />
          </g>
          <g data-stage>
            <path d="M1040 780L980 850V900L1046 866ZM1180 780L1240 850V900L1174 866Z" className="fill-cobalt" />
          </g>
          <path data-stage d="M1036 870V690H1184V870Q1110 890 1036 870Z" className="fill-text" />
          <path data-stage d="M1036 690C1036 600 1070 545 1110 516C1150 545 1184 600 1184 690Z" className="fill-orange" />
          <circle data-stage cx={1110} cy={752} r={38} className="fill-sky stroke-cobalt" strokeWidth={13} />
        </g>

        <g data-story className="fill-text font-hand" fontSize={80}>
          <text data-label="1" opacity={0} x={-244} y={-272}>your idea</text>
          <text data-label="2" x={-244} y={-272}>a real app</text>
          <text data-label="3" x={742} y={42} fontSize={74}>with AI inside</text>
          <text data-label="4" opacity={0} x={956} y={470} className="fill-gold">and live!</text>
        </g>
      </svg>
    </DrawingPlayer>
  );
}
