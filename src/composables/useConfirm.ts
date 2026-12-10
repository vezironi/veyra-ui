import { shallowRef, type Component } from "vue";

export interface ConfirmOptions {
    title: string;
    description?: string;
    icon?: Component;
    tone?: "default" | "info" | "success" | "warning" | "danger";
    confirmLabel?: string;
    cancelLabel?: string;
    /** Set to false for an acknowledgement with a single button. */
    showCancel?: boolean;
    width?: string;
}

interface PendingConfirm {
    id: number;
    options: ConfirmOptions;
    resolve: (confirmed: boolean) => void;
}

let nextId = 0;
let hosts = 0;

/** Pending requests, oldest first; ConfirmDialog shows the first one. Internal to the package. */
export const confirmQueue = shallowRef<PendingConfirm[]>([]);

export function resolveConfirm(confirmed: boolean) {
    const [current, ...rest] = confirmQueue.value;
    if (!current) return;
    confirmQueue.value = rest;
    current.resolve(confirmed);
}

export function registerConfirmHost() {
    hosts++;
    return () => {
        hosts--;
    };
}

export function useConfirm() {
    /** Opens a confirmation dialog and resolves true on confirm, false on cancel, Escape, or backdrop click. */
    function confirm(options: ConfirmOptions | string): Promise<boolean> {
        const resolved = typeof options === "string" ? { title: options } : options;

        if (hosts === 0) {
            console.warn("[veyra-ui] useConfirm(): mount <ConfirmDialog /> once in your app, or confirm() will never resolve.");
        }

        return new Promise((resolve) => {
            confirmQueue.value = [...confirmQueue.value, { id: nextId++, options: resolved, resolve }];
        });
    }

    return { confirm };
}
