"use client";

import { useState, useRef, useEffect } from "react";

type Props = {
  onRequestLogout: () => void;
};

export default function UserProfile({ onRequestLogout }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const user =
    typeof window !== "undefined"
      ? JSON.parse(localStorage.getItem("user") || "{}")
      : {};

  const initials =
    user?.name
      ?.split(" ")
      .map((n: string) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "U";

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    }

    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }

    document.addEventListener("click", handleClickOutside);
    document.addEventListener("keydown", handleEsc);

    return () => {
      document.removeEventListener("click", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  return (
    <div className="relative" ref={ref}>
      {/* Trigger */}
      <button
        onMouseDown={(e) => e.stopPropagation()}
        onClick={() => setOpen((p) => !p)}
        className="flex items-center gap-3 px-3 py-1.5 rounded-full bg-white/80 border border-[#CDE8DD]"
      >
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#1F5E46] to-[#52AD9C] text-white flex items-center justify-center text-sm font-semibold">
          {initials}
        </div>

        <span className="text-sm font-medium text-[#1F3D2B] hidden sm:block">
          {user?.name?.split(" ")[0] || "User"}
        </span>
      </button>

      {/* Dropdown */}
      <div
  className={`absolute right-0 mt-3 w-64 rounded-2xl overflow-hidden
    bg-white border border-[#DDEFE6] shadow-xl transition ${
      open
        ? "opacity-100 scale-100 pointer-events-auto"
        : "opacity-0 scale-95 pointer-events-none"
    }`}
>

       <div className="px-4 py-3">
  {/* Name */}
  <p className="text-sm font-semibold text-[#1F3D2B]">
    {user?.name || "User"}
  </p>

  {/* Email */}
  <p className="text-xs text-[#5C7F6E] truncate">
    {user?.email || "—"}
  </p>
</div>


        <div className="border-t border-[#ECF6F1]" />

        <button
  onClick={(e) => {
    e.stopPropagation();
    setOpen(false);
    onRequestLogout();
  }}
  className="
    w-full px-4 py-3
    text-left text-sm font-medium
    text-red-600
    hover:bg-red-50
    transition
    rounded-b-2xl
  "
>
  Log out
</button>

      </div>
    </div>
  );
}
