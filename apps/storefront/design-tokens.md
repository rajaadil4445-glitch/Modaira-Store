# MODAIRA Design Tokens

This file acts as the single source of truth for the design system tokens of the MODAIRA Editorial E-Commerce Platform.

## 1. Color Palette

The color scheme is designed around a warm, organic, and editorial "Quiet Luxury" aesthetic.

| Color Name | Hex Value | Usage / Notes |
| :--- | :--- | :--- |
| **Primary (Deep Charcoal)** | `#211D1A` | Main text, structural UI, replaces pure black to soften contrast |
| **Primary (True Brand)** | `#060403` | Used for ultra-high contrast/black fills |
| **Secondary (Warm Stone/Ivory)** | `#F0EAE0` | Core background color for the storefront (parchment/stone base) |
| **Background (Surface Base)** | `#FDF8F7` | Soft natural surface background base |
| **Tertiary (Antique Bronze)** | `#96723F` | High-value accents, prices, and CTA outlines |
| **Quaternary (Deep Wine)** | `#5C2A34` | Sale tags, alerts, seasonal indicators |
| **Muted Outline** | `#DED7CC` | Low-contrast borders for input fields and container separation |
| **Default Outline** | `#7E756F` | Medium-contrast structural borders |
| **Outline Variant** | `#D0C4BD` | Tonal border accentuation |

---

## 2. Typography

We use the tension between a high-contrast editorial Serif (**Bodoni Moda**) and a functional, clean Sans-Serif (**Hanken Grotesk**).

### Font Families
- **Display & Headline Font:** `Bodoni Moda` (Serif)
- **Body & UI Font:** `Hanken Grotesk` (Sans-Serif)

### Type Scale

| Style | Font Family | Size | Weight | Line Height | Letter Spacing |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `display-xl` | Bodoni Moda | 80px | 600 (Semi-Bold) | 96px | `-0.02em` |
| `display-lg` | Bodoni Moda | 60px | 500 (Medium) | 72px | `-0.01em` |
| `headline-lg` | Bodoni Moda | 40px | 500 (Medium) | 48px | Normal |
| `headline-lg-mobile` | Bodoni Moda | 32px | 500 (Medium) | 38px | Normal |
| `body-lg` | Hanken Grotesk | 18px | 400 (Regular) | 28px | Normal |
| `body-md` | Hanken Grotesk | 16px | 400 (Regular) | 24px | Normal |
| `label-md` | Hanken Grotesk | 14px | 600 (Semi-Bold) | 20px | `0.05em` |
| `label-sm` | Hanken Grotesk | 12px | 500 (Medium) | 16px | Normal |

---

## 3. Spacing & Layout

| Token | Desktop Value | Mobile Value | Notes |
| :--- | :--- | :--- | :--- |
| **Base Unit** | 4px | 4px | Grid multiplier |
| **Max Container Width**| 1440px | - | Storefront grid boundary |
| **Gutter** | 24px (Storefront)<br>16px (Dashboard) | 16px | Padding between columns |
| **Margins** | 64px (Storefront)<br>24px (Dashboard) | 20px | Safe area on screen edges |
| **Section Gap** | 120px | 64px | Vertical spacing between sections |

---

## 4. Shapes & Depth (Border Radius & Shadows)

- **Border Radius:** `0px` (Sharp). All buttons, input fields, image containers, and layout boxes use 90-degree corners to represent architectural precision.
- **Shadows:** No soft shadows. Elevation is represented through **Tonal Layering** (shifting surface background colors) or a hard-edged 4px offset shadow in the primary brand color.
- **Borders:** 1px solid outlines in Muted Stone (`#DED7CC` / `#7E756F`) for fields and dashboard elements.

---

## 5. Component Patterns

### Buttons
- **Primary Button:** Sharp-edged (0px radius), filled with Deep Charcoal (`#211D1A` or `#060403`) with Ivory text (`#FDF8F7` / `#F0EAE0`).
- **Secondary/Outline Button:** Outlined 1px with Antique Bronze (`#96723F`) text and border.

### Input Fields
- Minimalist style: bottom border only (1px solid `#211D1A` or `#7E756F`).
- Label positioned directly above using `label-sm`.

### Status Pills / Tags
- Sharp rectangular boxes.
- **Sale / Limited Tags:** Filled with Deep Wine (`#5C2A34`) with Ivory text.
- **General Status:** Filled with Deep Charcoal or Stone.

### Cards
- **Product Card:** Borderless with full-bleed image. Text center-aligned below. Title in `label-md`, price in `body-md` (Antique Bronze `#96723F`).
- **Dashboard KPI Card:** Filled container using subtle tonal shading (Level 1 Surface) and low-contrast borders (1px solid `#DED7CC` or `#7E756F`).
