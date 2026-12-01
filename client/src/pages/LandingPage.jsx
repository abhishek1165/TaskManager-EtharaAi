import ProjectFolder from '../components/ProjectFolder';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Folder, Layers, Users } from 'lucide-react';
import './LandingPage.css';

const features = [
  [Folder, 'Projects', 'Keep a brief, its people, and the work it generates together.'],
  [Layers, 'Task boards', 'Move a task from the first draft through review to done.'],
  [Users, 'Team roles', 'Give each task an owner, so everyone knows who has the next move.'],
];

export default function LandingPage() {
  return (
    <div className="landing">
      <header className="landing-nav">
        <Link className="wordmark" to="/"><img alt="" src="/favicon.svg" />TaskFlow</Link>
        <nav aria-label="Main navigation"><a href="#workspace" className="workspace-link">Workspace</a><Link to="/login">Sign in</Link><Link className="ink-button" to="/signup">Get started <ArrowUpRight size={16} /></Link></nav>
      </header>
      <main>
        <section className="landing-hero">
          <div className="hero-copy">
            <h1>Keep track<br />of the <em>work.</em></h1>
            <p>A shared home for your team’s projects, tasks, and all the little handoffs in between.</p>
            <Link className="ink-button" to="/signup">Create your workspace <ArrowRight size={18} /></Link>
          </div>
          <ProjectFolder />
        </section>
        <section id="workspace" className="workspace-section">
          <h2>Inside the workspace</h2>
          <div className="feature-row">{features.map(([Icon, title, detail]) => <article key={title}><Icon size={23} strokeWidth={1.6}/><h3>{title}</h3><p>{detail}</p></article>)}</div>
        </section>
      </main>
      <footer className="landing-footer"><span>TaskFlow</span><Link to="/login">Open your workspace ↗</Link></footer>
    </div>
  );
}
