import React from "react";
import "./globals.css";
import type { Metadata } from "next";

import { SystemShellComp } from "../src/components/system-shell/system-shell-comp";

export const metadata: Metadata = {
  title: "personal-portfolio",
  description: "Personal portfolio website",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}): JSX.Element {
  return (
    <html lang="en">
      <body>
        <SystemShellComp>{children}</SystemShellComp>
      </body>
    </html>
  );
}
