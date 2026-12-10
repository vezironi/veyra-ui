<script setup lang="ts">
import { computed, type HTMLAttributes } from "vue";
import { cn } from "../utils/cn";

const props = withDefaults(
    defineProps<{
        value?: number;
        max?: number;
        size?: "sm" | "md" | "lg" | number;
        thickness?: number;
        color?: string;
        label?: string;
        showValue?: boolean;
        indeterminate?: boolean;
        transitionDuration?: number;
        class?: HTMLAttributes["class"];
    }>(),
    {
        value: 0,
        max: 100,
        size: "md",
        showValue: false,
        indeterminate: false,
        transitionDuration: 300,
    },
);

const presets = {
    sm: { px: 32, stroke: 3, text: "text-[10px]" },
    md: { px: 56, stroke: 4, text: "text-xs" },
    lg: { px: 96, stroke: 6, text: "text-lg" },
};

const dims = computed(() => {
    if (typeof props.size === "number") {
        const px = Math.max(16, props.size);
        const text = px >= 80 ? "text-lg" : px >= 48 ? "text-xs" : "text-[10px]";
        return { px, stroke: props.thickness ?? Math.max(2, Math.round(px / 14)), text };
    }
    const preset = presets[props.size];
    return { ...preset, stroke: props.thickness ?? preset.stroke };
});

const radius = computed(() => (dims.value.px - dims.value.stroke) / 2);
const circumference = computed(() => 2 * Math.PI * radius.value);
const percent = computed(() =>
    props.max > 0 ? Math.min(100, Math.max(0, (props.value / props.max) * 100)) : 0,
);
const dashOffset = computed(() =>
    props.indeterminate ? circumference.value * 0.72 : circumference.value * (1 - percent.value / 100),
);
</script>

<template>
    <div :class="cn('inline-flex flex-col items-center gap-y-1.5', props.class)">
        <div
            role="progressbar"
            :aria-valuenow="indeterminate ? undefined : Math.min(max, Math.max(0, value))"
            :aria-valuemin="indeterminate ? undefined : 0"
            :aria-valuemax="max"
            :aria-label="label"
            :aria-busy="indeterminate"
            class="relative shrink-0"
            :style="{ width: `${dims.px}px`, height: `${dims.px}px` }"
        >
            <svg
                :viewBox="`0 0 ${dims.px} ${dims.px}`"
                class="size-full -rotate-90"
                :class="{ 'animate-spin': indeterminate }"
                aria-hidden="true"
            >
                <circle
                    :cx="dims.px / 2"
                    :cy="dims.px / 2"
                    :r="radius"
                    fill="none"
                    stroke="var(--color-bg-muted)"
                    :stroke-width="dims.stroke"
                />
                <circle
                    :cx="dims.px / 2"
                    :cy="dims.px / 2"
                    :r="radius"
                    fill="none"
                    :stroke="color || 'var(--color-inverse)'"
                    :stroke-width="dims.stroke"
                    stroke-linecap="round"
                    :stroke-dasharray="circumference"
                    :stroke-dashoffset="dashOffset"
                    :stroke-opacity="!indeterminate && percent === 0 ? 0 : 1"
                    :style="{ transition: `stroke-dashoffset ${Math.max(0, transitionDuration)}ms ease` }"
                />
            </svg>

            <div
                v-if="$slots.default || (showValue && !indeterminate)"
                class="absolute inset-0 flex items-center justify-center font-semibold tabular-nums text-text-primary"
                :class="dims.text"
            >
                <slot>{{ Math.round(percent) }}%</slot>
            </div>
        </div>

        <span v-if="label" class="text-xs font-medium text-text-muted">{{ label }}</span>
    </div>
</template>
