<script setup lang="ts">
import { computed, onMounted, ref, useId, type Component, type HTMLAttributes } from "vue";
import { X } from "@lucide/vue";
import { cn } from "../utils/cn";

export interface RadialMenuItem {
    id: string | number;
    label: string;
    description?: string;
    icon?: Component;
    disabled?: boolean;
}

const props = withDefaults(
    defineProps<{
        items: RadialMenuItem[];
        size?: number;
        /** Inner hole as a fraction of the radius. */
        innerRadius?: number;
        centerLabel?: string;
        ariaLabel?: string;
        autofocus?: boolean;
        class?: HTMLAttributes["class"];
    }>(),
    {
        size: 320,
        innerRadius: 0.38,
        centerLabel: "Close",
        ariaLabel: "Radial menu",
        autofocus: true,
    },
);

const emit = defineEmits<{
    select: [item: RadialMenuItem];
    close: [];
}>();

const root = ref<HTMLElement>();
const active = ref<number | null>(null);
const centerHovered = ref(false);
const uid = useId();

const GAP = 3; // px between segments, measured along the middle of the ring
const R = computed(() => props.size / 2);
const outer = computed(() => R.value - 2);
const inner = computed(() => R.value * Math.min(0.8, Math.max(0.15, props.innerRadius)));
const step = computed(() => (Math.PI * 2) / Math.max(1, props.items.length));

function point(radius: number, angle: number) {
    return `${R.value + radius * Math.cos(angle)} ${R.value + radius * Math.sin(angle)}`;
}

const segments = computed(() =>
    props.items.map((item, index) => {
        const center = -Math.PI / 2 + index * step.value;
        const span = props.items.length === 1 ? Math.PI * 2 - 0.0001 : step.value;
        const outerPad = props.items.length === 1 ? 0 : GAP / 2 / outer.value;
        const innerPad = props.items.length === 1 ? 0 : GAP / 2 / inner.value;
        const a0 = center - span / 2;
        const a1 = center + span / 2;
        const large = span > Math.PI ? 1 : 0;
        const d = [
            `M ${point(outer.value, a0 + outerPad)}`,
            `A ${outer.value} ${outer.value} 0 ${large} 1 ${point(outer.value, a1 - outerPad)}`,
            `L ${point(inner.value, a1 - innerPad)}`,
            `A ${inner.value} ${inner.value} 0 ${large} 0 ${point(inner.value, a0 + innerPad)}`,
            "Z",
        ].join(" ");
        const mid = (outer.value + inner.value) / 2;
        return {
            item,
            d,
            id: `${uid}-item-${index}`,
            left: `${((R.value + mid * Math.cos(center)) / props.size) * 100}%`,
            top: `${((R.value + mid * Math.sin(center)) / props.size) * 100}%`,
        };
    }),
);

const activeItem = computed(() => (active.value === null ? undefined : props.items[active.value]));

function indexFromPointer(event: MouseEvent) {
    const rect = root.value!.getBoundingClientRect();
    const scale = rect.width / props.size;
    const dx = (event.clientX - rect.left) / scale - R.value;
    const dy = (event.clientY - rect.top) / scale - R.value;
    if (Math.hypot(dx, dy) < inner.value) return null;
    const angle = Math.atan2(dy, dx) + Math.PI / 2 + step.value / 2;
    const normalized = ((angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    return Math.floor(normalized / step.value) % props.items.length;
}

function onPointerMove(event: PointerEvent) {
    if (!props.items.length) return;
    const index = indexFromPointer(event);
    centerHovered.value = index === null;
    active.value = index;
}

function onPointerLeave() {
    active.value = null;
    centerHovered.value = false;
}

function choose(index: number | null) {
    if (index === null) return emit("close");
    const item = props.items[index];
    if (item && !item.disabled) emit("select", item);
}

function onClick(event: MouseEvent) {
    if (!props.items.length) return emit("close");
    choose(indexFromPointer(event));
}

function move(direction: 1 | -1) {
    const count = props.items.length;
    if (!count || props.items.every((item) => item.disabled)) return;
    let index = active.value ?? (direction === 1 ? -1 : 0);
    do {
        index = (index + direction + count) % count;
    } while (props.items[index]?.disabled);
    active.value = index;
    centerHovered.value = false;
}

function onKeydown(event: KeyboardEvent) {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") move(1);
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") move(-1);
    else if (event.key === "Enter" || event.key === " ") choose(active.value);
    else if (event.key === "Escape") emit("close");
    else return;
    event.preventDefault();
}

onMounted(() => {
    if (props.autofocus) root.value?.focus({ preventScroll: true });
});
</script>

<template>
    <div
        ref="root"
        role="menu"
        tabindex="0"
        :aria-label="ariaLabel"
        :aria-activedescendant="active === null ? undefined : segments[active]?.id"
        :class="cn('relative shrink-0 cursor-pointer select-none rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring', props.class)"
        :style="{ width: `${size}px`, height: `${size}px` }"
        @pointermove="onPointerMove"
        @pointerleave="onPointerLeave"
        @click="onClick"
        @keydown="onKeydown"
    >
        <svg :viewBox="`0 0 ${size} ${size}`" class="absolute inset-0 size-full drop-shadow-[0_18px_30px_rgba(0,0,0,0.35)]" aria-hidden="true">
            <path
                v-for="(segment, index) in segments"
                :key="segment.item.id"
                :d="segment.d"
                stroke-width="1"
                class="transition-[fill,stroke] duration-150"
                :style="active === index && !segment.item.disabled
                    ? {
                        fill: 'color-mix(in oklab, var(--color-inverse) 14%, var(--color-bg-surface))',
                        stroke: 'color-mix(in oklab, var(--color-inverse) 45%, transparent)',
                    }
                    : { fill: 'var(--color-bg-surface)', stroke: 'var(--color-border)' }"
            />
        </svg>

        <div
            v-for="(segment, index) in segments"
            :id="segment.id"
            :key="segment.item.id"
            role="menuitem"
            :aria-disabled="segment.item.disabled || undefined"
            class="pointer-events-none absolute flex w-20 -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-y-1 text-center transition-colors"
            :class="[
                segment.item.disabled ? 'opacity-40' : '',
                active === index && !segment.item.disabled ? 'text-text-primary' : 'text-text-muted',
            ]"
            :style="{ left: segment.left, top: segment.top }"
        >
            <component :is="segment.item.icon" v-if="segment.item.icon" class="size-5" />
            <span class="w-full truncate text-[11px] font-semibold leading-tight">{{ segment.item.label }}</span>
        </div>

        <div
            class="pointer-events-none absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border bg-bg-surface px-3 text-center transition-colors"
            :class="centerHovered ? 'border-inverse/40' : 'border-border'"
            :style="{ width: `${inner * 2 - 12}px`, height: `${inner * 2 - 12}px` }"
        >
            <template v-if="activeItem">
                <span class="max-w-full truncate text-sm font-semibold text-text-primary">{{ activeItem.label }}</span>
                <span v-if="activeItem.description" class="mt-0.5 line-clamp-2 text-[11px] leading-snug text-text-muted">{{ activeItem.description }}</span>
            </template>
            <template v-else>
                <X class="size-4" :class="centerHovered ? 'text-text-primary' : 'text-text-faint'" />
                <span class="mt-1 text-[11px] font-medium" :class="centerHovered ? 'text-text-primary' : 'text-text-faint'">{{ centerLabel }}</span>
            </template>
        </div>
    </div>
</template>
