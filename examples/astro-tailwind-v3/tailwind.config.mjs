/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{astro,html,js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: { site: "var(--site-font)" },
      fontSize: { "site-title": "var(--site-title)" },
    },
  },
  plugins: [],
};
