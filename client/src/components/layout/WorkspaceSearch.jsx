import { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Search, Folder, CheckSquare } from 'lucide-react';
import { taskService } from '../../services/task.service';
import { projectService } from '../../services/project.service';

export default function WorkspaceSearch() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const input = useRef(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [limit, setLimit] = useState(6);
  const [active, setActive] = useState(-1);
  const [result, setResult] = useState(null);
  const term = query.trim();
  const current = result?.term === term && result?.limit === limit ? result : null;
  const items = current?.items || [];
  const visible = open && Boolean(term);

  useEffect(() => {
    setQuery('');
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open || !term) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const params = { search: term, limit };
        const [tasks, projects] = await Promise.all([taskService.getAll(params), projectService.getAll(params)]);
        if (cancelled) return;
        const hits = [
          ...tasks.data.data.map(task => ({ ...task, group: 'tasks', context: task.project?.title || 'Task' })),
          ...projects.data.data.map(project => ({ ...project, group: 'projects', context: 'Project' })),
        ];
        setResult({ term, limit, items: hits, more: [tasks, projects].some(r => r.data.pagination.total > limit) });
      } catch {
        if (!cancelled) setResult({ term, limit, error: true });
      }
    }, 250);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [open, term, limit]);

  function select(item) {
    setOpen(false);
    setQuery('');
    navigate(`/${item.group}/${item._id}`);
  }

  function onKey(event) {
    if (event.key === 'Escape') { setOpen(false); return; }
    if (!visible || !items.length) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const next = event.key === 'ArrowDown' ? (active + 1) % items.length : (active <= 0 ? items.length - 1 : active - 1);
      setActive(next);
      document.getElementById(`workspace-hit-${next}`)?.scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'Enter') {
      event.preventDefault();
      select(items[active] || items[0]);
    }
  }

  return (
    <div className="workspace-search flex-1 min-w-0 max-w-md" onBlur={e => {
      if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
    }}>
      <div className="relative">
        <Search size={16} className="absolute left-2 top-2.5 text-muted-foreground" />
        <input ref={input} type="search" role="combobox" aria-label="Search tasks and projects" aria-autocomplete="list"
          aria-expanded={visible} aria-controls={visible ? 'workspace-results' : undefined}
          aria-activedescendant={visible && items[active] ? `workspace-hit-${active}` : undefined}
          value={query} onChange={e => { setQuery(e.target.value); setOpen(true); setActive(-1); setLimit(6); }}
          onFocus={() => setOpen(true)} onKeyDown={onKey} placeholder="Search tasks and projects"
          className="w-full py-2 pl-9 pr-2 text-sm rounded-md bg-transparent focus:bg-background focus:outline-primary" />
      </div>
      {visible && <div className="search-panel">
        <div id="workspace-results" role="listbox" aria-label="Matching tasks and projects">
          {items.map((item, i) => {
            const Icon = item.group === 'tasks' ? CheckSquare : Folder;
            return <button key={item.group + item._id} id={`workspace-hit-${i}`} role="option" aria-selected={active === i}
              onMouseDown={e => e.preventDefault()} onClick={() => select(item)}>
              <Icon size={16} /><span><strong>{item.title}</strong><small>{item.context}</small></span>
            </button>;
          })}
        </div>
        {!items.length && <p role="status">{!current ? 'Searching…' : current.error ? 'Search is unavailable. Try again in a moment.' : 'No matching tasks or projects.'}</p>}
        {current?.more && <button className="search-more" onClick={() => { setLimit(limit + 12); input.current.focus(); }}>Show more results</button>}
      </div>}
    </div>
  );
}
