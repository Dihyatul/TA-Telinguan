import React, { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { authAPI } from "../lib/api";
import x11 from "../assets/1 1.png";
import ReCAPTCHA from "react-google-recaptcha";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // ambil halaman asal (kalau tidak ada → default ke /intro)
  const from = location.state?.from || "/intro";

  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const data = await authAPI.login(form.email, form.password);
      
      localStorage.setItem(
        "user",
        JSON.stringify(data.user)
      );

      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="min-h-screen bg-linear-to-r from-red-600 to-red-800 flex items-center justify-center px-6">
      <div className="max-w-6xl w-full flex flex-col md:flex-row items-center gap-10">

        {/* LEFT - IMAGE */}
        <div className="md:w-1/2 flex justify-center">
          <div className="bg-white p-6 rounded-2xl shadow-lg">
            <img src={x11} alt="illustration" className="w-80" />
          </div>
        </div>

        {/* RIGHT - LOGIN CARD */}
        <div className="md:w-1/2 bg-white p-8 rounded-2xl shadow-lg w-full max-w-md">

          <h2 className="text-lg mb-1">Welcome!</h2>
          <h1 className="text-2xl font-semibold">Sign in to</h1>
          <p className="text-gray-600 mb-8">TelLinguan</p>

          <form onSubmit={handleLogin} className="space-y-4">

            {/* Username */}
            <div>
              <label className="text-sm">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm({ ...form, email: e.target.value })
                }
                className="w-full border rounded-md px-3 py-2 mt-1"
                placeholder="Enter your email"
                required
              />
            </div>

            {/* Password */}
            <div>
              <label className="text-sm">Password</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) =>
                  setForm({ ...form, password: e.target.value })
                }
                className="w-full border rounded-md px-3 py-2 mt-1"
                placeholder="Enter your password"
              />
            </div>

            {/* CAPTCHA */}
            <div className="mt-5 flex items-center justify-center">
              <ReCAPTCHA
                sitekey="6LfMHagsAAAAAO3e6gLoWHaUjTs3mf6ZLPWUrtsh"
                onChange={(value) => console.log("Captcha:", value)}
              />
            </div>

            {/* Button */}
            <button 
              disabled={loading}
              className="w-full bg-red-600 text-white py-2 rounded-md hover:bg-red-700 disabled:opacity-50"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          {error && <p className="text-red-500 text-sm mt-2">{error}</p>}

          {/* SIGN UP */}
          <p className="text-sm text-center mt-4">
            Don't have an account?{" "}
            <Link to="/registrasi" className="font-semibold">
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
};

export default Login;