"use client"
import { ThemeProvider as NextThemesProvider, type ThemeProviderProps } from "next-themes"

/**
 * Theme provider component for dark/light mode support
 */
export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return (
    <NextThemesProvider {...props} enableSystem={false}>
      {" "}
      {/* Set enableSystem to false to force defaultTheme */}
      {children}
    </NextThemesProvider>
  )
}
