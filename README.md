<p align="center"><img src="docs/logo.webp" alt="HA ClickList – lists made simple" width="480"></p>

# HA ClickList

🇩🇪 [Deutsche Version](README.de.md)

Shopping lists, packing lists and to-do lists for Home Assistant – local, fast and family-friendly. Built to replace phone apps like "Buy Me A Pie!".

<p align="center">
  <img src="docs/screenshots/shopping.png" alt="Shopping list with categories, list colours and people" width="49%">
  <img src="docs/screenshots/shopping-mode.png" alt="Shopping mode with progress bar" width="49%">
</p>
<p align="center">
  <img src="docs/screenshots/packing.png" alt="Packing list with progress" width="49%">
  <img src="docs/screenshots/todo.png" alt="To-do list with due dates" width="49%">
</p>
<p align="center">
  <img src="docs/screenshots/edit-dialog.png" alt="Edit dialog with quantity stepper" width="49%">
  <img src="docs/screenshots/settings.png" alt="Settings per area: lists, colours, order and people" width="49%">
</p>

## Features

- **Three areas in the header:** 🛒 Shopping, 🧳 Packing, ✅ To-do – each with its own lists, categories, products and templates
- **Several lists per area**, each exposed as a native `todo` entity (works with Assist, automations, Alexa via the HA to-do list). Reorder lists with ▲/▼ in the settings.
- **A colour per list:** the palette is assigned automatically and can be changed; buttons, tabs, progress bar and header take the list colour as accent
- **People:** assign lists to one or more Home Assistant people (small selectable photo icons, as in HA-SeriesDB/HA-MoviesDB) and filter the lists by person. Choose which people appear under *General*.
- **Product memory:** every product remembers its category and unit – bananas in pieces, mince in grams. Corrections are learned.
- **Categories with colours** (e.g. fruit & vegetables = green), sorted per list in your own store route; names sort alphabetically, with umlauts counted as their base letter (Äpfel under A)
- **Quick adding:** type `3 bananas` or `500 g mince`, or use the quantity stepper (− / + with unit) next to the product field, also in the edit dialog; autocomplete, chips for frequent items, duplicate quantities are merged
- **Shopping:** big rows, progress bar, tap to check off, "just checked" with undo, shopping mode
- **Packing:** no quantities, progress bar, **Reset** instead of clean-up, reusable **templates** (save a list as template, create new lists from it)
- **To-do:** due dates (also in the `todo` entity), priority and note; sorted by category, then due date, priority, name; overdue items are highlighted; done items stay until you clear them
- **Live sync** on all devices and an **offline queue** – changes made while the connection drops are sent later
- **Backup & restore** as JSON, automatic clean-up of checked items (per shopping list)
- German and English

## Installation

### HACS / Marketplace (custom repository)
1. HACS (Marketplace) → ⋮ → *Custom repositories* → add `https://github.com/charly166/ha-clicklist`, type **Integration**
2. Download **HA ClickList**, restart Home Assistant
3. *Settings → Devices & services → Add integration → HA ClickList*
4. Open **ClickList** in the sidebar

### Manual
Copy `custom_components/clicklist` to `/config/custom_components/clicklist` and restart.

## Usage

- **Panel:** sidebar entry *ClickList*. Pick an area in the header, type an item and press Enter. Tap the circle to check it off, tap the row to edit (name, quantity, unit, category, note, due date and priority for to-dos). Tick *Remember for next time* to teach the product.
- **Settings (⚙, admins only):** the gear opens the settings of the currently selected area – lists (order, colour, name, people, clean-up, save as template), templates, categories (rename, recolour, reorder, delete, restore defaults) and the store route. *General* holds the person selection and the backup.
- **Voice (Assist):** the list name is the entity name: *"Add milk to the shopping list"*. Expose the `todo` entity to Assist.

### Dashboard card
The card is loaded automatically – add it from the card picker or in YAML:

```yaml
type: custom:clicklist-card
list: Einkaufsliste   # name or ID, default: first list
title: Shopping       # optional
show_done: false      # optional
```

It works for all three areas and takes the list colour as accent.

### Services
Because each list is a `todo` entity, the standard `todo.add_item`, `todo.update_item` and `todo.remove_item` actions work and go through the same learning logic.

## Development
The core (`custom_components/clicklist/core/`) has no Home Assistant imports:

```bash
python3 -m unittest discover -s tests -t . -p "test_*.py"   # Python core
node --test tests/js/                                       # offline logic in the frontend
```

See [docs/](docs/) for requirements, data model and architecture, and the [changelog](CHANGELOG.md).

## License
MIT
