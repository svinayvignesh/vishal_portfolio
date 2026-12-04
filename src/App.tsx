import { About } from '@/components/About';
import { Career } from '@/components/career/Career';
import { Contact } from '@/components/Contact';
import { Education } from '@/components/Education';
import { Footer } from '@/components/Footer';
import { Hero } from '@/components/Hero';
import { Results } from '@/components/Results';
import { Skills } from '@/components/Skills';
import { TopBar } from '@/components/TopBar';
import { useInitialHashScroll } from '@/hooks/useInitialHashScroll';

export default function App() {
  useInitialHashScroll();
  return (
    <>
      <a href="#experience" className="sr-only-focusable btn btn-solid fixed top-2 left-2 z-50">
        Skip to experience
      </a>
      <TopBar />
      <main>
        <Hero />
        <Results />
        <Career />
        <Skills />
        <About />
        <Education />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
