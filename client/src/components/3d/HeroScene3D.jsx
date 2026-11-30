import { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { CheckCircle2, Lock, Sparkles } from 'lucide-react';
import heroIllustration from '../../assets/hero-3d-illustration.jpg';
import { prefersReducedMotion } from './webglSupport';

export default function HeroScene3D() {
  const containerRef = useRef(null);
  const reduced = prefersReducedMotion();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { stiffness: 130, damping: 20, mass: 0.6 };
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-9, 9]), springConfig);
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
      className="relative w-full max-w-xl mx-auto py-4 select-none"
      style={{ perspective: 1200 }}
      aria-label="Interactive 3D Defect Shield Debugging Illustration"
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
          transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
          className="rounded-3xl overflow-hidden border border-[#E5E7EB] shadow-[0_28px_70px_-18px_rgba(113,56,232,0.28)] bg-[#F3F0FF]"
          style={{ transform: 'translateZ(20px)' }}
        >
          <img
            src={heroIllustration}
            alt="Defect Shield 3D Laptop, Code Editor, and Security Shield"
            className="w-full h-auto object-cover block"
          />
        </motion.div>

        {/* Non-overlapping Floating Corner Badges */}
        <div
          style={{ transform: 'translateZ(48px)' }}
          className="hidden sm:flex absolute -top-3 right-5 px-3.5 py-1.5 rounded-xl bg-[#171A3B] text-white shadow-lg items-center gap-1.5 text-xs font-semibold"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#FF851B]" />
          <span>94% AI Confidence</span>
        </div>

        <div
          style={{ transform: 'translateZ(48px)' }}
          className="hidden sm:flex absolute -bottom-3 left-5 px-3.5 py-2 rounded-xl bg-white text-[#171A3B] border border-[#E5E7EB] shadow-lg items-center gap-2 text-xs font-semibold"
        >
          <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
          <span>Safe Diffs</span>
          <span className="text-[#E5E7EB]">|</span>
          <Lock className="w-3.5 h-3.5 text-[#7138E8]" />
          <span className="text-[#64748B]">Zero Auto-Overwrite</span>
        </div>
      </motion.div>
    </div>
  );
}
