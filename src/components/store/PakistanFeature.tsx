import { Link } from "@tanstack/react-router";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useEffect, useRef } from "react";
import "@/styles/pakistan-feature.css";

/** Swap these for your own Pakistan / aid photos any time (tall portrait crops look best). */
const PK_IMAGES = [
  { src: "/pk/pk1.jpg", alt: "A brick kiln seen from above in Faisalabad, Pakistan" },
  { src: "/pk/pk2.jpg", alt: "A family making bricks by hand at a brick kiln" },
  { src: "/pk/pk3.jpg", alt: "Workers and a child at the brick kiln" },
  { src: "/pk/pk4.jpg", alt: "A Freedom Mission volunteer speaking to the camera" },
  { src: "/pk/pk5.jpg", alt: "A family standing together in the field" },
  { src: "/pk/pk6.jpg", alt: "Volunteers helping a family sign their freedom document" },
  { src: "/pk/pk7.jpg", alt: "A freed family sitting together" },
  { src: "/pk/pk8.jpg", alt: "Children learning at a free education centre" },
];

const COUNT = PK_IMAGES.length;
const SPEED = 0.3; // panels per second

function wrap(value: number) {
  const half = COUNT / 2;
  return ((((value + half) % COUNT) + COUNT) % COUNT) - half;
}

function Panel({
  index,
  turn,
  src,
  alt,
}: {
  index: number;
  turn: MotionValue<number>;
  src: string;
  alt: string;
}) {
  const offset = useTransform(turn, (t) => wrap(index - t));
  const transform = useTransform(offset, (o) => {
    const a = Math.abs(o);
    const x = o * 1.07;
    const z = a * 34 + a * a * 18;
    const rotate = Math.max(-46, Math.min(46, -o * 14));
    return `translateX(calc(var(--pk-w) * ${x.toFixed(3)})) translateZ(${z.toFixed(1)}px) rotateY(${rotate.toFixed(2)}deg)`;
  });
  const opacity = useTransform(offset, (o) => Math.max(0, Math.min(1, 1 - (Math.abs(o) - 2.9) * 0.95)));

  return (
    <motion.figure className="pk-panel" style={{ transform, opacity }}>
      <img src={src} alt={alt} decoding="async" draggable={false} />
      <span className="pk-panel__glass" aria-hidden="true" />
    </motion.figure>
  );
}

/**
 * Pakistan story: a curved carousel of tall photos with a glass overlay.
 * The section grows from an inset card to full screen as you scroll in.
 */
export function PakistanFeature() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const turn = useMotionValue(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });

  const clipPath = useTransform(
    scrollYProgress,
    [0, 0.4],
    ["inset(12% 4% 12% 4% round 28px)", "inset(0% 0% 0% 0% round 0px)"],
  );
  const copyY = useTransform(scrollYProgress, [0.12, 0.42], [44, 0]);
  const copyOpacity = useTransform(scrollYProgress, [0.12, 0.4], [0, 1]);

  // Slow, steady drift, only while the section is on screen.
  useEffect(() => {
    const section = ref.current;
    if (!section || reduce) return;
    let frame = 0;
    let last = 0;
    let visible = false;
    const tick = (now: number) => {
      if (last) turn.set(turn.get() + ((now - last) / 1000) * SPEED);
      last = now;
      frame = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        const next = Boolean(entry?.isIntersecting);
        if (next === visible) return;
        visible = next;
        cancelAnimationFrame(frame);
        last = 0;
        if (visible) frame = requestAnimationFrame(tick);
      },
      { threshold: 0.05 },
    );
    observer.observe(section);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [reduce, turn]);

  return (
    <section ref={ref} className="pk-feature" aria-label="Our purpose in Pakistan">
      <div className="pk-feature__sticky">
        <motion.div className="pk-feature__frame" style={reduce ? undefined : { clipPath }}>
          <div className="pk-feature__glow" aria-hidden="true" />

          <motion.div
            className="pk-feature__top"
            style={reduce ? undefined : { y: copyY, opacity: copyOpacity }}
          >
            <span className="pk-feature__kicker">Our Purpose · Pakistan</span>
            <h2>A Future Shaped By Freedom And Dignity.</h2>
          </motion.div>

          <div className="pk-feature__stage">
            <div className="pk-feature__ring">
              {PK_IMAGES.map((image, index) => (
                <Panel key={image.src} index={index} turn={turn} src={image.src} alt={image.alt} />
              ))}
            </div>
          </div>

          <motion.div
            className="pk-feature__bottom"
            style={reduce ? undefined : { y: copyY, opacity: copyOpacity }}
          >
            <p>
              A percentage of every Selah purchase supports Christian families trapped in debt
              bondage through our partnership with InnerCity Mission: Freedom Pakistan.
            </p>
            <Link to="/pakistan-journey" className="home-metal-button">
              Our Pakistan Journey
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}