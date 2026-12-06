/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: { extend: {
    fontFamily: { sans: ["Inter", "ui-sans-serif", "system-ui"] },
    boxShadow: { glow: "0 20px 60px rgba(79,70,229,.15)" }
  }},
  plugins: [],
};
