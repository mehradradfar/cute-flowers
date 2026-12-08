import { Hero } from "@/components/home/Hero";
import { Marquee } from "@/components/home/Marquee";
import { Statement } from "@/components/home/Statement";
import { Collection } from "@/components/home/Collection";
import { Craft } from "@/components/home/Craft";
import { CustomTeaser } from "@/components/home/CustomTeaser";
import { Occasions } from "@/components/home/Occasions";
import { Bestsellers } from "@/components/home/Bestsellers";
import { Visit } from "@/components/home/Visit";

export default function Home() {
  return (
    <>
      <Hero />
      <Marquee />
      <Statement />
      <Collection />
      <Craft />
      <CustomTeaser />
      <Occasions />
      <Bestsellers />
      <Visit />
    </>
  );
}
