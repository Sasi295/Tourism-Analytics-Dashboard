import React from 'react'
import Chart from 'react-apexcharts'
import { accents, colors } from '../theme'
import { compact, money } from '../lib/format'

const fontFamily = 'Inter, "Segoe UI", sans-serif'
const axisColor = colors.textDim
const gridColor = colors.rule

const baseChart = {
  background: 'transparent',
  toolbar: { show: false },
  fontFamily,
  foreColor: axisColor,
  animations: { enabled: true, speed: 300 },
  zoom: { enabled: false },
}

const axisLabelStyle = {
  colors: axisColor,
  fontSize: '11px',
  fontFamily,
}

const flatAxis = {
  axisBorder: { show: true, color: colors.border },
  axisTicks: { show: false },
  labels: { style: axisLabelStyle },
}

const legendStyle = {
  labels: { colors: colors.textMuted },
  markers: { size: 6, strokeWidth: 0, radius: 3 },
  itemMargin: { horizontal: 10 },
}

const tooltipStyle = { theme: 'light' }

export function TrendChart({ years }) {
  const categories = years.map((entry) => entry.year)

  return (
    <Chart
      type="area"
      height={310}
      series={[
        { name: 'Visitor arrivals', data: years.map((entry) => Math.round(entry.arrivals)) },
        { name: 'Visitor departures', data: years.map((entry) => Math.round(entry.departures)) },
      ]}
      options={{
        chart: { ...baseChart, type: 'area' },
        colors: [accents.ink, accents.sky],
        stroke: { curve: 'straight', width: 2 },
        fill: { type: 'solid', opacity: 0.06 },
        grid: {
          borderColor: gridColor,
          strokeDashArray: 0,
          xaxis: { lines: { show: false } },
          yaxis: { lines: { show: true } },
          padding: { left: 4, right: 12 },
        },
        xaxis: { categories, ...flatAxis },
        yaxis: { labels: { ...axisLabelStyle, formatter: (value) => compact(value) } },
        dataLabels: { enabled: false },
        legend: { position: 'top', horizontalAlign: 'right', ...legendStyle },
        tooltip: { ...tooltipStyle, y: { formatter: (value) => compact(value) } },
      }}
    />
  )
}

export function HorizontalBar({ items, valueFormatter = compact, color = accents.sky, height, label = 'Value' }) {
  if (!items.length) {
    return <EmptyState />
  }

  return (
    <Chart
      type="bar"
      height={height || Math.max(260, items.length * 28 + 80)}
      series={[{ name: label, data: items.map((item) => Math.round(item.value)) }]}
      options={{
        chart: { ...baseChart, type: 'bar' },
        plotOptions: {
          bar: { horizontal: true, borderRadius: 2, borderRadiusApplication: 'end', barHeight: '52%' },
        },
        colors: [color],
        stroke: { width: 0 },
        dataLabels: {
          enabled: true,
          formatter: (value) => valueFormatter(value),
          style: { fontSize: '10.5px', fontWeight: 500, colors: [colors.textMuted] },
          offsetX: 4,
          textAnchor: 'start',
        },
        grid: {
          borderColor: gridColor,
          strokeDashArray: 0,
          yaxis: { lines: { show: false } },
          padding: { left: 4, right: 18 },
        },
        xaxis: {
          categories: items.map((item) => item.name),
          labels: { ...axisLabelStyle, formatter: (value) => valueFormatter(value) },
          axisBorder: { show: true, color: colors.border },
          axisTicks: { show: false },
        },
        yaxis: {
          labels: { style: { ...axisLabelStyle, fontSize: '11.5px' }, maxWidth: 150 },
        },
        tooltip: { ...tooltipStyle, y: { formatter: (value) => valueFormatter(value) } },
      }}
    />
  )
}

export function SeasonalityChart({ values, peakIndex, height = 300 }) {
  const palette = values.map((_, index) => (index === peakIndex ? accents.primary : '#BAE6FD'))

  return (
    <Chart
      type="bar"
      height={height}
      series={[{ name: 'Estimated arrivals', data: values.map((value) => Math.round(value || 0)) }]}
      options={{
        chart: { ...baseChart, type: 'bar' },
        plotOptions: { bar: { distributed: true, borderRadius: 2, columnWidth: '50%' } },
        colors: palette,
        fill: { type: 'solid', opacity: 1 },
        stroke: { width: 0 },
        dataLabels: { enabled: false },
        grid: {
          borderColor: gridColor,
          strokeDashArray: 0,
          xaxis: { lines: { show: false } },
          padding: { left: 6, right: 6 },
        },
        xaxis: {
          categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
          labels: axisLabelStyle,
          axisBorder: { show: true, color: colors.border },
          axisTicks: { show: false },
        },
        yaxis: { labels: { ...axisLabelStyle, formatter: (value) => compact(value) } },
        legend: { show: false },
        tooltip: { ...tooltipStyle, y: { formatter: (value) => compact(value) } },
      }}
    />
  )
}

export function GrowthChart({ items, height }) {
  const sorted = [...items].sort((a, b) => a.value - b.value)
  const palette = sorted.map((item) => (item.value >= 0 ? accents.success : colors.red))

  return (
    <Chart
      type="bar"
      height={height || Math.max(260, sorted.length * 28 + 80)}
      series={[
        { name: 'Average annual change', data: sorted.map((item) => Number(item.value.toFixed(2))) },
      ]}
      options={{
        chart: { ...baseChart, type: 'bar' },
        plotOptions: { bar: { horizontal: true, borderRadius: 2, barHeight: '52%', distributed: true } },
        colors: palette,
        stroke: { width: 0 },
        dataLabels: {
          enabled: true,
          formatter: (value) => `${value > 0 ? '+' : ''}${value.toFixed(1)}%`,
          style: { fontSize: '10px', fontWeight: 500, colors: [colors.textMuted] },
          offsetX: 4,
          textAnchor: 'start',
        },
        grid: {
          borderColor: gridColor,
          strokeDashArray: 0,
          yaxis: { lines: { show: false } },
          padding: { left: 4, right: 22 },
        },
        xaxis: {
          categories: sorted.map((item) => item.name),
          labels: { ...axisLabelStyle, formatter: (value) => `${value.toFixed(0)}%` },
          axisBorder: { show: true, color: colors.border },
          axisTicks: { show: false },
        },
        yaxis: { labels: { style: { ...axisLabelStyle, fontSize: '11.5px' }, maxWidth: 140 } },
        legend: { show: false },
        tooltip: { ...tooltipStyle, y: { formatter: (value) => `${value.toFixed(1)}%` } },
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
      height={350}
      series={[{ name: 'Countries', data }]}
      options={{
        chart: { ...baseChart, type: 'bubble' },
        colors: [accents.sky],
        fill: { opacity: 0.45 },
        stroke: { width: 1, colors: ['#FFFFFF'] },
        markers: { size: 3 },
        grid: {
          borderColor: gridColor,
          strokeDashArray: 0,
          padding: { left: 8, right: 12 },
        },
        xaxis: {
          tickAmount: 6,
          labels: { ...axisLabelStyle, formatter: (value) => `${Number(value).toFixed(0)}%` },
          axisBorder: { show: true, color: colors.border },
          axisTicks: { show: false },
          title: {
            text: 'Tourism exports (% of total exports)',
            style: { color: axisColor, fontSize: '11px', fontWeight: 500 },
          },
        },
        yaxis: {
          labels: { ...axisLabelStyle, formatter: (value) => `${Number(value).toFixed(0)}%` },
          title: { text: 'Unemployment (%)', style: { color: axisColor, fontSize: '11px', fontWeight: 500 } },
        },
        dataLabels: { enabled: false },
        tooltip: {
          theme: 'light',
          custom: ({ dataPointIndex, w }) => {
            const point = w.globals.initialSeries[0].data[dataPointIndex]
            return `<div style="padding:8px 12px;font-family:Inter;font-size:12px;color:#111110">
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

export function EmptyState({
  message = 'No data matches these filters. Widen the year range or add destinations.',
}) {
  return (
    <div
      style={{
        height: 240,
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
