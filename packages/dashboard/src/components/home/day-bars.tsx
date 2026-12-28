// A number's days as bars, one blue, today in full: the day's number shows
// on hover and, with the arrow keys, from the keyboard; a screen reader
// reads them all. Drawn with Recharts, the kit's charts.

import { Bar, BarChart, Tooltip, XAxis, YAxis } from "recharts";

export type BarDay = {
  // The day, and its number, as words.
  day: string;
  said: string;
  // None: no bar (a day without a merge has no time to merge).
  value: number | null;
  // Under the bar, when the days are named.
  tick?: string;
};

export default function DayBars({
  days,
  label,
  width,
  height,
  axes = false,
}: Readonly<{
  days: BarDay[];
  label: string;
  width: number | "100%";
  height: number;
  axes?: boolean;
}>) {
  const data = days.map((one, at) => ({
    ...one,
    at,
    fill: "var(--blue)",
    fillOpacity: at === days.length - 1 ? 1 : 0.3,
  }));
  return (
    <>
      <BarChart
        responsive
        style={{ width, height }}
        data={data}
        title={label}
        accessibilityLayer
        barCategoryGap={1}
        // Room for the last day's name, wider than its bar on a phone.
        margin={{ top: 4, right: axes ? 14 : 0, bottom: 0, left: 0 }}
      >
        <XAxis
          dataKey="at"
          hide={!axes}
          tickLine={false}
          interval={0}
          tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
          tickFormatter={(at: number) => days[at]?.tick ?? ""}
        />
        <YAxis
          hide={!axes}
          width={26}
          tickLine={false}
          axisLine={false}
          allowDecimals={false}
          tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
        />
        <Tooltip
          cursor={false}
          isAnimationActive={false}
          allowEscapeViewBox={{ x: false, y: true }}
          content={({ active, payload }) => {
            const day = payload[0]?.payload as BarDay | undefined;
            return active && day ? (
              <span className="rounded-md bg-foreground px-2 py-1 text-xs whitespace-nowrap text-background shadow-md">
                {day.said}
              </span>
            ) : null;
          }}
          wrapperStyle={{ zIndex: 20 }}
        />
        <Bar
          dataKey="value"
          radius={[3, 3, 0, 0]}
          maxBarSize={24}
          minPointSize={(value) => (value === null ? 0 : 2)}
          activeBar={{ fillOpacity: 1 }}
          isAnimationActive={false}
        />
      </BarChart>
      <ul className="sr-only">
        {days.map((one) => (
          <li key={one.day}>{one.said}</li>
        ))}
      </ul>
    </>
  );
}
