import useEmblaCarousel, {
  type UseEmblaCarouselType,
} from "embla-carousel-react";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../lib/cn.js";
import { ShadcnButton } from "../primitives/shadcn-button.js";

type CarouselApi = UseEmblaCarouselType[1];
type CarouselOptions = Parameters<typeof useEmblaCarousel>[0];
type CarouselPlugin = Parameters<typeof useEmblaCarousel>[1];
type CarouselContextValue = {
  api: CarouselApi;
  canScrollPrev: boolean;
  canScrollNext: boolean;
  scrollPrev: () => void;
  scrollNext: () => void;
};
const CarouselContext = createContext<CarouselContextValue | null>(null);
function useCarousel() {
  const context = useContext(CarouselContext);
  if (!context)
    throw new Error("Carousel components must be inside <Carousel>");
  return context;
}
export function Carousel({
  opts,
  plugins,
  orientation = "horizontal",
  className,
  children,
}: {
  opts?: CarouselOptions;
  plugins?: CarouselPlugin;
  orientation?: "horizontal" | "vertical";
  className?: string;
  children?: ReactNode;
}) {
  const [emblaRef, api] = useEmblaCarousel(
    { ...opts, axis: orientation === "horizontal" ? "x" : "y" },
    plugins,
  );
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  useEffect(() => {
    if (!api) return;
    const update = () => {
      setCanScrollPrev(api.canScrollPrev());
      setCanScrollNext(api.canScrollNext());
    };
    update();
    api.on("select", update).on("reInit", update);
    return () => {
      api.off("select", update).off("reInit", update);
    };
  }, [api]);
  return (
    <CarouselContext.Provider
      value={{
        api,
        canScrollPrev,
        canScrollNext,
        scrollPrev: () => api?.scrollPrev(),
        scrollNext: () => api?.scrollNext(),
      }}
    >
      <div
        role="region"
        aria-roledescription="carousel"
        className={cn("ny-shadcn-carousel", className)}
        data-orientation={orientation}
      >
        <div ref={emblaRef} className="ny-shadcn-carousel-viewport">
          {children}
        </div>
      </div>
    </CarouselContext.Provider>
  );
}
export function CarouselContent({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) {
  return (
    <div {...props} className={cn("ny-shadcn-carousel-content", className)} />
  );
}
export function CarouselItem({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) {
  return (
    <div
      {...props}
      className={cn("ny-shadcn-carousel-item", className)}
      role="group"
      aria-roledescription="slide"
    />
  );
}
export function CarouselPrevious(
  props: ComponentPropsWithoutRef<typeof ShadcnButton>,
) {
  const { canScrollPrev, scrollPrev } = useCarousel();
  return (
    <ShadcnButton
      {...props}
      aria-label={props["aria-label"] ?? "Previous slide"}
      disabled={!canScrollPrev || props.disabled}
      onClick={scrollPrev}
    >
      <ChevronLeft aria-hidden="true" />
    </ShadcnButton>
  );
}
export function CarouselNext(
  props: ComponentPropsWithoutRef<typeof ShadcnButton>,
) {
  const { canScrollNext, scrollNext } = useCarousel();
  return (
    <ShadcnButton
      {...props}
      aria-label={props["aria-label"] ?? "Next slide"}
      disabled={!canScrollNext || props.disabled}
      onClick={scrollNext}
    >
      <ChevronRight aria-hidden="true" />
    </ShadcnButton>
  );
}
