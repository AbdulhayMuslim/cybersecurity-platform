"use client";

import Chart from "react-apexcharts";

export default function RadialProgress({ value, displayValue, color, label }) {
  const options = {
    chart: { type: "radialBar", sparkline: { enabled: true }, animations: { enabled: true, speed: 700 } },
    colors: [color],
    plotOptions: {
      radialBar: {
        startAngle: 0,
        endAngle: 360,
        hollow: { size: "72%" },
        track: { background: "var(--border)", strokeWidth: "100%", margin: 0 },
        dataLabels: { name: { show: false }, value: { show: true, offsetY: 5, color: "var(--text-primary)", fontFamily: "var(--font-oxanium)", fontSize: "18px", fontWeight: 700, formatter: () => displayValue } },
      },
    },
    stroke: { lineCap: "round" },
    tooltip: { enabled: false },
  };

  return <div className="aspect-square w-4/5 max-w-28 shrink-0 sm:w-full sm:max-w-40" role="img" aria-label={label}><Chart options={options} series={[value]} type="radialBar" width="100%" height="100%" /></div>;
}
