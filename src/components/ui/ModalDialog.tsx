'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

interface ModalDialogProps {
  open: boolean;
  onClose: () => void;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  placement?: 'center' | 'top';
  panelClassName?: string;
  children: ReactNode;
}

function isPointOutsideRect(clientX: number, clientY: number, rect: DOMRect): boolean {
  return clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom;
}

export function ModalDialog({
  open,
  onClose,
  ariaLabel,
  ariaLabelledBy,
  placement = 'center',
  panelClassName,
  children,
}: ModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      onCloseRef.current();
    };
    dialog.addEventListener('close', handleClose);

    let cleanupLightDismiss: (() => void) | undefined;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      // Fallback for browsers without <dialog closedby="any"> (e.g. Safari).
      // Require both press and release outside so text-selection drags do not dismiss.
      let pressedOutside = false;
      const handlePointerDown = (event: PointerEvent) => {
        pressedOutside = isPointOutsideRect(
          event.clientX,
          event.clientY,
          dialog.getBoundingClientRect(),
        );
      };
      const handlePointerUp = (event: PointerEvent) => {
        if (
          pressedOutside &&
          isPointOutsideRect(event.clientX, event.clientY, dialog.getBoundingClientRect())
        ) {
          if (typeof dialog.close === 'function' && dialog.open) {
            dialog.close();
          } else {
            onCloseRef.current();
          }
        }
        pressedOutside = false;
      };
      dialog.addEventListener('pointerdown', handlePointerDown);
      dialog.addEventListener('pointerup', handlePointerUp);
      cleanupLightDismiss = () => {
        dialog.removeEventListener('pointerdown', handlePointerDown);
        dialog.removeEventListener('pointerup', handlePointerUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      cleanupLightDismiss?.();
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (typeof dialog.showModal === 'function' && !dialog.open) {
        dialog.showModal();
      }
    } else if (typeof dialog.close === 'function' && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      {...({ closedby: 'any' } as Record<string, string>)}
      className={cn(
        'w-[calc(100%-2rem)] max-w-lg overflow-auto bg-transparent p-0 text-(--ink)',
        placement === 'top' ? 'mx-auto mt-20 mb-auto max-w-xl' : 'm-auto',
        panelClassName,
      )}
    >
      {children}
    </dialog>
  );
}
