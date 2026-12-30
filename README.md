<p align="center"><img src="docs/logo.webp" alt="HA ClickList – lists made simple" width="480"></p>

# HA ClickList

🇩🇪 [Deutsche Version](README.de.md)

Lists for Home Assistant: shopping lists today, packing lists and to-dos next. Local, fast and family-friendly – built to replace phone apps like "Buy Me A Pie!".

> **Status:** early release. Shopping lists are ready to use; packing lists and to-do lists are planned.

## Packing lists

Switch to **Packing** at the top of the panel: separate categories (clothing, hygiene, electronics, documents), no quantities, a progress bar, optional people per list (filter and assignment), **Reset** instead of cleanup and reusable **templates** (settings → save a packing list as template, create new lists from it).

## To-do lists

The third area: own categories, due dates (also in the Home Assistant `todo` entity), priority and optional people. Sorted by category, then due date, priority, name; overdue items are highlighted. Done items stay until you clear them.

## Features
- **Several shopping lists**, each exposed as a native `todo` entity (works with Assist, automations, Alexa via the HA to-do list)
- **Product memory:** every product remembers its category and unit – bananas in pieces, mince in grams. Corrections are learned.
- **Categories with colours** (e.g. fruit & vegetables = green), sorted per list in your own store route
- **Quick adding:** type `3 bananas` or `500 g mince`, or use the quantity stepper (− / + with unit) next to the product field; autocomplete, chips for frequent items, quantities are merged
- **Shopping mode:** big rows, progress bar, tap to check off, "just checked" with undo
- **Live sync** on all devices, and **offline queue** – changes made while the connection drops are sent later
- **Backup & restore** as JSON, automatic clean-up of checked items (per list)
- German and English

## Installation
### HACS (custom repository)
1. HACS → ⋮ → *Custom repositories* → add `https://github.com/charly166/ha-clicklist`, type **Integration**
2. Download **HA ClickList**, restart Home Assistant
3. *Settings → Devices & services → Add integration → HA ClickList*
4. Open **ClickList** in the sidebar

### Manual
Copy `custom_components/clicklist` to `/config/custom_components/clicklist` and restart.

## Usage
- **Panel:** sidebar entry *ClickList*. Type an item and press Enter. Tap the circle to check it off, tap the row to edit (name, quantity, unit, category, note). Tick *Remember for next time* to teach the product.
- **Shopping mode:** the 🛒 button at the top.
- **Settings (⚙, admins only):** lists, categories (rename, recolour, reorder, delete, restore defaults), store route per list, backup.
- **Voice (Assist):** the list name is the entity name: *"Add milk to the shopping list"*. Expose the `todo` entity to Assist.

### Dashboard card
The card is loaded automatically – add it from the card picker or in YAML:

```yaml
type: custom:clicklist-card
list: Einkaufsliste   # name or ID, default: first list
title: Shopping       # optional
show_done: false      # optional
```

### Services
Because each list is a `todo` entity, the standard `todo.add_item`, `todo.update_item` and `todo.remove_item` actions work and go through the same learning logic.

## Development
The core (`custom_components/clicklist/core/`) has no Home Assistant imports:

```bash
python3 -m unittest discover -s tests -t . -p "test_*.py"   # Python core
node --test tests/js/                                       # offline logic in the frontend
```

See [docs/](docs/) for requirements, data model and architecture.

## License
MIT
