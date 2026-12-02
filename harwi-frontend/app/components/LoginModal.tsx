"use client";

import { useState } from "react";


type Props = {
  show: boolean;
  onClose: () => void;
  onSwitchToSignup: () => void;
  onLoginSuccess: (user: {
    name?: string;
    email: string;
    age_group?: string | null;
  }) => void;
};


export default function LoginModal({
  show,
  onClose,
  onSwitchToSignup,
  onLoginSuccess,
}: Props)
 {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!show) return null;

  async function handleLogin() {
  setError("");
  setLoading(true);

  try {
    const res = await fetch("http://127.0.0.1:8000/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        password,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
  setError(
    typeof data.detail === "string"
      ? data.detail
      : "Invalid email or password"
  );
  return;
}


    // ✅ SUCCESS
console.log("Logged in user:", data.user);
localStorage.setItem("isLoggedIn", "true");
localStorage.setItem("user", JSON.stringify(data.user));
onLoginSuccess(data.user);
onClose();
    //window.location.reload();


  } catch (err) {
    setError("Server not reachable");
  } finally {
    setLoading(false);
  }
}


  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      
      <div className="
        bg-white text-[#1F3D2B]
        w-[420px]
        rounded-3xl
        px-8 py-10
        relative
        shadow-[0_20px_60px_rgba(0,0,0,0.15)]
        animate-[modalIn_0.4s_ease-out]
      ">

        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
          ✕
        </button>

        {/* Header */}
        <h2 className="text-2xl font-semibold text-center mb-1">
          Welcome Back
        </h2>
        <p className="text-sm text-center text-[#5C7F6E] mb-8">
          Log in to continue your journey
        </p>

        {/* Email */}
        <label className="block text-sm mb-1">Email Address</label>
        <input
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="
            w-full mb-4 px-4 py-3
            border border-[#D6EDE3]
            rounded-xl
            outline-none
            focus:ring-2 focus:ring-[#52AD9C]/40
          "
        />

        {/* Password */}
        <label className="block text-sm mb-1">Password</label>
        <input
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="
            w-full mb-6 px-4 py-3
            border border-[#D6EDE3]
            rounded-xl
            outline-none
            focus:ring-2 focus:ring-[#52AD9C]/40
          "
        />

        {/* Button */}
        
          <button
  onClick={handleLogin}
  disabled={loading}
  className="
    w-full py-3 rounded-xl
    bg-gradient-to-r from-[#1F5E46] to-[#52AD9C]
    text-white font-medium
    transition-all
    hover:scale-[1.02]
    active:scale-[0.98]
    disabled:opacity-60
  "
>
  {loading ? "Logging in..." : "Log In"}
</button>
{error && (
  <p className="text-sm text-red-500 mt-3 text-center">
    {error}
  </p>
)}


        

        {/* Divider */}
<div className="flex items-center gap-3 my-6">
  <div className="flex-1 h-px bg-[#DDE7E2]" />
  <span className="text-xs text-[#6B8074]">Or continue with</span>
  <div className="flex-1 h-px bg-[#DDE7E2]" />
</div>

{/* Google Login */}
<button
  onClick={() => window.location.href = "http://127.0.0.1:8000/auth/google"}
  className="
  w-full flex items-center justify-center gap-3
  border border-[#DDE7E2]
  rounded-xl py-2.5
  text-[#1F3D2B]
  bg-white
  hover:bg-[#F6FBF9]
  transition-all
  hover:shadow-sm
  active:scale-95
"

>
  <img
    src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
    alt="Google"
    className="w-5 h-5"
  />
  <span className="font-medium">Log in with Google</span>
</button>


        {/* Footer */}
        <p className="text-center text-sm mt-6 text-[#47624F]">
          Don’t have an account?{" "}
          <button
            onClick={onSwitchToSignup}
            className="text-[#1F5E46] font-medium hover:underline"
          >
            Sign Up
          </button>
        </p>
      </div>
    </div>
  );
}
