<script setup lang="ts">
import { computed, type Component, type HTMLAttributes } from "vue";
import { cn } from "../utils/cn";

export type ItemRarity = "common" | "uncommon" | "rare" | "epic" | "legendary";

export interface InventoryItem {
    id: string | number;
    name: string;
    count?: number;
    /** Weight of one unit. */
    weight?: number;
    image?: string;
    icon?: Component;
    rarity?: ItemRarity;
    /** 0–100; shows a condition bar along the bottom edge. */
    durability?: number;
    /** Overrides the rarity color. */
    color?: string;
}

const props = withDefaults(
    defineProps<{
        item?: InventoryItem | null;
        hotkey?: string;
        selected?: boolean;
        dropTarget?: boolean;
        showName?: boolean;
        disabled?: boolean;
        class?: HTMLAttributes["class"];
    }>(),
    {
        item: null,
        selected: false,
        dropTarget: false,
        showName: true,
        disabled: false,
    },
);

const rarityColors: Record<ItemRarity, string | undefined> = {
    common: undefined,
    uncommon: "var(--color-success)",
    rare: "var(--color-info)",
    epic: "#a855f7",
    legendary: "var(--color-warning)",
};

const accent = computed(() => props.item?.color ?? (props.item?.rarity ? rarityColors[props.item.rarity] : undefined));

const durability = computed(() =>
    props.item?.durability === undefined ? undefined : Math.min(100, Math.max(0, props.item.durability)),
);

const durabilityColor = computed(() => {
    const value = durability.value ?? 100;
    if (value > 50) return "var(--color-success)";
    if (value > 20) return "var(--color-warning)";
    return "var(--color-danger)";
});

const label = computed(() => {
    if (!props.item) return props.hotkey ? `Empty slot ${props.hotkey}` : "Empty slot";
    const count = (props.item.count ?? 1) > 1 ? `, ${props.item.count}` : "";
    return `${props.item.name}${count}`;
});
</script>

<template>
    <button
        type="button"
        :disabled="disabled"
        :aria-label="label"
        :aria-pressed="item ? selected : undefined"
        :class="cn(
            'group relative flex aspect-square w-full min-w-0 items-center justify-center overflow-hidden rounded-lg border transition-colors',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50',
            dropTarget
                ? 'border-dashed border-inverse/60 bg-bg-muted'
                : selected
                    ? 'border-inverse/70 bg-bg-muted'
                    : 'border-border bg-bg-muted/50 hover:bg-bg-muted',
            item ? 'cursor-pointer' : 'cursor-default',
            props.class,
        )"
        :style="accent && !selected && !dropTarget ? { borderColor: `color-mix(in oklab, ${accent} 45%, transparent)` } : undefined"
    >
        <span v-if="hotkey" class="absolute left-1.5 top-1 text-[10px] font-semibold text-text-faint">{{ hotkey }}</span>
        <span
            v-if="item && (item.count ?? 1) > 1"
            class="absolute right-1.5 top-1 text-[10px] font-semibold tabular-nums text-text-muted"
        >
            x{{ item.count }}
        </span>

        <template v-if="item">
            <img
                v-if="item.image"
                :src="item.image"
                alt=""
                draggable="false"
                class="size-3/5 object-contain"
                :class="{ '-translate-y-1': showName }"
            />
            <component
                :is="item.icon"
                v-else-if="item.icon"
                class="size-2/5 text-text-muted transition-colors group-hover:text-text-primary"
                :class="{ '-translate-y-1': showName }"
                :style="accent ? { color: accent } : undefined"
            />
            <span v-else class="text-sm font-semibold text-text-muted" :class="{ '-translate-y-1': showName }">
                {{ item.name.slice(0, 2).toUpperCase() }}
            </span>

            <span v-if="showName" class="absolute inset-x-1.5 bottom-1.5 truncate text-center text-[10px] font-medium text-text-muted">
                {{ item.name }}
            </span>
        </template>

        <span v-if="durability !== undefined" class="absolute inset-x-0 bottom-0 h-0.5 bg-bg-muted">
            <span class="block h-full" :style="{ width: `${durability}%`, backgroundColor: durabilityColor }" />
        </span>
    </button>
</template>
