<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, type HTMLAttributes } from "vue";
import { cn } from "../utils/cn";

const props = withDefaults(
    defineProps<{
        orientation?: "vertical" | "horizontal" | "both";
        /** auto: bars appear while hovering or scrolling; always: bars stay visible. */
        visibility?: "auto" | "always";
        class?: HTMLAttributes["class"];
        viewportClass?: HTMLAttributes["class"];
    }>(),
    {
        orientation: "vertical",
        visibility: "auto",
    },
);

const viewport = ref<HTMLElement>();
const content = ref<HTMLElement>();
const metrics = ref({ top: 0, left: 0, height: 0, width: 0, scrollHeight: 0, scrollWidth: 0 });
const active = ref(false);
const dragging = ref<"y" | "x" | null>(null);
let hideTimer: ReturnType<typeof setTimeout> | undefined;
let observer: ResizeObserver | undefined;

const MIN_THUMB = 24;

const showY = computed(() => props.orientation !== "horizontal" && metrics.value.scrollHeight > metrics.value.height + 1);
const showX = computed(() => props.orientation !== "vertical" && metrics.value.scrollWidth > metrics.value.width + 1);

function thumb(size: number, scrollSize: number, offset: number) {
    const track = size - 4;
    const length = Math.max(MIN_THUMB, (size / scrollSize) * track);
    const max = scrollSize - size;
    return { length, start: max > 0 ? (offset / max) * (track - length) : 0, track };
}

const thumbY = computed(() => thumb(metrics.value.height, metrics.value.scrollHeight, metrics.value.top));
const thumbX = computed(() => thumb(metrics.value.width, metrics.value.scrollWidth, metrics.value.left));
const visible = computed(() => props.visibility === "always" || active.value || dragging.value !== null);

function measure() {
    const el = viewport.value;
    if (!el) return;
    metrics.value = {
        top: el.scrollTop,
        left: el.scrollLeft,
        height: el.clientHeight,
        width: el.clientWidth,
        scrollHeight: el.scrollHeight,
        scrollWidth: el.scrollWidth,
    };
}

function reveal() {
    active.value = true;
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => (active.value = false), 900);
}

function onScroll() {
    measure();
    reveal();
}

function startDrag(event: PointerEvent, axis: "y" | "x") {
    const el = viewport.value;
    if (!el) return;
    event.preventDefault();
    dragging.value = axis;
    const startPointer = axis === "y" ? event.clientY : event.clientX;
    const startScroll = axis === "y" ? el.scrollTop : el.scrollLeft;
    const t = axis === "y" ? thumbY.value : thumbX.value;
    const scrollMax = axis === "y" ? el.scrollHeight - el.clientHeight : el.scrollWidth - el.clientWidth;
    const ratio = scrollMax / Math.max(1, t.track - t.length);

    const move = (e: PointerEvent) => {
        const delta = ((axis === "y" ? e.clientY : e.clientX) - startPointer) * ratio;
        if (axis === "y") el.scrollTop = startScroll + delta;
        else el.scrollLeft = startScroll + delta;
    };
    const up = () => {
        dragging.value = null;
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
}

function jump(event: PointerEvent, axis: "y" | "x") {
    // Clicking the track pages toward the pointer, like a native scrollbar.
    const el = viewport.value;
    if (!el || event.target !== event.currentTarget) return;
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    if (axis === "y") {
        const before = event.clientY - rect.top < thumbY.value.start;
        el.scrollBy({ top: (before ? -1 : 1) * el.clientHeight * 0.9, behavior: "smooth" });
    } else {
        const before = event.clientX - rect.left < thumbX.value.start;
        el.scrollBy({ left: (before ? -1 : 1) * el.clientWidth * 0.9, behavior: "smooth" });
    }
}

onMounted(() => {
    measure();
    observer = new ResizeObserver(measure);
    if (viewport.value) observer.observe(viewport.value);
    if (content.value) observer.observe(content.value);
});

onBeforeUnmount(() => {
    observer?.disconnect();
    clearTimeout(hideTimer);
});
</script>

<template>
    <div :class="cn('group/scroll relative min-h-0 overflow-hidden', props.class)" @pointerenter="reveal" @pointermove="reveal">
        <div
            ref="viewport"
            tabindex="0"
            :class="cn(
                'scroll-area-viewport size-full max-h-[inherit] rounded-[inherit] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
                orientation === 'vertical' ? 'overflow-y-auto overflow-x-hidden' : orientation === 'horizontal' ? 'overflow-x-auto overflow-y-hidden' : 'overflow-auto',
                props.viewportClass,
            )"
            @scroll="onScroll"
        >
            <div ref="content" :class="orientation === 'vertical' ? 'min-w-0' : 'w-max min-w-full'">
                <slot />
            </div>
        </div>

        <div
            v-if="showY"
            aria-hidden="true"
            class="absolute bottom-0.5 right-0.5 top-0.5 w-2 transition-opacity duration-200"
            :class="visible ? 'opacity-100' : 'opacity-0'"
            @pointerdown="jump($event, 'y')"
        >
            <div
                class="absolute inset-x-0.5 cursor-pointer rounded-full transition-colors"
                :class="dragging === 'y' ? 'bg-text-muted' : 'bg-text-faint/70 hover:bg-text-muted'"
                :style="{ height: `${thumbY.length}px`, transform: `translateY(${thumbY.start}px)` }"
                @pointerdown="startDrag($event, 'y')"
            />
        </div>

        <div
            v-if="showX"
            aria-hidden="true"
            class="absolute bottom-0.5 left-0.5 right-0.5 h-2 transition-opacity duration-200"
            :class="visible ? 'opacity-100' : 'opacity-0'"
            @pointerdown="jump($event, 'x')"
        >
            <div
                class="absolute inset-y-0.5 cursor-pointer rounded-full transition-colors"
                :class="dragging === 'x' ? 'bg-text-muted' : 'bg-text-faint/70 hover:bg-text-muted'"
                :style="{ width: `${thumbX.length}px`, transform: `translateX(${thumbX.start}px)` }"
                @pointerdown="startDrag($event, 'x')"
            />
        </div>
    </div>
</template>

<style scoped>
.scroll-area-viewport {
    scrollbar-width: none;
}

.scroll-area-viewport::-webkit-scrollbar {
    display: none;
}
</style>
