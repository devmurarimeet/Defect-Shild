import { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ShieldCheck, Sparkles } from 'lucide-react';
import authIllustration from '../../assets/auth-3d-illustration.jpg';
import { prefersReducedMotion } from './webglSupport';

export default function AuthShield3D() {
  const containerRef = useRef(null);
  const reduced = prefersReducedMotion();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { stiffness: 130, damping: 20, mass: 0.6 };
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-8, 8]), springConfig);
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [7, -7]), springConfig);

  const handlePointerMove = (e) => {
    if (reduced || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative w-full max-w-md mx-auto select-none"
      style={{ perspective: 1100 }}
      aria-label="Interactive 3D Security Shield Illustration"
    >
      <motion.div
        style={{
          rotateX: reduced ? 0 : rotateX,
          rotateY: reduced ? 0 : rotateY,
          transformStyle: 'preserve-3d',
        }}
        className="relative"
      >
        <motion.div
          animate={reduced ? undefined : { y: [0, -6, 0] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          className="rounded-2xl overflow-hidden shadow-[0_22px_50px_-14px_rgba(113,56,232,0.28)] border border-white/80 bg-[#F3F0FF]"
          style={{ transform: 'translateZ(24px)' }}
        >
          <img
            src={authIllustration}
            alt="Defect Shield 3D Security Shield and Protected Code Editor"
            className="w-full h-auto object-cover block"
          />
        </motion.div>

        <div
          style={{ transform: 'translateZ(48px)' }}
          className="hidden sm:flex absolute -bottom-4 left-5 px-3.5 py-2 rounded-xl bg-white text-[#171A3B] border border-[#E5E7EB] shadow-lg items-center gap-2 text-xs font-semibold"
        >
          <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
          <span>Zero-Trust JWT & Zod Validation</span>
        </div>

        <div
          style={{ transform: 'translateZ(52px)' }}
          className="hidden sm:flex absolute -top-3 right-5 px-3 py-1.5 rounded-xl bg-[#171A3B] text-white shadow-lg items-center gap-1.5 text-[11px] font-semibold"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#FF851B]" />
          <span>AI Root Cause Ready</span>
        </div>
      </motion.div>
    </div>
  );
}
