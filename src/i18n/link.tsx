"use client";

import { useState, type ComponentProps } from "react";
import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

const { Link: BaseLink } = createNavigation(routing);

/**
 * Loads the next page when a visitor shows intent (hover, focus, touch), not
 * when the link scrolls into view: phones save the data for pages never opened.
 */
export function Link(props: ComponentProps<typeof BaseLink>) {
  const [intent, setIntent] = useState(false);
  const arm = () => setIntent(true);
  return <BaseLink {...props} prefetch={intent ? null : false} onMouseEnter={arm} onFocus={arm} onTouchStart={arm} />;
}
