import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Brain, HeartPulse, Activity } from "lucide-react";

export default function WelcomePage({ user }) {
  const navigate = useNavigate();
  const [fadeOut, setFadeOut] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Simulate progress gradually over ~4s
    const interval = setInterval(() => {
      setProgress((p) => (p < 100 ? p + 5 : 100)); // increase faster
    }, 200); // 20 steps * 200ms = 4s total

    // Redirect after ~4s
    const timer = setTimeout(() => {
      setFadeOut(true);
      setTimeout(() => navigate("/", { replace: true }), 1000);
    }, 4000);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [navigate, user]);

  return (
    <div
      className={`relative flex items-center justify-center min-h-screen w-screen overflow-hidden ${
        fadeOut
          ? "opacity-0 transition-opacity duration-1000"
          : "opacity-100 transition-opacity duration-700"
      }`}
    >
      {/* Animated gradient background */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-400 animate-gradient-move" />

      {/* Floating particles */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(25)].map((_, i) => (
          <div
            key={i}
            className="absolute bg-white/10 rounded-full blur-md"
            style={{
              width: Math.random() * 6 + 4 + "px",
              height: Math.random() * 6 + 4 + "px",
              top: Math.random() * 100 + "%",
              left: Math.random() * 100 + "%",
              animation: `float-${i % 5} ${4 + Math.random() * 5}s ease-in-out infinite`,
            }}
          ></div>
        ))}
      </div>

      {/* Floating health icons */}
      <motion.div
        className="absolute top-16 left-16 text-white/70"
        animate={{ y: [0, 20, 0], rotate: [0, 10, -10, 0] }}
        transition={{ duration: 6, repeat: Infinity }}
      >
        <Sparkles size={42} />
      </motion.div>
      <motion.div
        className="absolute bottom-28 right-20 text-white/70"
        animate={{ y: [0, -20, 0] }}
        transition={{ duration: 7, repeat: Infinity }}
      >
        <Brain size={46} />
      </motion.div>
      <motion.div
        className="absolute bottom-14 left-24 text-white/60"
        animate={{ y: [0, 15, 0] }}
        transition={{ duration: 8, repeat: Infinity }}
      >
        <HeartPulse size={44} />
      </motion.div>
      <motion.div
        className="absolute top-1/3 right-32 text-white/60"
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 9, repeat: Infinity }}
      >
        <Activity size={40} />
      </motion.div>

      {/* Center content */}
      <AnimatePresence>
        {!fadeOut && (
          <motion.div
            className="relative z-10 flex flex-col items-center justify-center text-center px-6"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8 }}
          >
            {/* Scanning light text */}
            <div className="relative mb-3">
              <h1 className="text-6xl md:text-7xl lg:text-8xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-200 to-teal-200 drop-shadow-[0_0_25px_rgba(0,255,255,0.5)] animate-text-shine">
                Welcome{user?.name ? `, ${user.name}` : ""}!
              </h1>
              <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="shine"></div>
              </div>
            </div>

            {/* Subtitle */}
            <motion.p
              className="text-lg md:text-2xl text-white/90 mb-8 drop-shadow-lg"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              Initializing your <span className="font-semibold">HealthAI Hub</span> system.
            </motion.p>

            {/* Glassmorphic Loader */}
            <motion.div
              className="p-6 rounded-3xl backdrop-blur-xl bg-white/10 border border-white/20 shadow-2xl flex flex-col items-center gap-4 w-[300px]"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <div className="relative w-full h-2 bg-white/20 rounded-full overflow-hidden">
                <motion.div
                  className="absolute left-0 top-0 h-full bg-gradient-to-r from-cyan-400 to-teal-300 rounded-full"
                  style={{ width: `${progress}%` }}
                  transition={{ ease: "easeOut", duration: 0.3 }}
                />
              </div>
              <div className="text-white/90 text-sm md:text-base">
                Booting up... {progress}%
              </div>
            </motion.div>

            {/* Soft glowing aura behind */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-64 h-64 bg-cyan-400/20 blur-[120px] rounded-full animate-pulse"></div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Styles */}
      <style>{`
        @keyframes gradient-move {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .animate-gradient-move {
          background-size: 200% 200%;
          animation: gradient-move 10s ease infinite;
        }

        /* Floating Particles */
        @keyframes float-0 { 0%,100%{transform:translateY(0)}50%{transform:translateY(-20px)} }
        @keyframes float-1 { 0%,100%{transform:translateY(0)}50%{transform:translateY(15px)} }
        @keyframes float-2 { 0%,100%{transform:translateY(0)}50%{transform:translateY(-25px)} }
        @keyframes float-3 { 0%,100%{transform:translateY(0)}50%{transform:translateY(20px)} }
        @keyframes float-4 { 0%,100%{transform:translateY(0)}50%{transform:translateY(-15px)} }

        /* Text Shine Animation */
        @keyframes text-shine {
          0% { background-position: -200%; }
          100% { background-position: 200%; }
        }
        .animate-text-shine {
          background-size: 200% auto;
          animation: text-shine 5s linear infinite;
        }

        /* Scanning light */
        .shine {
          position: absolute;
          top: 0;
          left: -75%;
          width: 50%;
          height: 100%;
          background: linear-gradient(120deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.8) 50%, rgba(255,255,255,0.1) 100%);
          animation: shineMove 4s infinite;
        }
        @keyframes shineMove {
          0% { left: -75%; }
          100% { left: 125%; }
        }
      `}</style>
    </div>
  );
}
