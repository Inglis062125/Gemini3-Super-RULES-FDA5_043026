import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../lib/utils";
import { VisualEffectType } from "../types";

interface Props {
  effect: VisualEffectType;
  active: boolean;
}

export const VisualEffects: React.FC<Props> = ({ effect, active }) => {
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center overflow-hidden"
        >
          {effect === "pulse" && (
            <motion.div
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.1, 0.3, 0.1],
              }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-[80vw] h-[80vw] rounded-full bg-brand-primary/20 blur-3xl"
            />
          )}

          {effect === "scanner" && (
            <div className="absolute inset-0">
              <motion.div
                animate={{ top: ["0%", "100%", "0%"] }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                className="absolute left-0 right-0 h-1 bg-brand-primary shadow-[0_0_20px_rgba(0,242,255,0.8)] z-50"
              />
              <div className="absolute inset-0 bg-brand-primary/5 opacity-10" />
            </div>
          )}

          {effect === "matrix" && (
            <div className="absolute inset-0 grid grid-cols-12 gap-2 opacity-40">
              {Array.from({ length: 24 }).map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ y: "-100%" }}
                  animate={{ y: ["-100%", "300%"] }}
                  transition={{
                    duration: 3 + Math.random() * 5,
                    repeat: Infinity,
                    delay: Math.random() * 2,
                    ease: "linear"
                  }}
                  className="font-mono text-brand-primary text-[8px] break-all flex flex-col leading-none"
                >
                  {Array.from({ length: 100 })
                    .map(() => String.fromCharCode(0x30A0 + Math.random() * 96))
                    .join("")}
                </motion.div>
              ))}
            </div>
          )}

          {effect === "aura" && (
            <div className="absolute inset-0 flex items-center justify-center">
              <motion.div
                animate={{ 
                  rotate: [0, 360],
                  scale: [1, 1.2, 1],
                  filter: ["hue-rotate(0deg)", "hue-rotate(360deg)"]
                }}
                transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                className="w-[140vw] h-[140vw] bg-[conic-gradient(from_0deg,cyan,magenta,cyan)] blur-[120px] opacity-20"
              />
            </div>
          )}

          {effect === "glitch" && (
            <motion.div
              animate={{
                clipPath: [
                  "inset(80% 0 0 0)",
                  "inset(10% 0 80% 0)",
                  "inset(20% 0 40% 0)",
                  "inset(50% 0 10% 0)",
                  "inset(0 0 0 0)",
                ],
                transform: [
                  "translate(0)",
                  "translate(-5px, 2px)",
                  "translate(5px, -2px)",
                  "translate(0)",
                ]
              }}
              transition={{ duration: 0.2, repeat: 10 }}
              className="absolute inset-0 bg-brand-primary/10 mix-blend-screen"
            />
          )}

          {effect === "explosion" && (
            <div className="relative">
               <motion.div
                 initial={{ scale: 0, opacity: 1 }}
                 animate={{ scale: 10, opacity: 0 }}
                 transition={{ duration: 1.2, ease: "easeOut" }}
                 className="w-20 h-20 rounded-full bg-white shadow-[0_0_100px_white] z-50"
               />
               <motion.div
                 initial={{ scale: 0, opacity: 1 }}
                 animate={{ scale: 15, opacity: 0 }}
                 transition={{ duration: 1.5, ease: "easeOut", delay: 0.1 }}
                 className="absolute inset-0 w-20 h-20 rounded-full bg-brand-primary shadow-[0_0_100px_#00e5ff] z-40"
               />
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
