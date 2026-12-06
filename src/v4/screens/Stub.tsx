// Placeholder for screens other builders own: the title in the shell, and one line.
import { PageTitle } from '../components/PageTitle';

export function Stub({ title, bare = false }: { title: string; bare?: boolean }) {
  return (
    <div className={bare ? 'bare' : 'page'}>
      <div className="phead"><PageTitle title={title} /></div>
      {title === 'Not found'
        ? <p className="empty">There is no page at this address. <a href="#/home">Go to Home</a>.</p>
        : <p className="empty">Being built.</p>}
    </div>
  );
}
