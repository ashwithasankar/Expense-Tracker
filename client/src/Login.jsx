import { useState } from "react";
import { toast } from "react-toastify";
import { useNavigate, Link } from "react-router-dom";
import API from "./api";
import "./Auth.css";

function Login() {

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    setLoading(true);

    try {

      const res = await API.post("/login", form);

      const { token, user } = res.data.data;

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      toast.success("🎉 Login Successful!");

      setTimeout(() => {
        navigate("/dashboard");
      }, 1500);

    } catch (err) {

      const message =
        err.response?.data?.message ||
        "❌ Server not responding. Please try again.";

      toast.error(message);

    } finally {

      setLoading(false);

    }

  };

  return (

    <div className="auth-page">

      <div className="auth-container">

        <div className="auth-logo">
          💰
        </div>

        <h1 className="auth-title">
          Welcome Back
        </h1>

        <p className="auth-subtitle">
          Sign in to continue managing your expenses.
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>

          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={form.email}
            onChange={handleChange}
          />

          <input
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
          />

          <button
            className="auth-btn"
            disabled={loading}
          >
            {loading ? "⏳ Connecting to Server..." : "Sign In"}
          </button>

        </form>

        <div className="auth-link">
          Don't have an account?{" "}
          <Link to="/signup">
            Create Account
          </Link>
        </div>

      </div>

    </div>

  );

}

export default Login;
