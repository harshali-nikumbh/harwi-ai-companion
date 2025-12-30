"use client";

type Props = {
  showSignup: boolean;
  setShowSignup: (v: boolean) => void;
  setShowLogin: (v: boolean) => void;
  signupName: string;
  setSignupName: (v: string) => void;
  signupEmail: string;
  setSignupEmail: (v: string) => void;
  signupPassword: string;
  setSignupPassword: (v: string) => void;
  signupError: string;
  signupLoading: boolean;
  handleSignup: () => void;
};

export default function SignupModal({
  showSignup,
  setShowSignup,
  setShowLogin,
  signupName,
  setSignupName,
  signupEmail,
  setSignupEmail,
  signupPassword,
  setSignupPassword,
  signupError,
  signupLoading,
  handleSignup,
}: Props) {
  if (!showSignup) return null;

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="relative w-[420px] bg-white rounded-3xl p-8 shadow-[0_30px_80px_rgba(0,0,0,0.15)] animate-[fadeUp_0.4s_ease-out]">

        {/* Close */}
        <button
          onClick={() => setShowSignup(false)}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
          ✕
        </button>

        {/* Title */}
        <h2 className="text-2xl font-semibold text-center text-[#1F3D2B] mb-1">
          Create Account
        </h2>
        <p className="text-center text-sm text-[#5C7F6E] mb-6">
          Start your calm journey with HarWi 🌱
        </p>

        {/* Full Name */}
        <label className="block text-sm text-[#47624F] mb-1">
          Full Name
        </label>
        <input
          value={signupName}
          onChange={(e) => setSignupName(e.target.value)}
          placeholder="Full Name"
  className="
    w-full px-4 py-3 mb-4
    rounded-xl
    border border-[#CDE8DD]
    bg-white
    text-[#1F3D2B]
    placeholder:text-[#7A9B8C]
    outline-none
    focus:border-[#52AD9C]
    focus:ring-2 focus:ring-[#52AD9C]/30
    transition
  "
        />

        {/* Email */}
        <label className="block text-sm text-[#47624F] mb-1">
          Email
        </label>
        <input
          value={signupEmail}
          onChange={(e) => setSignupEmail(e.target.value)}
          className="
    w-full px-4 py-3 mb-4
    rounded-xl
    border border-[#CDE8DD]
    bg-white
    text-[#1F3D2B]
    placeholder:text-[#7A9B8C]
    outline-none
    focus:border-[#52AD9C]
    focus:ring-2 focus:ring-[#52AD9C]/30
    transition"
          placeholder="you@example.com"
        />

        {/* Password */}
        <label className="block text-sm text-[#47624F] mb-1">
          Password
        </label>
        <input
          type="password"
          value={signupPassword}
          onChange={(e) => setSignupPassword(e.target.value)}
          className="
    w-full px-4 py-3 mb-4
    rounded-xl
    border border-[#CDE8DD]
    bg-white
    text-[#1F3D2B]
    placeholder:text-[#7A9B8C]
    outline-none
    focus:border-[#52AD9C]
    focus:ring-2 focus:ring-[#52AD9C]/30
    transition"
          placeholder="••••••••"
        />

        {/* Error */}
        {signupError && (
          <p className="text-red-500 text-sm mb-3">{signupError}</p>
        )}



        {/* Button */}
        <button
          onClick={handleSignup}
          disabled={signupLoading}
          className="w-full py-3 rounded-xl
    bg-gradient-to-r from-[#1F5E46] to-[#52AD9C]
    text-white font-medium
    transition-all
    hover:scale-[1.02]
    active:scale-[0.98]
    disabled:opacity-60"
        >
          {signupLoading ? "Creating account..." : "Sign Up"}
        </button>

      

        {/* Switch */}
        <p className="text-sm text-center mt-5 text-[#47624F]">
          Already have an account?{" "}
          <button
            onClick={() => {
              setShowSignup(false);
              setShowLogin(true);
            }}
            className="text-[#52AD9C] font-medium hover:underline"
          >
            Log In
          </button>
        </p>
      </div>
    </div>
  );
}
