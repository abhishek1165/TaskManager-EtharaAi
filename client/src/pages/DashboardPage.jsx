import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2, Circle, Clock3 } from 'lucide-react';
import { dashboardService } from '../services/dashboard.service';
import { timeAgo, formatDate, titleCase } from '../utils/cn';
import './DashboardPage.css';

export default function DashboardPage() {
  const [report, setReport] = useState(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let mounted = true;
    setFailed(false);
    Promise.all([dashboardService.getStats(), dashboardService.getActivity(8), dashboardService.getOverdue(), dashboardService.getPriorityStats()])
      .then(([summary, recent, late, priority]) => {
        if (mounted) setReport({ tasks: summary.data.data.tasks, recent: recent.data.data.recentTasks, late: late.data.data.overdueTasks, priority: priority.data.data.priorityStats });
      }).catch(() => { if (mounted) setFailed(true); });
    return () => { mounted = false; };
  }, [attempt]);
  const today = new Date();
  const tasks = report?.tasks;
  const counts = tasks && [
    ['To do', tasks.todo], ['In progress', tasks.inProgress],
    ['In review', tasks.total - tasks.todo - tasks.inProgress - tasks.completed], ['Completed', tasks.completed],
  ];

  return <div className="worklog">
    <header className="log-title">
      <div><p>{today.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
        <h1>Work journal</h1></div>
      <Link to="/tasks">Open board <ArrowUpRight size={16}/></Link>
    </header>
    {failed ? <p role="alert">The journal couldn’t load. <button className="underline" onClick={() => setAttempt(attempt + 1)}>Try again</button></p>
      : !report ? <p role="status">Loading your work…</p>
      : <div className="log-columns">
        <div>
          <section><h2>Latest task updates</h2>
            {report.recent.length === 0 && <p className="log-note">Your first task will appear here.</p>}
            {report.recent.map(task => {
              const Icon = task.status === 'completed' ? CheckCircle2 : task.status === 'in-progress' ? Clock3 : Circle;
              return <Link className="journal-entry" key={task._id} to={`/tasks/${task._id}`}>
                <Icon size={17} aria-hidden="true" className={task.status === 'completed' ? 'complete-mark' : ''} />
                <div><small>{task.project?.title || 'Task'}</small><h3>{task.title}</h3>
                  <p>{titleCase(task.status)}<span> · </span>{task.assignedTo?.name || 'Unassigned'}</p></div>
                <time dateTime={task.updatedAt}>{timeAgo(task.updatedAt)}</time>
              </Link>;
            })}
          </section>
          <section className="log-overdue"><h2>Past due <span>{tasks.overdue}</span></h2>
            {report.late.length ? report.late.slice(0,5).map(task => <Link key={task._id} to={`/tasks/${task._id}`}><strong>{task.title}</strong><small>{formatDate(task.dueDate)}</small></Link>)
              : <p className="log-note">No overdue tasks.</p>}
          </section>
        </div>
        <aside className="log-margin">
          <h2>Task balance</h2>
          <div className="log-ratio"><strong>{tasks.completed}</strong><span>/ {tasks.total}</span></div>
          <p className="log-note">tasks complete · {tasks.completionRate}%</p>
          <div className="completion-track" aria-hidden="true"><i style={{width: tasks.completionRate + '%'}} /></div>
          <dl>{counts.map(([name,value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
          <h2>By priority</h2>
          <dl>{['critical','high','medium','low'].map(priority => <div key={priority}><dt>{titleCase(priority)}</dt><dd>{report.priority.find(p => p._id === priority)?.count || 0}</dd></div>)}</dl>
        </aside>
      </div>}
  </div>;
}
