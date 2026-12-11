# Правила коду в printing-flow

Стек: React + TanStack Router/Query/Form, Convex (бекенд у `convex/`), Tailwind, shadcn-компоненти в `src/components/ui`. Інтерфейс українською.

## Структура

- Сторінка живе в `src/route-components/<page>/`:
  - `index.tsx` — сама сторінка;
  - `actions.ts` — усі `useMutation` хуки сторінки (з toast на успіх/помилку);
  - `queries/index.ts` — усі `useQuery` хуки сторінки;
  - `components/` — компоненти сторінки, **один компонент — один файл**;
  - `forms/` — форми сторінки.
- `src/components/` — тільки базові компоненти, що перевикористовуються по всьому проєкту (ui, поля форм, каркаси на кшталт `settings/`). Ніякої логіки конкретної сутності чи фічі.
- Фіча, яку показують кілька сторінок, — окремий модуль у `src/route-components/<feature>/` з тією ж структурою (`index.tsx`, `actions.ts`, `queries/`, `components/`, `forms/`); сторінки лише обгортають його.
- Не оголошувати допоміжні компоненти всередині файлу сторінки чи форми: виносити в `components/`.

### Профіль юзера

`src/route-components/user-profile/` — спільний для «Мій профіль» (`profile/`) і картки користувача з таблиці (`users/user-details.tsx`). Нова секція — компонент у `user-profile/components/` + запис у `user-profile/sections.tsx`; секція лише для певних ролей задає `isVisible`.

## Код

- Компоненти й функції — тільки стрілочні: `const Foo = () => {}`, ніколи `function`.
- `useMutation` / `useQuery` ніколи не пишуться прямо в компоненті: тільки в `actions.ts` / `queries/index.ts`.
- Дати — тільки `UTCDate` з `@date-fns/utc`, ніколи `new Date()` чи `Date.now()`.
- Коментарі лише про неочевидне «чому». Не коментувати те, що видно з коду.

## UI-компоненти

- Ніяких сирих HTML-контролів: `<button>` → `Button` з `@/components/ui/button`, `<input>` → `Input` з `@/components/ui/input` (або поле з `main-form`), так само для textarea, select, checkbox.
- Поповери — `MyPopover` з `@/components/my-popover`, не Radix `Popover` напряму.
- Діалоги — через `DialogContext` (`openDialog()` / `closeDialog()`), не локальний `useState` + `<Dialog>`.
- Згортані секції — `ExpandableSection` з `@/components/ui/expandable-section`.
- Без очевидних підписів і підказок в інтерфейсі: якщо контрол і так зрозумілий, текст-пояснення не додавати.
- Зміни верстки перевіряти й на ширині телефона.

## Дизайн-токени

Редизайн: `design_handoff_consistency/README.md`. Кольори, радіуси й типографіка — тільки токени з `src/styles.css`, без `bg-blue-100`, `text-green-700`, `#hex` у класах:
- текст: `text-foreground` · `text-fg-secondary` · `text-muted-foreground` · `text-fg-subtle`;
- поверхні й лінії: `bg-surface-page`, `bg-card`, `bg-surface-input`, `bg-chip`, `bg-chip-strong`, `border-border`, `border-divider`, `bg-track`;
- статуси: `bg-status-{new|progress|sent|done|cancelled}`, `text-status-…-fg`, `bg-status-…-dot`; етапи — `bg-stage-{cutting|sewing|branding|packing}`;
- типографіка: `text-page-title`, `text-section-title`, `text-label`; числа — `tabular-nums`.
- Картки без тіні, тільки рамка; не вкладати картку в картку.

## Форми

- Форма будується на `useAppForm` з `@/components/main-form` + zod-схема з `validationLogic: revalidateLogic()` і `validators: { onDynamic: schema }`.
- Поля — тільки через `form.AppField` і компоненти з `main-form`: `f.FormTextField`, `f.FormTextNumberField`, `f.InputDate`, `f.FormSelect`, `f.TextAreaField` тощо. Не `form.Field` з `Input`/`DatePicker` напряму.
- Якщо потрібного поля в `main-form` немає — додати його туди, а не верстати вручну у формі.
