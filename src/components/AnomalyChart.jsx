import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { formatCompactCurrency, formatCurrency, formatNumber } from '../utils/formatters.js';

const NORMAL_RADIUS = 4.6;
const ANOMALY_RADIUS = 7;
const CATEGORY_COLORS = ['#007cff', '#6fbaf7', '#4dabf7', '#1c7ed6', '#74c0fc', '#228be6', '#a5d8ff'];

function matchesFilter(entry, filter) {
  if (filter === 'flagged') {
    return entry.anomaly;
  }

  if (filter === 'normal') {
    return !entry.anomaly;
  }

  return true;
}

export default function AnomalyChart({ results, filter, summary }) {
  const containerRef = useRef(null);
  const svgRef = useRef(null);
  const tooltipRef = useRef(null);
  const scalesRef = useRef({ x: null, y: null });
  const zoomApiRef = useRef(null);
  const clipPathIdRef = useRef(`chart-clip-${Math.random().toString(36).slice(2, 10)}`);
  const [width, setWidth] = useState(0);
  const [zoomPercent, setZoomPercent] = useState(100);
  const [visibleRangeLabel, setVisibleRangeLabel] = useState('');
  const [isZoomed, setIsZoomed] = useState(false);
  const [hiddenCategories, setHiddenCategories] = useState([]);

  const categories = Array.from(new Set(results.map((entry) => entry.category || 'Other')));
  const activeCategories = categories.filter((category) => !hiddenCategories.includes(category));
  const visibleResults = results.filter(
    (entry) => activeCategories.includes(entry.category || 'Other') && matchesFilter(entry, filter),
  );
  const visibleDomainResults = results.filter((entry) => activeCategories.includes(entry.category || 'Other'));
  const colorScale = d3.scaleOrdinal(categories, CATEGORY_COLORS.concat(CATEGORY_COLORS));
  const categoryStats = categories.map((category) => {
    const items = results.filter((entry) => (entry.category || 'Other') === category);
    return {
      category,
      total: items.reduce((sum, entry) => sum + entry.value, 0),
      count: items.length,
      anomalyCount: items.filter((entry) => entry.anomaly).length,
      hidden: hiddenCategories.includes(category),
      color: colorScale(category),
    };
  });
  const visibleCategoryCount = activeCategories.length;

  useEffect(() => {
    if (!containerRef.current) {
      return undefined;
    }

    const observer = new ResizeObserver((entries) => {
      const nextWidth = entries[0]?.contentRect.width ?? 0;
      setWidth(Math.max(320, Math.floor(nextWidth)));
    });

    observer.observe(containerRef.current);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    setHiddenCategories((current) => current.filter((category) => categories.includes(category)));
  }, [results]);

  useEffect(() => {
    const svg = d3.select(svgRef.current);
    const tooltip = d3.select(tooltipRef.current);

    svg.selectAll('*').remove();
    tooltip.style('opacity', 0);
    zoomApiRef.current = null;
    scalesRef.current = { x: null, y: null };
    setZoomPercent(100);
    setVisibleRangeLabel(results.length ? `Txn 1-${results.length}` : '');
    setIsZoomed(false);

    if (!results.length || !width || !activeCategories.length) {
      return undefined;
    }

    const height = 430;
    const margin = { top: 64, right: 34, bottom: 62, left: 88 };
    const plotLeft = margin.left;
    const plotRight = width - margin.right;
    const plotTop = margin.top;
    const plotBottom = height - margin.bottom;
    const plotWidth = plotRight - plotLeft;
    const plotHeight = plotBottom - plotTop;
    const clipPathId = clipPathIdRef.current;
    const xDomain = results.length === 1 ? [1, 2] : [1, results.length];
    const visibleValues = visibleDomainResults.map((entry) => entry.value);
    const localMean = d3.mean(visibleValues) ?? 0;
    const localVariance =
      visibleValues.reduce((sum, value) => sum + (value - localMean) ** 2, 0) / visibleValues.length;
    const localStdDev = Math.sqrt(localVariance);
    const thresholdUpper = localMean + localStdDev * summary.threshold;
    const thresholdLower = localMean - localStdDev * summary.threshold;
    const yValues = [...visibleValues, localMean, thresholdUpper, thresholdLower];
    const minValue = d3.min(yValues) ?? 0;
    const maxValue = d3.max(yValues) ?? 0;
    const yPadding =
      maxValue === minValue ? Math.max(1, Math.abs(maxValue) * 0.15 || 1) : (maxValue - minValue) * 0.16;

    svg.attr('viewBox', `0 0 ${width} ${height}`).attr('preserveAspectRatio', 'xMidYMid meet');

    const defs = svg.append('defs');
    
    // Add glow filter
    const filter = defs.append('filter')
      .attr('id', 'glow')
      .attr('x', '-50%')
      .attr('y', '-50%')
      .attr('width', '200%')
      .attr('height', '200%');
    
    filter.append('feGaussianBlur')
      .attr('stdDeviation', '3')
      .attr('result', 'blur');
    
    filter.append('feComposite')
      .attr('in', 'SourceGraphic')
      .attr('in2', 'blur')
      .attr('operator', 'over');

    defs
      .append('clipPath')
      .attr('id', clipPathId)
      .append('rect')
      .attr('x', plotLeft)
      .attr('y', plotTop)
      .attr('width', plotWidth)
      .attr('height', plotHeight);

    svg
      .append('rect')
      .attr('class', 'plot-backdrop')
      .attr('x', plotLeft)
      .attr('y', plotTop)
      .attr('width', plotWidth)
      .attr('height', plotHeight)
      .attr('rx', 18)
      .attr('ry', 18);

    const xBase = d3.scaleLinear().domain(xDomain).range([plotLeft, plotRight]);
    const yBase = d3
      .scaleLinear()
      .domain([minValue - yPadding, maxValue + yPadding])
      .nice()
      .range([plotBottom, plotTop]);

    const horizontalGridGroup = svg.append('g').attr('clip-path', `url(#${clipPathId})`);
    const verticalGridGroup = svg.append('g').attr('clip-path', `url(#${clipPathId})`);
    const referenceLayer = svg.append('g').attr('clip-path', `url(#${clipPathId})`);
    const lineLayer = svg.append('g').attr('clip-path', `url(#${clipPathId})`);
    const pointLayer = svg.append('g').attr('clip-path', `url(#${clipPathId})`);
    const xAxisGroup = svg.append('g').attr('transform', `translate(0, ${plotBottom})`);
    const yAxisGroup = svg.append('g').attr('transform', `translate(${plotLeft}, 0)`);

    const meanLine = referenceLayer.append('line').attr('class', 'reference-line reference-mean');
    const meanLabel = referenceLayer.append('text').attr('class', 'reference-label');
    const upperLine = referenceLayer.append('line').attr('class', 'reference-line reference-bound');
    const lowerLine = referenceLayer.append('line').attr('class', 'reference-line reference-bound');
    const upperLabel = referenceLayer.append('text').attr('class', 'reference-label reference-bound-label');
    const lowerLabel = referenceLayer.append('text').attr('class', 'reference-label reference-bound-label');

    const crosshair = svg.append('line').attr('class', 'crosshair-line').style('opacity', 0);
    const activeRing = svg.append('circle').attr('class', 'crosshair-ring').style('opacity', 0);

    const xTickCount = Math.max(4, Math.min(10, Math.floor(plotWidth / 88)));
    const hasReferenceBand = localStdDev > 0;

    function updateTooltipPosition(event) {
      const [pointerX, pointerY] = d3.pointer(event, containerRef.current);
      tooltip.style('left', `${pointerX + 18}px`).style('top', `${pointerY + 18}px`);
    }

    function updateFocus(entry, xScale, yScale, categoryColor) {
      const cx = xScale(entry.index + 1);
      const cy = yScale(entry.value);

      crosshair
        .attr('x1', cx)
        .attr('x2', cx)
        .attr('y1', plotTop)
        .attr('y2', plotBottom)
        .style('opacity', 1);

      activeRing
        .attr('cx', cx)
        .attr('cy', cy)
        .attr('r', entry.anomaly ? 10 : 8)
        .attr('stroke', categoryColor)
        .style('opacity', 1);
    }

    function clearFocus() {
      crosshair.style('opacity', 0);
      activeRing.style('opacity', 0);
    }

    function render(transform) {
      const xScaled = transform.rescaleX(xBase);
      const yScaled = transform.rescaleY(yBase);

      scalesRef.current = { x: xScaled, y: yScaled };

      const visibleSeries = d3.groups(visibleResults, (entry) => entry.category || 'Other');
      const xTicks = xScaled
        .ticks(xTickCount)
        .filter((tick) => tick >= xDomain[0] && tick <= xDomain[1]);
      const yTicks = yScaled.ticks(6);

      verticalGridGroup
        .selectAll('line')
        .data(xTicks)
        .join('line')
        .attr('class', 'gridline gridline-vertical')
        .attr('x1', (tick) => xScaled(tick))
        .attr('x2', (tick) => xScaled(tick))
        .attr('y1', plotTop)
        .attr('y2', plotBottom);

      horizontalGridGroup
        .selectAll('line')
        .data(yTicks)
        .join('line')
        .attr('class', 'gridline')
        .attr('x1', plotLeft)
        .attr('x2', plotRight)
        .attr('y1', (tick) => yScaled(tick))
        .attr('y2', (tick) => yScaled(tick));

      lineLayer
        .selectAll('path')
        .data(visibleSeries, ([category]) => category)
        .join('path')
        .attr('class', 'category-line')
        .attr('fill', 'none')
        .attr('stroke', ([category]) => colorScale(category))
        .attr('stroke-width', 2.4)
        .attr(
          'd',
          ([, entries]) =>
            d3
              .line()
              .x((entry) => xScaled(entry.index + 1))
              .y((entry) => yScaled(entry.value))
              .curve(d3.curveMonotoneX)(entries),
        );

      const circles = pointLayer
        .selectAll('circle')
        .data(visibleResults, (entry) => `${entry.category}-${entry.index}`)
        .join('circle')
        .attr('class', 'chart-point')
        .attr('fill', (entry) => colorScale(entry.category || 'Other'))
        .attr('stroke', (entry) => (entry.anomaly ? '#ff4757' : '#ffffff'))
        .attr('stroke-width', (entry) => (entry.anomaly ? 3 : 2))
        .attr('filter', (entry) => (entry.anomaly ? 'url(#glow)' : 'none'))
        .attr('cx', (entry) => xScaled(entry.index + 1))
        .attr('cy', (entry) => yScaled(entry.value))
        .attr('r', (entry) => (entry.anomaly ? ANOMALY_RADIUS : NORMAL_RADIUS));

      circles
        .on('mouseenter', function handleMouseEnter(event, entry) {
          const { x, y } = scalesRef.current;
          const categoryColor = colorScale(entry.category || 'Other');

          d3.select(this).attr('r', entry.anomaly ? 8.2 : 6.2);
          updateFocus(entry, x, y, categoryColor);
          tooltip
            .style('opacity', 1)
            .html(
              `<strong>${entry.label || `Txn #${entry.index + 1}`}</strong><br>${entry.category}<br>${formatCurrency(entry.value)}<br>z-score: ${formatNumber(entry.zScore, 2)}<br>${entry.anomaly ? 'Flagged for review' : 'Within expected range'}`,
            );
          updateTooltipPosition(event);
        })
        .on('mousemove', (event, entry) => {
          const { x, y } = scalesRef.current;
          const categoryColor = colorScale(entry.category || 'Other');
          updateFocus(entry, x, y, categoryColor);
          updateTooltipPosition(event);
        })
        .on('mouseleave', function handleMouseLeave(event, entry) {
          d3.select(this).attr('r', entry.anomaly ? ANOMALY_RADIUS : NORMAL_RADIUS);
          tooltip.style('opacity', 0);
          clearFocus();
        });

      meanLine
        .attr('x1', plotLeft)
        .attr('x2', plotRight)
        .attr('y1', yScaled(localMean))
        .attr('y2', yScaled(localMean));

      meanLabel
        .attr('x', plotRight - 8)
        .attr('y', yScaled(localMean) - 8)
        .attr('text-anchor', 'end')
        .text(`Mean ${formatCompactCurrency(localMean)}`);

      if (hasReferenceBand) {
        upperLine
          .attr('x1', plotLeft)
          .attr('x2', plotRight)
          .attr('y1', yScaled(thresholdUpper))
          .attr('y2', yScaled(thresholdUpper))
          .style('opacity', 1);

        lowerLine
          .attr('x1', plotLeft)
          .attr('x2', plotRight)
          .attr('y1', yScaled(thresholdLower))
          .attr('y2', yScaled(thresholdLower))
          .style('opacity', 1);

        upperLabel
          .attr('x', plotRight - 8)
          .attr('y', yScaled(thresholdUpper) - 8)
          .attr('text-anchor', 'end')
          .style('opacity', 1)
          .text(`Upper limit ${formatCompactCurrency(thresholdUpper)}`);

        lowerLabel
          .attr('x', plotRight - 8)
          .attr('y', yScaled(thresholdLower) + 18)
          .attr('text-anchor', 'end')
          .style('opacity', 1)
          .text(`Lower limit ${formatCompactCurrency(thresholdLower)}`);
      } else {
        upperLine.style('opacity', 0);
        lowerLine.style('opacity', 0);
        upperLabel.style('opacity', 0);
        lowerLabel.style('opacity', 0);
      }

      xAxisGroup
        .call(
          d3
            .axisBottom(xScaled)
            .ticks(xTickCount)
            .tickFormat((value) => (Number.isInteger(value) ? `${value}` : '')),
        )
        .call((group) => group.selectAll('text').attr('class', 'axis-label'))
        .call((group) => group.selectAll('line').attr('class', 'axis-rule'))
        .call((group) => group.select('.domain').attr('class', 'axis-domain'));

      yAxisGroup
        .call(d3.axisLeft(yScaled).ticks(6).tickFormat((value) => formatCompactCurrency(value)))
        .call((group) => group.selectAll('text').attr('class', 'axis-label'))
        .call((group) => group.selectAll('line').attr('class', 'axis-rule'))
        .call((group) => group.select('.domain').attr('class', 'axis-domain'));

      const domainStart = Math.max(1, Math.floor(xScaled.domain()[0]));
      const domainEnd = Math.min(results.length, Math.ceil(xScaled.domain()[1]));
      const nextRangeLabel = `Txn ${domainStart}-${domainEnd}`;
      const nextZoomPercent = Math.round(transform.k * 100);
      const nextZoomedState =
        Math.abs(transform.k - 1) > 0.001 || Math.abs(transform.x) > 0.5 || Math.abs(transform.y) > 0.5;

      setVisibleRangeLabel((current) => (current === nextRangeLabel ? current : nextRangeLabel));
      setZoomPercent((current) => (current === nextZoomPercent ? current : nextZoomPercent));
      setIsZoomed((current) => (current === nextZoomedState ? current : nextZoomedState));
    }

    const zoomBehavior = d3
      .zoom()
      .scaleExtent([1, 12])
      .extent([
        [plotLeft, plotTop],
        [plotRight, plotBottom],
      ])
      .translateExtent([
        [plotLeft - plotWidth * 0.2, plotTop - plotHeight * 0.2],
        [plotRight + plotWidth * 0.2, plotBottom + plotHeight * 0.2],
      ])
      .on('zoom', (event) => {
        render(event.transform);
      });

    svg.call(zoomBehavior).on('dblclick.zoom', null);
    zoomApiRef.current = { svg, behavior: zoomBehavior };

    svg
      .append('text')
      .attr('class', 'chart-heading')
      .attr('x', plotLeft)
      .attr('y', 28)
      .text('Expense category breakdown');

    svg
      .append('text')
      .attr('class', 'chart-subheading')
      .attr('x', plotLeft)
      .attr('y', 47)
      .text(
        filter === 'all'
          ? 'Showing active categories'
          : `Filter: ${filter === 'flagged' ? 'Flagged expenses only' : 'In-range expenses only'}`,
      );

    svg
      .append('text')
      .attr('class', 'axis-title')
      .attr('x', width / 2)
      .attr('y', height - 16)
      .attr('text-anchor', 'middle')
      .text('Transaction index');

    svg
      .append('text')
      .attr('class', 'axis-title')
      .attr('transform', `translate(22, ${height / 2}) rotate(-90)`)
      .attr('text-anchor', 'middle')
      .text('Expense amount');

    render(d3.zoomIdentity);

    if (!visibleResults.length) {
      svg
        .append('text')
        .attr('class', 'chart-empty')
        .attr('x', width / 2)
        .attr('y', height / 2)
        .attr('text-anchor', 'middle')
        .text('No visible expenses match the current filters.');
    }

    return () => {
      tooltip.style('opacity', 0);
    };
  }, [filter, hiddenCategories, results, summary, width]);

  const handleResetView = () => {
    if (!zoomApiRef.current) {
      return;
    }

    zoomApiRef.current.svg
      .transition()
      .duration(260)
      .call(zoomApiRef.current.behavior.transform, d3.zoomIdentity);
  };

  const toggleCategory = (category) => {
    setHiddenCategories((current) => {
      const isHidden = current.includes(category);
      if (isHidden) {
        return current.filter((item) => item !== category);
      }

      const visibleCount = categories.length - current.length;
      if (visibleCount <= 1) {
        return current;
      }

      return [...current, category];
    });
  };

  const showAllCategories = () => {
    setHiddenCategories([]);
  };

  return (
    <div className="chart-shell" ref={containerRef}>
      <div className="chart-toolbar">
        <div className="chart-legend" aria-label="Chart legend">
          <span className="legend-item">
            <span className="legend-swatch legend-anomaly-ring" />
            Flagged anomaly
          </span>
          <span className="legend-item">
            <span className="legend-swatch legend-mean" />
            Mean
          </span>
          <span className="legend-item">
            <span className="legend-swatch legend-bound" />
            Threshold band
          </span>
        </div>

        <div className="chart-toolbar-actions">
          <div className="chart-meta">
            <span>{visibleRangeLabel || 'Awaiting data'}</span>
            <span>{zoomPercent}% zoom</span>
          </div>
          <button
            className="btn-chart-control"
            type="button"
            onClick={handleResetView}
            disabled={!results.length || !isZoomed}
          >
            Reset View
          </button>
        </div>
      </div>

      <p className="chart-instructions">
        Use the category cards below to focus the chart. Scroll to zoom, drag to move, and hover
        any point to inspect a specific expense.
      </p>

      <div className="category-panel">
        <div className="category-panel-header">
          <div>
            <p className="category-panel-label">Category Visibility</p>
            <h3>Choose which expense groups appear in the chart</h3>
            <p className="category-panel-copy">
              {visibleCategoryCount} of {categories.length} categories visible. Mean and threshold
              lines update based on the categories you keep on screen.
            </p>
          </div>

          <button
            className="btn-chart-control"
            type="button"
            onClick={showAllCategories}
            disabled={!hiddenCategories.length}
          >
            Show All Categories
          </button>
        </div>

        <div className="category-toggle-grid">
          {categoryStats.map((stat) => {
            const isLastVisible = !stat.hidden && visibleCategoryCount === 1;

            return (
              <button
                key={stat.category}
                className={`category-toggle ${stat.hidden ? 'is-hidden' : 'is-visible'}`}
                type="button"
                onClick={() => toggleCategory(stat.category)}
                aria-pressed={!stat.hidden}
                disabled={isLastVisible}
                style={{ '--category-color': stat.color }}
              >
                <span className="category-toggle-top">
                  <span className="category-toggle-dot" />
                  <span className="category-toggle-state">{stat.hidden ? 'Hidden' : 'Visible'}</span>
                </span>

                <span className="category-toggle-copy">
                  <strong>{stat.category}</strong>
                  <small>{formatCompactCurrency(stat.total)} total</small>
                </span>

                <span className="category-toggle-meta">
                  <span>{stat.count} expenses</span>
                  <span>{stat.anomalyCount ? `${stat.anomalyCount} flagged` : 'No anomalies'}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <svg ref={svgRef} role="img" aria-label="Expense category anomaly chart" />
      <div className="chart-tooltip" ref={tooltipRef} />
    </div>
  );
}
