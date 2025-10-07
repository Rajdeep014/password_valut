"use client";
import React, { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<string>("dark");

  useEffect(() => {
    const saved = localStorage.getItem("theme") || "dark";
    setTheme(saved);
    document.documentElement.setAttribute("data-theme", saved);
  }, []);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("theme", next);
    document.documentElement.setAttribute("data-theme", next);
  }

  return (
    <button
      className="btn secondary"
      onClick={toggle}
      title="Toggle theme"
      aria-label={theme === "dark" ? "Current: dark. Switch to light" : "Current: light. Switch to dark"}
    >
      {theme === "dark" ? "🌙" : "🌞"}
    </button>
  );
}

