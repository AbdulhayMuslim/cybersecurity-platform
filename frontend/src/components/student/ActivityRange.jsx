"use client";

import { useState } from "react";
import { WeeklyActivityChart } from "./AnalyticsCharts";

const ranges = ["Today", "This week", "This month"];

export default function ActivityRange() {
  const [range, setRange] = useState("This week");
  const activeIndex = ranges.indexOf(range);
  return <><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"><h2 className="font-display text-lg font-bold sm:text-xl">Your study activity</h2><div className="relative grid w-full grid-cols-3 rounded-2xl bg-brand-secondary/10 p-1 sm:w-auto sm:min-w-[18rem] sm:rounded-full"><span className="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-xl bg-brand-secondary shadow-sm transition-transform duration-300 ease-out sm:rounded-full" style={{ transform: `translateX(${activeIndex * 100}%)` }} />{ranges.map((item) => <button key={item} type="button" onClick={() => setRange(item)} className={`relative z-10 min-h-9 whitespace-nowrap rounded-xl px-1 text-center text-[11px] font-bold transition-colors duration-300 sm:rounded-full sm:px-3 sm:text-xs ${range === item ? "text-white" : "text-brand-secondary hover:text-foreground"}`}>{item}</button>)}</div></div><div className="-mx-2 mt-2 min-w-0 sm:mx-0"><WeeklyActivityChart range={range} /></div></>;
}
