import {
  createContext,
  useState,
  type CSSProperties,
  type ComponentPropsWithoutRef,
} from "react";
import { palette } from "./color.js";

export const ThemeHost = createContext<HTMLDivElement | null>(null);
export interface ThemeProps extends ComponentPropsWithoutRef<"div"> {
  mode?: "light" | "dark" | "system";
  accent?: string;
  radius?: number;
  density?: "compact" | "regular" | "comfortable";
  fontFamily?: string;
}
export function Theme({
  mode,
  accent,
  radius,
  density,
  fontFamily,
  style,
  className = "",
  ...props
}: ThemeProps) {
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const variables = {
    ...(accent && palette(accent)),
    ...(radius != null && { "--ny-radius": Math.max(0, radius) + "px" }),
    ...(fontFamily && { "--ny-font": fontFamily }),
    ...style,
  } as CSSProperties;
  return (
    <ThemeHost.Provider value={host}>
      <div
        {...props}
        ref={setHost}
        className={`ny-theme ${className}`}
        data-mode={mode}
        data-density={density}
        style={variables}
      />
    </ThemeHost.Provider>
  );
}
