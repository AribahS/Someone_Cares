import { useEffect, useRef, useState } from 'react';

const MESSAGE = 'Remove this from this phone? A link you already shared will still open for anyone who has it.';

export default function InlineDelete({ label = 'Delete', onDelete, className = 'btn-secondary' }) {
  const [confirming, setConfirming] = useState(false);
  const rowRef = useRef(null);
  const triggerRef = useRef(null);
  useEffect(() => {
    if (confirming) rowRef.current?.focus();
  }, [confirming]);
  const keep = () => {
    setConfirming(false);
    requestAnimationFrame(() => triggerRef.current?.focus());
  };
  const confirmDelete = () => {
    onDelete();
    setConfirming(false);
    requestAnimationFrame(() => {
      const next = document.querySelector('.inline-delete-trigger') || document.querySelector('main');
      if (next === document.querySelector('main')) next?.setAttribute('tabindex', '-1');
      next?.focus();
    });
  };
  if (confirming) return <div className="inline-delete-confirm" ref={rowRef} tabIndex={-1} role="group" aria-label="Confirm removal">
    <span>{MESSAGE}</span>
    <button type="button" className="btn-secondary" onClick={confirmDelete}>Delete</button>
    <button type="button" className="btn-secondary" onClick={keep}>Keep</button>
  </div>;
  return <button type="button" ref={triggerRef} className={`${className} inline-delete-trigger`} onClick={() => setConfirming(true)}>{label}</button>;
}
