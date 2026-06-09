/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#06111f",
          900: "#0b1730",
          850: "#10203f",
        },
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(59, 130, 246, 0.25), 0 18px 60px rgba(15, 23, 42, 0.45)",
      },
    },
  },
  plugins: [],
};
