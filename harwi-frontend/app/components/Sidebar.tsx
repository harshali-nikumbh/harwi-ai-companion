"use client";

type Chat = {
  id: string;
  title: string;
};

type SidebarProps = {
  chats: Chat[];
  activeChatId: string | null;
  onNewChat: () => void;
  onSelectChat: (id: string) => void;
  collapsed: boolean;
  toggleCollapse: () => void;
};

export default function Sidebar({
  chats,
  activeChatId,
  onNewChat,
  onSelectChat,
  collapsed,
  toggleCollapse,
}: SidebarProps) {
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
          className="w-9 h-9 rounded-lg bg-[#ECFBF5] hover:bg-[#DFF5EC] flex items-center justify-center"
        >
          ☰
        </button>
      </div>

      {/* Chat history */}
      <div className="flex-1 overflow-y-auto px-2 space-y-1">
        {chats.map((chat) => (
          <button
            key={chat.id}
            onClick={() => onSelectChat(chat.id)}
            className={`
              w-full text-left px-3 py-2 rounded-lg text-sm
              truncate
              transition
              ${
                chat.id === activeChatId
                  ? "bg-[#ECFBF5] text-[#1F3D2B] font-medium"
                  : "text-[#47624F] hover:bg-[#F1FFF8]"
              }
            `}
          >
            {collapsed ? "💬" : chat.title}
          </button>
        ))}
      </div>
    </aside>
  );
}
