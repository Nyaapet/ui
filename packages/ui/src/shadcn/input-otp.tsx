import { OTPInput, OTPInputContext } from "input-otp";
import {
  createContext,
  useContext,
  type ComponentPropsWithoutRef,
} from "react";
import { Minus } from "lucide-react";
import { cn } from "../lib/cn.js";
export function InputOTP({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof OTPInput>) {
  return (
    <OTPInput {...props} className={cn("ny-shadcn-input-otp", className)} />
  );
}
export function InputOTPGroup({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) {
  return (
    <div {...props} className={cn("ny-shadcn-input-otp-group", className)} />
  );
}
export function InputOTPSlot({
  index,
  className,
  ...props
}: ComponentPropsWithoutRef<"div"> & { index: number }) {
  const context = useContext(OTPInputContext);
  const slot = context.slots[index];
  return (
    <div
      {...props}
      className={cn(
        "ny-shadcn-input-otp-slot",
        slot?.isActive && "is-active",
        className,
      )}
    >
      {slot?.char}
      <span className="ny-shadcn-input-otp-caret" />
      {slot?.hasFakeCaret && <span className="ny-shadcn-input-otp-caret" />}
    </div>
  );
}
export function InputOTPSeparator({
  ...props
}: ComponentPropsWithoutRef<"div">) {
  return (
    <div {...props}>
      <Minus aria-hidden="true" />
    </div>
  );
}
