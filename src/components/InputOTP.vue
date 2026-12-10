<script setup lang="ts">
import { computed, ref, watch, type HTMLAttributes } from "vue";
import { cn } from "../utils/cn";

const props = withDefaults(
    defineProps<{
        length?: number;
        /** Splits the cells into groups of this size with a separator between them. */
        groupSize?: number;
        mode?: "numeric" | "alphanumeric";
        /** Shows dots instead of the characters. */
        mask?: boolean;
        label?: string;
        error?: string;
        disabled?: boolean;
        autofocus?: boolean;
        class?: HTMLAttributes["class"];
    }>(),
    {
        length: 6,
        mode: "numeric",
        mask: false,
        disabled: false,
        autofocus: false,
    },
);

const model = defineModel<string>({ default: "" });
const emit = defineEmits<{ complete: [value: string] }>();

const inputs = ref<HTMLInputElement[]>([]);
const focused = ref<number | null>(null);

const pattern = computed(() => (props.mode === "numeric" ? /[0-9]/ : /[0-9a-z]/i));
const chars = computed(() => Array.from({ length: props.length }, (_, index) => model.value[index] ?? ""));
const groups = computed(() => {
    const size = props.groupSize && props.groupSize > 0 ? props.groupSize : props.length;
    const result: number[][] = [];
    for (let start = 0; start < props.length; start += size) {
        result.push(Array.from({ length: Math.min(size, props.length - start) }, (_, offset) => start + offset));
    }
    return result;
});

function clean(text: string) {
    return Array.from(text)
        .filter((char) => pattern.value.test(char))
        .join("")
        .toUpperCase();
}

function focusCell(index: number) {
    const target = inputs.value[Math.min(Math.max(index, 0), props.length - 1)];
    target?.focus();
    target?.select();
}

function writeAt(index: number, text: string) {
    const value = clean(text);
    if (!value) return;
    const next = chars.value.slice();
    let cursor = index;
    for (const char of value) {
        if (cursor >= props.length) break;
        next[cursor++] = char;
    }
    // Keep the value contiguous: drop anything after the first gap.
    const firstGap = next.indexOf("");
    model.value = (firstGap === -1 ? next : next.slice(0, firstGap)).join("");
    focusCell(Math.min(cursor, props.length - 1));
}

function onInput(event: Event, index: number) {
    const input = event.target as HTMLInputElement;
    const typed = input.value.slice(-props.length);
    input.value = chars.value[index] ?? "";
    writeAt(Math.min(index, model.value.length), typed);
}

function onKeydown(event: KeyboardEvent, index: number) {
    if (event.key === "Backspace") {
        event.preventDefault();
        const target = chars.value[index] ? index : index - 1;
        if (target < 0) return;
        model.value = model.value.slice(0, target);
        focusCell(target);
    } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        focusCell(index - 1);
    } else if (event.key === "ArrowRight") {
        event.preventDefault();
        focusCell(Math.min(index + 1, model.value.length));
    }
}

function onPaste(event: ClipboardEvent, index: number) {
    event.preventDefault();
    writeAt(Math.min(index, model.value.length), event.clipboardData?.getData("text") ?? "");
}

function onFocus(index: number) {
    // Always type into the first empty cell, so the code stays contiguous.
    const first = Math.min(model.value.length, props.length - 1);
    if (index > first) return focusCell(first);
    focused.value = index;
    inputs.value[index]?.select();
}

watch(model, (value) => {
    if (value.length === props.length) emit("complete", value);
});
</script>

<template>
    <div :class="cn('flex flex-col gap-y-1.5', props.class)">
        <span v-if="label" class="text-xs font-medium text-text-muted">{{ label }}</span>

        <div role="group" :aria-label="label ?? 'One-time code'" class="flex items-center gap-x-2">
            <template v-for="(group, groupIndex) in groups" :key="groupIndex">
                <span v-if="groupIndex > 0" aria-hidden="true" class="h-0.5 w-2.5 rounded-full bg-text-faint" />
                <div class="flex">
                    <input
                        v-for="index in group"
                        :key="index"
                        ref="inputs"
                        :value="chars[index]"
                        :type="mask ? 'password' : 'text'"
                        :inputmode="mode === 'numeric' ? 'numeric' : 'text'"
                        :autocomplete="index === 0 ? 'one-time-code' : 'off'"
                        :autofocus="autofocus && index === 0"
                        :disabled="disabled"
                        :aria-label="`Character ${index + 1} of ${length}`"
                        :aria-invalid="!!error || undefined"
                        class="relative -ml-px size-11 border bg-bg-inset text-center text-base font-semibold text-text-primary caret-transparent transition-colors first:ml-0 first:rounded-l-lg last:rounded-r-lg focus:z-10 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                        :class="error
                            ? 'border-danger/60 focus:border-danger'
                            : focused === index
                                ? 'border-inverse/70'
                                : 'border-border'"
                        @input="onInput($event, index)"
                        @keydown="onKeydown($event, index)"
                        @paste="onPaste($event, index)"
                        @focus="onFocus(index)"
                        @blur="focused = null"
                    />
                </div>
            </template>
        </div>

        <span v-if="error" class="text-xs text-danger">{{ error }}</span>
    </div>
</template>
