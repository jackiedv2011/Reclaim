// Placeholder for screens other builders own: the title in the shell, and one line.
import { PageTitle } from '../components/PageTitle';

export function Stub({ title, bare = false }: { title: string; bare?: boolean }) {
  return (
    <div className={bare ? 'bare' : 'page'}>
      <div className="phead"><PageTitle title={title} /></div>
      <p className="empty">Being built.</p>
    </div>
  );
}
