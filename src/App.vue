<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { AlignCenter, AlignLeft, AlignRight, Apple, Backpack, Beef, Bold, CalendarDays, Car, ChevronsUpDown, Crosshair, Droplet, Gift, Hand, Italic, Layers, Phone, Pill, Shirt, Split, Trash2, TriangleAlert, Underline, Users, Wrench } from "@lucide/vue";
import "./dev/palettes.css";
import {
    AnimatedNumber,
    Accordion,
    Alert,
    Avatar,
    AvatarGroup,
    Badge,
    Breadcrumbs,
    Button,
    Calendar,
    Card,
    Checkbox,
    Collapsible,
    CircularProgress,
    Combobox,
    CommandPalette,
    ColorPicker,
    ConfirmDialog,
    ContextMenu,
    DataTable,
    DatePicker,
    Drawer,
    DropdownMenu,
    EmptyState,
    FileUpload,
    HoverCard,
    InputOTP,
    Inputs,
    InteractionPrompt,
    InventoryGrid,
    Kbd,
    Modal,
    ObjectiveTracker,
    MultiSelectMenu,
    Pagination,
    Popover,
    Progress,
    RadialMenu,
    RadioGroup,
    ScrollArea,
    SelectMenu,
    Separator,
    ShopItem,
    Skeleton,
    Slider,
    Spinner,
    StatCard,
    Switch,
    Tabs,
    TargetList,
    Textarea,
    ThemeToggle,
    Toast,
    Toggle,
    ToggleGroup,
    Tooltip,
    useConfirm,
} from "./index";
import type { InventoryItem, RadialMenuItem } from "./index";

// Dev-only shadcn/ui-style theme preview (see src/dev/palettes.css).
const bases = [
    { id: "", label: "Veyra", swatch: "#0a0a0a" },
    { id: "neutral", label: "Neutral", swatch: "#737373" },
    { id: "zinc", label: "Zinc", swatch: "#71717a" },
    { id: "slate", label: "Slate", swatch: "#64748b" },
    { id: "stone", label: "Stone", swatch: "#78716c" },
    { id: "gray", label: "Gray", swatch: "#6b7280" },
];
const accents = [
    { id: "", label: "Default", swatch: "#fafafa" },
    { id: "red", label: "Red", swatch: "#dc2626" },
    { id: "rose", label: "Rose", swatch: "#e11d48" },
    { id: "orange", label: "Orange", swatch: "#f97316" },
    { id: "green", label: "Green", swatch: "#22c55e" },
    { id: "blue", label: "Blue", swatch: "#3b82f6" },
    { id: "yellow", label: "Yellow", swatch: "#facc15" },
    { id: "violet", label: "Violet", swatch: "#7c3aed" },
];
function usePreviewAttr(key: "base" | "accent") {
    const value = ref(localStorage.getItem(`veyra-dev-${key}`) ?? "");
    watch(
        value,
        (next) => {
            if (next) document.documentElement.dataset[key] = next;
            else delete document.documentElement.dataset[key];
            localStorage.setItem(`veyra-dev-${key}`, next);
        },
        { immediate: true },
    );
    return value;
}
const base = usePreviewAttr("base");
const accentTheme = usePreviewAttr("accent");
const accent = ref("#8b5cf6");
const progress = ref(64);
const checked = ref(true);
const switched = ref(false);
const toggled = ref(true);
const page = ref(3);
const calendarDate = ref<Date | null>(new Date());
const pickerDate = ref<Date | null>(null);
const selectedRadio = ref("monthly");
const selectedPlan = ref("pro");
const selectedTags = ref(["vue", "design"]);
const activeTab = ref("preview");
const modalOpen = ref(false);
const drawerOpen = ref(false);
const commandOpen = ref(false);
const toastOpen = ref(false);
const name = ref("Veyra");
const password = ref("");
const email = ref("");
const quantity = ref(3);
const ratio = ref(1.5);
const birthday = ref("");
const notes = ref("A small, themeable component kit for Vue.");
const framework = ref("vue");
const uploadedFiles = ref<File[]>([]);
const selectedRows = ref<Array<string | number>>([]);
const tableLoading = ref(false);
const userSort = ref<{ key: string; direction: "asc" | "desc" } | null>(null);
const lastCommand = ref("None selected");
const shopQuantity = ref(1);
const activeUsers = ref(2480);
const balance = ref(1480);
const crew = [
    { name: "Vera Ashford", fallback: "VA" },
    { name: "Milo Kane", fallback: "MK" },
    { name: "Jade Dorsey", fallback: "JD" },
    { name: "Aron Reyes", fallback: "AR" },
    { name: "Sila Lund", fallback: "SL" },
    { name: "Tomas Eke", fallback: "TE" },
];
let activeUsersTimer: ReturnType<typeof setInterval> | undefined;

// Simulated live metric so the StatCard digit animation is visible in the gallery.
onMounted(() => {
    activeUsersTimer = setInterval(() => {
        activeUsers.value += Math.floor(Math.random() * 7) - 2;
    }, 2000);
});
onBeforeUnmount(() => clearInterval(activeUsersTimer));
const activeObjective = ref("visit");
const selectedTarget = ref<string | number | null>(null);
const lastGameAction = ref("No action yet");

const { confirm } = useConfirm();
const confirmResult = ref("No answer yet");
async function askDrop() {
    const dropped = await confirm({
        title: "Drop item?",
        description: "The Pistol will be dropped on the ground. Anyone nearby can pick it up.",
        icon: Trash2,
        tone: "danger",
        confirmLabel: "Drop",
    });
    confirmResult.value = dropped ? "Dropped the Pistol" : "Kept the Pistol";
}
async function askNotice() {
    await confirm({ title: "Saved", description: "Your outfit was saved to slot 2.", showCancel: false, confirmLabel: "OK" });
    confirmResult.value = "Acknowledged";
}

const inventory = ref<(InventoryItem | null)[]>([
    { id: "pistol", name: "Pistol", weight: 1.2, icon: Crosshair, rarity: "rare", durability: 72 },
    { id: "water", name: "Water", count: 4, weight: 0.5, icon: Droplet },
    { id: "apple", name: "Apple", count: 7, weight: 0.2, icon: Apple, rarity: "uncommon" },
    { id: "phone", name: "Phone", weight: 0.3, icon: Phone },
    null,
    { id: "steak", name: "Steak", count: 2, weight: 0.4, icon: Beef },
    { id: "medkit", name: "Medkit", count: 3, weight: 1, icon: Pill, rarity: "epic" },
    { id: "repair", name: "Repair kit", weight: 2.5, icon: Wrench, rarity: "legendary", durability: 18 },
    null,
    null,
    { id: "bag", name: "Backpack", weight: 1.5, icon: Backpack },
    ...Array.from({ length: 9 }, () => null),
]);
const selectedSlot = ref<number | null>(null);

const radialItems: RadialMenuItem[] = [
    { id: "vehicle", label: "Vehicle", description: "Doors, engine, seats", icon: Car },
    { id: "clothing", label: "Clothing", description: "Toggle outfit pieces", icon: Shirt },
    { id: "phone", label: "Phone", description: "Open your phone", icon: Phone },
    { id: "emotes", label: "Emotes", description: "Wave, sit, point", icon: Hand },
    { id: "inventory", label: "Inventory", description: "Open your bag", icon: Backpack },
    { id: "interact", label: "Interact", description: "Nothing nearby", icon: Crosshair, disabled: true },
];
const contextMenu = ref<InstanceType<typeof ContextMenu>>();
const contextResult = ref("Right-click the box, or an item in the InventoryGrid");
const contextItems = [
    { label: "Use", value: "use", icon: Hand, shortcut: "E" },
    { label: "Give", value: "give", icon: Gift },
    { label: "Split stack", value: "split", icon: Split },
    { type: "separator" as const },
    { label: "Drop", value: "drop", icon: Trash2, destructive: true },
];
const contextTarget = ref("the box");
function openItemMenu(payload: { item: InventoryItem; event: MouseEvent }) {
    contextTarget.value = payload.item.name;
    contextMenu.value?.openAt(payload.event.clientX, payload.event.clientY);
}

const otp = ref("");
const otpResult = ref("Type or paste a 6-digit code");
const pin = ref("");
const alignment = ref<string | string[] | null>("left");
const formatting = ref<string | string[] | null>(["bold"]);
const weaponsOpen = ref(false);
const releases = Array.from({ length: 40 }, (_, index) => `v1.2.0-beta.${40 - index}`);

const radialResult = ref("Hover a segment, or focus it and use the arrow keys");

const accordionItems = [
    { title: "Can I customize the theme?", value: "theme", content: "Yes. Override the CSS variables or set data-theme on the document." },
    { title: "Can components be controlled?", value: "controlled", content: "Components with v-model support controlled state from your application." },
];
const plans = [
    { label: "Starter", value: "starter" },
    { label: "Pro", value: "pro" },
    { label: "Team", value: "team" },
];
const tagOptions = [
    { label: "Vue", value: "vue" },
    { label: "Design", value: "design" },
    { label: "Accessibility", value: "accessibility" },
];
const tabs = [
    { label: "Preview", value: "preview" },
    { label: "Details", value: "details" },
];
const frameworks = [
    { label: "Vue 3", value: "vue", description: "Progressive JavaScript framework" },
    { label: "React", value: "react", description: "Component-based UI library" },
    { label: "Svelte", value: "svelte", description: "Compiler-based UI framework" },
    { label: "Solid", value: "solid", description: "Fine-grained reactive UI" },
];
const commandItems = [
    { label: "Open settings", value: "settings", group: "Navigation", shortcut: "⌘ ," },
    { label: "Create a project", value: "create", group: "Projects", keywords: ["new"] },
    { label: "Toggle theme", value: "theme", group: "Appearance", keywords: ["dark", "light"] },
];
const tableColumns = [
    { key: "name", label: "Name", sortable: true },
    { key: "status", label: "Status", sortable: true },
    { key: "role", label: "Role" },
];
const tableRows = [
    { id: "1", name: "Avery Johnson", status: "Active", role: "Designer" },
    { id: "2", name: "Jordan Lee", status: "Invited", role: "Developer" },
    { id: "3", name: "Morgan Chen", status: "Active", role: "Admin" },
];
const objectives = [
    { id: "visit", label: "Visit the general store", description: "Head to Valentine", distance: 240, completed: false },
    { id: "supplies", label: "Collect supplies", description: "Purchase food and water", distance: 520, completed: false },
    { id: "return", label: "Return to camp", distance: "—", completed: true },
];
const nearbyTargets = [
    { id: "stable", label: "Valentine Stable", description: "Manage owned horses", category: "Stable", distance: 12 },
    { id: "clerk", label: "General Store Clerk", description: "Browse provisions", category: "Shop", distance: 4 },
    { id: "wagon", label: "Delivery Wagon", description: "Registered vehicle", category: "Vehicle", distance: 28 },
];
const menuItems = [
    { label: "Edit profile", value: "edit", shortcut: "⌘ E" },
    { label: "Duplicate", value: "duplicate" },
    { type: "separator" as const },
    { label: "Delete project", value: "delete", destructive: true },
];
</script>

<template>
    <main class="min-h-screen bg-bg-base px-5 py-10 text-text-primary sm:px-8">
        <div class="mx-auto max-w-6xl">
            <header class="mb-10 flex flex-wrap items-start justify-between gap-4">
                <div>
                    <p class="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-text-faint">@vezironi/veyra-ui</p>
                    <h1 class="text-3xl font-semibold tracking-tight">Component gallery</h1>
                    <p class="mt-2 max-w-xl text-sm text-text-muted">Interactive previews for the package components. Change the controls to explore their states.</p>
                </div>
                <div class="flex flex-col items-end gap-2">
                    <div class="flex items-center gap-2">
                        <div role="radiogroup" aria-label="Base color" class="flex flex-wrap gap-1 rounded-lg border border-border bg-bg-surface p-1">
                            <button
                                v-for="b in bases"
                                :key="b.id"
                                type="button"
                                role="radio"
                                :aria-checked="base === b.id"
                                :class="[
                                    'flex cursor-pointer items-center gap-x-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-ring',
                                    base === b.id ? 'bg-bg-muted text-text-primary' : 'text-text-muted hover:text-text-primary',
                                ]"
                                @click="base = b.id"
                            >
                                <span class="size-2.5 rounded-full border border-border" :style="{ background: b.swatch }" />
                                {{ b.label }}
                            </button>
                        </div>
                        <ThemeToggle />
                    </div>
                    <div role="radiogroup" aria-label="Accent color" class="flex flex-wrap gap-1 rounded-lg border border-border bg-bg-surface p-1">
                        <button
                            v-for="a in accents"
                            :key="a.id"
                            type="button"
                            role="radio"
                            :aria-checked="accentTheme === a.id"
                            :class="[
                                'flex cursor-pointer items-center gap-x-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-ring',
                                accentTheme === a.id ? 'bg-bg-muted text-text-primary' : 'text-text-muted hover:text-text-primary',
                            ]"
                            @click="accentTheme = a.id"
                        >
                            <span class="size-2.5 rounded-full border border-border" :style="{ background: a.swatch }" />
                            {{ a.label }}
                        </button>
                    </div>
                </div>
            </header>

            <div class="columns-1 gap-4 sm:columns-2 lg:columns-3">
                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">Accordion</h2>
                    <Accordion :items="accordionItems" />
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">Alert</h2>
                    <div class="flex flex-col gap-3">
                        <Alert title="Everything is up to date" description="Your changes have been saved." variant="success" />
                        <Alert title="Check this setting" description="Some details may need your attention." variant="danger" />
                    </div>
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">Avatar</h2>
                    <div class="flex items-center gap-3">
                        <Avatar fallback="VA" size="sm" />
                        <Avatar fallback="UI" badge />
                        <Avatar fallback="ZZ" badge badge-variant="inactive" />
                        <Avatar fallback="UX" size="lg" badge badge-variant="busy" />
                    </div>
                    <AvatarGroup :items="crew" :max="4" tooltip />
                    <AvatarGroup :items="crew.slice(0, 3)" size="sm" />
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">Badge</h2>
                    <div class="flex flex-wrap gap-2">
                        <Badge>Default</Badge><Badge variant="success" dot>Ready</Badge>
                        <Badge variant="muted">Draft</Badge><Badge variant="danger">Action needed</Badge>
                    </div>
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">Breadcrumbs</h2>
                    <Breadcrumbs :items="[{ label: 'Home', href: '#' }, { label: 'Workspace', href: '#' }, { label: 'Projects', href: '#' }, { label: 'Components', href: '#' }, { label: 'Breadcrumbs' }]" :max-visible="3" />
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">Button</h2>
                    <div class="flex flex-wrap items-center gap-2">
                        <Button size="sm">Small</Button><Button>Save changes</Button>
                        <Button variant="secondary" size="lg">Cancel</Button>
                    </div>
                    <div class="flex flex-wrap items-center gap-2">
                        <Button variant="solid">Solid</Button>
                        <Button variant="outline">Outline</Button>
                        <Button variant="danger">Delete</Button>
                        <Button variant="success">Approve</Button>
                        <Button variant="warning">Warning</Button>
                        <Button variant="danger" disabled>Disabled</Button>
                    </div>
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">Calendar</h2>
                    <Calendar v-model="calendarDate" class="mx-auto" />
                    <p class="mt-3 text-xs text-text-faint">Selected: {{ calendarDate?.toLocaleDateString() ?? "none" }}</p>
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">Card</h2>
                    <Card title="Design system" description="A flexible foundation for your next project." :icon="Layers">
                        <p>45 composable, themeable components, ready to use.</p>
                        <template #footer>
                            <Button variant="outline" class="flex-1">Docs</Button>
                            <Button class="flex-1">Explore</Button>
                        </template>
                    </Card>
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">Checkbox</h2>
                    <Checkbox v-model="checked" label="Include updates in the changelog" />
                    <p class="mt-2 text-xs text-text-faint">Checked: {{ checked }}</p>
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">Collapsible</h2>
                    <Collapsible v-model:open="weaponsOpen" class="gap-y-2">
                        <template #trigger="{ triggerProps }">
                            <div class="flex items-center justify-between gap-x-3">
                                <p class="text-sm font-semibold text-text-primary">Weapons (3)</p>
                                <Button v-bind="triggerProps" variant="secondary" size="sm" class="px-2" :aria-label="weaponsOpen ? 'Collapse' : 'Expand'"><ChevronsUpDown class="size-4" /></Button>
                            </div>
                            <div class="rounded-lg border border-border px-3 py-2 font-mono text-xs text-text-primary">Pistol</div>
                        </template>
                        <div class="flex flex-col gap-y-2">
                            <div class="rounded-lg border border-border px-3 py-2 font-mono text-xs text-text-primary">Knife</div>
                            <div class="rounded-lg border border-border px-3 py-2 font-mono text-xs text-text-primary">Flashlight</div>
                        </div>
                    </Collapsible>
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">ContextMenu</h2>
                    <ContextMenu ref="contextMenu" :items="contextItems" @select="contextResult = `${$event} → ${contextTarget}`">
                        <div class="flex h-32 items-center justify-center rounded-lg border border-dashed border-border text-sm text-text-muted" @contextmenu="contextTarget = 'the box'">Right-click here</div>
                    </ContextMenu>
                    <p class="text-xs text-text-faint">{{ contextResult }}</p>
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">Combobox</h2>
                    <Combobox v-model="framework" :options="frameworks" label="Framework" placeholder="Choose a framework" />
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">CommandPalette</h2>
                    <Button variant="secondary" @click="commandOpen = true">Open command palette <Kbd>⌘ K</Kbd></Button>
                    <p class="text-xs text-text-faint">Last action: {{ lastCommand }}</p>
                    <CommandPalette v-model:open="commandOpen" :items="commandItems" @select="lastCommand = $event" />
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">ColorPicker</h2>
                    <ColorPicker v-model="accent" label="Accent color" :presets="['#8b5cf6', '#06b6d4', '#f97316', '#22c55e', '#ef4444']" />
                    <ColorPicker v-model="accent" label="Accent color (simple)" :detailed="false" />
                    <p class="mt-3 text-xs text-text-muted">Linked preview</p>
                    <Progress :value="progress" :color="accent" size="lg" />
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">DatePicker</h2>
                    <DatePicker v-model="pickerDate" class="max-w-xs" />
                    <p class="mt-2 text-xs text-text-faint">{{ pickerDate?.toLocaleDateString() ?? "Choose a date" }}</p>
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <div class="flex items-center justify-between gap-2"><h2 class="text-sm font-semibold text-text-primary">DataTable</h2><Button variant="secondary" size="sm" @click="tableLoading = !tableLoading">{{ tableLoading ? "Show rows" : "Show loading" }}</Button></div>
                    <DataTable v-model="selectedRows" v-model:sort="userSort" :columns="tableColumns" :rows="tableRows" :loading="tableLoading" :page-size="2" selectable>
                        <template #cell="{ column, value }">
                            <Badge v-if="column.key === 'status'" :variant="value === 'Active' ? 'success' : 'muted'">{{ value }}</Badge>
                            <template v-else>{{ value }}</template>
                        </template>
                        <template #footer>{{ selectedRows.length }} selected · 3 team members</template>
                    </DataTable>
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">Drawer</h2>
                    <Button @click="drawerOpen = true">Open settings panel</Button>
                    <Drawer v-model="drawerOpen" title="Project settings" description="Manage your workspace preferences." side="right">
                        <label class="flex flex-col gap-2 text-sm text-text-muted">Project name <Inputs v-model="name" /></label>
                        <template #footer><Button variant="secondary" size="sm" @click="drawerOpen = false">Cancel</Button><Button size="sm" @click="drawerOpen = false">Save changes</Button></template>
                    </Drawer>
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">DropdownMenu</h2>
                    <DropdownMenu :items="menuItems" label="Project actions" @select="lastCommand = $event" />
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">EmptyState</h2>
                    <EmptyState title="No projects yet" description="Create your first project to get started.">
                        <Button size="sm">Create project</Button>
                    </EmptyState>
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">FileUpload</h2>
                    <FileUpload v-model="uploadedFiles" accept="image/*,.pdf" multiple :max-files="3" :progress="38" />
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">HoverCard</h2>
                    <p class="text-sm text-text-muted">
                        Built by
                        <HoverCard align="start">
                            <template #trigger="{ triggerProps }">
                                <a v-bind="triggerProps" href="https://github.com/vezironi" class="font-semibold text-text-primary underline-offset-4 hover:underline">@vezironi</a>
                            </template>
                            <div class="flex gap-x-3">
                                <Avatar fallback="VZ" />
                                <div class="flex min-w-0 flex-col gap-y-1">
                                    <p class="text-sm font-semibold text-text-primary">@vezironi</p>
                                    <p class="text-sm">Vue 3 component kit for FiveM and RedM interfaces.</p>
                                    <p class="mt-1 flex items-center gap-x-1.5 text-xs text-text-faint"><CalendarDays class="size-3.5" /> Joined October 2026</p>
                                </div>
                            </div>
                        </HoverCard>
                        with Tailwind CSS.
                    </p>
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">InputOTP</h2>
                    <InputOTP v-model="otp" :group-size="3" label="Verification code" @complete="otpResult = `Completed: ${$event}`" />
                    <p class="text-xs text-text-faint">{{ otpResult }}</p>
                    <InputOTP v-model="pin" :length="4" mask label="Safe PIN" class="mt-2" />
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">Inputs</h2>
                    <label class="flex flex-col gap-1.5 text-xs text-text-muted">Text
                        <Inputs v-model="name" placeholder="Project name" />
                    </label>
                    <label class="flex flex-col gap-1.5 text-xs text-text-muted">Password
                        <Inputs v-model="password" type="password" placeholder="Enter a password" />
                    </label>
                    <label class="flex flex-col gap-1.5 text-xs text-text-muted">Email
                        <Inputs v-model="email" type="email" placeholder="you@example.com" />
                    </label>
                    <label class="flex flex-col gap-1.5 text-xs text-text-muted">Number (1-10)
                        <Inputs v-model="quantity" type="number" :min="1" :max="10" />
                    </label>
                    <label class="flex flex-col gap-1.5 text-xs text-text-muted">Number, step 0.5
                        <Inputs v-model="ratio" type="number" :min="0" :step="0.5" size="sm" />
                    </label>
                    <label class="flex flex-col gap-1.5 text-xs text-text-muted">Date
                        <Inputs v-model="birthday" type="date" />
                    </label>
                    <div class="flex flex-col gap-2">
                        <p class="text-xs text-text-muted">Sizes</p>
                        <Inputs size="sm" placeholder="Small" />
                        <Inputs size="md" placeholder="Medium" />
                        <Inputs size="lg" placeholder="Large" />
                    </div>
                    <label class="flex flex-col gap-1.5 text-xs text-text-muted">Disabled
                        <Inputs placeholder="Not editable" disabled />
                    </label>
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">InteractionPrompt</h2>
                    <InteractionPrompt label="Search the wagon" description="Hold to inspect its cargo" key-label="E" :hold-duration="900" @interact="lastGameAction = 'Wagon inspected'" />
                    <p class="text-xs text-text-faint">{{ lastGameAction }}</p>
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">ObjectiveTracker</h2>
                    <ObjectiveTracker v-model="activeObjective" title="Supply run" :objectives="objectives" />
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">ShopItem</h2>
                    <ShopItem v-model="shopQuantity" name="Canned beans" description="A filling trail meal" :price="4" currency="$" :stock="12" @confirm="lastGameAction = `Bought ${$event.quantity} for $${$event.total}`" />
                    <p class="text-xs text-text-faint">{{ lastGameAction }}</p>
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">InventoryGrid</h2>
                    <InventoryGrid
                        v-model:slots="inventory"
                        v-model="selectedSlot"
                        title="Pockets"
                        :hotbar="5"
                        :max-weight="30"
                        class="border-0 p-0"
                        @move="lastGameAction = `Moved ${$event.item.name} to slot ${$event.to + 1}`"
                        @use="lastGameAction = `Used ${$event.item.name}`"
                        @contextmenu="openItemMenu"
                    />
                    <p class="text-xs text-text-faint">Drag to move, double-click to use.</p>
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col items-center gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="self-start text-sm font-semibold text-text-primary">RadialMenu</h2>
                    <RadialMenu
                        :items="radialItems"
                        :size="280"
                        :autofocus="false"
                        @select="radialResult = `Selected: ${$event.label}`"
                        @close="radialResult = 'Closed'"
                    />
                    <p class="self-start text-xs text-text-faint">{{ radialResult }}</p>
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">TargetList</h2>
                    <TargetList v-model="selectedTarget" :items="nearbyTargets" :max-distance="100" @select="lastGameAction = `Target: ${$event.label}`" />
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">Kbd</h2>
                    <div class="flex items-center gap-2 text-sm text-text-muted">
                        Press <Kbd>⌘</Kbd><span>+</span><Kbd>K</Kbd> to open search
                    </div>
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">Modal</h2>
                    <Button @click="modalOpen = true">Open dialog</Button>
                    <Modal v-if="modalOpen" title="Sell vehicle?" :icon="TriangleAlert" tone="warning" @close="modalOpen = false">
                        <p class="px-5 pb-[18px] pt-2.5 text-sm leading-relaxed text-text-muted">The Sultan RS will be sold for <strong class="font-semibold text-text-primary">$42,000</strong>.<br />This cannot be undone.</p>
                        <template #footer>
                            <Button variant="outline" @click="modalOpen = false">Cancel</Button>
                            <Button @click="modalOpen = false">Sell</Button>
                        </template>
                    </Modal>
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">ConfirmDialog</h2>
                    <div class="flex flex-wrap gap-2">
                        <Button variant="danger" @click="askDrop">Drop item</Button>
                        <Button variant="outline" @click="askNotice">Single button</Button>
                    </div>
                    <p class="text-xs text-text-faint">{{ confirmResult }}</p>
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">MultiSelectMenu</h2>
                    <MultiSelectMenu v-model="selectedTags" :options="tagOptions" label="Topics" />
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">Pagination</h2>
                    <Pagination v-model="page" :total="8" />
                    <p class="mt-2 text-xs text-text-faint">Page {{ page }} of 8</p>
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">Popover</h2>
                    <Popover align="start">
                        <template #trigger="{ triggerProps }"><Button v-bind="triggerProps" variant="secondary">Open popover</Button></template>
                        <div class="w-52"><p class="text-sm font-medium text-text-primary">Quick details</p><p class="mt-1 text-xs text-text-muted">Popover content stays anchored to its trigger.</p></div>
                    </Popover>
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">Progress</h2>
                    <label class="flex flex-col gap-3 text-xs text-text-muted">Progress: {{ progress }}%
                        <Slider v-model="progress" :show-value="false" />
                    </label>
                    <Progress :value="progress" label="Upload progress" show-value size="lg" striped />
                    <Progress indeterminate label="Loading" class="mt-3" />
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">CircularProgress</h2>
                    <div class="flex flex-wrap items-end justify-around gap-4">
                        <CircularProgress :value="progress" size="sm" />
                        <CircularProgress :value="progress" show-value label="Searching" />
                        <CircularProgress :value="progress" size="lg" show-value label="Repairing" />
                        <CircularProgress indeterminate label="Loading" />
                    </div>
                    <p class="text-xs text-text-faint">Linked to the Progress slider.</p>
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">RadioGroup</h2>
                    <RadioGroup v-model="selectedRadio" label="Billing cycle" orientation="horizontal" :options="[{ label: 'Monthly', value: 'monthly' }, { label: 'Yearly', value: 'yearly' } ]" />
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">SelectMenu</h2>
                    <SelectMenu v-model="selectedPlan" :options="plans" label="Plan" />
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">ScrollArea</h2>
                    <ScrollArea class="h-56 rounded-lg border border-border">
                        <div class="p-4">
                            <p class="mb-3 text-sm font-semibold text-text-primary">Releases</p>
                            <template v-for="(release, index) in releases" :key="release">
                                <p class="text-sm text-text-muted">{{ release }}</p>
                                <div v-if="index < releases.length - 1" class="my-2 h-px bg-border" />
                            </template>
                        </div>
                    </ScrollArea>
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">Separator</h2>
                    <div class="flex items-center gap-3 text-sm text-text-muted">
                        <span>Overview</span><Separator orientation="vertical" class="h-5" /><span>Settings</span>
                    </div>
                    <Separator class="my-4" />
                    <p class="text-xs text-text-faint">Horizontal and vertical separators</p>
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">Skeleton</h2>
                    <div class="flex items-center gap-3">
                        <Skeleton circle class="size-10" />
                        <div class="flex flex-1 flex-col gap-2"><Skeleton class="h-3 w-3/4" /><Skeleton class="h-3 w-1/2" /></div>
                    </div>
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">Slider</h2>
                    <Slider v-model="progress" label="Adjust value" show-value />
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">Spinner</h2>
                    <div class="flex items-center gap-5 text-text-muted">
                        <Spinner variant="ring" /><Spinner variant="dual" /><Spinner variant="arc" />
                        <Spinner variant="lines" /><Spinner variant="dashed" />
                    </div>
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">StatCard</h2>
                    <StatCard label="Online players" :icon="Users" :value="184" suffix="/ 256" :change="12" change-label="vs yesterday" />
                    <StatCard label="Active users" :value="activeUsers.toLocaleString('en-US')" color="#22c55e" />
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">AnimatedNumber</h2>
                    <p class="flex text-2xl font-bold text-text-primary"><span class="text-text-faint">$</span><AnimatedNumber :value="balance.toLocaleString('en-US')" /></p>
                    <div class="flex gap-2">
                        <Button size="sm" @click="balance = Math.max(0, balance - 40)">-$40</Button>
                        <Button size="sm" @click="balance += 4">+$4</Button>
                        <Button size="sm" @click="balance += 125">+$125</Button>
                    </div>
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">Switch</h2>
                    <Switch v-model="switched" label="Enable notifications" />
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">Tabs</h2>
                    <Tabs v-model="activeTab" :tabs="tabs">
                        <template #preview><p class="text-sm text-text-muted">The component is ready to use.</p></template>
                        <template #details><p class="text-sm text-text-muted">Vue 3 · Tailwind CSS v4</p></template>
                    </Tabs>
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">Toast</h2>
                    <Button variant="secondary" @click="toastOpen = true">Show notification</Button>
                    <Toast v-model:open="toastOpen" title="Changes saved" description="Your project settings were updated." variant="success" />
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">Textarea</h2>
                    <Textarea v-model="notes" :maxlength="140" :rows="3" :max-rows="5" />
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">ThemeToggle</h2>
                    <div class="flex items-center gap-3"><ThemeToggle /><span class="text-sm text-text-muted">Switch light and dark themes</span></div>
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">Toggle</h2>
                    <Toggle v-model="toggled">{{ toggled ? "Pinned" : "Pin" }}</Toggle>
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">ToggleGroup</h2>
                    <ToggleGroup v-model="alignment" aria-label="Text alignment" :options="[{ value: 'left', icon: AlignLeft }, { value: 'center', icon: AlignCenter }, { value: 'right', icon: AlignRight }]" />
                    <ToggleGroup v-model="formatting" type="multiple" variant="outline" aria-label="Formatting" :options="[{ value: 'bold', icon: Bold }, { value: 'italic', icon: Italic }, { value: 'underline', icon: Underline }]" />
                    <ToggleGroup v-model="alignment" size="sm" :options="[{ value: 'left', label: 'Left' }, { value: 'center', label: 'Center' }, { value: 'right', label: 'Right' }]" />
                </section>

                <section class="mb-4 flex w-full break-inside-avoid flex-col gap-y-3 rounded-xl border border-border bg-bg-surface p-4">
                    <h2 class="text-sm font-semibold text-text-primary">Tooltip</h2>
                    <div class="flex flex-wrap gap-2">
                        <Tooltip content="Top hint"><Button variant="secondary">Top</Button></Tooltip>
                        <Tooltip content="Bottom hint" side="bottom"><Button variant="secondary">Bottom</Button></Tooltip>
                        <Tooltip content="Left hint" side="left"><Button variant="secondary">Left</Button></Tooltip>
                        <Tooltip content="Right hint" side="right"><Button variant="secondary">Right</Button></Tooltip>
                    </div>
                </section>
            </div>
            <footer class="mt-10 border-t border-border pt-5 text-xs text-text-faint">Edit a component under <code>src/components</code> and this gallery updates with hot reload.</footer>
        </div>
        <ConfirmDialog />
    </main>
</template>

