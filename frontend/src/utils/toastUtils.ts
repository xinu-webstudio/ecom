import { toast } from 'react-toastify';

// Store active toast IDs to prevent duplicates
const activeToasts = new Set<string>();

// Cleanup function to remove toast from active set
const cleanupToast = (toastId: string) => {
  setTimeout(() => {
    activeToasts.delete(toastId);
  }, 100); // Small delay to ensure toast is fully processed
};

export const showUniqueToast = {
  success: (message: string, options?: any) => {
    const toastKey = `success-${message}`;

    if (activeToasts.has(toastKey)) {
      return;
    }

    activeToasts.add(toastKey);
    const toastId = toast.success(message, {
      ...options,
      onClose: () => {
        cleanupToast(toastKey);
        options?.onClose?.();
      },
    });

    return toastId;
  },

  error: (message: string, options?: any) => {
    const toastKey = `error-${message}`;

    if (activeToasts.has(toastKey)) {
      return;
    }

    activeToasts.add(toastKey);
    const toastId = toast.error(message, {
      ...options,
      onClose: () => {
        cleanupToast(toastKey);
        options?.onClose?.();
      },
    });

    return toastId;
  },

  info: (message: string, options?: any) => {
    const toastKey = `info-${message}`;

    if (activeToasts.has(toastKey)) {
      return;
    }

    activeToasts.add(toastKey);
    const toastId = toast.info(message, {
      ...options,
      onClose: () => {
        cleanupToast(toastKey);
        options?.onClose?.();
      },
    });

    return toastId;
  },

  warning: (message: string, options?: any) => {
    const toastKey = `warning-${message}`;

    if (activeToasts.has(toastKey)) {
      return;
    }

    activeToasts.add(toastKey);
    const toastId = toast.warning(message, {
      ...options,
      onClose: () => {
        cleanupToast(toastKey);
        options?.onClose?.();
      },
    });

    return toastId;
  },
};

// Export regular toast for cases where duplicates are acceptable
export { toast };
