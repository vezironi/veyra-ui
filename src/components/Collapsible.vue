<script setup lang="ts">
import { useId, type HTMLAttributes } from "vue";
import { cn } from "../utils/cn";

const props = withDefaults(
    defineProps<{
        disabled?: boolean;
        class?: HTMLAttributes["class"];
    }>(),
    { disabled: false },
);

const open = defineModel<boolean>("open", { default: false });
const contentId = useId();

function toggle() {
    if (!props.disabled) open.value = !open.value;
}
</script>

<template>
    <div :class="cn('flex flex-col', props.class)" :data-state="open ? 'open' : 'closed'">
        <slot
            name="trigger"
            :open="open"
            :toggle="toggle"
            :trigger-props="{
                type: 'button',
                'aria-expanded': open,
                'aria-controls': contentId,
                disabled,
                onClick: toggle,
            }"
        />

        <!-- grid-template-rows 0fr → 1fr animates to the content's real height without measuring it. -->
        <div
            :id="contentId"
            class="grid transition-[grid-template-rows,opacity] duration-200 ease-out"
            :class="open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'"
            :inert="!open || undefined"
        >
            <div class="min-h-0 overflow-hidden">
                <slot :close="() => (open = false)" />
            </div>
        </div>
    </div>
</template>
