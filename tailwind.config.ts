import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        base: "var(--bg-base)",
        surface1: "var(--surface-1)",
        surface2: "var(--surface-2)",
        hairline: "var(--hairline)",
        "hairline-soft": "var(--hairline-soft)",
        fg: {
          primary: "var(--fg-primary)",
          secondary: "var(--fg-secondary)",
          tertiary: "var(--fg-tertiary)",
        },
        accent: "var(--accent)",
        "accent-glow": "var(--accent-glow)",
        info: "var(--info)",
        "info-glow": "var(--info-glow)",
        danger: "var(--danger)",
        "danger-glow": "var(--danger-glow)",
      },
      borderRadius: {
        card: "22px",
        row: "14px",
        button: "12px",
      },
      fontFamily: {
        sans: [
          "-apple-system",
          '"SF Pro Rounded"',
          '"SF Pro Display"',
          "ui-rounded",
          "system-ui",
          "sans-serif",
        ],
      },
    },
  },
};

export default config;
