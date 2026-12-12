import Link from "next/link";
import Image from "next/image";

export default function NotFound() {
  return (
    <section className="relative flex min-h-[100svh] items-center justify-center overflow-hidden px-6 text-center">
      <Image src="/images/hero-roses.jpg" alt="" fill sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-[#1a0001]/55" />
      <div className="glass-dark relative max-w-lg rounded-[40px] p-10 sm:p-14">
        <p className="script text-[96px] leading-none text-blush">oops</p>
        <h1 className="h-display mt-4 text-[clamp(34px,5vw,54px)]">This bloom has wilted</h1>
        <p className="mt-3 text-[16px] text-white/75">The page you&apos;re looking for doesn&apos;t exist or has moved. Let&apos;s get you back to the flowers.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn bg-white text-primary">Back home</Link>
          <Link href="/shop" className="btn glass-clear text-white">Shop flowers</Link>
        </div>
      </div>
    </section>
  );
}
