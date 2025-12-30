"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Sidebar from "./components/Sidebar";
import LoginModal from "./components/LoginModal";
import SignupModal from "./components/SignupModal";
import { useInViewOnce } from "@/hooks/useInViewOnce";





type Message = {
  role: "user" | "bot";
  text: string;
  time: string;
};





const SUGGESTED_PROMPTS = [
  "I feel stressed",
  "I need to talk",
  "I feel anxious",
  "I feel lonely",
];

const WHY_HARWI_SLIDES = [
  {
    title: "Safer by Design",
    desc: "HarWi provides calm, explainable support without judgment or pressure.",
    img: "/why/1.jpg",
  },
  {
    title: "Private & Secure",
    desc: "Your conversations stay private and protected at all times.",
    img: "/why/privacy.jpg",
  },
  {
    title: "Always Available",
    desc: "Support whenever you need it — day or night.",
    img: "/why/available.jpg",
  },
  {
    title: "Judgment-Free Support",
    desc: "Talk freely without fear of being judged or misunderstood.",
    img: "/why/4.jpg",
  },
  {
    title: "Guided Help",
    desc: "Gentle prompts and grounding techniques to help you feel better.",
    img: "/why/5.jpg",
  },
  {
    title: "Simple & Calm",
    desc: "A peaceful experience designed to reduce overwhelm.",
    img: "/why/6.jpg",
  },
];



export default function Home() {
  const [started, setStarted] = useState(false);
  const [input, setInput] = useState("");
  const [showSignup, setShowSignup] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  //const helpRef = useRef<HTMLDivElement | null>(null);
  //const [helpVisible, setHelpVisible] = useState(false);
  const help = useInViewOnce<HTMLDivElement>();
  const why = useInViewOnce<HTMLDivElement>();

  const [activeSlide, setActiveSlide] = useState(0);
  const [direction, setDirection] = useState<"left" | "right">("right");
  const [collapsed, setCollapsed] = useState(false);
  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupError, setSignupError] = useState("");
  const [signupLoading, setSignupLoading] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);



  useEffect(() => {
  const loggedIn = localStorage.getItem("isLoggedIn") === "true";
  setIsLoggedIn(loggedIn);
  setAuthChecked(true);
}, []);



useEffect(() => {
  // if user came from Google OAuth
  if (window.location.search.includes("google")) {
    localStorage.setItem("isLoggedIn", "true");
    setIsLoggedIn(true);
    window.history.replaceState({}, "", "/"); // clean URL
  }
}, []);


const [chats, setChats] = useState([
  { id: "1", title: "First conversation" },
]);

const [activeChatId, setActiveChatId] = useState<string | null>("1");

  


function handleLogout() {
  localStorage.removeItem("isLoggedIn");
  localStorage.removeItem("user"); // optional if you stored user
  setIsLoggedIn(false);
  setStarted(false); // go back to landing page
}



async function handleSignup() {
  setSignupError("");
  setSignupLoading(true);

  try {
    const res = await fetch("http://127.0.0.1:8000/signup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: signupName,
        email: signupEmail,
        password: signupPassword,
      }),
    });

    const data = await res.json();

    if (!res.ok || data.error) {
      setSignupError(data.error || "Signup failed");
      setSignupLoading(false);
      return;
    }

    // ✅ SUCCESS
    setShowSignup(false);
    setSignupName("");
    setSignupEmail("");
    setSignupPassword("");
    alert("Account created successfully 🌱");

    localStorage.setItem("isLoggedIn", "true");
    localStorage.setItem(
  "user",
  JSON.stringify({
    name: signupName,
    email: signupEmail,
  })
);

// ✅ update state immediately
setIsLoggedIn(true);

  } catch (err) {
    setSignupError("Server not reachable");
  } finally {
    setSignupLoading(false);
  }
}



const [scrollY, setScrollY] = useState(0);

useEffect(() => {
  const handleScroll = () => setScrollY(window.scrollY);
  window.addEventListener("scroll", handleScroll, { passive: true });
  return () => window.removeEventListener("scroll", handleScroll);
}, []);



  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  /*const helpRef = useRef<HTMLDivElement | null>(null);
  const [helpVisible, setHelpVisible] = useState(false);*/

{/*useEffect(() => {
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        setHelpVisible(true);
        observer.disconnect(); // trigger once only
      }
    },
    {
      root: null,
      threshold: 0.35,
    }
  );

  if (helpRef.current) observer.observe(helpRef.current);

  return () => observer.disconnect();
}, []);*/}




useEffect(() => {
  if (showLogin || showSignup) {
    document.body.style.overflow = "hidden";
  } else {
    document.body.style.overflow = "";
  }
}, [showLogin, showSignup]);




useEffect(() => {
  const timer = setInterval(() => {
    setActiveSlide((prev) =>
      prev === WHY_HARWI_SLIDES.length - 1 ? 0 : prev + 1
    );
  }, 5000);

  return () => clearInterval(timer);
}, []);



  function getTime() {
    return new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function sendMessage(text?: string) {
    const messageText = text ?? input;
    if (!messageText.trim()) return;

    const userMsg: Message = {
      role: "user",
      text: messageText,
      time: getTime(),
    };

    const botMsg: Message = {
      role: "bot",
      text: "I'm here for you. Tell me more.",
      time: getTime(),
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput("");
  }

  function resetChat() {
  const id = Date.now().toString();

  setChats((prev) => [
    { id, title: "New chat" },
    ...prev,
  ]);

  setActiveChatId(id);
  setMessages([]);
}


const Header = () => {
  if (!authChecked) return null; // ⛔ prevents flicker

  return (
    <header className="
  flex items-center justify-between
  px-6 py-5
  bg-[#ECFBF5]
  border-b border-[#BFE8D6]
">


    <h2 className="text-xl font-semibold text-[#447604]">
      HarWi 🌱
    </h2>

      {!isLoggedIn ? (
        <button
          onClick={() => setShowLogin(true)}
          className="text-sm px-4 py-1.5 rounded-full
        bg-[#1F5E46] hover:bg-[#184C39]
        text-white text-lg font-medium
        shadow-xl
        transition-all
        hover:scale-105
        active:scale-95"
        >
          Login
        </button>
      ) : (
        <button
          onClick={() => {
            localStorage.clear();
            window.location.reload();
          }}
          className="text-sm px-4 py-1.5 rounded-full bg-[#E76F51] text-white"
        >
          Logout
        </button>
      )}
    </header>
  );
};



  {/*const Header = () => (
  <header className="
  flex items-center justify-between
  px-6 py-5
  bg-[#ECFBF5]
  border-b border-[#BFE8D6]
">


    <h2 className="text-xl font-semibold text-[#447604]">
      HarWi 🌱
    </h2>
    
{isLoggedIn ? (
  <button
    onClick={() => {
      localStorage.clear();
      setIsLoggedIn(false);
      setStarted(false);
      //window.location.reload();
    }}
    className="text-sm px-4 py-1.5 rounded-full bg-red-500 text-white"
  >
    Logout
  </button>
) : (
  <button
    onClick={() => setShowLogin(true)}
    className="text-sm px-4 py-1.5 rounded-full
        bg-[#1F5E46] hover:bg-[#184C39]
        text-white text-lg font-medium
        shadow-xl
        transition-all
        hover:scale-105
        active:scale-95"
  >
    Login
  </button>
)}




  </header>
);

*/}







const HERO_IMAGES = [
  "/hero/1.jpg",
  "/hero/8.jpg",
  "/hero/5.jpg",
  "/hero/4.jpg",
];

const [heroIndex, setHeroIndex] = useState(0);

useEffect(() => {
  const interval = setInterval(() => {
    setHeroIndex((prev) =>
      prev === HERO_IMAGES.length - 1 ? 0 : prev + 1
    );
  }, 5000); // change every 5s

  return () => clearInterval(interval);
}, []);





return (
  <>
    {/* ✅ AUTH MODALS (GLOBAL) */}
    {showLogin && (
    <LoginModal
  show={showLogin}
  onClose={() => setShowLogin(false)}
  onSwitchToSignup={() => {
    setShowLogin(false);
    setShowSignup(true);
  }}
/>
)}
{showSignup && (
<SignupModal
  showSignup={showSignup}
  setShowSignup={setShowSignup}
  setShowLogin={setShowLogin}
  signupName={signupName}
  setSignupName={setSignupName}
  signupEmail={signupEmail}
  setSignupEmail={setSignupEmail}
  signupPassword={signupPassword}
  setSignupPassword={setSignupPassword}
  signupError={signupError}
  signupLoading={signupLoading}
  handleSignup={handleSignup}
/>
)}


    {/* 👇 KEEP YOUR EXISTING LOGIC */}
    {!started ? (
      /* LANDING PAGE JSX */




  /* ---------------- LANDING PAGE ---------------- */

    <div className="relative overflow-x-hidden">



  {/* Header */}
<Header />

{/* Disclaimer bar */} 
<div className=" text-center text-xs 
px-6 py-2 
bg-[#DFF5EC] 
text-[#47624F] 
border-b border-[#CDE8DD] 
"> 
  Note: HarWi is an AI-powered support tool and not a replacement for professional mental health care.
   If you are in immediate distress or danger, please seek help from a qualified professional or trusted person. 
   </div>

{/* ================= HERO SECTION ================= */}

<section className="relative h-screen overflow-hidden bg-black">




  {/* Background images */}
  {HERO_IMAGES.map((img, i) => (
    <div
  key={img}
  className={`
    absolute inset-0
    transition-opacity duration-1000 ease-in-out
    ${i === heroIndex ? "opacity-100" : "opacity-0"}
  `}
  style={{
    transform: `translateY(${scrollY * 0.25}px)`, // 👈 parallax
  }}
>

      <Image
        src={img}
        alt="HarWi background"
        fill
        priority={i === heroIndex}
        className="object-cover"
      />
    </div>
  ))}

  {/* Gradient overlay (VERY IMPORTANT) */}
  <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70" />

  {/* Hero content */}
  <div
  className="relative z-10 flex flex-col items-center justify-center h-full px-6 text-center transition-opacity duration-200"
  style={{
    opacity: Math.max(1 - scrollY / 800, 0),
    transform: `translateY(${scrollY * 0.15}px)`,
  }}
>

    
    <h1 className="
      text-5xl md:text-6xl
      font-bold tracking-tight
      text-white
      drop-shadow-xl
      mb-6
    ">
      HarWi <span className="opacity-90">🌱</span>
    </h1>

    <p className="
      max-w-xl text-lg
      leading-relaxed
      text-white/90
      drop-shadow
    ">
      HarWi is a calm, supportive space where you can talk freely.
      <br />
      You don’t need to know what to say — just start.
    </p>

    <button
      onClick={() => setStarted(true)}
      className="
        mt-10 px-9 py-3.5 rounded-full
        bg-[#1F5E46] hover:bg-[#184C39]
        text-white text-lg font-medium
        shadow-xl
        transition-all
        hover:scale-105
        active:scale-95
      "
    >
      Start chatting
    </button>

  </div>
</section>
{/* ================= END HERO ================= */}


<div className="relative z-20 bg-white"></div>



      {/* -------- HELP TOPICS SECTION -------- */}


<section
  ref={help.ref}
  className={`
    min-h-screen px-6 py-20 bg-white
    transition-all duration-1000 ease-apple
    ${help.visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"}
  `}
>





  <h2
  className={`text-3xl font-semibold text-center text-[#1F3D2B] mb-10
  transition-all duration-700
  ${help.visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}

`}
>
  HarWi can help you with
</h2>



  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 max-w-5xl mx-auto mt-4">
    
    {[
  {
    title: "Anxiety",
    desc: "Feeling nervous, restless, or tense",
    icon: "/help/anxiety2.jpg",
  },
  {
    title: "Stress",
    desc: "Feeling overwhelmed or under pressure",
    icon: "/help/stress.jpg",
  },
  {
    title: "Overthinking",
    desc: "Excessive thoughts and worry",
    icon: "/help/overthinking.jpg",

  },
  {
    title: "Depression",
    desc: "Persistent sadness or loss of interest",
    icon: "/help/depression.jpg",
  },
  {
    title: "Loneliness",
    desc: "Feeling isolated or unheard",
    icon: "/help/loneliness.jpg",
  },
  {
    title: "Relationships",
    desc: "Difficulties with people you care about",
    icon: "/help/relationship.jpg",
  },
  {
    title: "Anger",
    desc: "Frustration or emotional outbursts",
    icon: "/help/anger.jpg",
  },
  {
    title: "Trauma",
    desc: "Emotional response to distressing events",
    icon: "/help/trauma.jpg",
  },
  {
    title: "Other",
    desc: "Anything you’re struggling with",
    icon: "/help/otherr.jpg",
  },
].map((item, index) => (
  
  /* 🔹 OUTER wrapper → entrance animation only */
  <div
  key={item.title}
  style={{ transitionDelay: `${index * 180}ms` }} // slower stagger
  className={`
    transition-all duration-1000 ease-apple
    ${help.visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}
  `}
>


    
    {/* 🔹 INNER card → hover animation only */}
    <div
  className="
    p-6 rounded-2xl border border-[#DFF5EC] bg-[#ECFBF5]
    transition-all duration-300 ease-out
    hover:-translate-y-2
    hover:shadow-[0_12px_30px_rgba(82,173,156,0.25)]
    hover:border-[#52AD9C]
    group
  "
>

      <div className="flex items-start gap-4">
  {/* Icon */}
  <div
  className="
    relative w-16 h-16 rounded-xl bg-white shadow-md
    overflow-hidden shrink-0
    transition-transform duration-300
    group-hover:scale-105
  "
>

    <Image
      src={item.icon}
      alt={item.title}
      fill
      className="object-cover"
    />
  </div>

  {/* Text */}
  <div>
    <h3 className="text-lg font-semibold text-[#1F3D2B] mb-1">
      {item.title}
    </h3>
    <p className="text-sm text-[#47624F]">
      {item.desc}
    </p>
  </div>
</div>


    </div>

  </div>
))}



  </div>
  <p
  className={`
    mt-12 text-center text-[#47624F] max-w-xl mx-auto text-sm
    transition-all duration-2500 ease-[cubic-bezier(0.22,1,0.36,1)]
    ${help.visible ? "opacity-100 translate-y-8" : "opacity-0 translate-y-6"}
  `}
  style={{ transitionDelay: "1000ms" }}
>
  You don’t need the right words — just a place to start.
  <br />
  HarWi is here to listen 🌱
</p>


</section>




{/* -------- WHY HARWI SLIDER -------- */}
<section
  ref={why.ref}
  className={`
    relative min-h-screen px-6 py-28
  bg-gradient-to-b
  from-[#E9F7F1]
  via-[#F4FBF8]
  to-white
  overflow-hidden
    transition-all duration-1000 ease-out
    ${why.visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"}
  `}
>


  <h2
  className={`
    text-4xl md:text-5xl font-bold text-center text-[#1F3D2B] mb-16 tracking-tight
    transition-all duration-1000 delay-200
    ${why.visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}
  `}
>

  Why <span className="text-[#52AD9C]">HarWi</span>?
</h2>

  <div
  className={`
    max-w-6xl mx-auto flex flex-col lg:flex-row items-center gap-12
    transition-all duration-1000 delay-400
    ${why.visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}
  `}
>


     {/*<div className="relative max-w-6xl mx-auto 
                backdrop-blur-xl bg-white/60 
                border border-white/40 
                rounded-3xl shadow-xl
                p-10 lg:p-14
                flex flex-col lg:flex-row items-center gap-14">*/}

    
    {/* Image */}
    <div className="w-full lg:w-1/2 flex justify-center relative">

  {/* Soft background blob */}
  <div className="absolute w-[360px] h-[360px] rounded-full bg-[#DFF5EC] blur-2xl opacity-80" />

  <div className="relative w-[320px] h-[320px] z-10">

        <div
  key={activeSlide}
  className="relative w-[320px] h-[320px] 
             transition-all duration-700 ease-out
             animate-[fadeSlide_0.7s_ease-out]"
>
  <Image
    src={WHY_HARWI_SLIDES[activeSlide].img}
    alt="Why HarWi"
    fill
    className="object-contain"
  />
</div>

      </div>
    </div>

    {/* Text */}
    <div className="w-full lg:w-1/2 text-center lg:text-left">
      <h3 className="text-3xl font-semibold text-[#1F3D2B] mb-4 leading-snug">

        {WHY_HARWI_SLIDES[activeSlide].title}
      </h3>
      <p className="text-[#47624F] text-lg leading-relaxed max-w-md mx-auto lg:mx-0">

        {WHY_HARWI_SLIDES[activeSlide].desc}
      </p>
    </div>
  </div>

<div className="absolute left-6 top-1/2 -translate-y-1/2">
  <button
    onClick={() =>
      setActiveSlide((prev) =>
        prev === 0 ? WHY_HARWI_SLIDES.length - 1 : prev - 1
      )
    }
    className="group w-12 h-12 rounded-full 
               bg-white/60 backdrop-blur-md
               border border-white/40
               shadow-lg
               hover:bg-white/80
               transition-all duration-300
               flex items-center justify-center
               hover:scale-110
               hover:shadow-[0_8px_20px_rgba(0,0,0,0.15)]
               active:scale-95
               "
  >
    <svg
      className="w-5 h-5 text-[#1F3D2B] group-hover:-translate-x-1 transition"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      viewBox="0 0 24 24"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
    </svg>
  </button>
</div>


<div className="absolute right-6 top-1/2 -translate-y-1/2">
  <button
    onClick={() =>
      setActiveSlide((prev) =>
        prev === WHY_HARWI_SLIDES.length - 1 ? 0 : prev + 1
      )
    }
    className="group w-12 h-12 rounded-full 
               bg-white/60 backdrop-blur-md
               border border-white/40
               shadow-lg
               hover:bg-white/80
               transition-all duration-300
               flex items-center justify-center
               hover:scale-110
               hover:shadow-[0_8px_20px_rgba(0,0,0,0.15)]
               active:scale-95
               "
  >
    <svg
      className="w-5 h-5 text-[#1F3D2B] group-hover:translate-x-1 transition"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      viewBox="0 0 24 24"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
    </svg>
  </button>
</div>




  {/* Dots */}
  <div className="flex justify-center gap-3 mt-10">
    {WHY_HARWI_SLIDES.map((_, i) => (
      <button
        key={i}
        onClick={() => setActiveSlide(i)}
        className={`w-3 h-3 rounded-full
    transition-all duration-300
    hover:scale-125 ${
          activeSlide === i ? "bg-[#447604] scale-125" : "bg-[#CFEDE3]"
        }`}
      />
    ))}
  </div>
</section>






<footer className="bg-[#E6F6EF] border-t border-[#CDE8DD] mt-24">

  <div className="max-w-6xl mx-auto px-6 py-10 text-center">
    
    <h3 className="text-lg font-semibold text-[#1F3D2B] mb-2">
      HarWi 🌱
    </h3>

    <p className="text-sm text-[#47624F] max-w-md mx-auto mb-6">
      A calm, judgment-free space to talk, reflect, and feel supported.
    </p>

    <div className="flex justify-center gap-6 text-sm text-[#5C7F6E]">
      <span>Privacy</span>
      <span>Terms</span>
      <span>Support</span>
    </div>

    <p className="mt-6 text-xs text-[#7A9B8C]">
      © {new Date().getFullYear()} HarWi. All rights reserved.
    </p>
  </div>
</footer>
</div>




     

    
    
 




  /* ---------------- CHAT PAGE ---------------- */
      ) : (

  <div className="flex flex-col h-screen">
    <Header/>

    <main className="flex flex-1 min-h-0">

  
  {/* SIDEBAR */}
  <Sidebar
  chats={chats}
  activeChatId={activeChatId}
  onNewChat={resetChat}
  onSelectChat={setActiveChatId}
  collapsed={collapsed}
  toggleCollapse={() => setCollapsed((p) => !p)}
/>





      {/* Chat area */}
      {/* CHAT COLUMN */}
    <section className="relative flex flex-col flex-1 min-h-0 bg-gradient-to-b from-[#EFFFF8] to-[#CFF5E6]">



      {/* Messages */}
<div className="flex-1 min-h-0 overflow-y-auto px-6 py-4 pb-28 space-y-4 relative z-10">


  {messages.map((msg, i) => (
    <div
      key={i}
      className={`max-w-xl ${
        msg.role === "user" ? "ml-auto text-right" : "mr-auto"
      }`}
    >
      <div
        className={`px-4 py-3 rounded-2xl shadow-sm ${
          msg.role === "user"
            ? "bg-[#6CC551] text-white rounded-br-none"
            : "bg-[#E9FFF7] text-[#1F3D2B] rounded-bl-none"
        }`}
      >
        {msg.text}
      </div>
      <div className="text-xs text-[#47624F] mt-1">
        {msg.time}
      </div>
    </div>
  ))}
  <div ref={chatEndRef} />
</div>


      {/* Suggested prompts */}
      {messages.length === 0 && (
        <div className="px-6 pb-3 flex gap-2 flex-wrap">
          {SUGGESTED_PROMPTS.map((p) => (
            <button
              key={p}
              onClick={() => sendMessage(p)}
              className="
  px-3 py-1 rounded-full
  bg-[#E9FFF7]
  text-sm text-[#1F3D2B]
  transition-all duration-200
  hover:bg-[#CFF5E6]
  hover:scale-105
  active:scale-95
"

            >
              {p}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <footer className="
  sticky bottom-0
  p-4
  border-t border-[#52AD9C]/30
  flex gap-3
  bg-[#E9FFF7]
  shadow-[0_-4px_12px_rgba(0,0,0,0.04)]
  z-20
">



        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder="Type here..."
          className="flex-1 px-4 py-2 rounded-full bg-white outline-none border border-[#9FFCDF]"
        />
        <button
          onClick={() => sendMessage()}
          className="px-6 py-2 rounded-full bg-[#447604] hover:bg-[#3a6403] text-white"
        >
          Send
        </button>
      </footer>
      

  

    </section>
    </main>

 </div>
    )}
  </>
);
}
