import ContactCard from './ContactCard.jsx';

export default function ContactList({ contacts, onToggle }) {
  console.log('ContactList rendered');

  if (contacts.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-500 dark:border-slate-600 dark:text-slate-400">
        No contacts match.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {contacts.map(contact => (
        <ContactCard key={contact.id} contact={contact} onToggle={onToggle} />
      ))}
    </ul>
  );
}