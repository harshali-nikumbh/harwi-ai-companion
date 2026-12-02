"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Sidebar from "./components/Sidebar";
import LoginModal from "./components/LoginModal";
import SignupModal from "./components/SignupModal";
import { useInViewOnce } from "@/hooks/useInViewOnce";
import UserProfile from "./components/UserProfile";
import { Inter, Playfair_Display, Poppins } from "next/font/google";
import DeleteChatModal from "./components/DeleteChatModal";
import LandingPage from "./components/LandingPage";
import ChatPage from "./components/ChatPage";
import AgeSelection from "./components/AgeSelection";
import toast from "react-hot-toast";





type ChatResponse = {
  chat_id: string;
  title: string;
  pinned?: boolean;
};


type MessageResponse = {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
};

type Chat = {
  id: string;
  title: string;
  pinned?: boolean;
};



const DRAFT_CHAT_ID = "__draft__";


const brandFont = Poppins({
  subsets: ["latin"],
  weight: ["600", "700"],
});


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

const GENTLE_NUDGES = [
  "I’m here with you.",
  "You can take your time.",
  "Would you like to share a little more?",
  "No rush — I’m listening.",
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
  const [ageGroupChecked, setAgeGroupChecked] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [user, setUser] = useState<{
  name?: string;
  email?: string;
  age_group?: string | null;
} | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [isNewChat, setIsNewChat] = useState(false);
  const messageSoundRef = useRef<HTMLAudioElement | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showNudge, setShowNudge] = useState(false);
  const [nudgeText, setNudgeText] = useState("");
  const [draftChatId, setDraftChatId] = useState<string | null>(null);


  





  


  useEffect(() => {
  if (messages.length === 0 || isTyping) return;

  const timer = setTimeout(() => {
    const random =
      GENTLE_NUDGES[Math.floor(Math.random() * GENTLE_NUDGES.length)];
    setNudgeText(random);
    setShowNudge(true);
  }, 8000); // 8 seconds of silence

  return () => clearTimeout(timer);
}, [messages, isTyping]);


  

  useEffect(() => {
  messageSoundRef.current = new Audio("/sounds/message.mp3");
  messageSoundRef.current.volume = 0.25; // very soft
}, []);

  



  function getDayLabel(time: string) {
  const msgDate = new Date();
  const now = new Date();

  // parse time into today (since you store only time)
  const [hourMin, period] = time.split(" ");
  let hour = parseInt(hourMin.split(":")[0], 10);
  const minute = parseInt(hourMin.split(":")[1], 10);

  if (period === "PM" && hour !== 12) hour += 12;
  if (period === "AM" && hour === 12) hour = 0;


  msgDate.setHours(hour, minute, 0, 0);

  const diffDays = Math.floor(
    (now.setHours(0, 0, 0, 0) -
      msgDate.setHours(0, 0, 0, 0)) /
      (1000 * 60 * 60 * 24)
  );

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";

  return msgDate.toLocaleDateString([], {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}





useEffect(() => {
  const stored = localStorage.getItem("user");
  if (stored) {
    setUser(JSON.parse(stored));
  }
}, []);



  const [chatToDelete, setChatToDelete] = useState<{
  id: string;
  title: string;
} | null>(null);




  useEffect(() => {
  const loggedIn = localStorage.getItem("isLoggedIn") === "true";
  setIsLoggedIn(loggedIn);
  setAuthChecked(true);
}, []);



useEffect(() => {
  if (!isLoggedIn || !user?.email) {
    setAgeGroupChecked(true);
    return;
  }

  let cancelled = false;

  async function checkAgeGroup() {
    setAgeGroupChecked(false);

    try {
      const res = await fetch(
        `http://127.0.0.1:8000/age-group?email=${encodeURIComponent(user!.email!)}`
      );

      if (!res.ok) {
        throw new Error("Could not retrieve saved age group");
      }

      const data = await res.json();

      if (cancelled) return;

      const updatedUser = {
        ...user!,
        age_group: data.age_group ?? null,
      };

      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));
    } catch (error) {
      console.error("Age group lookup failed:", error);

      if (!cancelled) {
        const updatedUser = {
          ...user!,
          age_group: null,
        };

        setUser(updatedUser);
        localStorage.setItem("user", JSON.stringify(updatedUser));
      }
    } finally {
      if (!cancelled) {
        setAgeGroupChecked(true);
      }
    }
  }

  checkAgeGroup();

  return () => {
    cancelled = true;
  };
}, [isLoggedIn, user?.email]);



useEffect(() => {
  // if user came from Google OAuth
  if (window.location.search.includes("google")) {
    localStorage.setItem("isLoggedIn", "true");
    setIsLoggedIn(true);
    window.history.replaceState({}, "", "/"); // clean URL
  }
}, []);


const [chats, setChats] = useState<Chat[]>([]);



async function handleTogglePin(id: string) {
  const chat = chats.find(c => c.id === id);
  if (!chat) return;

  // optimistic UI
  setChats(prev =>
    prev.map(c =>
      c.id === id ? { ...c, pinned: !c.pinned } : c
    )
  );

  try {
    await fetch(`http://127.0.0.1:8000/chats/${id}/pin`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pinned: !chat.pinned }),
    });
  } catch (e) {
    console.error("Pin update failed", e);
  }
}




useEffect(() => {
  if (!isLoggedIn) return;
  if (!user?.email) return;

  const controller = new AbortController();

  fetch(`http://127.0.0.1:8000/chats?user_id=${user.email}`, {
    signal: controller.signal,
  })
    .then((res) => {
      if (!res.ok) throw new Error("Failed to fetch chats");
      return res.json();
    })
    .then((data: ChatResponse[]) => {
      setChats(
        data.map((c) => ({
          id: c.chat_id,
          title: c.title,
          pinned: c.pinned ?? false,
        }))
      );
    })
    .catch((err) => {
      if (err.name !== "AbortError") {
        console.error("Chat fetch error:", err);
      }
    });

  return () => controller.abort();
}, [isLoggedIn, user?.email]);






async function handleSelectChat(chatId: string) {
  if (!chatId) return;

  if (chatId === DRAFT_CHAT_ID) {
    setActiveChatId(DRAFT_CHAT_ID);
    setMessages([]);
    setIsNewChat(true);
    return;
  }

  setActiveChatId(chatId);
  setIsNewChat(false);
  setMessages([]);

  try {
    const res = await fetch(`http://127.0.0.1:8000/chats/${chatId}`);

    if (!res.ok) throw new Error("Failed to load chat");

    const data = await res.json();

    setMessages(
      data.map((m: MessageResponse) => ({

        role: m.role === "assistant" ? "bot" : "user",
        text: m.content,
        time: new Date(m.timestamp).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      }))
    );
  } catch (err) {
    console.error(err);
  }
}





async function handleRenameChat(id: string, newTitle: string) {
  // instant UI update (optimistic)
  setChats((prev) =>
    prev.map((chat) =>
      chat.id === id
        ? { ...chat, title: newTitle }
        : chat
    )
  );

  try {
    await fetch(`http://127.0.0.1:8000/chats/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title: newTitle }),
    });
  } catch (e) {
    console.error("Rename failed:", e);
  }
}



const [activeChatId, setActiveChatId] = useState<string | null>(null);


  


function handleLogout() {
  localStorage.removeItem("isLoggedIn");
  localStorage.removeItem("user");

  setShowLogoutConfirm(false); 
  setIsLoggedIn(false);
  setUser(null);              
  setStarted(false);
}



function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}



async function handleSignup() {
  setSignupError("");

  if (!signupName.trim()) {
    setSignupError("Please enter your name");
    return;
  }

  if (!isValidEmail(signupEmail)) {
    setSignupError("Please enter a valid email address");
    return;
  }

  if (signupPassword.length < 6) {
    setSignupError("Password must be at least 6 characters");
    return;
  }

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

setUser({
  name: signupName,
  email: signupEmail,
  age_group: null,
});

setAgeGroupChecked(false);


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





async function sendMessage(text?: string) {
  const messageText = text ?? input;
  if (!messageText.trim()) return;

  const userMsg: Message = {
    role: "user",
    text: messageText,
    time: getTime(),
  };

  setMessages((prev) => [...prev, userMsg]);
  setInput("");
  setIsTyping(true);

  // 🔒 SINGLE SOURCE OF TRUTH
  const chatIdToUse = draftChatId ?? activeChatId;

  try {
    const res = await fetch("http://127.0.0.1:8000/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: user?.email ?? "anonymous",
        message: messageText,
        chat_id: chatIdToUse,
      }),
    });

    const data = await res.json();

    // 🆕 FIRST MESSAGE ONLY
    if (!chatIdToUse) {
      setDraftChatId(data.chat_id);
      setActiveChatId(data.chat_id);
      setIsNewChat(false);

      setChats((prev) => [
        { id: data.chat_id, title: messageText.slice(0, 40) },
        ...prev,
      ]);
    }

    setMessages((prev) => [
      ...prev,
      {
        role: "bot",
        text: data.reply,
        time: getTime(),
      },
    ]);
  } catch (e) {
    console.error(e);
  } finally {
    setIsTyping(false);
  }
}




function resetChat() {
  setDraftChatId(null);
  setActiveChatId(null);
  setMessages([]);
  setIsNewChat(true);
}





const Header = ({ user }: { user: { name?: string; email?: string } | null }) => {

  if (!authChecked) {
    return (
      <header className="px-6 py-5 bg-[#ECFBF5] border-b border-[#BFE8D6]">
        <div className="flex items-center gap-3 animate-fadeIn">
          <div className="w-4 h-4 rounded-full border-2 border-[#52AD9C]/40 border-t-[#52AD9C] animate-spin" />
          <span className="text-sm text-[#47624F]">Loading…</span>
        </div>
      </header>
    );
  }
  

  return (
    
    <header className="

  flex items-center justify-between
  px-6 py-3
  bg-[#ECFBF5]
  border-b border-[#BFE8D6]
">


   <div className="flex items-center gap-3">
  <Image
    src="/logo.png"
    alt="HarWi logo"
    width={40}
    height={40}
    className="object-contain"
    priority
  />
<h2
  className={`${brandFont.className}
    text-[1.45rem]
    font-extrabold
    tracking-wide
    bg-gradient-to-r from-[#1F5E46] to-[#52AD9C]
    bg-clip-text text-transparent
  `}
>
  HarWi
</h2>


  
</div>



      {isLoggedIn ? (
  <UserProfile
  onRequestLogout={() => setShowLogoutConfirm(true)}
/>

) : (
  <button
    onClick={() => setShowLogin(true)}
    className="
  px-5 py-1.5
  rounded-full
  bg-[#1F5E46]
  text-white
  text-sm
  font-semibold
  shadow-sm
  hover:bg-[#184C39]
  transition
"

  >
    Login
  </button>
)}


{showLogoutConfirm && (
  <div className="fixed inset-0 z-[999] flex items-center justify-center">
    <div
      className="absolute inset-0 bg-black/30 backdrop-blur-sm"
      onClick={() => setShowLogoutConfirm(false)}
    />

    <div className="relative w-[90%] max-w-sm rounded-2xl bg-white p-6 shadow-xl">
      <h3 className="text-lg font-semibold text-[#1F3D2B] mb-1">
  Log out of HarWi?
</h3>

<p className="text-sm text-[#47624F] mb-2">
  Signed in as{" "}
<span className="font-medium">
  {user?.name ?? "User"}
</span>

</p>

<p className="text-sm text-[#5C7F6E] mb-6">
  You’ll need to sign in again to continue.
</p>

      <div className="flex justify-end gap-3">
        <button
  onClick={() => setShowLogoutConfirm(false)}
  className="
    px-4 py-2 rounded-lg
    text-sm font-medium
    text-[#47624F]
    border border-[#DDEFE6]
    hover:bg-[#F4FBF8]
    transition
  "
>
  Cancel
</button>


        <button
          onClick={handleLogout}
          className="px-4 py-2 rounded-lg text-sm bg-red-600 text-white"
        >
          Log out
        </button>
      </div>
    </div>
  </div>
)}

    </header>
  );
};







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
  onLoginSuccess={(loggedInUser) => {
  setUser(loggedInUser);
  setIsLoggedIn(true);
  setAgeGroupChecked(false);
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


    
    {!started ? (
      <LandingPage>
      

    <div className="relative">



  {/* Header */}
  <div className="fixed top-0 left-0 right-0 z-50">
<Header user={user} />

</div>

<div className="pt-16">
{/* Disclaimer bar */} 
<div className=" text-center text-[12px] 
px-6 py-1.5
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

    
    <h1
  className={`${brandFont.className}
    text-5xl md:text-6xl
    font-extrabold
    tracking-tight
    text-white
    drop-shadow-xl
    mb-6
  `}
>
  HarWi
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

</div>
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
  
  /* OUTER wrapper → entrance animation only */
  <div
  key={item.title}
  style={{ transitionDelay: `${index * 180}ms` }} // slower stagger
  className={`
    transition-all duration-1000 ease-apple
    ${help.visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}
  `}
>


    
    {/*  INNER card → hover animation only */}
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
  HarWi is here to listen 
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
      HarWi 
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
</LandingPage>




     

    
    
 




  /* ---------------- CHAT PAGE ---------------- */

) : (!isLoggedIn || !ageGroupChecked || !user?.age_group) ? (
  <AgeSelection
    email={isLoggedIn ? user?.email : undefined}
    loading={isLoggedIn && !ageGroupChecked}
    onLogin={() => {
      setShowSignup(false);
      setShowLogin(true);
    }}
    onSignup={() => {
      setShowLogin(false);
      setShowSignup(true);
    }}
    onSaved={(ageGroup) => {
      if (!user) return;

      const updatedUser = {
        ...user,
        age_group: ageGroup,
      };

      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));
    }}
  />
) : (
  <ChatPage>


  <div className="flex flex-col h-screen">
    <Header user={user} />


    <main className="flex flex-1 min-h-0">

  
  {/* SIDEBAR */}
  <Sidebar
  chats={chats}
  activeChatId={activeChatId}
  isNewChat={isNewChat}
  onDashboard={() => setStarted(false)}
  onNewChat={resetChat}
  onSelectChat={handleSelectChat}
  onRenameChat={handleRenameChat}
  onDeleteRequest={(chat) => setChatToDelete(chat)}
  onTogglePin={handleTogglePin}
  collapsed={collapsed}
  toggleCollapse={() => setCollapsed((p) => !p)}
/>





      {/* Chat area */}
      {/* CHAT COLUMN */}
    <section className="relative flex flex-col flex-1 min-h-0 bg-gradient-to-b from-[#EFFFF8] to-[#CFF5E6]">
      <div className="pointer-events-none absolute top-0 left-0 right-0 h-24 z-[2]
  bg-gradient-to-b from-[#EFFFF8] to-transparent" />

      {/* Side background fade */}
<div className="pointer-events-none absolute inset-0 z-[0]">
  <div className="absolute left-0 top-0 h-full w-32
    bg-gradient-to-r from-[#DFF5EC] via-[#EFFFF8]/70 to-transparent" />

  <div className="absolute right-0 top-0 h-full w-32
    bg-gradient-to-l from-[#DFF5EC] via-[#EFFFF8]/70 to-transparent" />
</div>





      {/* Messages */}
<div className="flex-1 overflow-y-auto px-6 py-4 pb-32 relative z-10">

  <div className="max-w-3xl mx-auto space-y-4 pt-6">



{messages.length === 0 && (
  <div className="mt-16 flex flex-col items-center text-center px-6">
    <div className="mb-4 text-2xl">🌿</div>

    <h3 className="text-base font-medium text-[#1F3D2B] mb-2">
      This space is just for you
    </h3>

    <p className="text-sm text-[#5C7F6E] max-w-md leading-relaxed">
      You can talk about anything here — stress, thoughts,
      worries, or even things you don’t fully understand yet.
      <br />
      <span className="italic">There’s no pressure to be clear.</span>
    </p>
  </div>
)}





  {messages.map((msg, i) => {
  const prev = messages[i - 1];

  const dayLabel = getDayLabel(msg.time);
  const prevDayLabel = prev ? getDayLabel(prev.time) : null;

  const showDayHeader = !prev || dayLabel !== prevDayLabel;

  return (
    <div key={i}>
      {/* DAY HEADER */}
      {showDayHeader && (
        <div className="my-6 text-center">
          <span className="px-3 py-1 rounded-full text-xs font-medium
            bg-[#E9FFF7] text-[#47624F] border border-[#DDEFE6]">
            {dayLabel}
          </span>
        </div>
      )}

      {/* MESSAGE */}
      <div
        className={`max-w-xl ${
          msg.role === "user" ? "ml-auto text-right" : "mr-auto"
        }`}
      >
        <div
  className={`message-fade px-4 py-3 rounded-2xl shadow-sm ${
    msg.role === "user"
      ? "bg-[#6CC551] text-white rounded-br-none"
      : "bg-[#F4FBF8] text-[#1F3D2B] rounded-bl-none border border-[#E1EFE8]"
  }`}
>

          {msg.text}
        </div>
      </div>
    </div>
  );
})}



  {isTyping && (
  <div className="mr-auto max-w-xs px-4 py-2 rounded-2xl bg-[#F4FBF8] border border-[#DDEFE6] text-sm text-[#47624F] italic flex items-center gap-1">
    HarWi is typing
    <span className="typing-dots">
      <span>.</span>
      <span>.</span>
      <span>.</span>
    </span>
  </div>
)}

{showNudge && messages.length > 0 && !isTyping && (
  <div className="my-6 flex justify-center">
    <div className="
      px-4 py-2
      text-sm italic
      text-[#5C7F6E]
      bg-[#E9FFF7]
      border border-[#DDEFE6]
      rounded-full
      animate-fadeIn
    ">
      {nudgeText}
    </div>
  </div>
)}

  <div ref={chatEndRef} />
  </div>
</div>


      {/* Suggested prompts */}
      {messages.length === 0 && (
  <div className="absolute bottom-28 left-0 right-0 z-30">
    <div className="max-w-3xl mx-auto flex gap-2 flex-wrap justify-center">

      {SUGGESTED_PROMPTS.map((p) => ( 
        <button key={p} 
        onClick={() => sendMessage(p)} 
        className=" px-3 py-1 rounded-full 
        bg-[#E9FFF7] 
        text-sm text-[#1F3D2B] 
        transition-all 
        duration-200 
        hover:bg-[#CFF5E6] 
        hover:scale-105 
        active:scale-95 " > 
        {p} 
        </button> 
      ))} 
      </div> 
      </div> 
    )}


      {/* Input */}
      <footer className="sticky bottom-0 p-4 border-t border-[#52AD9C]/30 bg-[#E9FFF7] z-20">
  <div className="max-w-3xl mx-auto flex gap-3">



        <input
  value={input}
  onChange={(e) => {
    setInput(e.target.value);
    setShowNudge(false);
  }}
  onKeyDown={(e) => e.key === "Enter" && sendMessage()}
  placeholder="Type here..."
  className="flex-1 px-4 py-2 rounded-full bg-white text-[#0F3D2E] outline-none border border-[#9FFCDF]"
/>

        <button
          onClick={() => sendMessage()}
          className="px-6 py-2 rounded-full bg-[#52AD9C] text-white text-sm font-medium hover:bg-[#447604]"
        >
          Send
        </button>
        </div>
      </footer>
      

  

    </section>
    </main>

    {chatToDelete && (
  <DeleteChatModal
  chatTitle={chatToDelete.title}
  loading={isDeleting}
  onCancel={() => setChatToDelete(null)}
  onConfirm={async () => {
    setIsDeleting(true);

    try {
      await fetch(`http://127.0.0.1:8000/chats/${chatToDelete.id}`, {
        method: "DELETE",
      });

      setChats((prev) =>
        prev.filter((c) => c.id !== chatToDelete.id)
      );

      if (activeChatId === chatToDelete.id) {
        setActiveChatId(null);
        setMessages([]);
        setIsNewChat(false);
        setInput("");
      }

      toast.success("Chat deleted");
      setChatToDelete(null);
    } catch (err) {
      toast.error("Failed to delete chat");
    } finally {
      setIsDeleting(false);
    }
  }}
/>

)}



 </div>
 </ChatPage>
    )}
  </>
);
}
