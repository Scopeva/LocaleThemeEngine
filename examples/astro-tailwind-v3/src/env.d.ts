/// <reference types="astro/client" />

import type { ThemeContext } from "@scopeva/locale-theme";

declare global {
  namespace App {
    interface Locals {
      lang: string;
      theme: ThemeContext;
    }
  }
}

export {};
