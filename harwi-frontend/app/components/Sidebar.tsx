"use client";

import { useState } from "react";
import { useRef, useEffect } from "react";




type Chat = {
  id: string;
  title: string;
};

type SidebarProps = {
  chats: Chat[];
  activeChatId: string | null;
  onNewChat: () => void;
  onSelectChat: (id: string) => void;
  onRenameChat: (id: string, title: string) => void;
  onDeleteRequest: (chat: Chat) => void;
  collapsed: boolean;
  toggleCollapse: () => void;
};


export default function Sidebar({
  chats,
  activeChatId,
  onNewChat,
  onSelectChat,
  onRenameChat,
  onDeleteRequest,
  collapsed,
  toggleCollapse,
}: SidebarProps) {


  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [editingChatId, setEditingChatId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const menuRef = useRef<HTMLDivElement | null>(null);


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
      <div className="p-3 flex items-center justify-between">
        {!collapsed && (
          <button
            onClick={onNewChat}
            className="flex-1 mr-2 px-3 py-2 rounded-lg bg-[#52AD9C] text-white text-sm font-medium hover:bg-[#447604]"
          >
            + New Chat
          </button>
        )}

        <button
  onClick={toggleCollapse}
  className="
    w-9 h-9
    rounded-lg
    bg-[#52AD9C]
    text-white
    hover:bg-[#447604]
    hover:scale-105
    transition
    flex items-center justify-center
    font-semibold
  "
>
  ☰
</button>


      </div>

      {/* Chat history */}
      <div className="flex-1 overflow-y-auto px-2 space-y-1">
        {chats.map((chat) => (
          <div
  key={chat.id}
  className="relative group"
>
  <button
    onClick={() => onSelectChat(chat.id)}
    className={`
      relative w-full text-left px-3 py-2 pl-4
      rounded-lg text-sm truncate
      transition-all duration-200
      ${
        chat.id === activeChatId
          ? "bg-[#ECFBF5] text-[#1F3D2B] font-medium"
          : "text-[#47624F] hover:bg-[#F1FFF8]"
      }
    `}
  >
    {/* Active indicator */}
    {chat.id === activeChatId && (
      <span className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-1 rounded-full bg-[#52AD9C]" />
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
  collapsed ? "💬" : chat.title
)}

  </button>

  {/* ⋯ menu trigger */}
  {!collapsed && (
    <button
      onClick={(e) => {
        e.stopPropagation();
        setMenuOpenId(menuOpenId === chat.id ? null : chat.id);
      }}
      className="
        absolute right-2 top-1/2 -translate-y-1/2
        opacity-0 group-hover:opacity-100
        transition
        text-[#6B8074]
        hover:text-[#1F3D2B]
      "
    >
      ⋯
    </button>
  )}

  {/* Dropdown menu */}
  {menuOpenId === chat.id && !collapsed && (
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
    setEditingChatId(chat.id);
    setEditingTitle(chat.title);
    setMenuOpenId(null);

    // ⬇️ auto-select text on next render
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
