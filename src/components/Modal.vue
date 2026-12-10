<script setup lang="ts">
import { onBeforeUnmount, onMounted, useId, type Component, type HTMLAttributes } from "vue";
import { X } from "@lucide/vue";
import { cn } from "../utils/cn";

const props = withDefaults(
    defineProps<{
        title?: string;
        icon?: Component;
        tone?: "default" | "info" | "success" | "warning" | "danger";
        width?: string;
        closeOnBackdrop?: boolean;
        closable?: boolean;
        class?: HTMLAttributes["class"];
    }>(),
    {
        tone: "default",
        width: "24rem",
        closeOnBackdrop: true,
        closable: false,
    },
);

const emit = defineEmits<{
    close: [];
}>();

const titleId = useId();

const tones = {
    default: "text-text-muted",
    info: "text-info",
    success: "text-success",
    warning: "text-warning",
    danger: "text-danger",
};

function handleBackdropClick() {
    if (props.closeOnBackdrop) emit("close");
}

function handleKeydown(event: KeyboardEvent) {
    if (event.key === "Escape") emit("close");
}

onMounted(() => document.addEventListener("keydown", handleKeydown));
onBeforeUnmount(() => document.removeEventListener("keydown", handleKeydown));
</script>

<template>
    <Teleport to="body">
        <div
            class="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-4"
            @click.self="handleBackdropClick"
        >
            <div
                role="dialog"
                aria-modal="true"
                :aria-labelledby="title ? titleId : undefined"
                :class="cn('modal-panel flex max-h-[84vh] w-full flex-col overflow-auto rounded-2xl border border-border bg-bg-surface text-text-primary shadow-2xl shadow-black/60', props.class)"
                :style="{ maxWidth: width }"
            >
                <div v-if="title || icon || closable" class="flex items-center gap-x-2.5 px-5 pt-5">
                    <component :is="icon" v-if="icon" :class="cn('size-[18px] shrink-0', tones[tone])" />
                    <h3 :id="titleId" class="min-w-0 break-words text-base font-semibold leading-snug">{{ title }}</h3>

                    <button
                        v-if="closable"
                        type="button"
                        aria-label="Close"
                        class="-mr-1 ml-auto flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-text-faint transition-colors hover:bg-bg-muted hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                        @click="emit('close')"
                    >
                        <X class="size-4" />
                    </button>
                </div>

                <slot />

                <div v-if="$slots.footer" class="grid auto-cols-fr grid-flow-col gap-2 px-5 pb-5">
                    <slot name="footer" />
                </div>
            </div>
        </div>
    </Teleport>
</template>

<style scoped>
.modal-panel {
    animation: modal-in 0.18s ease-out;
}

@keyframes modal-in {
    from {
        opacity: 0;
        transform: translateY(6px);
    }
}
</style>
