"use client";

import {
  BookOpenCheck,
  CalendarClock,
  ClipboardCheck,
  Megaphone,
  Smartphone,
  UserCog,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { useInView, useReducedMotion } from "motion/react";
import { useRef, type RefObject } from "react";

import { Logo } from "@/components/shared/logo";
import { AnimatedBeam } from "@/components/ui/animated-beam";

const MODULES: readonly { key: string; icon: LucideIcon }[] = [
  { key: "attendance", icon: ClipboardCheck },
  { key: "fees", icon: Wallet },
  { key: "exams", icon: BookOpenCheck },
  { key: "timetable", icon: CalendarClock },
  { key: "notices", icon: Megaphone },
  { key: "students", icon: Users },
  { key: "staff", icon: UserCog },
  { key: "parentApp", icon: Smartphone },
];

type BeamState = { animate: boolean };

/** One module tile with its own beam to the centre. */
function Tile({
  icon: Icon,
  label,
  index,
  container,
  centre,
  beam,
}: {
  icon: LucideIcon;
  label: string;
  index: number;
  container: RefObject<HTMLDivElement | null>;
  centre: RefObject<HTMLDivElement | null>;
  beam: BeamState;
}) {
  const tile = useRef<HTMLSpanElement>(null);
  const top = index < 4;
  return (
    <li className="flex flex-col items-center gap-2">
      <span
        ref={tile}
        className="bg-background text-primary shadow-card relative z-10 flex size-14 items-center justify-center rounded-2xl border sm:size-16"
      >
        <Icon aria-hidden="true" className="size-6" />
      </span>
      <span dir="auto" className="text-center text-xs font-medium sm:text-sm">
        {label}
      </span>
      <AnimatedBeam
        containerRef={container}
        fromRef={tile}
        toRef={centre}
        curvature={top ? -30 : 30}
        reverse={!top}
        pathColor="#b9d6ff"
        pathOpacity={0.9}
        gradientStartColor="#1a5cf0"
        gradientStopColor="#6ea0ff"
        delay={index * 0.35}
        duration={beam.animate ? 4 : 0}
        repeat={beam.animate ? Infinity : 0}
      />
    </li>
  );
}

/**
 * Hazri in the centre with the modules around it, joined by Magic UI animated
 * beams. Beams run only while the diagram is on screen, and not with reduced
 * motion.
 */
export function HubDiagram({
  labels,
  centreLabel,
}: {
  labels: Record<string, string>;
  centreLabel: string;
}) {
  const container = useRef<HTMLDivElement>(null);
  const centre = useRef<HTMLDivElement>(null);
  const inView = useInView(container, { amount: 0.2 });
  const reduceMotion = useReducedMotion();
  const beam = { animate: inView && !reduceMotion };

  const row = (from: number) =>
    MODULES.slice(from, from + 4).map((mod, i) => (
      <Tile
        key={mod.key}
        icon={mod.icon}
        label={labels[mod.key] ?? ""}
        index={from + i}
        container={container}
        centre={centre}
        beam={beam}
      />
    ));

  return (
    // The beam paths use physical coordinates, so the diagram is laid out LTR.
    <div
      ref={container}
      dir="ltr"
      className="relative mx-auto flex w-full max-w-3xl flex-col items-center gap-16 py-4 sm:gap-20"
    >
      <ul className="grid w-full grid-cols-4 gap-2">{row(0)}</ul>
      <div
        ref={centre}
        role="img"
        aria-label={centreLabel}
        className="bg-primary shadow-glow relative z-10 flex size-24 items-center justify-center rounded-full ring-8 ring-white sm:size-28"
      >
        <Logo tone="white" className="text-2xl" />
      </div>
      <ul className="grid w-full grid-cols-4 gap-2">{row(4)}</ul>
    </div>
  );
}
