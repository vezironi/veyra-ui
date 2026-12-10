<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "../utils/cn";

const props = withDefaults(
    defineProps<{
        variant?: "default" | "outline" | "success" | "muted" | "danger";
        color?: string;
        dot?: boolean;
        class?: HTMLAttributes["class"];
    }>(),
    {
        variant: "default",
        dot: false,
    },
);

const variants = {
    default: "bg-bg-muted text-text-primary",
    // Padding is 1px smaller on each side so the border doesn't make it larger than the other variants.
    outline: "border border-border px-[7px] py-px text-text-muted",
    success: "bg-success/10 text-success",
    muted: "bg-bg-muted text-text-muted",
    danger: "bg-danger/10 text-danger",
};
</script>

<template>
    <span
        :class="cn(
            'inline-flex items-center gap-x-1.5 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap',
            color ? undefined : variants[variant],
            props.class,
        )"
        :style="color
            ? {
                color,
                background: `color-mix(in srgb, ${color} 10%, transparent)`,
            }
            : undefined"
    >
        <span v-if="dot" class="size-1.5 shrink-0 rounded-full bg-current" />
        <slot />
    </span>
</template>
