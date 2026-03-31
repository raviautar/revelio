"use client";

import { motion } from "framer-motion";

const layers = [
  {
    gradient:
      "radial-gradient(ellipse 80% 60% at 30% 40%, var(--primary) 0%, transparent 70%)",
    animate: {
      scale: [1, 1.15, 1],
      x: [0, 20, -10, 0],
      y: [0, -15, 10, 0],
      opacity: [0.08, 0.12, 0.08],
    },
    duration: 22,
  },
  {
    gradient:
      "radial-gradient(ellipse 70% 80% at 70% 60%, var(--accent) 0%, transparent 70%)",
    animate: {
      scale: [1.1, 1, 1.15, 1.1],
      x: [0, -25, 15, 0],
      y: [0, 20, -10, 0],
      opacity: [0.06, 0.1, 0.06],
    },
    duration: 28,
  },
  {
    gradient:
      "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(255,255,255,0.6) 0%, transparent 70%)",
    animate: {
      scale: [1, 1.2, 0.95, 1],
      x: [10, -10, 10],
      y: [-5, 15, -5],
      opacity: [0.03, 0.06, 0.03],
    },
    duration: 18,
  },
  {
    gradient:
      "radial-gradient(ellipse 90% 40% at 20% 80%, var(--primary) 0%, transparent 60%)",
    animate: {
      scale: [1.05, 1, 1.1, 1.05],
      x: [0, 15, -20, 0],
      y: [0, -10, 5, 0],
      opacity: [0.04, 0.08, 0.04],
    },
    duration: 25,
  },
];

export function NebulaBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {layers.map((layer, i) => (
        <motion.div
          key={i}
          className="absolute inset-0"
          style={{
            background: layer.gradient,
            mixBlendMode: "screen",
          }}
          animate={layer.animate}
          transition={{
            duration: layer.duration,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}
