"use client";

type ChatPageProps = {
  children: React.ReactNode;
};

export default function ChatPage({ children }: ChatPageProps) {
  return (
    <section className="flex flex-col h-screen">
      {children}
    </section>
  );
}
