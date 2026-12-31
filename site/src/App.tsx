import { useState } from "react";
import { Nav } from "./components/Nav";
import { Hero } from "./components/Hero";
import { Statement } from "./components/Statement";
import { Showcase } from "./components/Showcase";
import { GrowSpaceShowcase } from "./components/GrowSpaceShowcase";
import { SystemExplainer } from "./components/SystemExplainer";
import { Irrigation } from "./components/Irrigation";
import { SoftwareGallery } from "./components/SoftwareGallery";
import { LightboxProvider } from "./components/Lightbox";
import { ReportsGrid } from "./components/ReportsGrid";
import { Architecture } from "./components/Architecture";
import { ScaleOps } from "./components/ScaleOps";
import { Specs } from "./components/Specs";
import { CustomBuilds } from "./components/CustomBuilds";
import { DemoDialog } from "./components/DemoDialog";
import { Footer } from "./components/Footer";
import { useScrollReveal } from "./hooks/motion";

export default function App() {
  const [demo, setDemo] = useState<{ open: boolean; scope: string | null }>({ open: false, scope: null });
  useScrollReveal();
  const openDemo = (scope?: string) => setDemo({ open: true, scope: typeof scope === "string" ? scope : null });
  return (
    <LightboxProvider>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Nav onDemo={() => openDemo()} />
      <main id="main">
        <Hero onDemo={() => openDemo()} />
        <Statement />
        <SystemExplainer />
        <Showcase />
        <GrowSpaceShowcase />
        <SoftwareGallery />
        <Irrigation />
        <ReportsGrid />
        <Architecture />
        <ScaleOps />
        <Specs />
        <CustomBuilds onDemo={openDemo} />
      </main>
      <Footer onDemo={() => openDemo()} />
      <DemoDialog open={demo.open} scope={demo.scope} onClose={() => setDemo({ open: false, scope: null })} />
    </LightboxProvider>
  );
}
