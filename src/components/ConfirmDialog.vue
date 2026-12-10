<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from "vue";
import Button from "./Button.vue";
import Modal from "./Modal.vue";
import { confirmQueue, registerConfirmHost, resolveConfirm } from "../composables/useConfirm";

// Mount once near the app root; open it from anywhere with useConfirm().confirm(...).
const current = computed(() => confirmQueue.value[0]);

const confirmVariants = {
    default: "solid",
    info: "solid",
    success: "success",
    warning: "warning",
    danger: "danger",
} as const;

const confirmVariant = computed(() => confirmVariants[current.value?.options.tone ?? "default"]);

let unregister: (() => void) | undefined;
onMounted(() => (unregister = registerConfirmHost()));
onBeforeUnmount(() => unregister?.());
</script>

<template>
    <Modal
        v-if="current"
        :key="current.id"
        :title="current.options.title"
        :icon="current.options.icon"
        :tone="current.options.tone"
        :width="current.options.width"
        @close="resolveConfirm(false)"
    >
        <p v-if="current.options.description" class="px-5 pb-[18px] pt-2.5 text-sm leading-relaxed text-text-muted">
            {{ current.options.description }}
        </p>
        <div v-else class="h-[18px]" />

        <template #footer>
            <Button v-if="current.options.showCancel !== false" variant="outline" @click="resolveConfirm(false)">
                {{ current.options.cancelLabel ?? "Cancel" }}
            </Button>
            <Button :variant="confirmVariant" @click="resolveConfirm(true)">
                {{ current.options.confirmLabel ?? "Confirm" }}
            </Button>
        </template>
    </Modal>
</template>
