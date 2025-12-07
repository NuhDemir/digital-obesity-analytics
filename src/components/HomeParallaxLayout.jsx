import "../styles/parallax.css";
import ParallaxBackground from "../components/ParallaxBackground";
import Navbar from "../components/layout/Navbar";

export default function HomeParallaxLayout({ children }) {
  return (
    <div className="relative min-h-screen gradient-forest overflow-hidden">
      <Navbar />
      <ParallaxBackground />
      <main className="relative z-10">{children}</main>
    </div>
  );
}
