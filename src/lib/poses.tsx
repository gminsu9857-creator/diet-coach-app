type Point = [number, number];

interface Keypoints {
  head: Point;
  shoulder: Point;
  hip: Point;
  elbow: Point;
  hand: Point;
  knee: Point;
  foot: Point;
  extraLimb?: { from: Point; to: Point };
}

function pts(...points: Point[]): string {
  return points.map((p) => p.join(",")).join(" ");
}

function Figure({ kp }: { kp: Keypoints }) {
  return (
    <>
      {kp.extraLimb && (
        <polyline
          points={pts(kp.extraLimb.from, kp.extraLimb.to)}
          fill="none"
          stroke="currentColor"
          strokeWidth={5}
          strokeLinecap="round"
          opacity={0.45}
        />
      )}
      <polyline points={pts(kp.hip, kp.knee, kp.foot)} fill="none" stroke="currentColor" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={pts(kp.shoulder, kp.hip)} fill="none" stroke="currentColor" strokeWidth={5} strokeLinecap="round" />
      <polyline points={pts(kp.shoulder, kp.elbow, kp.hand)} fill="none" stroke="currentColor" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={kp.head[0]} cy={kp.head[1]} r={7} fill="currentColor" fillOpacity={0.15} stroke="currentColor" strokeWidth={4} />
    </>
  );
}

function Barbell({ x1, y1, x2, y2, plateR = 6 }: { x1: number; y1: number; x2: number; y2: number; plateR?: number }) {
  return (
    <g stroke="currentColor" strokeWidth={3.5} opacity={0.8}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      <circle cx={x1} cy={y1} r={plateR} fill="currentColor" fillOpacity={0.12} />
      <circle cx={x2} cy={y2} r={plateR} fill="currentColor" fillOpacity={0.12} />
    </g>
  );
}

function Dumbbell({ x, y, r = 6 }: { x: number; y: number; r?: number }) {
  return <circle cx={x} cy={y} r={r} fill="currentColor" fillOpacity={0.15} stroke="currentColor" strokeWidth={3} />;
}

function CableLine({ from, to }: { from: Point; to: Point }) {
  return (
    <line
      x1={from[0]}
      y1={from[1]}
      x2={to[0]}
      y2={to[1]}
      stroke="currentColor"
      strokeWidth={2.5}
      strokeDasharray="3 3"
      opacity={0.6}
    />
  );
}

function Bench({
  x,
  y,
  w,
  h,
  rotate,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  rotate?: number;
}) {
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={3}
      fill="currentColor"
      fillOpacity={0.1}
      stroke="currentColor"
      strokeWidth={2.5}
      opacity={0.85}
      transform={rotate ? `rotate(${rotate} ${x + w / 2} ${y + h / 2})` : undefined}
    />
  );
}

interface PoseDef {
  kp: Keypoints;
  extras?: React.ReactNode;
}

export const POSES: Record<string, PoseDef> = {
  "bench-press": {
    kp: { head: [18, 56], shoulder: [28, 56], hip: [58, 56], elbow: [30, 36], hand: [32, 16], knee: [66, 48], foot: [80, 58] },
    extras: (
      <>
        <Bench x={8} y={58} w={58} h={9} />
        <Barbell x1={14} y1={16} x2={50} y2={16} plateR={7} />
      </>
    ),
  },
  "incline-press": {
    kp: { head: [14, 48], shoulder: [24, 50], hip: [58, 62], elbow: [28, 30], hand: [34, 10], knee: [66, 54], foot: [80, 64] },
    extras: (
      <>
        <Bench x={8} y={52} w={58} h={9} rotate={-18} />
        <Barbell x1={18} y1={10} x2={50} y2={10} plateR={7} />
      </>
    ),
  },
  fly: {
    kp: { head: [18, 56], shoulder: [28, 56], hip: [58, 56], elbow: [42, 42], hand: [54, 30], knee: [66, 48], foot: [80, 58] },
    extras: (
      <>
        <Bench x={8} y={58} w={58} h={9} />
        <Dumbbell x={54} y={30} />
      </>
    ),
  },
  pushup: {
    kp: { head: [16, 40], shoulder: [26, 42], hip: [54, 48], elbow: [28, 60], hand: [28, 78], knee: [70, 54], foot: [86, 60] },
    extras: <line x1={8} y1={80} x2={92} y2={80} stroke="currentColor" strokeWidth={2.5} strokeDasharray="2 4" opacity={0.5} />,
  },
  "cable-cross": {
    kp: { head: [50, 18], shoulder: [50, 30], hip: [50, 58], elbow: [64, 30], hand: [54, 42], knee: [50, 74], foot: [50, 88] },
    extras: (
      <>
        <CableLine from={[90, 8]} to={[54, 42]} />
        <CableLine from={[10, 8]} to={[54, 42]} />
      </>
    ),
  },
  dip: {
    kp: { head: [46, 18], shoulder: [46, 30], hip: [48, 52], elbow: [36, 42], hand: [34, 56], knee: [54, 66], foot: [50, 82] },
    extras: (
      <g stroke="currentColor" strokeWidth={3} opacity={0.7}>
        <line x1={30} y1={26} x2={30} y2={60} />
        <line x1={42} y1={26} x2={42} y2={60} />
      </g>
    ),
  },
  deadlift: {
    kp: { head: [22, 32], shoulder: [30, 40], hip: [54, 54], elbow: [34, 52], hand: [36, 68], knee: [60, 72], foot: [64, 88] },
    extras: <Barbell x1={20} y1={68} x2={52} y2={68} plateR={9} />,
  },
  pullup: {
    kp: { head: [50, 30], shoulder: [50, 38], hip: [50, 62], elbow: [38, 28], hand: [34, 12], knee: [46, 78], foot: [42, 90] },
    extras: <line x1={18} y1={10} x2={72} y2={10} stroke="currentColor" strokeWidth={4} opacity={0.8} />,
  },
  "lat-pulldown": {
    kp: { head: [46, 22], shoulder: [46, 34], hip: [46, 60], elbow: [38, 32], hand: [34, 42], knee: [50, 72], foot: [54, 88] },
    extras: (
      <>
        <CableLine from={[46, 4]} to={[34, 42]} />
        <Bench x={38} y={60} w={18} h={8} />
      </>
    ),
  },
  "row-bent": {
    kp: { head: [22, 32], shoulder: [30, 40], hip: [54, 54], elbow: [38, 46], hand: [46, 44], knee: [60, 70], foot: [64, 88] },
    extras: <Barbell x1={36} y1={44} x2={56} y2={44} plateR={6} />,
  },
  "row-seated": {
    kp: { head: [24, 28], shoulder: [30, 38], hip: [46, 58], elbow: [38, 44], hand: [50, 46], knee: [60, 54], foot: [78, 56] },
    extras: (
      <>
        <CableLine from={[92, 46]} to={[50, 46]} />
        <Bench x={38} y={58} w={14} h={8} />
      </>
    ),
  },
  "overhead-press": {
    kp: { head: [50, 18], shoulder: [50, 30], hip: [50, 58], elbow: [46, 18], hand: [50, 4], knee: [50, 74], foot: [50, 90] },
    extras: <Barbell x1={38} y1={4} x2={62} y2={4} plateR={6} />,
  },
  "lateral-raise": {
    kp: { head: [50, 18], shoulder: [50, 30], hip: [50, 58], elbow: [70, 28], hand: [86, 28], knee: [50, 74], foot: [50, 90] },
    extras: <Dumbbell x={86} y={28} />,
  },
  "front-raise": {
    kp: { head: [46, 18], shoulder: [46, 30], hip: [46, 58], elbow: [68, 24], hand: [84, 20], knee: [46, 74], foot: [46, 90] },
    extras: <Dumbbell x={84} y={20} />,
  },
  "face-pull": {
    kp: { head: [26, 24], shoulder: [32, 30], hip: [50, 56], elbow: [42, 26], hand: [34, 18], knee: [56, 72], foot: [60, 88] },
    extras: <CableLine from={[78, 30]} to={[34, 18]} />,
  },
  "rear-delt-fly": {
    kp: { head: [24, 34], shoulder: [30, 40], hip: [54, 56], elbow: [48, 32], hand: [62, 26], knee: [60, 72], foot: [64, 88] },
    extras: <Dumbbell x={62} y={26} />,
  },
  shrug: {
    kp: { head: [50, 18], shoulder: [50, 28], hip: [50, 58], elbow: [54, 46], hand: [56, 64], knee: [50, 74], foot: [50, 90] },
    extras: (
      <>
        <Dumbbell x={56} y={64} />
        <g stroke="currentColor" strokeWidth={3} fill="none" opacity={0.7}>
          <line x1={62} y1={22} x2={62} y2={12} />
          <polyline points={pts([58, 16], [62, 10], [66, 16])} />
        </g>
      </>
    ),
  },
  curl: {
    kp: { head: [50, 18], shoulder: [50, 30], hip: [50, 58], elbow: [56, 46], hand: [48, 28], knee: [50, 74], foot: [50, 90] },
    extras: <Dumbbell x={48} y={28} />,
  },
  pushdown: {
    kp: { head: [48, 18], shoulder: [48, 28], hip: [48, 58], elbow: [52, 38], hand: [54, 58], knee: [48, 74], foot: [48, 90] },
    extras: (
      <>
        <CableLine from={[52, 6]} to={[54, 58]} />
        <line x1={48} y1={58} x2={60} y2={58} stroke="currentColor" strokeWidth={3} opacity={0.7} />
      </>
    ),
  },
  "skull-crusher": {
    kp: { head: [18, 56], shoulder: [28, 56], hip: [58, 56], elbow: [30, 32], hand: [22, 24], knee: [66, 48], foot: [80, 58] },
    extras: (
      <>
        <Bench x={8} y={58} w={58} h={9} />
        <Dumbbell x={22} y={24} r={5} />
      </>
    ),
  },
  squat: {
    kp: { head: [44, 22], shoulder: [44, 34], hip: [42, 54], elbow: [32, 34], hand: [28, 36], knee: [54, 68], foot: [58, 88] },
    extras: <Barbell x1={18} y1={32} x2={58} y2={32} plateR={6} />,
  },
  "leg-press": {
    kp: { head: [20, 38], shoulder: [28, 44], hip: [46, 58], elbow: [32, 52], hand: [28, 60], knee: [62, 50], foot: [78, 38] },
    extras: (
      <>
        <Bench x={14} y={46} w={30} h={10} rotate={-25} />
        <line x1={70} y1={24} x2={86} y2={50} stroke="currentColor" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
      </>
    ),
  },
  lunge: {
    kp: { head: [36, 18], shoulder: [38, 30], hip: [42, 54], elbow: [32, 46], hand: [30, 62], knee: [58, 68], foot: [66, 86], extraLimb: { from: [42, 54], to: [24, 88] } },
    extras: <Dumbbell x={30} y={62} r={5} />,
  },
  "leg-extension": {
    kp: { head: [28, 20], shoulder: [28, 32], hip: [30, 58], elbow: [20, 46], hand: [18, 58], knee: [46, 62], foot: [64, 50] },
    extras: <Bench x={18} y={58} w={20} h={8} />,
  },
  "leg-curl": {
    kp: { head: [16, 40], shoulder: [26, 42], hip: [54, 42], elbow: [20, 36], hand: [14, 30], knee: [70, 42], foot: [70, 24] },
    extras: <Bench x={20} y={42} w={44} h={9} />,
  },
  "calf-raise": {
    kp: { head: [50, 18], shoulder: [50, 28], hip: [50, 56], elbow: [54, 44], hand: [56, 60], knee: [50, 74], foot: [50, 88] },
    extras: (
      <g stroke="currentColor" strokeWidth={3} fill="none" opacity={0.7}>
        <line x1={50} y1={86} x2={50} y2={78} />
        <polyline points={pts([46, 82], [50, 76], [54, 82])} />
      </g>
    ),
  },
  run: {
    kp: { head: [46, 18], shoulder: [46, 28], hip: [48, 52], elbow: [38, 36], hand: [30, 46], knee: [58, 58], foot: [66, 50], extraLimb: { from: [48, 52], to: [34, 80] } },
    extras: <rect x={20} y={84} width={60} height={6} rx={2} fill="currentColor" fillOpacity={0.1} stroke="currentColor" strokeWidth={2} opacity={0.7} />,
  },
  cycle: {
    kp: { head: [28, 26], shoulder: [32, 34], hip: [46, 52], elbow: [36, 40], hand: [48, 40], knee: [54, 46], foot: [62, 38], extraLimb: { from: [46, 52], to: [56, 74] } },
    extras: (
      <g stroke="currentColor" strokeWidth={2.5} fill="none" opacity={0.75}>
        <circle cx={30} cy={80} r={10} />
        <circle cx={70} cy={80} r={10} />
        <line x1={30} y1={80} x2={46} y2={52} />
        <line x1={70} y1={80} x2={46} y2={52} />
        <line x1={48} y1={40} x2={60} y2={40} />
      </g>
    ),
  },
  "row-machine": {
    kp: { head: [24, 28], shoulder: [30, 38], hip: [46, 58], elbow: [38, 44], hand: [50, 46], knee: [60, 54], foot: [78, 56] },
    extras: (
      <g stroke="currentColor" strokeWidth={2.5} fill="none" opacity={0.75}>
        <circle cx={88} cy={46} r={8} />
        <line x1={80} y1={46} x2={50} y2={46} />
      </g>
    ),
  },
  "jump-rope": {
    kp: { head: [50, 20], shoulder: [50, 30], hip: [50, 56], elbow: [42, 42], hand: [40, 54], knee: [50, 72], foot: [50, 88] },
    extras: (
      <path d="M40,54 Q50,2 60,54" stroke="currentColor" strokeWidth={2.5} fill="none" opacity={0.7} />
    ),
  },
  stairs: {
    kp: { head: [36, 20], shoulder: [40, 30], hip: [46, 54], elbow: [34, 40], hand: [28, 50], knee: [56, 58], foot: [64, 50], extraLimb: { from: [46, 54], to: [36, 78] } },
    extras: (
      <g fill="currentColor" fillOpacity={0.1} stroke="currentColor" strokeWidth={2} opacity={0.75}>
        <rect x={14} y={82} width={20} height={8} />
        <rect x={34} y={70} width={20} height={8} />
        <rect x={54} y={58} width={20} height={8} />
      </g>
    ),
  },
  elliptical: {
    kp: { head: [28, 24], shoulder: [32, 32], hip: [46, 52], elbow: [36, 40], hand: [50, 38], knee: [56, 48], foot: [66, 42], extraLimb: { from: [46, 52], to: [58, 72] } },
    extras: (
      <g stroke="currentColor" strokeWidth={2.5} fill="none" opacity={0.6}>
        <ellipse cx={50} cy={82} rx={34} ry={6} />
        <line x1={50} y1={36} x2={50} y2={60} />
      </g>
    ),
  },
};

export type PoseId = keyof typeof POSES;

export function PoseIcon({ poseId, className }: { poseId: string; className?: string }) {
  const pose = POSES[poseId];
  if (!pose) return null;
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      {pose.extras}
      <Figure kp={pose.kp} />
    </svg>
  );
}
