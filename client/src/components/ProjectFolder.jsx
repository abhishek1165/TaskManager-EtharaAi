import { useState } from 'react';
import { Check, Circle, Clock3, Folder } from 'lucide-react';
import './ProjectFolder.css';

const stages = [
  { name: 'To do', task: 'Write the cover line', owner: 'Rae Ellis', initials: 'RE', brief: 'Draft three options for the front cover.', icon: Circle },
  { name: 'In progress', task: 'Lay out the cover', owner: 'Maya Chen', initials: 'MC', brief: 'Pair the cover photograph with the final masthead.', icon: Clock3 },
  { name: 'Review', task: 'Proof the contents', owner: 'Leo West', initials: 'LW', brief: 'Check page numbers against the final spreads.', icon: Check },
];

export default function ProjectFolder() {
  const [selected, setSelected] = useState(1);
  const task = stages[selected];
  return (
    <figure className="folder-scene" aria-label="Interactive sample project">
      <div className="scene-caption"><Folder size={15} /> Sample project</div>
      <h2>Sunday Editions</h2>
      <div className="folder-tabs" role="group" aria-label="Choose a task status">
        {stages.map((stage, index) => (
          <button type="button" key={stage.name} aria-pressed={index === selected} onClick={() => setSelected(index)}>{stage.name}</button>
        ))}
      </div>
      <div className="task-slip" aria-live="polite">
        <div className="slip-id"><span>PRINT / 00{selected + 1}</span><task.icon size={17} /></div>
        <h3>{task.task}</h3><p>{task.brief}</p>
        <div className="slip-owner"><span>{task.initials}</span>{task.owner}</div>
      </div>
    </figure>
  );
}

