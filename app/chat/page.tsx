"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lora } from "next/font/google";
import { createSocket, type AppSocket } from "@/lib/socket";

const lora = Lora({
  subsets: ["latin"],
  weight: ["600", "700"],
});

type ChatStatus = "waiting" | "chatting" | "ended";

interface ChatMessage {
  id: number;
  sender: "me" | "stranger";
  text: string;
}

function BrandMark() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2E359B]"
    >
      <span
        className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#EFEAE0] bg-white shadow-[0_4px_14px_rgba(28,25,38,0.06)]"
        aria-hidden="true"
      >
        <svg
          width="17"
          height="18"
          viewBox="0 0 32 34"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect x="2" y="4" width="12.5" height="22" rx="3.5" fill="#2E359B" />
          <circle cx="8.25" cy="14" r="2.2" fill="#FBF7F0" />
          <path
            d="M17.5 7.5C17.5 5.567 19.067 4 21 4H26.5C28.433 4 30 5.567 30 7.5V22.5C30 24.433 28.433 26 26.5 26H21.2L17.5 30V7.5Z"
            fill="#FF6F56"
          />
          <circle cx="23.75" cy="14" r="2.2" fill="#1C1926" />
        </svg>
      </span>
      <span
        className={`${lora.className} text-[19px] font-bold tracking-[-0.01em] text-[#2E359B]`}
      >
        Half Story
      </span>
    </Link>
  );
}

export default function ChatPage() {
  const router = useRouter();
  const socketRef = useRef<AppSocket | null>(null);
  const nextIdRef = useRef(1);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const [status, setStatus] = useState<ChatStatus>("waiting");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    const socket = createSocket();
    socketRef.current = socket;

    socket.on("waiting", () => {
      setStatus("waiting");
      setPartnerTyping(false);
    });

    socket.on("matched", () => {
      setMessages([]);
      setPartnerTyping(false);
      setStatus("chatting");
    });

    socket.on("message", (text: unknown) => {
      if (typeof text !== "string" || text.length === 0) return;
      const id = nextIdRef.current++;
      setMessages((prev) => [...prev, { id, sender: "stranger", text }]);
    });

    socket.on("partner_typing", (isTyping: unknown) => {
      setPartnerTyping(Boolean(isTyping));
    });

    socket.on("partner_left", () => {
      setPartnerTyping(false);
      setStatus("ended");
    });

    socket.emit("find_partner");

    return () => {
      socket.emit("leave");
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, partnerTyping]);

  const handleLeave = () => {
    socketRef.current?.emit("leave");
    socketRef.current?.disconnect();
    socketRef.current = null;
    router.push("/");
  };

  const handleNext = () => {
    setMessages([]);
    setPartnerTyping(false);
    setDraft("");
    setStatus("waiting");
    socketRef.current?.emit("next");
  };

  const handleSend = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status !== "chatting") return;
    const trimmed = draft.trim();
    if (!trimmed) return;
    const id = nextIdRef.current++;
    setMessages((prev) => [...prev, { id, sender: "me", text: trimmed }]);
    socketRef.current?.emit("message", trimmed);
    setDraft("");
  };

  if (status === "waiting") {
    return (
      <div className="flex min-h-screen flex-col bg-[#FBF7F0] font-sans text-[#1C1926]">
        <header className="flex items-center justify-center px-6 pt-9 pb-4">
          <BrandMark />
        </header>

        <main className="flex flex-1 flex-col items-center justify-center px-6 pb-20 text-center">
          <div
            className="relative mb-9 flex h-[156px] w-[156px] items-center justify-center"
            aria-hidden="true"
          >
            <span className="absolute inset-0 animate-pulse rounded-full bg-[#DEC4CA]" />
            <span className="relative flex h-[88px] w-[88px] items-center justify-center rounded-full bg-white shadow-[0_8px_22px_rgba(28,25,38,0.08)]">
              <span className="h-[46px] w-[46px] rounded-full bg-[#FF6F56]" />
            </span>
          </div>

          <h1
            className={`${lora.className} text-[26px] font-bold tracking-[-0.02em] text-[#1C1926] sm:text-[32px]`}
          >
            Looking for a stranger...
          </h1>

          <button
            type="button"
            onClick={handleLeave}
            className="mt-6 text-[15px] font-semibold text-[#555562] transition-colors hover:text-[#1C1926] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2E359B]"
          >
            Cancel
          </button>
        </main>
      </div>
    );
  }

  const isEnded = status === "ended";

  return (
    <div className="flex h-dvh flex-col bg-[#FBF7F0] font-sans text-[#1C1926]">
      <header className="border-b border-[#EAE4D9] bg-[#FBF7F0]">
        <div className="mx-auto flex w-full max-w-[760px] items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span
              className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                isEnded ? "bg-[#C2BEB6]" : "bg-[#2E9E5B]"
              }`}
              aria-hidden="true"
            />
            <span
              className={`${lora.className} text-[19px] font-bold tracking-[-0.01em] ${
                isEnded ? "text-[#555562]" : "text-[#1C1926]"
              }`}
            >
              Stranger
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-3.5 sm:gap-4">
            {!isEnded && (
              <button
                type="button"
                onClick={handleNext}
                className="whitespace-nowrap rounded-full bg-[#F1ECE3] px-3.5 py-1.5 text-[13.5px] font-medium text-[#1C1926] transition-colors hover:bg-[#E7E1D5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E359B] sm:px-4"
              >
                Next stranger
              </button>
            )}
            <button
              type="button"
              onClick={handleLeave}
              className="whitespace-nowrap text-[14px] font-medium text-[#555562] transition-colors hover:text-[#1C1926] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E359B]"
            >
              Leave
            </button>
          </div>
        </div>
      </header>

      <div className="relative flex min-h-0 flex-1 flex-col">
        <main
          className={`flex-1 overflow-y-auto px-4 py-5 transition-opacity sm:px-6 sm:py-7 ${
            isEnded ? "pointer-events-none select-none opacity-45" : ""
          }`}
        >
          <div className="mx-auto flex w-full max-w-[760px] flex-col gap-3.5 sm:gap-4">
            <div className="flex justify-center pb-1">
              <span className="rounded-full bg-[#EFEBE3] px-4 py-1.5 text-[13px] font-medium text-[#555562]">
                You&apos;re now chatting with a stranger. Say hi!
              </span>
            </div>

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={
                  msg.sender === "me"
                    ? "max-w-[82%] self-end rounded-[18px] rounded-br-[6px] bg-[#3B3EB5] px-4 py-3 text-[15px] leading-[1.48] text-white shadow-[0_2px_10px_rgba(46,53,155,0.18)] break-words sm:max-w-[66%]"
                    : "max-w-[82%] self-start rounded-[18px] rounded-bl-[6px] border border-[#ECE7DD] bg-white px-4 py-3 text-[15px] leading-[1.48] text-[#1C1926] shadow-[0_2px_8px_rgba(28,25,38,0.04)] break-words sm:max-w-[66%]"
                }
              >
                {msg.text}
              </div>
            ))}

            {partnerTyping && !isEnded && (
              <div className="inline-flex items-center gap-2 self-start rounded-full border border-[#ECE7DD] bg-white px-3.5 py-2 text-[13px] font-medium text-[#5A5A66] shadow-[0_2px_8px_rgba(28,25,38,0.04)]">
                <span className="inline-flex items-center gap-1" aria-hidden="true">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#92929E]" />
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#92929E] [animation-delay:150ms]" />
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#92929E] [animation-delay:300ms]" />
                </span>
                <span>Stranger is typing...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </main>

        {isEnded && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center px-4 pb-8 sm:pb-24">
            <div className="pointer-events-auto w-full max-w-[380px] rounded-[24px] border border-[#ECE7DD] bg-white px-7 py-8 text-center shadow-[0_14px_38px_rgba(28,25,38,0.08)]">
              <h2
                className={`${lora.className} text-[23px] font-bold tracking-[-0.02em] text-[#1C1926] sm:text-[24px]`}
              >
                Stranger has left the chat
              </h2>

              <button
                type="button"
                onClick={handleNext}
                className="mt-6 w-full rounded-[16px] bg-[#FF7058] px-6 py-3.5 text-[15.5px] font-semibold text-[#1C1926] shadow-[0_8px_22px_rgba(255,112,88,0.32)] transition-colors hover:bg-[#F56148] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E359B]"
              >
                Find a new stranger
              </button>

              <button
                type="button"
                onClick={handleLeave}
                className="mt-4 inline-block text-[14.5px] font-medium text-[#555562] transition-colors hover:text-[#1C1926] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E359B]"
              >
                Go home
              </button>
            </div>
          </div>
        )}
      </div>

      <footer
        className={`border-t border-[#EAE4D9] bg-[#FBF7F0] px-4 py-3 sm:px-6 sm:py-4 ${
          isEnded ? "opacity-45" : ""
        }`}
      >
        <form
          onSubmit={handleSend}
          className="mx-auto flex w-full max-w-[760px] items-center gap-2 rounded-full border border-[#E5DFD4] bg-white py-1.5 pl-5 pr-1.5 shadow-[0_4px_16px_rgba(28,25,38,0.05)] focus-within:border-[#CBC3B4]"
        >
          <input
            type="text"
            value={draft}
            disabled={isEnded}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Type a message..."
            aria-label="Message"
            className="min-w-0 flex-1 bg-transparent py-2 text-[15px] text-[#1C1926] placeholder:text-[#787885] focus:outline-none disabled:cursor-not-allowed"
          />
          <button
            type="submit"
            disabled={isEnded || draft.trim().length === 0}
            aria-label="Send message"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FF7058] text-[#1C1926] transition-colors hover:bg-[#F56148] disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E359B]"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M10 15V5M10 5L5.5 9.5M10 5L14.5 9.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </form>
      </footer>
    </div>
  );
}
