# Styling primi tives

## Typography

- Display font: Playfair Display (Google), typically at
  black (900) weight
- Small caps display font: Playfair Display SC (Google)
- Body font: Georgia, Times New Roman
- Link color: TW sky-800

## Color palette

Combine the **stone** palette from TW with the specific colors below.

PANK is primary hero color. The other colors are available for UI details.

```
:root {
  /* -------------------------
   * PANK (primary brand)
   * ------------------------- */
  --color-pank-50:  #fff0f7;
  --color-pank-100: #ffe4f2;
  --color-pank-200: #ffc9e7;
  --color-pank-300: #ff9dd1;
  --color-pank-400: #ff60b0;
  --color-pank-500: #ff3190;
  --color-pank-600: #e60a62;
  --color-pank-700: #d6004f;
  --color-pank-800: #b00441;
  --color-pank-900: #92093a;
  --color-pank-950: #5a001e;

  /* default alias */
  --color-pank: var(--color-pank-600);


  /* -------------------------
   * TEAL ACCENT (cool balance)
   * ------------------------- */
  --color-teal-accent-50:  #eefdf9;
  --color-teal-accent-100: #d5fbf2;
  --color-teal-accent-200: #abf6e7;
  --color-teal-accent-300: #6eeed6;
  --color-teal-accent-400: #2ddfc0;
  --color-teal-accent-500: #14c3a5;
  --color-teal-accent-600: #0e9c87;
  --color-teal-accent-700: #0f7c6d;
  --color-teal-accent-800: #116258;
  --color-teal-accent-900: #124f48;

  --color-teal-accent: var(--color-teal-accent-500);


  /* -------------------------
   * AMBER ACCENT (warm companion)
   * ------------------------- */
  --color-amber-accent-50:  #fffbeb;
  --color-amber-accent-100: #fef3c7;
  --color-amber-accent-200: #fde68a;
  --color-amber-accent-300: #fcd34d;
  --color-amber-accent-400: #fbbf24;
  --color-amber-accent-500: #f59e0b;
  --color-amber-accent-600: #d97706;
  --color-amber-accent-700: #b45309;
  --color-amber-accent-800: #92400e;
  --color-amber-accent-900: #78350f;

  --color-amber-accent: var(--color-amber-accent-500);


  /* -------------------------
   * VIOLET ACCENT (analogous)
   * ------------------------- */
  --color-violet-accent-50:  #f7f5ff;
  --color-violet-accent-100: #ede9fe;
  --color-violet-accent-200: #ddd6fe;
  --color-violet-accent-300: #c4b5fd;
  --color-violet-accent-400: #a78bfa;
  --color-violet-accent-500: #8b5cf6;
  --color-violet-accent-600: #7c3aed;
  --color-violet-accent-700: #6d28d9;
  --color-violet-accent-800: #5b21b6;
  --color-violet-accent-900: #4c1d95;

  --color-violet-accent: var(--color-violet-accent-500);
}
```
