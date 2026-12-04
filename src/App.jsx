import { useCallback, useMemo, useState } from 'react';
import { startingContacts } from './data/contacts.js';
import ContactList from './components/ContactList.jsx';

export default function App() {
  const [contacts, setContacts] = useState(startingContacts);
  const [query, setQuery] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [dark, setDark] = useState(false);

  console.log('App rendered');

  const toggleFavorite = useCallback(id => {
    setContacts(items =>
      items.map(c => (c.id === id ? { ...c, favorite: !c.favorite } : c))
    );
  }, []);

  const visible = useMemo(
    () =>
      contacts
        .filter(c => c.name.toLowerCase().includes(query.toLowerCase()))
        .filter(c => !onlyFavorites || c.favorite)
        .sort((a, b) => a.name.localeCompare(b.name)),
    [contacts, query, onlyFavorites]
  );

  return (
    <main
      className={`min-h-screen bg-slate-50 px-4 py-10 text-slate-900 transition-colors dark:bg-slate-900 dark:text-slate-100 ${
        dark ? 'dark' : ''
      }`}
    >
      <div className="mx-auto max-w-xl">
        <header className="mb-8 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Render Detective</h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              A contact list for watching what React renders, and what it skips.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDark(v => !v)}
            className="shrink-0 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-600 dark:hover:bg-slate-800"
          >
            Change theme
          </button>
        </header>

        <div className="mb-6 space-y-3">
          <label className="block text-sm font-medium">
            Search
            <input
              type="search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search by name"
              className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </label>

          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={onlyFavorites}
              onChange={e => setOnlyFavorites(e.target.checked)}
              className="h-4 w-4 accent-indigo-600"
            />
            Favorites only
          </label>
        </div>

        <p aria-live="polite" className="mb-3 text-sm text-slate-500 dark:text-slate-400">
          Showing {visible.length} of {contacts.length}
        </p>

        <ContactList contacts={visible} onToggle={toggleFavorite} />
      </div>
    </main>
  );
}

