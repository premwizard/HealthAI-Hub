import { Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { HiMenu, HiX } from "react-icons/hi";
import { motion, AnimatePresence } from "framer-motion";

export default function Navbar() {
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleScroll = () => setIsScrolled(window.scrollY > 50);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const links = [
    { name: "Home", path: "/" },
    { name: "Aura", path: "/symptoms" },
    { name: "Digital Clone", path: "/digital-clone" },
    { name: "Diet", path: "/diet" },
    { name: "Medical Chatbot", path: "/chatbot" },
    { name: "Dashboard", path: "/dashboard" },
    { name: "History", path: "/history" },
  ];

  const isActive = (path) =>
    location.pathname === path
      ? "text-transparent bg-clip-text bg-gradient-to-r from-blue-700 to-teal-500 font-semibold"
      : "text-gray-700 hover:text-transparent hover:bg-clip-text hover:bg-gradient-to-r hover:from-blue-600 hover:to-teal-400 transition-all duration-300";

  return (
    <nav
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 h-20 
        ${isScrolled
          ? "bg-gradient-to-r from-blue-50 via-cyan-50 to-teal-50 shadow-lg border-b border-blue-100/50 backdrop-blur-xl"
          : "bg-gradient-to-r from-white via-white to-gray-50 border-b border-gray-100/60"
        }`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 md:px-10 h-full">
        {/* 🔷 Brand Section */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 cursor-pointer"
        >
          <motion.svg
            whileHover={{ rotate: 90 }}
            transition={{ duration: 0.5 }}
            className="w-8 h-8 text-blue-600"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path d="M12 2v20m10-10H2" />
          </motion.svg>
          <span className="font-extrabold text-2xl tracking-wide bg-gradient-to-r from-blue-600 via-cyan-500 to-teal-400 bg-clip-text text-transparent drop-shadow-sm">
            HealthAI Hub
          </span>
        </motion.div>

        {/* 🧭 Desktop Links */}
        <div className="hidden md:flex items-center space-x-8">
          {links.map((link) => (
            <Link key={link.path} to={link.path} className={`relative group ${isActive(link.path)}`}>
              {link.name}
              <motion.span
                layoutId={location.pathname === link.path ? "underline" : undefined}
                className={`absolute left-0 -bottom-1 h-[2px] rounded-full ${
                  location.pathname === link.path
                    ? "bg-gradient-to-r from-blue-500 to-teal-400 w-full"
                    : "bg-gradient-to-r from-blue-400 to-teal-300 w-0 group-hover:w-full transition-all duration-500"
                }`}
              />
            </Link>
          ))}
        </div>

        {/* 🍔 Mobile Menu Button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden text-gray-700"
        >
          {menuOpen ? <HiX size={28} /> : <HiMenu size={28} />}
        </button>
      </div>

      {/* 📱 Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="md:hidden fixed top-20 left-0 w-full bg-gradient-to-b from-white to-blue-50/90 backdrop-blur-xl shadow-xl py-6 border-t border-gray-100"
          >
            <div className="flex flex-col items-center space-y-4 text-lg font-medium">
              {links.map((link) => (
                <motion.div
                  key={link.path}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Link
                    to={link.path}
                    className={`${isActive(link.path)} block px-6 py-2`}
                    onClick={() => setMenuOpen(false)}
                  >
                    {link.name}
                  </Link>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
