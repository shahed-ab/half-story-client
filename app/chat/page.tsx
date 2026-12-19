"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lora } from "next/font/google";
import { createSocket, type AppSocket } from "@/lib/socket";

const lora = Lora({
  subsets: ["latin"],
  weight: ["600", "700"],
});

type ChatStatus = "waiting" | "chatting";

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
  const [status, setStatus] = useState<ChatStatus>("waiting");

  useEffect(() => {
    const socket = createSocket();
    socketRef.current = socket;

    socket.on("waiting", () => {
      setStatus("waiting");
    });

    socket.on("matched", () => {
      setStatus("chatting");
    });

    socket.emit("find_partner");

    return () => {
      socket.emit("leave");
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  const handleCancel = () => {
    socketRef.current?.emit("leave");
    socketRef.current?.disconnect();
    socketRef.current = null;
    router.push("/");
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FBF7F0] font-sans text-[#1C1926]">
      <header className="flex items-center justify-center px-6 pt-9 pb-4">
        <BrandMark />
      </header>

      {status === "waiting" ? (
        <main className="flex flex-1 flex-col items-center justify-center px-6 pb-20 text-center">
          {/* Concentric pulsing indicator */}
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
            className={`${lora.className} text-[28px] font-bold tracking-[-0.02em] text-[#1C1926] sm:text-[32px]`}
          >
            Looking for a stranger...
          </h1>

          <button
            type="button"
            onClick={handleCancel}
            className="mt-6 text-[15px] font-semibold text-[#555562] transition-colors hover:text-[#1C1926] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2E359B]"
          >
            Cancel
          </button>
        </main>
      ) : (
        <main className="flex flex-1 flex-col items-center justify-center px-6 pb-20 text-center">
          <p
            className={`${lora.className} text-[24px] font-bold tracking-[-0.02em] text-[#1C1926]`}
          >
            Connected to a stranger
          </p>
        </main>
      )}
    </div>
  );
}
