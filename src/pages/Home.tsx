import Header from '../components/home/Header';
import Hero from '../components/home/Hero';
import Intro from '../components/home/Intro';
import Services from '../components/home/Services';
import Solutions from '../components/home/Solutions';
import Work from '../components/home/Work';
import Process from '../components/home/Process';
import Why from '../components/home/Why';
import Contact from '../components/home/Contact';
import { useSiteContent } from '../lib/content';

export default function Home() {
  const { settings, services, projects } = useSiteContent();
  return (
    <>
      <a href="#services" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-forest focus:px-4 focus:py-2 focus:text-ivory">Skip to content</a>
      <Header services={services} hasWork={projects.length > 0} />
      <main>
        <Hero s={settings} />
        <Intro s={settings} />
        <Services services={services} />
        <Solutions services={services} />
        <Work projects={projects} />
        <Process />
        <Why s={settings} />
      </main>
      <Contact s={settings} services={services} projects={projects} />
    </>
  );
}
