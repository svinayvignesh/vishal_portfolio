import { FileCheck, X } from 'lucide-react';
import { useRef } from 'react';

interface CertificateDialogProps {
  src: string;
  title: string;
}

/** "View certificate" button plus a native <dialog> that shows the image. */
export function CertificateDialog({ src, title }: CertificateDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button type="button" className="btn btn-sm btn-line" onClick={() => dialog.current?.showModal()}>
        <FileCheck size={16} aria-hidden="true" />
        View certificate
      </button>
      <dialog
        ref={dialog}
        className="sheet m-auto"
        aria-label={title}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current?.close();
        }}
      >
        <div className="flex items-center justify-between gap-4 border-b border-rule px-5 py-3">
          <p className="t-h4">{title}</p>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className="grid size-9 place-items-center rounded-full hover:bg-paper"
            aria-label="Close"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <img src={src} alt={title} loading="lazy" className="block h-auto w-full" />
      </dialog>
    </>
  );
}
