"use client";

import { useState } from "react";
import { WeeklyActivityChart } from "./AnalyticsCharts";

const ranges = ["Today", "This week", "This month"];

export default function ActivityRange() {
  const [range, setRange] = useState("This week");
  const activeIndex = ranges.indexOf(range);
  return <><div className="flex items-center justify-between gap-4"><h2 className="font-display text-xl font-bold">Your study activity</h2><div className="relative grid min-w-[18rem] grid-cols-3 rounded-full bg-brand-secondary/10 p-1"><span className="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-full bg-brand-secondary shadow-sm transition-transform duration-300 ease-out" style={{ transform: `translateX(${activeIndex * 100}%)` }} />{ranges.map((item) => <button key={item} type="button" onClick={() => setRange(item)} className={`relative z-10 whitespace-nowrap rounded-full px-3 py-1.5 text-center text-xs font-bold transition-colors duration-300 ${range === item ? "text-white" : "text-brand-secondary hover:text-foreground"}`}>{item}</button>)}</div></div><WeeklyActivityChart range={range} /></>;
}
