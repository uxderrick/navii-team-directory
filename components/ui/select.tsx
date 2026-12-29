import type { ComponentProps } from "react";
import { ChevronDown } from "lucide-react";

export function Select(props: ComponentProps<"select">) {
  return (
    <span className="select">
      <select {...props} />
      <ChevronDown size={17} aria-hidden="true" />
    </span>
  );
}
