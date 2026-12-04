import { memo } from 'react';

const ContactCard = memo(function ContactCard({ contact, onToggle }) {
  console.log('ContactCard:', contact.name);

  const initial = contact.name.charAt(0).toUpperCase();

  return (
    <li className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-colors dark:border-slate-700 dark:bg-slate-800">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-indigo-600 text-lg font-semibold text-white">
        {initial}
      </span>

      <div className="min-w-0 flex-1">
        <strong className="block truncate">{contact.name}</strong>
        <span className="text-sm text-slate-500 dark:text-slate-400">{contact.city}</span>
      </div>

      <button
        type="button"
        onClick={() => onToggle(contact.id)}
        aria-pressed={contact.favorite}
        className={`rounded-full px-3 py-1.5 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
          contact.favorite
            ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
            : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600'
        }`}
      >
        {contact.favorite ? '★ Saved' : '☆ Save'}
      </button>
    </li>
  );
});

export default ContactCard;