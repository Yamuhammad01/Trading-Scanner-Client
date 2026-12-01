import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CandlestickSeries,
  ColorType,
  createChart,
  LineSeries,
  type IChartApi,
  type UTCTimestamp,
} from 'lightweight-charts'
import { Eye, EyeOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/input'
import type { CandleDto, RegressionBoundaryPointDto } from '@/types/scanner'

interface CandlestickChartProps {
  symbol: string
  timeframe: string
  candles: CandleDto[]
  boundaries: RegressionBoundaryPointDto[]
  isLoading: boolean
  error: Error | null
}

function toUtcTimestamp(iso: string): UTCTimestamp {
  return Math.floor(new Date(iso).getTime() / 1000) as UTCTimestamp
}

export function CandlestickChart({
  symbol,
  timeframe,
  candles,
  boundaries,
  isLoading,
  error,
}: CandlestickChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const [showBoundaries, setShowBoundaries] = useState(true)

  const sortedCandles = useMemo(() => {
    const map = new Map<number, CandleDto>()
    for (const c of candles) {
      const ts = toUtcTimestamp(c.startTime)
      map.set(ts, c)
    }
    return Array.from(map.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([time, c]) => ({
        time: time as UTCTimestamp,
        open: c.open,
        high: c.high,
        low: c.low,
        close: c.close,
      }))
  }, [candles])

  const sortedBoundaries = useMemo(() => {
    const map = new Map<number, RegressionBoundaryPointDto>()
    for (const b of boundaries) {
      const ts = toUtcTimestamp(b.time)
      map.set(ts, b)
    }
    const entries = Array.from(map.entries()).sort((a, b) => a[0] - b[0])
    return {
      upper: entries.map(([time, b]) => ({
        time: time as UTCTimestamp,
        value: b.upperBoundaryPrice,
      })),
      lower: entries.map(([time, b]) => ({
        time: time as UTCTimestamp,
        value: b.lowerBoundaryPrice,
      })),
    }
  }, [boundaries])

  useEffect(() => {
    const container = containerRef.current
    if (!container || sortedCandles.length === 0) return

    const chart = createChart(container, {
      layout: {
        background: { type: ColorType.Solid, color: '#0b0e14' },
        textColor: '#9ca3af',
        fontFamily: 'JetBrains Mono, monospace',
        fontSize: 11,
      },
      grid: {
        vertLines: { color: '#161b26' },
        horzLines: { color: '#161b26' },
      },
      crosshair: {
        vertLine: { color: '#3b475e', labelBackgroundColor: '#1e2532' },
        horzLine: { color: '#3b475e', labelBackgroundColor: '#1e2532' },
      },
      rightPriceScale: {
        borderColor: '#1e2532',
      },
      timeScale: {
        borderColor: '#1e2532',
        timeVisible: true,
        secondsVisible: false,
      },
      height: 430,
      width: container.clientWidth,
    })

    chartRef.current = chart

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#10b981',
      downColor: '#f43f5e',
      borderUpColor: '#10b981',
      borderDownColor: '#f43f5e',
      wickUpColor: '#10b981',
      wickDownColor: '#f43f5e',
    })
    candleSeries.setData(sortedCandles)

    if (showBoundaries && sortedBoundaries.upper.length > 0) {
      const upperSeries = chart.addSeries(LineSeries, {
        color: '#38bdf8',
        lineWidth: 2,
        priceLineVisible: false,
        lastValueVisible: true,
        title: 'Upper Reg',
      })
      upperSeries.setData(sortedBoundaries.upper)

      const lowerSeries = chart.addSeries(LineSeries, {
        color: '#f59e0b',
        lineWidth: 2,
        priceLineVisible: false,
        lastValueVisible: true,
        title: 'Lower Reg',
      })
      lowerSeries.setData(sortedBoundaries.lower)
    }

    chart.timeScale().fitContent()

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (entry && chartRef.current) {
        chartRef.current.applyOptions({ width: Math.floor(entry.contentRect.width) })
      }
    })
    observer.observe(container)

    return () => {
      observer.disconnect()
      chart.remove()
      chartRef.current = null
    }
  }, [sortedCandles, sortedBoundaries, showBoundaries])

  return (
    <Card>
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 py-3">
        <div>
          <CardTitle>
            {symbol} · {timeframe} Closed-Candle Chart
          </CardTitle>
          <CardDescription>
            Historical closed candlesticks
            {sortedBoundaries.upper.length > 0
              ? ` with backend-computed rolling regression channel (${sortedBoundaries.upper.length} points)`
              : ' · regression boundaries appear once >84 closed candles are loaded'}
          </CardDescription>
        </div>

        <div className="flex items-center gap-3">
          {sortedBoundaries.upper.length > 0 ? (
            <>
              <div className="hidden sm:flex items-center gap-3 text-[11px] text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-0.5 w-3 bg-sky-400" /> Upper Boundary
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-0.5 w-3 bg-amber-400" /> Lower Boundary
                </span>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setShowBoundaries((v) => !v)}
              >
                {showBoundaries ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" />
                    Hide Overlay
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" />
                    Show Overlay
                  </>
                )}
              </Button>
            </>
          ) : null}
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {isLoading ? (
          <div className="p-4">
            <Skeleton className="h-[430px] w-full" />
          </div>
        ) : error ? (
          <div className="flex h-[320px] items-center justify-center p-6 text-xs text-rose-400">
            Failed to load candle history: {error.message}
          </div>
        ) : sortedCandles.length === 0 ? (
          <div className="flex h-[320px] items-center justify-center p-6 text-xs text-zinc-500">
            No historical closed candles available for {symbol}.
          </div>
        ) : (
          <div ref={containerRef} className="w-full" />
        )}
      </CardContent>
    </Card>
  )
}
