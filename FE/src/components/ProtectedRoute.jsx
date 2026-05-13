import { Navigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { authAPI } from "../lib/api";

const ProtectedRoute = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const checkSession = async () => {
      try {
        const data = await authAPI.getSession();
        if (data.user) {
          localStorage.setItem("user", JSON.stringify(data.user));
          setIsAuthenticated(true);
        } else {
          setIsAuthenticated(false);
        }
      } catch (err) {
        console.error("Session check failed:", err);
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };
    
    checkSession();
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/Login" state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;