<script setup lang="ts">
import { computed, onBeforeUnmount, useId, type HTMLAttributes } from "vue";
import { cn } from "../utils/cn";

const props = withDefaults(
    defineProps<{
        side?: "top" | "bottom";
        align?: "start" | "center" | "end";
        openDelay?: number;
        closeDelay?: number;
        class?: HTMLAttributes["class"];
    }>(),
    {
        side: "bottom",
        align: "center",
        openDelay: 400,
        closeDelay: 150,
    },
);

const open = defineModel<boolean>("open", { default: false });
const contentId = useId();
let timer: ReturnType<typeof setTimeout> | undefined;

const panelClass = computed(() => ({
    "top-full pt-2": props.side === "bottom",
    "bottom-full pb-2": props.side === "top",
    "left-0": props.align === "start",
    "left-1/2 -translate-x-1/2": props.align === "center",
    "right-0": props.align === "end",
}));

function schedule(next: boolean) {
    clearTimeout(timer);
    timer = setTimeout(() => (open.value = next), next ? props.openDelay : props.closeDelay);
}

function onKeydown(event: KeyboardEvent) {
    if (event.key === "Escape" && open.value) {
        clearTimeout(timer);
        open.value = false;
    }
}

onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
    <!-- The padding on the panel bridges the gap, so moving from the trigger to the card keeps it open. -->
    <div
        :class="cn('relative inline-flex', props.class)"
        @pointerenter="schedule(true)"
        @pointerleave="schedule(false)"
        @focusin="schedule(true)"
        @focusout="schedule(false)"
        @keydown="onKeydown"
    >
        <slot name="trigger" :open="open" :trigger-props="{ 'aria-describedby': open ? contentId : undefined }" />

        <div v-if="open" :class="cn('absolute z-50', panelClass)">
            <div
                :id="contentId"
                role="tooltip"
                class="hover-card w-72 rounded-xl border border-border bg-bg-surface p-4 text-sm text-text-muted shadow-2xl shadow-black/40"
            >
                <slot />
            </div>
        </div>
    </div>
</template>

<style scoped>
.hover-card {
    animation: hover-card-in 0.15s ease-out;
}

@keyframes hover-card-in {
    from {
        opacity: 0;
        transform: translateY(4px);
    }
}
</style>
