import {
  forwardRef,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { ResponsiveContainer, Tooltip, Legend } from "recharts";
import { cn } from "../lib/cn.js";
export type ChartConfig = Record<string, { label?: ReactNode; color?: string }>;
export function ChartContainer({
  className,
  children,
  ...props
}: ComponentPropsWithoutRef<"div"> & { config?: ChartConfig }) {
  return (
    <div {...props} className={cn("ny-shadcn-chart", className)}>
      <ResponsiveContainer>{children}</ResponsiveContainer>
    </div>
  );
}
export const ChartTooltip = Tooltip;
export const ChartLegend = Legend;
export const ChartTooltipContent = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<"div">
>(function ChartTooltipContent({ className, ...props }, ref) {
  return (
    <div
      ref={ref}
      {...props}
      className={cn("ny-shadcn-chart-tooltip", className)}
    />
  );
});
