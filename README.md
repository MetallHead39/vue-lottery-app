## Архітектура проєкту (Feature-Sliced Design)

Застосунок побудований за методологією **Feature-Sliced Design (FSD)** із суворим напрямком залежностей зверху вниз та ізоляцією слайсів через Public API (`index.ts`).

```mermaid
graph TD
    app["app (providers, router, styles, main.ts)"]
    pages["pages (home, about, users, user-details, user-edit, login, not-found)"]
    widgets["widgets (app-header)"]
    features["features (theme-switcher)"]
    entities["entities (user, session)"]
    shared["shared (api, ui, lib, config)"]

    app --> pages
    app --> widgets
    app --> features
    app --> entities
    app --> shared

    pages --> widgets
    pages --> features
    pages --> entities
    pages --> shared

    widgets --> features
    widgets --> entities
    widgets --> shared

    features --> entities
    features --> shared

    entities --> shared
