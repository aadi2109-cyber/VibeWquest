---
name: Cosmic Fluidity
colors:
  surface: '#0b1326'
  surface-dim: '#0b1326'
  surface-bright: '#31394d'
  surface-container-lowest: '#060e20'
  surface-container-low: '#131b2e'
  surface-container: '#171f33'
  surface-container-high: '#222a3d'
  surface-container-highest: '#2d3449'
  on-surface: '#dae2fd'
  on-surface-variant: '#c7c4d7'
  inverse-surface: '#dae2fd'
  inverse-on-surface: '#283044'
  outline: '#908fa0'
  outline-variant: '#464554'
  surface-tint: '#c0c1ff'
  primary: '#c0c1ff'
  on-primary: '#1000a9'
  primary-container: '#8083ff'
  on-primary-container: '#0d0096'
  inverse-primary: '#494bd6'
  secondary: '#4cd7f6'
  on-secondary: '#003640'
  secondary-container: '#03b5d3'
  on-secondary-container: '#00424e'
  tertiary: '#ddb7ff'
  on-tertiary: '#490080'
  tertiary-container: '#b76dff'
  on-tertiary-container: '#400071'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#e1e0ff'
  primary-fixed-dim: '#c0c1ff'
  on-primary-fixed: '#07006c'
  on-primary-fixed-variant: '#2f2ebe'
  secondary-fixed: '#acedff'
  secondary-fixed-dim: '#4cd7f6'
  on-secondary-fixed: '#001f26'
  on-secondary-fixed-variant: '#004e5c'
  tertiary-fixed: '#f0dbff'
  tertiary-fixed-dim: '#ddb7ff'
  on-tertiary-fixed: '#2c0051'
  on-tertiary-fixed-variant: '#6900b3'
  background: '#0b1326'
  on-background: '#dae2fd'
  surface-variant: '#2d3449'
typography:
  display-lg:
    fontFamily: Geist
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Geist
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Geist
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-mono:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 48px
  window-padding: 32px
  gutter: 20px
---

## Brand & Style
The design system embodies a high-performance, futuristic desktop environment that feels both ethereal and grounded. It prioritizes a "Liquid Glass" aesthetic, merging the depth of cosmic nebulae with the precision of advanced computing. The target audience includes power users, developers, and creatives who require a distraction-free yet visually stimulating workspace.

The style is defined by **Advanced Glassmorphism**:
- **Atmospheric Depth:** Layers are not just stacked; they float within a 3D coordinate space, influenced by "liquid" background gradients.
- **Luminosity:** Interfaces should appear self-illuminated, using subtle inner glows and vibrant accents to guide the eye.
- **Precision Tech:** High-performance visuals are balanced by ultra-sharp typography and monospaced accents for a "technical" feel.

## Colors
The palette is rooted in the "Deep Space" spectrum. The background is a near-black obsidian with deep blue undertones, providing maximum contrast for the vibrant accents.

- **Primary (Indigo/Purple):** Used for active states, primary branding, and core interactive elements.
- **Secondary (Cyan/Teal):** Used for "system health," progress indicators, and glowing highlights.
- **Tertiary (Nebula Violet):** Used for secondary actions and decorative organic gradients.
- **Surface:** A semi-transparent dark grey. It must always be accompanied by a `backdrop-filter: blur(20px)` to maintain legibility against the liquid background.

## Typography
The typography system balances technical precision with modern elegance. 

- **Geist** is used for headlines and display text to evoke a sense of engineered excellence.
- **Inter** handles all body and functional text, ensuring maximum legibility across semi-transparent surfaces.
- **JetBrains Mono** is utilized for metadata, system logs, and small labels to reinforce the "OS" and "Developer-centric" feel.

Large display headings should use tighter letter spacing to feel "locked in," while monospaced labels should use increased tracking for a clean, data-heavy look.

## Layout & Spacing
The layout follows a **Fluid Grid** model with high internal margins to simulate a spacious, desktop environment.

- **Windowing:** Applications float in a centered container with a maximum width of 1440px on desktop, but margins remain fluid.
- **Desktop Grid:** Icons and widgets align to an 80px x 80px base grid on the "Desktop" layer.
- **Safe Zones:** A 32px safe area is maintained at the edges of the screen to accommodate the floating Taskbar (Dock).
- **Responsive Behavior:** On tablet, windows automatically maximize or tile. On mobile, the OS shifts to a single-column stack with a bottom-anchored navigation bar.

## Elevation & Depth
This design system uses **Refractive Layers** rather than standard shadows to indicate depth.

- **Level 1 (Wallpaper):** The base layer with moving "Liquid" organic gradients.
- **Level 2 (System Surface):** Semi-transparent (50% opacity) with a 24px backdrop blur and a 1px solid border at 10% white to define the edge.
- **Level 3 (Floating Windows/Modals):** These use a stronger 40px blur, a subtle inner glow (`box-shadow: inset 0 1px 1px rgba(255,255,255,0.1)`), and a soft, outer "cyan-tinted" ambient shadow to appear as if they are hovering over a light source.
- **Interaction:** Hovering over a glass surface should increase the opacity of the inner glow, simulating a "light" under the finger or cursor.

## Shapes
The shape language is "Organic Geometric." 

- **Windows & Containers:** Use `rounded-xl` (1.5rem) to soften the technical edge of the OS.
- **Buttons & Inputs:** Use `rounded-lg` (1rem) for a comfortable touch and click target.
- **Taskbar/Dock:** Uses a full pill-shape (`rounded-full`) to emphasize its floating, independent nature.
- **Subtle Organicism:** Background decorative elements should be liquid blobs with no hard edges, contrasting with the precise geometry of the UI.

## Components
- **Windows:** Must feature a "Traffic Light" control set (Close, Minimize, Maximize) in the top-left. The header area should be slightly more opaque than the content area.
- **The Dock:** A floating pill at the bottom of the screen. Icons within the dock use a "magnification" effect on hover. Active apps are indicated by a glowing Cyan dot beneath the icon.
- **Glass Buttons:** Primary buttons use a solid Indigo gradient. Secondary buttons are "Ghost" style with a glass background and a 1px Cyan border.
- **Input Fields:** Near-black background with 20% opacity. On focus, the border glows with a Secondary (Cyan) outer bloom.
- **Status Chips:** Small, monospaced text inside a highly rounded container. Use for system stats like "CPU: 12%" or "RAM: 4.2GB".
- **Glass Cards:** Used for widgets. They should have a subtle top-down linear gradient (White at 5% to Transparent) to catch the light.