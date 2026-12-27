"use client";

import Image from "next/image";
import {
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from "react";

const KEYS_PER_CLICK = 24;
const MAX_KEYS = 120; // 연달아 눌러도 화면이 느려지지 않게 한다
const GRAVITY = 1300; // px/s²

// width는 높이를 1로 했을 때의 너비, 색은 globals.css의 .keycap-* 참고
const KEYCAPS = [
  { label: "Enter", width: 1.7, color: "keycap-orange" },
  { label: "Esc", width: 1.15, color: "keycap-brown" },
  { label: "AI", width: 1, color: "keycap-yellow" },
  { label: "{ }", width: 1, color: "keycap-cream" },
];
const SIDES = ["north", "south", "east", "west"];

type Key = {
  id: number;
  label: string;
  color: string;
  style: CSSProperties;
};

const random = (min: number, max: number) => min + Math.random() * (max - min);

// (x, y)에서 솟구친 뒤 화면 아래로 떨어지는 키캡을 만든다
function createKey(id: number, x: number, y: number): Key {
  const { label, width, color } = KEYCAPS[id % KEYCAPS.length];
  const rise = random(60, 220);
  const drop = Math.max(window.innerHeight - y, 0) + 80;
  const riseTime = Math.sqrt((2 * rise) / GRAVITY);
  const dropTime = Math.sqrt((2 * (rise + drop)) / GRAVITY);
  const spread = Math.min(window.innerWidth, 1100) * 0.55;

  // 동작 줄이기 설정에서 키캡이 머무를 사진 둘레의 위치
  const angle = random(0, Math.PI * 2);
  const radius = random(80, 150);

  return {
    id,
    label,
    color,
    style: {
      left: x,
      top: y,
      "--size": `${random(32, 50)}px`,
      "--width": width,
      "--dx": `${random(-spread, spread)}px`,
      "--rise": `${-rise}px`,
      "--drop": `${drop}px`,
      "--rise-time": `${riseTime}s`,
      "--drop-time": `${dropTime}s`,
      "--delay": `${random(0, 0.5)}s`,
      "--spin": `${random(0.9, 1.7)}s`,
      "--tilt": random(-1, 1),
      "--rest-x": `${Math.cos(angle) * radius}px`,
      "--rest-y": `${Math.sin(angle) * radius}px`,
    } as CSSProperties,
  };
}

type KeycapPhotoProps = { src: string; name: string };

export default function KeycapPhoto({ src, name }: KeycapPhotoProps) {
  const [keys, setKeys] = useState<Key[]>([]);
  const [turns, setTurns] = useState(0);
  const nextId = useRef(0);

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const burst = Array.from({ length: KEYS_PER_CLICK }, () =>
      createKey(nextId.current++, x, y),
    );
    setKeys((prev) => [...prev, ...burst].slice(-MAX_KEYS));
    // 각도를 계속 더해서, 도는 중에 다시 눌러도 끊기지 않고 이어서 돈다
    setTurns((prev) => prev + 1);
  };

  const remove = (id: number) =>
    setKeys((prev) => prev.filter((key) => key.id !== id));

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label={`${name} 프로필 사진, 누르면 키캡이 나와요`}
        className="touch-manipulation rounded-full transition duration-200 [perspective:800px] hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-700 active:scale-95 motion-reduce:transform-none motion-reduce:transition-none dark:focus-visible:outline-orange-400"
      >
        <span
          className="block transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          style={{ transform: `rotateY(${turns * 360}deg)` }}
        >
          <Image
            src={src}
            alt=""
            width={160}
            height={160}
            priority
            className="h-36 w-36 rounded-full object-cover shadow-[0_18px_40px_-12px_rgba(150,80,40,0.45)] ring-4 ring-white/80 dark:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.7)] dark:ring-white/15"
          />
        </span>
      </button>

      {/* 장식용 레이어: 클릭을 가로막지 않고 스크린 리더도 읽지 않는다 */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      >
        {keys.map(({ id, label, color, style }) => (
          <div
            key={id}
            className={`keycap ${color}`}
            style={style}
            // 안쪽 요소의 애니메이션 종료 이벤트도 올라오므로 바깥 것만 처리한다
            onAnimationEnd={(event) =>
              event.target === event.currentTarget && remove(id)
            }
          >
            <div className="keycap-arc">
              <div className="keycap-spin">
                <div className="keycap-base" />
                {SIDES.map((side) => (
                  <div key={side} className={`keycap-side keycap-${side}`} />
                ))}
                <div className="keycap-top">
                  <span>{label}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
