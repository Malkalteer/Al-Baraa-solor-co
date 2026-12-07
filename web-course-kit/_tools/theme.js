const COURSE = {
  name: "دورة تطوير واجهات الويب: HTML · CSS · JavaScript",
  short: "دورة تطوير واجهات الويب",
  author: "مدرّب الدورة",
};
const THEME = {
  name: "Web Course",
  headFontFace: "Arial",
  bodyFontFace: "Arial",
  colors: {
    dk1: "1A1C33", lt1: "FFFFFF", dk2: "4A4E6B", lt2: "F1F3F9",
    accent1: "E44D26", accent2: "2965F1", accent3: "F0B90B", accent4: "12A37A",
    accent5: "7C3AED", accent6: "1E1E2E", hlink: "2965F1", folHlink: "7C3AED",
  },
};
const MODULES = {
  html: { name: "وحدة HTML", accent: "accent1", icon: "FaHtml5", onAccentScheme: "background1" },
  css: { name: "وحدة CSS", accent: "accent2", icon: "FaCss3Alt", onAccentScheme: "background1" },
  js: { name: "وحدة JavaScript", accent: "accent3", icon: "FaJs", onAccentScheme: "text1" },
  project: { name: "المشروع النهائي", accent: "accent4", icon: "FaRocket", onAccentScheme: "background1" },
};
module.exports = { COURSE, THEME, MODULES };
