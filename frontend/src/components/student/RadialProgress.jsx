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
        dataLabels: { name: { show: false }, value: { show: true, offsetY: 5, color: "var(--text-primary)", fontFamily: "var(--font-oxanium)", fontSize: "20px", fontWeight: 700, formatter: () => displayValue } },
      },
    },
    stroke: { lineCap: "round" },
    tooltip: { enabled: false },
  };

  return <div className="shrink-0" role="img" aria-label={label}><Chart options={options} series={[value]} type="radialBar" width={160} height={160} /></div>;
}
