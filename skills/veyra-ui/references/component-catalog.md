# Component catalog by job

Use `list_components` to search this catalog against the installed package's real public exports. Use `get_component_reference` for selected-component API notes and `get_component_source` for exact definitions.

## Task-oriented interfaces

| Need | Component | Use it for | State / events |
| --- | --- | --- | --- |
| Present one action | `InteractionPrompt` | Key hint, action title, optional description, click action, or hold-to-complete interaction | Props drive the display; emits `interact` after activation. `keyboardEnabled` defaults to false. |
| Choose from nearby options | `TargetList` | People, objects, service options, or other targets with optional distance | `v-model` holds selected ID; `select` emits the full selected item. Optional `maxDistance` filters rows. |
| Select an offer quantity | `ShopItem` | Item name, unit price, stock, quantity, total, and buy/sell action | `v-model` holds clamped quantity; `confirm` emits `{ quantity, total }`. |
| Manage carried items | `InventoryGrid` | Slot grid with drag-and-drop swapping, hotbar numbers, rarity, durability, and weight | `v-model:slots` holds `(InventoryItem \| null)[]` and is swapped on drop; `v-model` holds the selected slot. Emits `move`, `use` (double-click or Enter on a selected slot), and `contextmenu`. Use `ItemSlot` alone for a hotbar or equipment slot. |
| Pick a quick action | `RadialMenu` | Wheel of 3–8 actions chosen by pointer direction or arrow keys | `items` takes `{ id, label, description?, icon?, disabled? }`; emits `select` with the item and `close` from the center, Escape, or an empty click. Focuses itself on mount unless `:autofocus="false"`. |
| Show a checklist | `ObjectiveTracker` | Multi-step workflow, delivery, task, or mission progress | `objectives` carries rows; `v-model` stores the active objective ID. Progress derives from each row's `completed` flag. |

## Forms and value entry

- `Inputs`: single-line `text`, `password` (built-in show/hide toggle), `email`, `number` (+/- stepper on the right, respects `min`, `max`, `step`), and `date` (DD / MM / YYYY mask). Check the source for label/error props.
- `Textarea`: multi-line input; use for notes, descriptions, or longer messages.
- `Checkbox`: a boolean option with label/description support.
- `Switch`: a two-state setting where the on/off state should be immediately apparent, such as notifications or a feature toggle.
- `RadioGroup`: choose exactly one option from a small visible set.
- `SelectMenu`: choose one from a native-style select menu.
- `Combobox`: search and choose one from a longer list.
- `MultiSelectMenu`: search and choose several values.
- `Slider`: adjust a value on a bounded numeric range.
- `ColorPicker`: choose a color, enter a color value, or adjust supported color/opacity controls.
- `DatePicker` and `Calendar`: enter a date or browse dates directly.
- `InputOTP`: a short code or PIN, one cell per character. `length`, `groupSize` (adds a separator), `mode` (`numeric` or `alphanumeric`), and `mask`; emits `complete` with the full value. Pasting fills every cell.
- `ToggleGroup`: a row of toggle buttons. `type="single"` keeps one value (or null) in `v-model`; `type="multiple"` keeps an array. Options take `{ value, label?, icon?, disabled? }`; give icon-only groups an `aria-label`.

## Actions and navigation

- `Button`: primary, secondary, and other supported action treatments. Keep the most important action visually clear.
- `Toggle`: a pressed/unpressed action control.
- `DropdownMenu`: a short contextual action list, including separators, shortcut labels, and disabled entries.
- `ContextMenu`: the same items on right-click, at the pointer. Wrap a region in it, or call `openAt(x, y)` through a template ref (for example from `InventoryGrid`'s `contextmenu` event).
- `CommandPalette`: keyboard-searchable commands for global navigation and actions.
- `Breadcrumbs`: show the current path through nested sections.
- `Pagination`: move through a multi-page collection.
- `Tabs`: switch between related views at the same hierarchy level.

## Overlays and contextual help

- `Popover`: a small anchored panel tied to a nearby control. Use for brief settings or contextual details.
- `Modal`: a centered, focused task or decision. Use a clear title, primary action, and close/cancel path. `icon` with `tone` colors the title icon; `closable` adds a close button.
- `ConfirmDialog` and `useConfirm`: mount `<ConfirmDialog />` once, then `const ok = await confirm({ title, description, icon, tone, confirmLabel })` from anywhere. Resolves `false` on cancel, Escape, or backdrop. `showCancel: false` makes a one-button acknowledgement.
- `Drawer`: a side panel for a related detail view or a longer secondary workflow.
- `HoverCard`: a richer preview (profile, item details) that opens after a short hover or on focus. Use `Tooltip` for a one-line hint.
- `Tooltip`: short supporting information on hover/focus. Keep essential instructions visible without requiring a tooltip.
- `Kbd`: display a keyboard key or shortcut within interface text.

## Feedback, loading, and content

- `Alert`: persistent inline status or feedback.
- `Toast`: transient confirmation, status, or action feedback.
- `Progress`: known percentage, striped progress, custom color, or indeterminate work. Keep its label meaningful.
- `CircularProgress`: the same as a ring, for timed actions (searching, repairing) or a compact gauge. The default slot replaces the centered value.
- `Spinner`: a small localized wait indicator.
- `Skeleton`: reserve the shape of content that is loading.
- `EmptyState`: explain why a collection is empty and give a useful next action when one exists.
- `Badge`: short status, category, or count.
- `Avatar`: person or character identity with fallback support. `badge` adds a status dot (`badgeVariant`: `active` Online, `inactive` Offline, `busy` Do not disturb) with a hover tooltip; override the text with `badgeLabel` or turn the tooltip off with `:badge-tooltip="false"`.
- `AvatarGroup`: several people at once (party, crew, participants); `items` takes `{ name?, src?, alt?, fallback? }`, `max` collapses the rest into a +N count, and `tooltip` shows each name on hover.
- `StatCard`: compact metric. Optional `icon` (a component such as a Lucide icon), `suffix` ("/ 256"), `change` (percentage; positive is green, negative red) and `changeLabel` ("vs yesterday").
- `AnimatedNumber`: inline value (money, counters, scores) where only the changed digits roll on update; pass a number or an already formatted string.
- `Card`: group related content and actions on a surface.
- `Accordion`: disclose optional grouped information.
- `Collapsible`: one show/hide region; bind `v-bind="triggerProps"` from the `trigger` slot onto your own button.
- `ScrollArea`: a fixed-height scroll region with themed overlay scrollbars; set its height with `class` (`h-64` or `max-h-64`). `orientation` is `vertical`, `horizontal`, or `both`.
- `Separator`: divide related sections without adding another card.

## Package foundations and theme

- `ThemeToggle` and `useTheme`: switch/read the package's dark or light theme state.
- `Button`, `Card`, `Separator`, `Skeleton`, `Spinner`, and `StatCard` form common layout primitives.
- Components accept a `class` prop merged with the component classes. Use it for local sizing/layout adjustments while retaining the Veyra tokens and interaction states.

## Choosing between similar components

- Use `Combobox` for one selected value; use `MultiSelectMenu` when several values can remain selected.
- Use `SelectMenu` for a concise native-style choice; use `Combobox` when searching matters.
- Use `Popover` for a small anchored panel, `Modal` for a centered decision, and `Drawer` for a side workflow.
- Use `Toast` for temporary feedback and `Alert` for a message that should remain in the content.
- Use `Spinner` for a small local wait, `Skeleton` when the content layout is known, and `Progress` when work progress can be shown.
- Use `InteractionPrompt` for one action. Use `TargetList` when choosing one item among nearby entities.
- Use `ObjectiveTracker` for steps and completion. Use `Progress` for a standalone process or upload, and `CircularProgress` when it should read as a timer or gauge.
- Use `Modal` for a custom dialog body; use `ConfirmDialog` for a yes/no question that code awaits.
- Use `RadialMenu` for a few quick actions bound to a key; use `DropdownMenu` or `TargetList` for longer lists.

The source for the installed package version determines exact prop names, defaults, slots, and events.
