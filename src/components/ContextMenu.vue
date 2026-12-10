<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, type HTMLAttributes } from "vue";
import { cn } from "../utils/cn";
import type { DropdownMenuItem } from "./DropdownMenu.vue";

const props = withDefaults(
    defineProps<{
        items: DropdownMenuItem[];
        disabled?: boolean;
        class?: HTMLAttributes["class"];
    }>(),
    { disabled: false },
);

const emit = defineEmits<{
    select: [value: string];
    "update:open": [open: boolean];
}>();

const open = ref(false);
const position = ref({ x: 0, y: 0 });
const menu = ref<HTMLElement>();
const itemButtons = ref<HTMLButtonElement[]>([]);

const EDGE = 8;

function enabledButtons() {
    return itemButtons.value.filter((button) => !button.disabled);
}

/** Opens the menu at viewport coordinates, for example from another component's contextmenu event. */
async function openAt(x: number, y: number) {
    if (props.disabled) return;
    position.value = { x, y };
    if (!open.value) {
        open.value = true;
        emit("update:open", true);
        addListeners();
    }
    await nextTick();

    // Keep the menu inside the viewport, flipping it to the other side of the pointer if needed.
    const rect = menu.value?.getBoundingClientRect();
    if (rect) {
        const maxX = window.innerWidth - rect.width - EDGE;
        const maxY = window.innerHeight - rect.height - EDGE;
        position.value = {
            x: x > maxX ? Math.max(EDGE, x - rect.width) : x,
            y: y > maxY ? Math.max(EDGE, y - rect.height) : y,
        };
    }
    enabledButtons()[0]?.focus({ preventScroll: true });
}

function close() {
    if (!open.value) return;
    open.value = false;
    emit("update:open", false);
    removeListeners();
}

function onContextmenu(event: MouseEvent) {
    if (props.disabled) return;
    event.preventDefault();
    openAt(event.clientX, event.clientY);
}

function choose(value: string) {
    emit("select", value);
    close();
}

function onOutside(event: PointerEvent) {
    if (!menu.value?.contains(event.target as Node)) close();
}

function onKeydown(event: KeyboardEvent) {
    if (event.key === "Escape" || event.key === "Tab") {
        close();
        return;
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const buttons = enabledButtons();
    if (!buttons.length) return;
    if (event.key === "Home") return buttons[0]!.focus();
    if (event.key === "End") return buttons[buttons.length - 1]!.focus();
    const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const step = event.key === "ArrowDown" ? 1 : -1;
    buttons[(current + step + buttons.length) % buttons.length]?.focus();
}

function addListeners() {
    document.addEventListener("pointerdown", onOutside, true);
    document.addEventListener("keydown", onKeydown);
    window.addEventListener("resize", close);
    window.addEventListener("blur", close);
    document.addEventListener("scroll", close, true);
}

function removeListeners() {
    document.removeEventListener("pointerdown", onOutside, true);
    document.removeEventListener("keydown", onKeydown);
    window.removeEventListener("resize", close);
    window.removeEventListener("blur", close);
    document.removeEventListener("scroll", close, true);
}

onBeforeUnmount(removeListeners);

defineExpose({ openAt, close });
</script>

<template>
    <div v-if="$slots.default" :class="cn('contents', props.class)" @contextmenu="onContextmenu">
        <slot :open="open" />
    </div>

    <Teleport to="body">
        <div
            v-if="open"
            ref="menu"
            role="menu"
            class="fixed z-[9999] min-w-52 rounded-xl border border-border bg-bg-surface p-1.5 shadow-2xl shadow-black/40"
            :style="{ left: `${position.x}px`, top: `${position.y}px` }"
            @contextmenu.prevent
        >
            <template v-for="(item, index) in items" :key="item.type === 'separator' ? `separator-${index}` : item.value">
                <div v-if="item.type === 'separator'" role="separator" class="my-1.5 h-px bg-border" />
                <button
                    v-else
                    ref="itemButtons"
                    type="button"
                    role="menuitem"
                    :disabled="item.disabled"
                    class="flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40"
                    :class="item.destructive
                        ? 'text-danger hover:bg-danger/10 focus-visible:bg-danger/10 active:bg-danger/15'
                        : 'text-text-muted hover:bg-bg-muted hover:text-text-primary focus-visible:bg-bg-muted focus-visible:text-text-primary'"
                    @click="choose(item.value)"
                >
                    <component :is="item.icon" v-if="item.icon" class="size-4 shrink-0" />
                    <span class="flex-1">{{ item.label }}</span>
                    <kbd v-if="item.shortcut" class="text-[10px] text-text-faint">{{ item.shortcut }}</kbd>
                </button>
            </template>
        </div>
    </Teleport>
</template>
