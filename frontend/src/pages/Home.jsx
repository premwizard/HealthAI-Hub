// HomePage.js
import { Link } from "react-router-dom";

export default function HomePage() {

  const cards = [
    {
      title: "Aura Health Analyzer",
      link: "/symptoms",
      color: "blue",
      image: "public/systom.png", // unique background
    },
    {
      title: "Digital Clone",
      link: "/digital-clone",
      color: "pink",
      image: "public/clone.png",
    },
    {
      title: "AI Dietitian",
      link: "/dietitian",
      color: "yellow",
      image: "public/pexels-beyzahzah-89810429-15319021.jpg",
    },
        {
      title: "Medical Chatbot",
      link: "/chatbot",
      color: "green",
      image: "public/chat.png",
    },
  ];

  return (
    <div className="w-full overflow-hidden">
      {/* Hero Section */}
      <section
        className="relative flex flex-col items-center justify-center text-center text-white w-full"
        style={{
          minHeight: `100vh`,
          backgroundImage: `url('/pexels-cottonbro-7578803.jpg')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-black/50"></div>
        <div className="relative z-10 flex flex-col items-center justify-center px-6">
          <h1 className="text-5xl md:text-7xl font-extrabold leading-tight drop-shadow-lg">
            <span className="bg-gradient-to-r from-teal-400 via-blue-500 to-purple-600 bg-clip-text text-transparent">
              HEALTHCARE AI HUB
            </span>
          </h1>
          <p className="mt-6 text-lg md:text-2xl text-white/90 max-w-2xl drop-shadow-md">
            Your AI-powered assistant for early diagnosis, personalized health plans,
            and instant predictions.
          </p>
          <Link
            to="/symptoms"
            className="mt-10 px-10 py-5 bg-gradient-to-r from-teal-500 to-blue-600 rounded-full text-lg font-semibold hover:scale-105 transform transition-all duration-300 shadow-xl"
          >
            Get Started
          </Link>
        </div>
      </section>

      {/* Services Section */}
      <section
        className="relative flex flex-col items-center justify-center py-20 w-full"
        style={{
          minHeight: `100vh`,
          background: "linear-gradient(to bottom, #f0f9ff, #e0f2fe)", // Soft gradient
        }}
      >
        <h2 className="text-4xl md:text-5xl font-extrabold mb-4 text-center text-gray-800 drop-shadow-sm">
          Our Health Services
        </h2>
        <p className="text-center text-gray-600 mb-16 max-w-2xl px-4 text-lg md:text-xl">
          Explore our AI-powered healthcare tools designed to provide instant insights,
          personalized recommendations, and interactive health management.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 w-full max-w-7xl px-6">
          {cards.map((card, idx) => (
            <Link
              key={idx}
              to={card.link}
              className="relative flex flex-col justify-end items-center h-72 md:h-80 p-6 md:p-8 rounded-3xl overflow-hidden shadow-2xl transform transition-all duration-500 hover:scale-105 hover:shadow-2xl"
              style={{
                backgroundImage: `url('${card.image}')`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            >
              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-transparent rounded-3xl"></div>

              {/* Card Content */}
              <h3 className="relative z-10 text-2xl md:text-3xl font-bold text-white drop-shadow-lg text-center">
                {card.title}
              </h3>
              <p className="relative z-10 text-sm md:text-base text-white/90 mt-2 text-center">
                Explore {card.title} features
              </p>

              {/* Hover Glow */}
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-blue-400/20 via-teal-300/20 to-purple-400/20 opacity-0 hover:opacity-100 transition-opacity duration-500"></div>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section
        className="relative flex flex-col md:flex-row items-center justify-between text-white bg-gradient-to-r from-teal-500 to-blue-600 py-20 w-full px-8"
        style={{ minHeight: "60vh" }}
      >
        <div className="flex-1 text-center md:text-left space-y-6">
          <h2 className="text-4xl md:text-5xl font-bold drop-shadow-lg">
            Ready to start your health journey?
          </h2>
          <p className="text-lg text-white/90 max-w-lg">
            Your personalized AI-powered health assistant is here. Get early insights,
            track your progress, and make informed decisions with confidence.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 font-semibold mt-6 justify-center md:justify-start">
            <div className="bg-white/20 px-6 py-3 rounded-xl shadow-lg">AI Powered</div>
            <div className="bg-white/20 px-6 py-3 rounded-xl shadow-lg">Instant Predictions</div>
            <div className="bg-white/20 px-6 py-3 rounded-xl shadow-lg">Secure & Private</div>
          </div>

          <div className="flex gap-4 pt-6 justify-center md:justify-start">
            <Link
              to="/symptoms"
              className="px-8 py-4 bg-black/80 hover:bg-black rounded-full text-lg font-semibold transition-all duration-300 shadow-lg"
            >
              Get Started
            </Link>
            <Link
              to="/contact"
              className="px-8 py-4 bg-white/20 hover:bg-white/30 rounded-full text-lg font-semibold transition-all duration-300 shadow-lg"
            >
              Contact Us
            </Link>
          </div>
        </div>

        <div className="flex-1 mt-10 md:mt-0 flex justify-center">
          <img
            src="/image.png" // Replace with your illustration
            alt="Healthcare AI Illustration"
            className="w-full max-w-md md:max-w-xl drop-shadow-2xl rounded-xl"
          />
        </div>
      </section>
      
{/* Footer Section */}
<footer className="bg-gray-900 text-white py-12 px-6">
  <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10">
    {/* Brand / Logo */}
    <div>
      <h3 className="text-2xl font-bold mb-4">
        <span className="bg-gradient-to-r from-teal-400 to-blue-500 bg-clip-text text-transparent">
          Healthcare AI Hub
        </span>
      </h3>
      <p className="text-gray-400 text-sm leading-relaxed">
        Your AI-powered assistant for early diagnosis, personalized health
        recommendations, and secure insights.
      </p>
    </div>

    {/* Quick Links */}
    <div>
      <h4 className="text-lg font-semibold mb-4 bg-center">Quick Links</h4>
      <ul className="space-y-2 text-gray-300">
        <li><Link to="/" className="hover:text-white">Home</Link></li>
        <li><Link to="/symptoms" className="hover:text-white">Aura Health Analyzer</Link></li>
        <li><Link to="/digital-clone" className="hover:text-white">Digital Clone</Link></li>
        <li><Link to="/dietitian" className="hover:text-white">AI Dietitian</Link></li>
        <li><Link to="/chatbot" className="hover:text-white">Medical Chatbot</Link></li>
      </ul>
    </div>

    {/* Contact Info */}
    <div>
      <h4 className="text-lg font-semibold mb-4">Contact Us</h4>
      <p className="text-gray-400 text-sm">📍 Tamil Nadu, India</p>
    </div>

    </div>
  {/* Bottom Bar */}
  <div className="border-t border-gray-700 mt-10 pt-6 text-center text-gray-500 text-sm">
    © {new Date().getFullYear()} Healthcare AI Hub. All rights reserved.
  </div>
</footer>
    </div>
  );
}
