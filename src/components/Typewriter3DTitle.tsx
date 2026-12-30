"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

interface Typewriter3DTitleProps {
  className?: string;
  onComplete?: () => void;
}

const WORD_ONE = "ELEVEN";
const WORD_TWO = "LINEUP";
const TOTAL_LETTERS = WORD_ONE.length + WORD_TWO.length; // 12

export default function Typewriter3DTitle({
  className = "",
  onComplete,
}: Typewriter3DTitleProps) {
  const [displayedCount, setDisplayedCount] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Mouse tilt 3D physics
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 25, stiffness: 220, mass: 0.5 };
  const smoothMouseX = useSpring(mouseX, springConfig);
  const smoothMouseY = useSpring(mouseY, springConfig);

  const rotateX = useTransform(smoothMouseY, [-0.5, 0.5], [12, -12]);
  const rotateY = useTransform(smoothMouseX, [-0.5, 0.5], [-15, 15]);
  const translateZ = useTransform(smoothMouseY, [-0.5, 0.5], [15, -10]);

  // Handle pointer tracking relative to title center
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    setIsHovered(false);
  };

  // Continuous Typewriter with 3D physical cadence
  useEffect(() => {
    let timer: NodeJS.Timeout;

    if (!isDeleting && displayedCount < TOTAL_LETTERS) {
      // Typing forward
      const isWordBreak = displayedCount === WORD_ONE.length;
      const baseDelay = isWordBreak ? 220 : 85;
      const jitter = Math.random() * 25 - 12;

      timer = setTimeout(() => {
        setDisplayedCount((prev) => prev + 1);
      }, Math.max(50, baseDelay + jitter));
    } else if (!isDeleting && displayedCount === TOTAL_LETTERS) {
      // Finished typing: pause and showcase the 3D extruded title
      onComplete?.();
      timer = setTimeout(() => {
        setIsDeleting(true);
      }, 5500); // 5.5 seconds reading hold
    } else if (isDeleting && displayedCount > 0) {
      // Rapid backspace deletion
      timer = setTimeout(() => {
        setDisplayedCount((prev) => prev - 1);
      }, 45);
    } else if (isDeleting && displayedCount === 0) {
      // Finished deleting: short rest before retyping
      timer = setTimeout(() => {
        setIsDeleting(false);
      }, 600);
    }

    return () => clearTimeout(timer);
  }, [displayedCount, isDeleting, onComplete]);

  // Click to instantly reset and re-type
  const handleManualRestart = () => {
    setIsDeleting(false);
    setDisplayedCount(0);
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={handlePointerLeave}
      onClick={handleManualRestart}
      role="heading"
      aria-level={1}
      aria-label="ELEVEN LINEUP"
      title="Click to replay 3D typewriter sequence"
      className={`relative select-none cursor-pointer flex flex-wrap items-center justify-center gap-x-3 sm:gap-x-4 md:gap-x-6 gap-y-1 sm:gap-y-2 md:gap-y-3 py-2 ${className}`}
      style={{
        perspective: 1200,
      }}
    >
      <motion.div
        style={{
          rotateX,
          rotateY,
          z: translateZ,
          transformStyle: "preserve-3d",
        }}
        className="flex flex-wrap items-center justify-center gap-x-3 sm:gap-x-4 md:gap-x-6 gap-y-1 sm:gap-y-2 md:gap-y-3 leading-none"
      >
        {/* WORD 1: ELEVEN */}
        <span className="inline-flex tracking-tighter" style={{ transformStyle: "preserve-3d" }}>
          {WORD_ONE.split("").map((letter, idx) => {
            const isVisible = idx < displayedCount;
            return (
              <span
                key={`w1-${idx}`}
                className="relative inline-block"
                style={{ transformStyle: "preserve-3d" }}
              >
                {isVisible ? (
                  <motion.span
                    initial={{
                      opacity: 0,
                      scale: 1.5,
                      rotateX: 70,
                      rotateY: -20,
                      z: 80,
                    }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                      rotateX: 0,
                      rotateY: 0,
                      z: 0,
                    }}
                    exit={{
                      opacity: 0,
                      scale: 0.9,
                      z: -20,
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 420,
                      damping: 24,
                    }}
                    className="inline-block text-white font-black font-brand text-5xl sm:text-7xl md:text-8xl lg:text-9xl"
                    style={{
                      transformStyle: "preserve-3d",
                      textShadow: "0 4px 24px rgba(0,0,0,0.5)",
                    }}
                  >
                    {letter}
                  </motion.span>
                ) : (
                  <span className="invisible inline-block text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-black font-brand">
                    {letter}
                  </span>
                )}
              </span>
            );
          })}
        </span>

        {/* WORD 2: LINEUP */}
        <span className="inline-flex tracking-tighter" style={{ transformStyle: "preserve-3d" }}>
          {WORD_TWO.split("").map((letter, idx) => {
            const globalIdx = WORD_ONE.length + idx;
            const isVisible = globalIdx < displayedCount;
            return (
              <span
                key={`w2-${idx}`}
                className="relative inline-block"
                style={{ transformStyle: "preserve-3d" }}
              >
                {isVisible ? (
                  <motion.span
                    initial={{
                      opacity: 0,
                      scale: 1.5,
                      rotateX: 70,
                      rotateY: 20,
                      z: 80,
                    }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                      rotateX: 0,
                      rotateY: 0,
                      z: 0,
                    }}
                    exit={{
                      opacity: 0,
                      scale: 0.9,
                      z: -20,
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 420,
                      damping: 24,
                    }}
                    className="inline-block text-[#10b981] font-black font-brand text-5xl sm:text-7xl md:text-8xl lg:text-9xl"
                    style={{
                      transformStyle: "preserve-3d",
                      textShadow: "0 4px 24px rgba(0,0,0,0.6), 0 0 20px rgba(16,185,129,0.35)",
                    }}
                  >
                    {letter}
                  </motion.span>
                ) : (
                  <span className="invisible inline-block text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-black font-brand">
                    {letter}
                  </span>
                )}
              </span>
            );
          })}
        </span>

      </motion.div>


    </div>
  );
}
