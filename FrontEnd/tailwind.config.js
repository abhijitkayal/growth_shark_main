// export default {
//   content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
//   theme: { extend: {} },
//   plugins: [
//     require("@tailwindcss/typography"),  // ← add this
//   ],
// };
// tailwind.config.js
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: { extend: {} },
  plugins: [require("@tailwindcss/typography")],
  corePlugins: {
    // This does NOT help with ck — use CSS approach above instead
  },
}