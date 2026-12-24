import NavBar from "./components/NavBar";
import HeroAboutStage from "./components/HeroAboutStage";
import Stats from "./components/Stats";
import Experience from "./components/Experience";
import Skills from "./components/Skills";
import TechStack from "./components/TechStack";
import FeaturedProject from "./components/FeaturedProject";
import Projects from "./components/Projects";
import Resume from "./components/Resume";
import Contact from "./components/Contact";
import Footer from "./components/Footer";

export default function Home() {
  return (
    <>
      <NavBar />
      <HeroAboutStage />
      <Stats />
      <Experience />
      <Skills />
      <TechStack />
      <FeaturedProject />
      <Projects />
      <Resume />
      <Contact />
      <Footer />
    </>
  );
}
