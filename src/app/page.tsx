import Link from "next/link";
import Image from "next/image";

export default function HomePage() {
  return (
    <main className="relative flex h-full min-h-0 w-full flex-col overflow-hidden bg-background">
      <Image
        src="/seek-home.png"
        alt="A winding path beneath stars, leading toward a still, luminous presence"
        fill
        priority
        className="object-cover object-[center_22%] sm:object-[center_18%]"
        sizes="100vw"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background via-background/55 to-background/15"
        aria-hidden
      />
      <div className="relative z-10 flex flex-1 flex-col px-6 pt-safe pb-6">
        <div className="flex-1" aria-hidden />
        <Link
          href="/checkin"
          className="flex w-full max-w-md items-center justify-center self-center rounded-2xl bg-primary py-4 text-center text-sm font-semibold tracking-tight text-[#060714] shadow-[0_0_32px_var(--primary-glow)] transition-transform active:scale-[0.99]"
        >
          Continue Seeking
        </Link>
      </div>
    </main>
  );
}
