import React from 'react'
import Chart from 'react-apexcharts'
import { colors } from '../theme'
import { compact, money } from '../lib/format'

const fontFamily = 'Poppins, sans-serif'

const baseChart = {
  background: 'transparent',
  toolbar: { show: false },
  fontFamily,
  foreColor: 'rgba(255,255,255,0.6)',
  animations: { enabled: true, speed: 450 },
  zoom: { enabled: false },
}

const axisLabelStyle = {
  colors: 'rgba(255,255,255,0.5)',
  fontSize: '11px',
  fontFamily,
}

const flatAxis = {
  axisBorder: { show: false },
  axisTicks: { show: false },
  labels: { style: axisLabelStyle },
}

const legendStyle = {
  labels: { colors: 'rgba(255,255,255,0.65)' },
  markers: { size: 6, strokeWidth: 0, radius: 6 },
  itemMargin: { horizontal: 10 },
}

const darkTooltip = { theme: 'dark' }

export function TrendChart({ years }) {
  const categories = years.map((entry) => entry.year)

  return (
    <Chart
      type="area"
      height={330}
      series={[
        { name: 'Visitor arrivals', data: years.map((entry) => Math.round(entry.arrivals)) },
        { name: 'Visitor departures', data: years.map((entry) => Math.round(entry.departures)) },
      ]}
      options={{
        chart: { ...baseChart, type: 'area' },
        colors: ['#21D4FD', '#7928CA'],
        stroke: { curve: 'smooth', width: 3 },
        fill: {
          type: 'gradient',
          gradient: { shadeIntensity: 1, opacityFrom: 0.4, opacityTo: 0.02, stops: [0, 92] },
        },
        grid: {
          borderColor: 'rgba(255,255,255,0.08)',
          strokeDashArray: 4,
          xaxis: { lines: { show: false } },
          padding: { left: 4, right: 12 },
        },
        xaxis: { categories, ...flatAxis },
        yaxis: {
          labels: { ...axisLabelStyle, formatter: (value) => compact(value) },
        },
        dataLabels: { enabled: false },
        legend: { position: 'top', horizontalAlign: 'right', ...legendStyle },
        tooltip: {
          ...darkTooltip,
          y: { formatter: (value) => compact(value) },
        },
      }}
    />
  )
}

export function HorizontalBar({
  items,
  valueFormatter = compact,
  gradientFrom = '#7928CA',
  gradientTo = '#FF0080',
  height,
  label = 'Value',
}) {
  if (!items.length) {
    return (
      <EmptyState />
    )
  }

  return (
    <Chart
      type="bar"
      height={height || Math.max(260, items.length * 30 + 90)}
      series={[{ name: label, data: items.map((item) => Math.round(item.value)) }]}
      options={{
        chart: { ...baseChart, type: 'bar' },
        plotOptions: {
          bar: {
            horizontal: true,
            borderRadius: 6,
            borderRadiusApplication: 'end',
            barHeight: '55%',
          },
        },
        colors: [gradientFrom],
        fill: {
          type: 'gradient',
          gradient: {
            shade: 'dark',
            type: 'horizontal',
            shadeIntensity: 0.4,
            gradientToColors: [gradientTo],
            stops: [0, 100],
          },
        },
        stroke: { width: 0 },
        dataLabels: {
          enabled: true,
          formatter: (value) => valueFormatter(value),
          style: { fontSize: '10.5px', fontWeight: 600, colors: ['rgba(255,255,255,0.85)'] },
          offsetX: 4,
          textAnchor: 'start',
        },
        grid: {
          borderColor: 'rgba(255,255,255,0.07)',
          strokeDashArray: 4,
          yaxis: { lines: { show: false } },
          padding: { left: 4, right: 18 },
        },
        xaxis: {
          categories: items.map((item) => item.name),
          labels: { ...axisLabelStyle, formatter: (value) => valueFormatter(value) },
          axisBorder: { show: false },
          axisTicks: { show: false },
        },
        yaxis: {
          labels: {
            style: { ...axisLabelStyle, fontSize: '11.5px' },
            maxWidth: 150,
          },
        },
        tooltip: { ...darkTooltip, y: { formatter: (value) => valueFormatter(value) } },
      }}
    />
  )
}

export function SeasonalityChart({ values, peakIndex, height = 320 }) {
  const palette = values.map((_, index) =>
    index === peakIndex ? '#FF0080' : 'rgba(33, 212, 253, 0.55)',
  )

  return (
    <Chart
      type="bar"
      height={height}
      series={[{ name: 'Estimated arrivals', data: values.map((value) => Math.round(value || 0)) }]}
      options={{
        chart: { ...baseChart, type: 'bar' },
        plotOptions: {
          bar: {
            distributed: true,
            borderRadius: 6,
            columnWidth: '52%',
          },
        },
        colors: palette,
        fill: { type: 'solid', opacity: 1 },
        stroke: { width: 0 },
        dataLabels: { enabled: false },
        grid: {
          borderColor: 'rgba(255,255,255,0.07)',
          strokeDashArray: 4,
          xaxis: { lines: { show: false } },
          padding: { left: 6, right: 6 },
        },
        xaxis: {
          categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
          labels: axisLabelStyle,
          axisBorder: { show: false },
          axisTicks: { show: false },
        },
        yaxis: { labels: { ...axisLabelStyle, formatter: (value) => compact(value) } },
        legend: { show: false },
        tooltip: {
          ...darkTooltip,
          y: { formatter: (value) => compact(value) },
        },
      }}
    />
  )
}

export function GrowthChart({ items, height }) {
  const sorted = [...items].sort((a, b) => a.value - b.value)
  const palette = sorted.map((item) =>
    item.value >= 0 ? 'rgba(23, 173, 55, 0.85)' : 'rgba(245, 57, 57, 0.85)',
  )

  return (
    <Chart
      type="bar"
      height={height || Math.max(260, sorted.length * 30 + 90)}
      series={[{ name: 'Average annual change', data: sorted.map((item) => Number(item.value.toFixed(2))) }]}
      options={{
        chart: { ...baseChart, type: 'bar' },
        plotOptions: {
          bar: { horizontal: true, borderRadius: 6, barHeight: '55%', distributed: true },
        },
        colors: palette,
        stroke: { width: 0 },
        dataLabels: {
          enabled: true,
          formatter: (value) => `${value > 0 ? '+' : ''}${value.toFixed(1)}%`,
          style: { fontSize: '10px', fontWeight: 600, colors: ['#fff'] },
          offsetX: 4,
          textAnchor: 'start',
        },
        grid: {
          borderColor: 'rgba(255,255,255,0.07)',
          strokeDashArray: 4,
          yaxis: { lines: { show: false } },
          padding: { left: 4, right: 22 },
        },
        xaxis: {
          categories: sorted.map((item) => item.name),
          labels: { ...axisLabelStyle, formatter: (value) => `${value.toFixed(0)}%` },
          axisBorder: { show: false },
          axisTicks: { show: false },
        },
        yaxis: { labels: { style: { ...axisLabelStyle, fontSize: '11.5px' }, maxWidth: 140 } },
        legend: { show: false },
        tooltip: { ...darkTooltip, y: { formatter: (value) => `${value.toFixed(1)}%` } },
      }}
    />
  )
}

export function BubbleChart({ items }) {
  const data = items.map((item) => ({
    x: Number(item.exportsAvg.toFixed(2)),
    y: Number((item.unemploymentAvg || 0).toFixed(2)),
    z: Math.max(item.gdpAvg || 1, 1),
    name: item.name,
  }))

  return (
    <Chart
      type="bubble"
      height={380}
      series={[{ name: 'Countries', data }]}
      options={{
        chart: { ...baseChart, type: 'bubble' },
        colors: ['#21D4FD'],
        fill: { opacity: 0.55 },
        stroke: { width: 1, colors: ['rgba(255,255,255,0.35)'] },
        markers: { size: 4 },
        grid: {
          borderColor: 'rgba(255,255,255,0.07)',
          strokeDashArray: 4,
          padding: { left: 8, right: 12 },
        },
        xaxis: {
          tickAmount: 6,
          labels: { ...axisLabelStyle, formatter: (value) => `${Number(value).toFixed(0)}%` },
          axisBorder: { show: false },
          axisTicks: { show: false },
          title: {
            text: 'Tourism exports (% of total exports)',
            style: { color: 'rgba(255,255,255,0.45)', fontSize: '11px', fontWeight: 500 },
          },
        },
        yaxis: {
          labels: { ...axisLabelStyle, formatter: (value) => `${Number(value).toFixed(0)}%` },
          title: {
            text: 'Unemployment (%)',
            style: { color: 'rgba(255,255,255,0.45)', fontSize: '11px', fontWeight: 500 },
          },
        },
        dataLabels: { enabled: false },
        tooltip: {
          theme: 'dark',
          custom: ({ dataPointIndex, w }) => {
            const point = w.globals.initialSeries[0].data[dataPointIndex]
            return `<div style="padding:10px 14px;font-family:Poppins;font-size:12px">
              <div style="font-weight:600;margin-bottom:4px">${point.name}</div>
              <div>Tourism exports: ${point.x.toFixed(1)}%</div>
              <div>Unemployment: ${point.y.toFixed(1)}%</div>
              <div>GDP: ${money(point.z)}</div>
            </div>`
          },
        },
      }}
    />
  )
}

export function EmptyState({ message = 'No data matches these filters. Widen the year range or add destinations.' }) {
  return (
    <div
      style={{
        height: 260,
        display: 'grid',
        placeItems: 'center',
        color: colors.textDim,
        fontSize: 13,
        fontFamily,
        textAlign: 'center',
        padding: 24,
      }}
    >
      {message}
    </div>
  )
}

