<script setup lang="ts">
import { computed, ref, type Component, type HTMLAttributes } from "vue";
import { cn } from "../utils/cn";

export interface ToggleGroupOption {
    value: string;
    label?: string;
    icon?: Component;
    disabled?: boolean;
}

const props = withDefaults(
    defineProps<{
        options: ToggleGroupOption[];
        /** single: one value or null; multiple: an array of values. */
        type?: "single" | "multiple";
        variant?: "default" | "outline";
        size?: "sm" | "md" | "lg";
        ariaLabel?: string;
        disabled?: boolean;
        class?: HTMLAttributes["class"];
    }>(),
    {
        type: "single",
        variant: "default",
        size: "md",
        disabled: false,
    },
);

const model = defineModel<string | string[] | null>({ default: null });
const buttons = ref<HTMLButtonElement[]>([]);

const sizes = {
    sm: { item: "h-7 px-2.5 text-xs", icon: "size-3.5", iconOnly: "w-7 px-0" },
    md: { item: "h-9 px-3 text-sm", icon: "size-4", iconOnly: "w-9 px-0" },
    lg: { item: "h-10 px-4 text-sm", icon: "size-4", iconOnly: "w-10 px-0" },
};

const selected = computed(() => {
    if (Array.isArray(model.value)) return model.value;
    return model.value ? [model.value] : [];
});

function isOn(value: string) {
    return selected.value.includes(value);
}

function toggle(value: string) {
    if (props.type === "multiple") {
        model.value = isOn(value) ? selected.value.filter((item) => item !== value) : [...selected.value, value];
    } else {
        model.value = isOn(value) ? null : value;
    }
}

// The selected item (or the first one) is the single Tab stop; arrow keys move between items.
const tabStop = computed(() => {
    const index = props.options.findIndex((option) => isOn(option.value) && !option.disabled);
    return index === -1 ? props.options.findIndex((option) => !option.disabled) : index;
});

function onKeydown(event: KeyboardEvent, index: number) {
    const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const enabled = props.options.map((option, i) => (option.disabled ? -1 : i)).filter((i) => i !== -1);
    if (!enabled.length) return;
    let target: number;
    if (event.key === "Home") target = enabled[0]!;
    else if (event.key === "End") target = enabled[enabled.length - 1]!;
    else {
        const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
        const position = enabled.indexOf(index);
        target = enabled[(position + step + enabled.length) % enabled.length]!;
    }
    buttons.value[target]?.focus();
}
</script>

<template>
    <div
        role="group"
        :aria-label="ariaLabel"
        :class="cn(
            'inline-flex w-fit items-center',
            variant === 'outline' ? 'gap-0' : 'gap-1 rounded-lg bg-bg-muted/60 p-1',
            props.class,
        )"
    >
        <button
            v-for="(option, index) in options"
            :key="option.value"
            ref="buttons"
            type="button"
            :aria-pressed="isOn(option.value)"
            :aria-label="option.label ? undefined : option.value"
            :disabled="disabled || option.disabled"
            :tabindex="index === tabStop ? 0 : -1"
            :class="cn(
                'inline-flex cursor-pointer items-center justify-center gap-x-1.5 font-medium transition-colors',
                'focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40',
                sizes[size].item,
                !option.label && sizes[size].iconOnly,
                variant === 'outline'
                    ? '-ml-px border border-border first:ml-0 first:rounded-l-lg last:rounded-r-lg'
                    : 'rounded-md',
                isOn(option.value)
                    ? variant === 'outline'
                        ? 'bg-bg-muted text-text-primary'
                        : 'bg-bg-surface text-text-primary shadow-sm'
                    : 'text-text-muted hover:bg-bg-muted hover:text-text-primary',
            )"
            @click="toggle(option.value)"
            @keydown="onKeydown($event, index)"
        >
            <component :is="option.icon" v-if="option.icon" :class="sizes[size].icon" />
            <span v-if="option.label">{{ option.label }}</span>
        </button>
    </div>
</template>
