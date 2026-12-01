"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";
import { courses, weeklyActivity } from "@/data/studentLearning";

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

export function WeeklyActivityChart({ range = "This week" }) {
  const theme = useChartTheme();
  const chartData = range === "Today" ? { labels: ["8 AM", "9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM", "3 PM"], values: [4, 8, 12, 7, 18, 28, 20, 24] } : range === "This month" ? { labels: ["Jun 1", "Jun 5", "Jun 9", "Jun 13", "Jun 17", "Jun 21", "Jun 25", "Jun 29"], values: [42, 68, 55, 82, 74, 96, 104, 128] } : { labels: ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"], values: [0, 0, 18, 32, 12, 45, 25] };
  const options = {
    ...sharedOptions(theme),
    chart: { ...sharedOptions(theme).chart, type: "area", sparkline: { enabled: false } },
    colors: ["#0091DE"],
    stroke: { curve: "smooth", width: 3 },
    fill: { type: "gradient", gradient: { shadeIntensity: 1, opacityFrom: .42, opacityTo: .04, stops: [0, 92, 100] } },
    markers: { size: 4, strokeWidth: 3, strokeColors: theme === "dark" ? "#343840" : "#ffffff", hover: { size: 6 } },
    xaxis: { categories: chartData.labels, axisBorder: { show: false }, axisTicks: { show: false } },
    yaxis: { min: 0, max: range === "This month" ? 150 : range === "Today" ? 40 : 50, tickAmount: 5, labels: { formatter: (value) => `${Math.round(value)}m` } },
    dataLabels: { enabled: false },
    tooltip: { theme, y: { formatter: (value) => `${value} minutes` } },
  };
  return <Chart key={`${theme}-${range}`} options={options} series={[{ name: "Learning time", data: chartData.values }]} type="area" height={280} />;
}

export function MasteryRadarChart() {
  const theme = useChartTheme();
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
    tooltip: { theme, y: { formatter: (value) => `${value}% mastery` } },
  };
  return <Chart key={theme} options={options} series={[{ name: "Mastery", data: courses.map((course) => course.mastery) }]} type="radar" height={260} />;
}

export function LearningHealthChart() {
  const theme = useChartTheme();
  const options = {
    ...sharedOptions(theme),
    chart: { ...sharedOptions(theme).chart, type: "radialBar" },
    labels: ["Completion", "Quiz score", "Mastery", "Consistency"],
    colors: ["#F38022", "#8B5CF6", "#78ADFF", "#F59E0B"],
    plotOptions: {
      radialBar: {
        startAngle: -125,
        endAngle: 125,
        hollow: { size: "44%", background: "transparent" },
        track: { background: theme === "dark" ? "#494e57" : "#ebe8e2", strokeWidth: "100%", margin: 9 },
        dataLabels: { name: { fontSize: "12px", fontWeight: 600, offsetY: -5 }, value: { fontSize: "20px", fontWeight: 700, offsetY: 5, formatter: (value) => `${Math.round(value)}%` }, total: { show: true, label: "Learning health", fontSize: "12px", fontWeight: 600, formatter: () => "68%" } },
      },
    },
    legend: { show: true, position: "bottom", fontSize: "13px", markers: { size: 6 } },
    stroke: { lineCap: "round" },
  };
  return <Chart key={theme} options={options} series={[35, 86, 61, 90]} type="radialBar" height={330} />;
}
