"use client";

import { useState } from "react";
import { useRef, useEffect } from "react";




type Chat = {
  id: string;
  title: string;
  pinned?: boolean;
};

type SidebarProps = {
  chats: Chat[];
  activeChatId: string | null;
  isNewChat: boolean;
  onDashboard: () => void;
  onNewChat: () => void;
  onSelectChat: (id: string) => void;
  onRenameChat: (id: string, title: string) => void;
  onDeleteRequest: (chat: Chat) => void;
  onTogglePin: (id: string) => void;
  collapsed: boolean;
  toggleCollapse: () => void;
};


export default function Sidebar({
  chats,
  activeChatId,
  isNewChat,
  onDashboard,
  onNewChat,
  onSelectChat,
  onRenameChat,
  onDeleteRequest,
  onTogglePin,
  collapsed,
  toggleCollapse,
}: SidebarProps) {


  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [editingChatId, setEditingChatId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [searchQuery, setSearchQuery] = useState("");


  



useEffect(() => {
  function handleClickOutside(e: MouseEvent) {
    if (
      menuRef.current &&
      !menuRef.current.contains(e.target as Node)
    ) {
      setMenuOpenId(null);
    }
  }

  document.addEventListener("mousedown", handleClickOutside);
  return () => {
    document.removeEventListener("mousedown", handleClickOutside);
  };
}, []);

const filteredChats = chats
  .filter(chat =>
    chat.title.toLowerCase().includes(searchQuery.toLowerCase())
  )
  .sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return 0;
  });


  return (
    <aside
      className={`
        h-full
        bg-white
        border-r border-[#CDE8DD]
        flex flex-col
        transition-all duration-300 ease-in-out
        ${collapsed ? "w-16" : "w-64"}
      `}
    >
      {/* Top actions */}
      <div className="p-3 flex flex-col gap-2">
        {!collapsed && (
          <button
            onClick={onDashboard}
            className="
              w-full h-10
              flex items-center gap-3
              px-4
              rounded-full
              text-sm font-medium
              text-[#1F5E46]
              border border-[#BFE8D6]
              hover:bg-[#ECFBF5]
              transition
            "
          >
            <span>←</span>
            <span>Dashboard</span>
          </button>
        )}

        <div className="flex items-center gap-2">
          {!collapsed && (
            <button
              onClick={() => {
                setMenuOpenId(null);
                if (!isNewChat) onNewChat();
              }}
              className={`
                flex-1
                h-10
                rounded-full
                text-sm
                font-medium
                transition-all
                ${
                  isNewChat
                    ? "bg-[#EAF7F1] text-[#9CBFB0] cursor-default"
                    : "bg-[#52AD9C] text-white hover:bg-[#447604]"
                }
              `}
            >
              + New Chat
            </button>
          )}

          <button
            onClick={toggleCollapse}
            className="
              h-10 w-10 shrink-0
              rounded-full
              bg-[#52AD9C]
              text-white
              hover:bg-[#447604]
              transition
              flex items-center justify-center
              text-lg
            "
          >
            ☰
          </button>
        </div>
      </div>

      
{!collapsed && (
  <div className="px-3 pb-2">
    <input
      value={searchQuery}
      onChange={(e) => setSearchQuery(e.target.value)}
      placeholder="Search chats..."
      className="
        w-full px-3 py-2
        rounded-lg
        text-sm
        bg-[#F4FBF8]
        text-[#1F3D2B]
        border border-[#DDEFE6]
        outline-none
        focus:border-[#52AD9C]
      "
    />
  </div>
)}

      {/* Chat history */}
      <div className="flex-1 overflow-y-auto px-2 space-y-1">
        {isNewChat && !collapsed && (
    <div className="px-3 py-2 mb-2 rounded-xl bg-[#F4FBF8] text-sm text-[#6B8074] italic">
      New chat (not saved yet)
    </div>
  )}


  {!collapsed &&
  searchQuery &&
  chats.filter((chat) =>
    chat.title.toLowerCase().includes(searchQuery.toLowerCase())
  ).length === 0 && (
    <div className="px-3 py-2 text-sm text-[#6B8074] italic">
      No chats found
    </div>
)}


        {filteredChats
  .filter((chat) => chat.id) // 🚑 prevent null keys
  .map((chat) => (



          <div
  key={chat.id}
  className="relative group"
>
  <button
  onClick={() => {
  setMenuOpenId(null);
  onSelectChat(chat.id);
}}

  className={`
    w-full flex items-center gap-3
    px-3 py-2 rounded-xl
    text-sm truncate
    transition-all
    ${
      chat.id === activeChatId
        ? "bg-[#ECFBF5] text-[#1F3D2B] font-medium shadow-sm"
        : "text-[#47624F] hover:bg-[#F4FBF8]"
    }
  `}
>

    {/* Active indicator */}
    {chat.id === activeChatId && (
  <span className="w-1 h-5 bg-[#52AD9C] rounded-full" />
)}


    {!collapsed && editingChatId === chat.id ? (
  <input
  data-chat-id={chat.id}
  value={editingTitle}
  autoFocus
  onChange={(e) => setEditingTitle(e.target.value)}

    onBlur={() => {
      if (editingTitle.trim()) {
        onRenameChat(chat.id, editingTitle.trim());
      }
      setEditingChatId(null);
    }}
    onKeyDown={(e) => {
      if (e.key === "Enter") {
        if (editingTitle.trim()) {
          onRenameChat(chat.id, editingTitle.trim());
        }
        setEditingChatId(null);
      }

      if (e.key === "Escape") {
        setEditingChatId(null);
      }
    }}
    className="
      w-full bg-transparent
      outline-none
      text-sm
      text-[#1F3D2B]
      font-medium
    "
  />
) : (
  !collapsed && (
  <div className="flex items-center gap-2 truncate">
    {chat.pinned && (
  <span className="w-2 h-2 rounded-full bg-[#52AD9C]/70 shrink-0" />
)}

<span
  className={`truncate ${
    chat.pinned ? "font-semibold text-[#1F3D2B]" : ""
  }`}
>
  {chat.title}
</span>

  </div>
)



)}


  </button>

{/* ⋯ menu trigger */}
{!collapsed && (
  <button
    type="button"
    onClick={(e) => {
      e.stopPropagation();
      setMenuOpenId(prev => (prev === chat.id ? null : chat.id));
    }}
    className="
  absolute right-2 top-1/2 -translate-y-1/2
  text-[#6B8074]
  hover:text-[#1F3D2B]
  opacity-0 group-hover:opacity-100
  transition-opacity
"

  >
    ⋯
  </button>
)}

{/* Dropdown menu */}
{menuOpenId && menuOpenId === chat.id && !collapsed && (
  <div
    ref={menuRef}
    className="
      absolute right-2 top-9 z-20
      w-36
      bg-white
      border border-[#DDEFE6]
      rounded-xl
      shadow-[0_10px_30px_rgba(0,0,0,0.12)]
      overflow-hidden
    "
  >



    <button
  onClick={() => {
    onTogglePin(chat.id);
    setMenuOpenId(null);
  }}
  className="
    w-full px-4 py-2 text-sm text-left
    text-[#1F3D2B]
    hover:bg-[#F4FBF8]
    transition
  "
>
  {chat.pinned ? "Unpin" : "Pin"} chat
</button>


  <button
  onClick={() => {
    setEditingChatId(chat.id);
    setEditingTitle(chat.title);
    setMenuOpenId(null);

    
    setTimeout(() => {
      const input = document.querySelector<HTMLInputElement>(
        `input[data-chat-id="${chat.id}"]`
      );
      input?.select();
    }, 0);
  }}

  className="
    w-full px-4 py-2 text-sm text-left
    text-[#1F3D2B]
    hover:bg-[#F4FBF8]
    transition
  "
>
  Rename
</button>



 <button
  onClick={() => {
    onDeleteRequest(chat);
    setMenuOpenId(null);
  }}
  className="
    w-full px-4 py-2 text-sm text-left
    text-red-600
    hover:bg-red-50
    transition
  "
>
  Delete
</button>





</div>

  )}
</div>


        ))}
      </div>
    </aside>
  );
}
