import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import { useContext, useEffect } from "react";
import Navbar from "../components/Navbar";
import Home from "./pages/Home";
import History from "./pages/History";
import SymptomDetection from "./pages/SymptomDetection";
import MentalHealth from "./pages/MentalHealth";
import DigitalClone from "./pages/clone";
import MedicalChatbot from "./pages/MedicalChatbot";
import DietPlan from "./pages/Diet";
import ShoppingPage from "./pages/ShoppingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import WelcomePage from "./pages/WelcomePage";
import PrivateRoute from "./components/PrivateRoute";
import AppointmentManager from "./pages/AppointmentManager";
import RecordsManager from "./pages/RecordsManager";
import FeedbackManager from "./pages/FeedbackManager";
import { AuthContext } from "./context/AuthContext";
import "./index.css";

function App() {
  const location = useLocation();
  const { user } = useContext(AuthContext);

  // Paths that shouldn't show Navbar (like login or register)
  const noNavbarRoutes = ["/login", "/register", "/shopping"];
  const showNavbar = !noNavbarRoutes.includes(location.pathname);

  // Redirect user to login if not authenticated on first visit
  useEffect(() => {
    const isFirstVisit = !localStorage.getItem("hasVisited");
    if (isFirstVisit && !user) {
      localStorage.setItem("hasVisited", "true");
      window.location.href = "/login";
    }
  }, [user]);

  return (
    <div className="min-h-screen flex flex-col" style={{ ['--nav-h']: '5rem' }}>
      {showNavbar && <Navbar />}
      <main className="flex-1 pt-[var(--nav-h)]">
        <Routes>
          {/* Public Routes */}
          <Route
            path="/login"
            element={!user ? <LoginPage /> : <Navigate to="/welcome" replace />}
          />
          <Route
            path="/register"
            element={!user ? <RegisterPage /> : <Navigate to="/welcome" replace />}
          />

          {/* Private Routes */}
          <Route
            path="/"
            element={
              <PrivateRoute>
                <Home />
              </PrivateRoute>
            }
          />
          <Route
            path="/welcome"
            element={
              <PrivateRoute>
                <WelcomePage />
              </PrivateRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <DashboardPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/symptoms"
            element={
              <PrivateRoute>
                <SymptomDetection />
              </PrivateRoute>
            }
          />
          
          <Route
            path="/digital-clone"
            element={
              <PrivateRoute>
                <DigitalClone />
              </PrivateRoute>
            }
          />
          <Route
            path="/chatbot"
            element={
              <PrivateRoute>
                <MedicalChatbot />
              </PrivateRoute>
            }
          />
          <Route
            path="/diet"
            element={
              <PrivateRoute>
                <DietPlan />
              </PrivateRoute>
            }
          />
          <Route
            path="/appointments"
            element={
              <PrivateRoute>
                <AppointmentManager />
              </PrivateRoute>
            }
          />
          <Route
            path="/records"
            element={
              <PrivateRoute>
                <RecordsManager />
              </PrivateRoute>
            }
          />
          <Route
            path="/feedback"
            element={
              <PrivateRoute>
                <FeedbackManager />
              </PrivateRoute>
            }
          />
          <Route
            path="/shopping"
            element={
              <PrivateRoute>
                <ShoppingPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/history"
            element={
              <PrivateRoute>
                <History />
              </PrivateRoute>
            }
          />

          {/* Catch-all route */}
          <Route path="*" element={<Navigate to={user ? "/" : "/login"} replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
