import Link from "next/link";
import { Lora } from "next/font/google";

const lora = Lora({
  subsets: ["latin"],
  weight: ["600", "700"],
});

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FBF7F0] font-sans text-[#1C1926]">
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
        {/* Split speech-bubble logo mark */}
        <div
          className="mb-6 flex h-[74px] w-[74px] items-center justify-center rounded-[20px] border border-[#EFEAE0] bg-white shadow-[0_8px_24px_rgba(28,25,38,0.06)]"
          aria-hidden="true"
        >
          <svg
            width="32"
            height="34"
            viewBox="0 0 32 34"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Left indigo half */}
            <rect x="2" y="4" width="12.5" height="22" rx="3.5" fill="#2E359B" />
            <circle cx="8.25" cy="14" r="2.2" fill="#FBF7F0" />
            {/* Right coral half with speech-bubble tail */}
            <path
              d="M17.5 7.5C17.5 5.567 19.067 4 21 4H26.5C28.433 4 30 5.567 30 7.5V22.5C30 24.433 28.433 26 26.5 26H21.2L17.5 30V7.5Z"
              fill="#FF6F56"
            />
            <circle cx="23.75" cy="14" r="2.2" fill="#1C1926" />
          </svg>
        </div>

        {/* Brand wordmark */}
        <p
          className={`${lora.className} mb-7 text-[21px] font-bold tracking-[-0.01em] text-[#2E359B]`}
        >
          Half Story
        </p>

        {/* Headline */}
        <h1
          className={`${lora.className} mb-5 max-w-[330px] text-[38px] font-bold leading-[1.13] tracking-[-0.02em] text-[#1C1926] sm:max-w-[640px] sm:text-[50px]`}
        >
          Talk to a stranger. Make something together.
        </h1>

        {/* Subtitle */}
        <p className="mb-9 max-w-[320px] text-[17px] leading-[1.55] text-[#555562] sm:max-w-[380px] sm:text-[18px]">
          No sign-up. No names. Just you and someone random.
        </p>

        {/* CTA Button */}
        <Link
          href="/chat"
          className="inline-flex w-full max-w-[360px] items-center justify-center rounded-[16px] bg-[#FF7058] px-11 py-4 text-[16px] font-semibold text-[#1C1926] shadow-[0_10px_24px_rgba(255,112,88,0.34)] transition-colors hover:bg-[#F56148] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E359B] sm:w-auto sm:min-w-[232px] sm:py-3.5"
        >
          Start Chatting
        </Link>

        {/* Microcopy */}
        <p className="mt-5 max-w-[340px] text-[13.5px] leading-[1.5] text-[#646470] sm:max-w-none sm:text-[13px]">
          Be kind. Chats are anonymous and disappear when you leave.
        </p>
      </main>

      <footer className="pb-8 pt-4 text-center">
        <span className="text-[14px] text-[#5A5A66]">Privacy</span>
      </footer>
    </div>
  );
}
