<script setup lang="ts">
import { computed, ref, type HTMLAttributes } from "vue";
import { cn } from "../utils/cn";
import ItemSlot, { type InventoryItem } from "./ItemSlot.vue";
import Progress from "./Progress.vue";

const props = withDefaults(
    defineProps<{
        title?: string;
        columns?: number;
        /** The first N slots show 1–N hotkey labels. */
        hotbar?: number;
        maxWeight?: number;
        weightUnit?: string;
        showNames?: boolean;
        /** Disables drag and drop. */
        locked?: boolean;
        class?: HTMLAttributes["class"];
    }>(),
    {
        columns: 5,
        hotbar: 0,
        weightUnit: "kg",
        showNames: true,
        locked: false,
    },
);

/** One entry per slot; null is an empty slot. Dragging an item swaps the two slots. */
const slots = defineModel<(InventoryItem | null)[]>("slots", { required: true });
const selected = defineModel<number | null>({ default: null });

const emit = defineEmits<{
    move: [payload: { from: number; to: number; item: InventoryItem }];
    use: [payload: { slot: number; item: InventoryItem }];
    contextmenu: [payload: { slot: number; item: InventoryItem; event: MouseEvent }];
}>();

const dragFrom = ref<number | null>(null);
const dragOver = ref<number | null>(null);

const totalWeight = computed(() =>
    slots.value.reduce((sum, item) => sum + (item ? (item.weight ?? 0) * (item.count ?? 1) : 0), 0),
);
const weightPercent = computed(() => (props.maxWeight ? (totalWeight.value / props.maxWeight) * 100 : 0));

function formatWeight(value: number) {
    return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function onClick(index: number) {
    const item = slots.value[index];
    if (!item) return;
    selected.value = selected.value === index ? null : index;
}

function onUse(index: number) {
    const item = slots.value[index];
    if (item) emit("use", { slot: index, item });
}

function onKeydown(event: KeyboardEvent, index: number) {
    // Enter on an already selected slot uses it; the first Enter selects it through the click.
    if (event.key === "Enter" && selected.value === index) {
        event.preventDefault();
        onUse(index);
    }
}

function onContextmenu(event: MouseEvent, index: number) {
    const item = slots.value[index];
    if (!item) return;
    event.preventDefault();
    emit("contextmenu", { slot: index, item, event });
}

function onDragStart(event: DragEvent, index: number) {
    if (props.locked || !slots.value[index]) return event.preventDefault();
    dragFrom.value = index;
    if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", String(index));
    }
}

function onDragOver(event: DragEvent, index: number) {
    if (dragFrom.value === null) return;
    event.preventDefault();
    dragOver.value = index;
}

function onDrop(event: DragEvent, to: number) {
    event.preventDefault();
    const from = dragFrom.value;
    dragFrom.value = null;
    dragOver.value = null;
    if (from === null || from === to) return;

    const next = [...slots.value];
    const item = next[from];
    if (!item) return;
    [next[from], next[to]] = [next[to] ?? null, item];
    slots.value = next;

    if (selected.value === from) selected.value = to;
    else if (selected.value === to) selected.value = from;

    emit("move", { from, to, item });
}

function onDragEnd() {
    dragFrom.value = null;
    dragOver.value = null;
}
</script>

<template>
    <div :class="cn('flex w-full min-w-0 flex-col gap-y-3 rounded-2xl border border-border bg-bg-surface p-[18px]', props.class)">
        <div v-if="title || maxWeight" class="flex flex-col gap-y-2">
            <div class="flex items-baseline justify-between gap-x-3">
                <h3 v-if="title" class="truncate text-base font-semibold text-text-primary">{{ title }}</h3>
                <span v-if="maxWeight" class="ml-auto shrink-0 text-xs tabular-nums text-text-muted">
                    <span class="font-semibold text-text-primary">{{ formatWeight(totalWeight) }}</span>
                    / {{ formatWeight(maxWeight) }} {{ weightUnit }}
                </span>
            </div>
            <Progress
                v-if="maxWeight"
                :value="totalWeight"
                :max="maxWeight"
                size="sm"

                :color="weightPercent >= 90 ? 'var(--color-danger)' : undefined"
            />
        </div>

        <div class="grid gap-1.5" :style="{ gridTemplateColumns: `repeat(${Math.max(1, columns)}, minmax(0, 1fr))` }">
            <ItemSlot
                v-for="(item, index) in slots"
                :key="index"
                :item="item"
                :hotkey="index < hotbar ? String(index + 1) : undefined"
                :selected="selected === index && !!item"
                :drop-target="dragOver === index && dragFrom !== index"
                :show-name="showNames"
                :draggable="!locked && !!item"
                @click="onClick(index)"
                @dblclick="onUse(index)"
                @keydown="onKeydown($event, index)"
                @contextmenu="onContextmenu($event, index)"
                @dragstart="onDragStart($event, index)"
                @dragover="onDragOver($event, index)"
                @dragleave="dragOver === index && (dragOver = null)"
                @drop="onDrop($event, index)"
                @dragend="onDragEnd"
            />
        </div>
    </div>
</template>
