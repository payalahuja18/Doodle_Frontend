import { motion } from 'framer-motion';

const shapes = [
  { size: 100, color: 'rgba(59, 130, 246, 0.12)', x: '8%', y: '18%', delay: 0, duration: 4 },
  { size: 70, color: 'rgba(37, 99, 235, 0.1)', x: '88%', y: '12%', delay: 0.5, duration: 5 },
  { size: 85, color: 'rgba(96, 165, 250, 0.08)', x: '78%', y: '72%', delay: 1, duration: 4.5 },
  { size: 55, color: 'rgba(59, 130, 246, 0.14)', x: '12%', y: '78%', delay: 0.3, duration: 5.5 },
  { size: 75, color: 'rgba(147, 197, 253, 0.1)', x: '48%', y: '88%', delay: 0.8, duration: 4 },
  { size: 60, color: 'rgba(96, 165, 250, 0.08)', x: '4%', y: '48%', delay: 0.2, duration: 5 },
  { size: 72, color: 'rgba(59, 130, 246, 0.12)', x: '90%', y: '48%', delay: 0.6, duration: 4.8 },
];

export function HoverShapes() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden>
      {shapes.map((s, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            width: s.size,
            height: s.size,
            left: s.x,
            top: s.y,
            background: s.color,
          }}
          animate={{
            y: [0, -15, 0],
            scale: [1, 1.05, 1],
          }}
          transition={{
            duration: s.duration,
            repeat: Infinity,
            delay: s.delay,
            ease: 'easeInOut',
          }}
        />
      ))}
      {shapes.slice(0, 3).map((s, i) => (
        <motion.div
          key={`blur-${i}`}
          className="absolute rounded-3xl blur-2xl"
          style={{
            width: s.size * 1.5,
            height: s.size,
            left: s.x,
            top: s.y,
            background: s.color,
          }}
          animate={{
            y: [0, -20, 0],
            rotate: [0, 5, 0],
          }}
          transition={{
            duration: s.duration + 1,
            repeat: Infinity,
            delay: s.delay + 0.5,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}
