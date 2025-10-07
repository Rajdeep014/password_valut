import "../styles/globals.css";
import type { Metadata } from "next";
import React from "react";
import Nav from "@/components/Nav";

export const metadata: Metadata = {
  title: "Password Vault",
  description: "Fast, simple, privacy-first vault",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="container">
          <header className="appHeader" style={{ gap: 12 }}>
            <h1>Password Vault</h1>
            <Nav />
          </header>
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}

