
"use client";

import { useState } from "react";

type Props = {
  email?: string;
  loading: boolean;
  onLogin: () => void;
  onSignup: () => void;
  onSaved: (ageGroup: string) => void;
};

const AGE_GROUPS = [
  { value: "8-12", label: "Ages 8–12" },
  { value: "13-18", label: "Ages 13–18" },
  { value: "19-24", label: "Ages 19–24" },
  { value: "25+", label: "Ages 25+" },
];

export default function AgeSelection({
  email,
  loading,
  onLogin,
  onSignup,
  onSaved,
}: Props) {
  const [selected, setSelected] = useState("13-18");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleContinue() {
    if (!email) return;

    setError("");
    setSaving(true);

    try {
      const res = await fetch("http://127.0.0.1:8000/age-group", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          age_group: selected,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Could not save your age group."
        );
      }

      onSaved(data.age_group);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not connect to the server."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#EFFFF8] to-[#CFF5E6] px-5 py-10">
      <section className="w-full max-w-md rounded-3xl bg-white p-7 sm:p-9 shadow-xl border border-[#DDEFE6]">
        <div className="text-center mb-7">
          <div className="text-3xl mb-3">🌿</div>
          <h1 className="text-2xl font-semibold text-[#1F3D2B]">
            Before we begin
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#5C7F6E]">
            Which age group are you in? This helps us tailor our
            conversations to your needs.
          </p>
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-[#47624F]">
            Checking your saved details…
          </p>
        ) : !email ? (
          <div className="space-y-3">
            <p className="text-sm text-center text-[#47624F]">
              Please log in or create an account before continuing.
              Your age group will be saved to your account so you
              won&apos;t need to select it again on future logins.
            </p>
            <button
              onClick={onLogin}
              className="w-full rounded-xl bg-[#1F5E46] py-3 text-white font-medium hover:bg-[#184C39]"
            >
              Log In
            </button>
            <button
              onClick={onSignup}
              className="w-full rounded-xl border border-[#BFE8D6] py-3 text-[#1F5E46] font-medium hover:bg-[#F4FBF8]"
            >
              Create an Account
            </button>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              {AGE_GROUPS.map((group) => (
                <button
                  key={group.value}
                  type="button"
                  onClick={() => setSelected(group.value)}
                  aria-pressed={selected === group.value}
                  className={`w-full rounded-xl border p-4 text-left font-medium transition ${
                    selected === group.value
                      ? "border-[#52AD9C] bg-[#E9FFF7] text-[#1F5E46] ring-1 ring-[#52AD9C]"
                      : "border-[#DDEFE6] bg-white text-[#47624F] hover:bg-[#F4FBF8]"
                  }`}
                >
                  <span className="mr-3">
                    {selected === group.value ? "●" : "○"}
                  </span>
                  {group.label}
                </button>
              ))}
            </div>

            <p className="mt-4 text-xs leading-relaxed text-[#718579]">
              Choose the age group that fits you. This is not age
              verification.
            </p>

            {error && (
              <p role="alert" className="mt-3 text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              onClick={handleContinue}
              disabled={saving}
              className="mt-6 w-full rounded-xl bg-gradient-to-r from-[#1F5E46] to-[#52AD9C] py-3 font-medium text-white transition hover:opacity-90 disabled:opacity-60"
            >
              {saving ? "Saving…" : "Continue to Chat"}
            </button>
          </>
        )}
      </section>
    </main>
  );
}
