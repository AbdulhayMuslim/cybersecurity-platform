"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";
import { courses } from "@/data/studentLearning";
import { courseProgress, useLearningProgress } from "@/data/learningProgress";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

function useChartTheme() {
  return useSyncExternalStore(
    (onChange) => {
      window.addEventListener("themechange", onChange);
      return () => window.removeEventListener("themechange", onChange);
    },
    () => document.documentElement.classList.contains("dark") ? "dark" : "light",
    () => "light",
  );
}

function sharedOptions(theme) {
  const dark = theme === "dark";
  return {
    chart: {
      background: "transparent",
      fontFamily: "Inter, sans-serif",
      foreColor: dark ? "#d0d3d8" : "#686868",
      toolbar: { show: false },
      animations: { enabled: true, speed: 450 },
    },
    theme: { mode: theme },
    colors: ["#0091DE", "#6EB102", "#8B5CF6", "#F59E0B", "#EF4444"],
    grid: { borderColor: dark ? "#50555e" : "#e7e3dc", strokeDashArray: 4 },
    tooltip: { theme },
    dataLabels: { style: { fontFamily: "Inter, sans-serif" } },
  };
}

export function MasteryRadarChart() {
  const theme = useChartTheme();
  const progress = useLearningProgress();
  const options = {
    ...sharedOptions(theme),
    chart: { ...sharedOptions(theme).chart, type: "radar" },
    colors: ["#6EB102"],
    xaxis: { categories: ["Account safety", "Phishing", "Safe browsing", "Privacy", "Incident"], labels: { style: { fontSize: "12px", fontWeight: 600 } } },
    yaxis: { show: false, min: 0, max: 100, tickAmount: 5 },
    stroke: { width: 2 },
    fill: { opacity: .22 },
    markers: { size: 4, colors: ["#6EB102"], strokeColors: theme === "dark" ? "#343840" : "#ffffff", strokeWidth: 2 },
    plotOptions: { radar: { size: 68, polygons: { strokeColors: theme === "dark" ? "#50555e" : "#dedbd4", connectorColors: theme === "dark" ? "#50555e" : "#dedbd4", fill: { colors: ["transparent"] } } } },
    dataLabels: { enabled: false },
    tooltip: { theme, y: { formatter: (value) => `${value}% complete` } },
  };
  return <Chart key={theme} options={options} series={[{ name: "Completion", data: courses.map((course) => courseProgress(course, progress)) }]} type="radar" height={260} />;
}

export function LearningHealthChart({ values }) {
  const theme = useChartTheme();
  const metrics = [
    { label: "Lessons complete", color: "#F38022" },
    { label: "Quiz average", color: "#8B5CF6" },
    { label: "Courses started", color: "#78ADFF" },
    { label: "Courses complete", color: "#F59E0B" },
  ];
  const options = {
    ...sharedOptions(theme),
    chart: { ...sharedOptions(theme).chart, type: "radialBar" },
    labels: metrics.map((metric) => metric.label),
    colors: metrics.map((metric) => metric.color),
    plotOptions: {
      radialBar: {
        startAngle: -125,
        endAngle: 125,
        hollow: { size: "44%", background: "transparent" },
        track: { background: theme === "dark" ? "#494e57" : "#ebe8e2", strokeWidth: "100%", margin: 9 },
        dataLabels: { name: { fontSize: "12px", fontWeight: 600, offsetY: -5 }, value: { fontSize: "20px", fontWeight: 700, offsetY: 5, formatter: (value) => `${Math.round(value)}%` }, total: { show: false } },
      },
    },
    legend: { show: false },
    stroke: { lineCap: "round" },
  };
  return <div>
    <Chart key={theme} options={options} series={values} type="radialBar" height={270} />
    <ul className="space-y-3 border-t border-border pt-4">
      {metrics.map((metric, index) => <li key={metric.label} className="grid grid-cols-[minmax(0,1fr)_3.5rem] items-center gap-x-4 gap-y-1.5">
        <span className="text-sm font-medium text-muted">{metric.label}</span>
        <strong className="text-right font-display text-sm tabular-nums">{values[index]}%</strong>
        <span className="col-span-2 h-1.5 overflow-hidden rounded-full bg-foreground/10" aria-hidden="true"><span className="block h-full rounded-full" style={{ width: `${values[index]}%`, backgroundColor: metric.color }} /></span>
      </li>)}
    </ul>
  </div>;
}
