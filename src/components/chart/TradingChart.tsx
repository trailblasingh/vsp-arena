'use client';

import React, { useEffect, useRef } from 'react';
import { createChart, IChartApi, ISeriesApi, SeriesMarker, Time, Logical, CandlestickSeries, LineSeries, createSeriesMarkers } from 'lightweight-charts';
import { useGameStore } from '../../store/gameStore';
import { calculateIchimoku } from '../../utils/ichimoku';

export default function TradingChart() {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candlestickSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const seriesMarkersRef = useRef<any>(null);
  
  // Ichimoku Series Refs
  const tenkanSeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const kijunSeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const senkouASeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const senkouBSeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const hasSetInitialRangeRef = useRef(false);

  const candles = useGameStore((state) => state.candles);
  const activeTrade = useGameStore((state) => state.activeTrade);
  const trades = useGameStore((state) => state.trades);
  const showIchimoku = useGameStore((state) => state.showIchimoku);

  // Initialize Chart
  useEffect(() => {
    if (!chartContainerRef.current) return;

    // Create chart instance
    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { color: '#0A0A0A' },
        textColor: '#A0A0A0',
        fontSize: 11,
        fontFamily: 'JetBrains Mono, system-ui, -apple-system, sans-serif',
      },
      grid: {
        vertLines: { color: '#1A1C20', style: 3 }, // Visible but subtle grid line
        horzLines: { color: '#1A1C20', style: 3 },
      },
      crosshair: {
        mode: 1, // Normal crosshair
        vertLine: {
          color: 'rgba(255, 215, 0, 0.3)', // Gold accent
          width: 1,
          style: 3, // Dashed
        },
        horzLine: {
          color: 'rgba(255, 215, 0, 0.3)',
          width: 1,
          style: 3,
        },
      },
      timeScale: {
        borderColor: '#1F2226',
        timeVisible: true,
        secondsVisible: true,
        barSpacing: 28, // High-visibility thick candles (40-60% larger body size)
        rightOffset: 8, // Room for price action visualization
      },
      rightPriceScale: {
        borderColor: '#1F2226',
        autoScale: true,
      },
    });

    // Add Candlestick Series
    const candlestickSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#08FF8B',      // Crisp TradingView Green
      downColor: '#FF3D71',    // Crisp TradingView Red
      borderUpColor: '#08FF8B',
      borderDownColor: '#FF3D71',
      wickUpColor: '#08FF8B',
      wickDownColor: '#FF3D71',
    });

    candlestickSeriesRef.current = candlestickSeries;
    seriesMarkersRef.current = createSeriesMarkers(candlestickSeries, []);
    chartRef.current = chart;

    // Handle Responsive Resize
    const handleResize = () => {
      if (chartContainerRef.current && chartRef.current) {
        chartRef.current.applyOptions({
          width: chartContainerRef.current.clientWidth,
          height: chartContainerRef.current.clientHeight,
        });
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize(); // Trigger initially

    return () => {
      window.removeEventListener('resize', handleResize);
      try {
        chart.remove();
      } catch (e) {
        console.error('Failed to remove chart:', e);
      }
      chartRef.current = null;
      candlestickSeriesRef.current = null;
      tenkanSeriesRef.current = null;
      kijunSeriesRef.current = null;
      senkouASeriesRef.current = null;
      senkouBSeriesRef.current = null;
      hasSetInitialRangeRef.current = false;
    };
  }, []);

  // Update Candles Data
  useEffect(() => {
    if (!candlestickSeriesRef.current || candles.length === 0) return;

    // Deduplicate and sort candles before rendering and calculations
    const uniqueCandles: typeof candles = [];
    const seenTimes = new Set<number>();
    
    // Sort by timestamp asc
    const sorted = [...candles].sort((a, b) => (a.time as number) - (b.time as number));
    for (const c of sorted) {
      const timeVal = c.time as number;
      if (!seenTimes.has(timeVal)) {
        seenTimes.add(timeVal);
        uniqueCandles.push(c);
      }
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    candlestickSeriesRef.current.setData(uniqueCandles as any);

    // Render Ichimoku Cloud Lines if enabled
    if (showIchimoku) {
      const ichimoku = calculateIchimoku(uniqueCandles);

      // Initialize Ichimoku series if not already created
      if (!tenkanSeriesRef.current && chartRef.current) {
        tenkanSeriesRef.current = chartRef.current.addSeries(LineSeries, {
          color: 'rgba(255, 107, 107, 0.75)', // Red Tenkan-Sen
          lineWidth: 2,
          title: 'Tenkan-Sen',
        });
        kijunSeriesRef.current = chartRef.current.addSeries(LineSeries, {
          color: 'rgba(74, 181, 255, 0.75)', // Blue Kijun-Sen
          lineWidth: 2,
          title: 'Kijun-Sen',
        });
        senkouASeriesRef.current = chartRef.current.addSeries(LineSeries, {
          color: 'rgba(0, 255, 136, 0.35)', // Greenish cloud boundary
          lineWidth: 1,
          title: 'Span A',
        });
        senkouBSeriesRef.current = chartRef.current.addSeries(LineSeries, {
          color: 'rgba(255, 77, 77, 0.35)', // Reddish cloud boundary
          lineWidth: 1,
          title: 'Span B',
        });
      }

      // Update data
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      tenkanSeriesRef.current?.setData(ichimoku.tenkan as any);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      kijunSeriesRef.current?.setData(ichimoku.kijun as any);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      senkouASeriesRef.current?.setData(ichimoku.senkouA as any);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      senkouBSeriesRef.current?.setData(ichimoku.senkouB as any);
    } else {
      // Remove Ichimoku series if toggled off
      if (chartRef.current) {
        if (tenkanSeriesRef.current) {
          try {
            chartRef.current.removeSeries(tenkanSeriesRef.current);
          } catch (e) {
            console.warn('Tenkan-sen series removal skipped:', e);
          }
          tenkanSeriesRef.current = null;
        }
        if (kijunSeriesRef.current) {
          try {
            chartRef.current.removeSeries(kijunSeriesRef.current);
          } catch (e) {
            console.warn('Kijun-sen series removal skipped:', e);
          }
          kijunSeriesRef.current = null;
        }
        if (senkouASeriesRef.current) {
          try {
            chartRef.current.removeSeries(senkouASeriesRef.current);
          } catch (e) {
            console.warn('Senkou Span A series removal skipped:', e);
          }
          senkouASeriesRef.current = null;
        }
        if (senkouBSeriesRef.current) {
          try {
            chartRef.current.removeSeries(senkouBSeriesRef.current);
          } catch (e) {
            console.warn('Senkou Span B series removal skipped:', e);
          }
          senkouBSeriesRef.current = null;
        }
      }
    }

    // Auto zoom and scroll: focus on the most recent 70 candles on initial load
    if (chartRef.current && uniqueCandles.length > 0 && !hasSetInitialRangeRef.current) {
      const timeScale = chartRef.current.timeScale();
      const visibleRange = 70; // Only keep the recent 70 candles visible to dramaticize action
      const totalCandles = uniqueCandles.length;
      
      timeScale.setVisibleLogicalRange({
        from: (totalCandles - visibleRange) as Logical,
        to: (totalCandles + 2) as Logical, // 2 blank spaces padding on the right for price label spacing
      });
      hasSetInitialRangeRef.current = true;
    }
  }, [candles, showIchimoku]);

  // Update Trade Markers
  useEffect(() => {
    if (!candlestickSeriesRef.current || candles.length === 0) return;

    const markers: SeriesMarker<Time>[] = [];

    // Add markers for completed trades
    trades.forEach((trade) => {
      // Filter out markers that are outside our visible/stored history
      const entryTimeValid = candles.some((c) => c.time === trade.entryTime);
      const exitTimeValid = candles.some((c) => c.time === trade.exitTime);

      if (entryTimeValid) {
        markers.push({
          time: trade.entryTime as Time,
          position: trade.type === 'BUY' ? 'belowBar' : 'aboveBar',
          color: trade.type === 'BUY' ? '#00FF88' : '#FF4D4D',
          shape: trade.type === 'BUY' ? 'arrowUp' : 'arrowDown',
          text: `${trade.type} $${trade.amount}`,
        });
      }

      if (exitTimeValid && trade.exitPrice !== undefined) {
        markers.push({
          time: trade.exitTime as Time,
          position: 'inBar',
          color: trade.status === 'WON' ? '#FFD700' : '#808080',
          shape: 'circle',
          text: `Exit $${trade.exitPrice?.toFixed(2)} (${trade.status})`,
        });
      }
    });

    // Add marker for currently active trade
    if (activeTrade) {
      markers.push({
        time: activeTrade.entryTime as Time,
        position: activeTrade.type === 'BUY' ? 'belowBar' : 'aboveBar',
        color: activeTrade.type === 'BUY' ? '#00FF88' : '#FF4D4D',
        shape: activeTrade.type === 'BUY' ? 'arrowUp' : 'arrowDown',
        text: `Active ${activeTrade.type} $${activeTrade.amount}`,
      });
    }

    // Sort markers by time
    markers.sort((a, b) => (a.time as number) - (b.time as number));

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    seriesMarkersRef.current?.setMarkers(markers as any);
  }, [trades, activeTrade, candles]);

  return (
    <div className="relative w-full h-full bg-[#0A0A0A] border-x border-[#1e2229] overflow-hidden">
      {/* Ticker overlay inside chart */}
      <div className="absolute top-3 left-4 z-10 bg-[#0a0b0d]/80 backdrop-blur-md border border-[#1e2229] px-2 py-1 rounded text-[10px] font-mono text-[#848e9c]">
        Interval: <span className="text-white">1s</span> | Feed: <span className="text-[#FFD700]">VSP/USD</span>
      </div>

      <div ref={chartContainerRef} className="w-full h-full" />
    </div>
  );
}
