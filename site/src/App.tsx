import { useState } from "react";
import { Nav } from "./components/Nav";
import { Hero } from "./components/Hero";
import { Statement } from "./components/Statement";
import { Showcase } from "./components/Showcase";
import { LaptopScroll } from "./components/LaptopScroll";
import { Irrigation } from "./components/Irrigation";
import { ReportsGrid } from "./components/ReportsGrid";
import { Architecture } from "./components/Architecture";
import { Specs } from "./components/Specs";
import { Tiers } from "./components/Tiers";
import { DemoDialog } from "./components/DemoDialog";
import { Footer } from "./components/Footer";
import { useScrollReveal } from "./hooks/motion";

export default function App() {
  const [demo, setDemo] = useState<{ open: boolean; tier: string | null }>({ open: false, tier: null });
  useScrollReveal();
  const openDemo = (tier?: string) => setDemo({ open: true, tier: typeof tier === "string" ? tier : null });
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Nav onDemo={() => openDemo()} />
      <main id="main">
        <Hero onDemo={() => openDemo()} />
        <Statement />
        <LaptopScroll />
        <Showcase />
        <Irrigation />
        <ReportsGrid />
        <Architecture />
        <Specs />
        <Tiers onDemo={openDemo} />
      </main>
      <Footer onDemo={() => openDemo()} />
      <DemoDialog open={demo.open} tier={demo.tier} onClose={() => setDemo({ open: false, tier: null })} />
    </>
  );
}
