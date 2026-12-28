// The bars come in after Home: the chart library is not waited for, and the
// space is kept so nothing moves when they do.

import { type ComponentProps, lazy, Suspense } from "react";

const DayBars = lazy(() => import("@/components/home/day-bars"));

export function LazyDayBars(props: Readonly<ComponentProps<typeof DayBars>>) {
  return (
    <div
      className="flex-none"
      style={{ width: props.width, height: props.height }}
    >
      <Suspense fallback={null}>
        <DayBars {...props} />
      </Suspense>
    </div>
  );
}
