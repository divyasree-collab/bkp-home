import Leadership from '../components/Leadership';
import ManagersArc from '../components/ManagersArc';

/** About us page. Add more of your own content below the leadership section. */
export default function AboutPage() {
  return (
    <main id="about" className="min-h-[70svh] bg-paper pt-[clamp(72px,8vw,96px)]">
      <Leadership />
      <ManagersArc />
      {/* your content goes here */}
    </main>
  );
}
