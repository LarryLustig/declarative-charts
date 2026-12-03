import { describe, it, expect } from 'vitest';
import { fixture, elementUpdated } from './setup';
import '../../src/index';
import { Chart } from '../../src/chart';

/**
 * Tests for a second value axis: `axis="right"` on a series.
 *
 * The thing being protected is **which range a mark is drawn against**. With
 * one value axis every mark shares a range and there is nothing to get wrong.
 * With two, a mark handed the other axis's range still draws - at a plausible
 * height, in the plot, with no error - and the chart is simply false. So most
 * of these assert a coordinate against the range of the axis the series named,
 * and the rest assert that the two axes do not leak into each other.
 */

const SIZE = { width: '600', height: '400' };

const chart = (inner: string, attrs: Record<string, string> = {}) =>
  fixture<Chart>('dc-chart', { ...SIZE, ...attrs }, inner);

// A pareto: counts on the left in the tens, cumulative share on the right in 0-1.
const BARS =
  '<dc-bar value="42" label="A"></dc-bar>' +
  '<dc-bar value="27" label="B"></dc-bar>' +
  '<dc-bar value="9" label="C"></dc-bar>';

const line = (attrs = 'axis="right"', values = [0.54, 0.88, 1]) =>
  `<dc-line label="Cumulative" ${attrs}>` +
  values.map((v, i) => `<dc-point value="${v}" label="${'ABC'[i]}"></dc-point>`).join('') +
  '</dc-line>';

const num = (el: Element | undefined | null, attr: string) => +(el?.getAttribute(attr) ?? NaN);

const geometry = (c: Chart) => {
  const padding = c['getChartPadding']();
  return {
    padding,
    plotTop: padding.top,
    plotBottom: +c.getAttribute('height')! - padding.bottom,
    plotLeft: padding.left,
    plotRight: +c.getAttribute('width')! - padding.right
  };
};

/** Tick labels, split by which axis drew them. */
const tickLabels = (c: Chart, axis: 'primary' | 'secondary') =>
  [...c.shadowRoot!.querySelectorAll('text[part="axis-label"]')].filter(t =>
    axis === 'secondary'
      ? t.getAttribute('data-axis') === 'secondary'
      : t.getAttribute('data-axis') !== 'secondary' && t.getAttribute('text-anchor') === 'end'
  );

const texts = (els: Element[]) => els.map(t => t.textContent!.trim());

/** The first M/L vertex of each line path, as [x, y] pairs. */
const lineVertices = (c: Chart, index = 0) => {
  const d = c.shadowRoot!.querySelectorAll('path.line-path')[index].getAttribute('d')!;
  return [...d.matchAll(/[ML]\s*(-?[\d.]+)[ ,](-?[\d.]+)/g)].map(m => [+m[1], +m[2]]);
};

const codes = (c: Chart) => c.getLogEntries().map(e => e.code).filter(Boolean);

describe('second value axis', () => {
  describe('without it', () => {
    it('one range serves every series, so a 0-1 line is flattened against 0-50 bars', async () => {
      const c = await chart(BARS + line(''));
      const { plotBottom, plotTop } = geometry(c);
      const ys = lineVertices(c).map(v => v[1]);
      // All three points sit in the bottom tenth of the plot.
      for (const y of ys) expect(y).toBeGreaterThan(plotBottom - (plotBottom - plotTop) * 0.1);
    });

    it('draws no labels on the right', async () => {
      const c = await chart(BARS + line(''));
      expect(tickLabels(c, 'secondary')).toHaveLength(0);
    });
  });

  describe('a line bound to the right axis', () => {
    it('is drawn against its own range: the largest value reaches the top of the plot', async () => {
      const c = await chart(BARS + line());
      const { plotTop, plotBottom } = geometry(c);
      const ys = lineVertices(c).map(v => v[1]);
      expect(ys[2]).toBeCloseTo(plotTop, 6);
      expect(ys[0]).toBeCloseTo(plotBottom - 0.54 * (plotBottom - plotTop), 6);
    });

    it('does not widen the left axis', async () => {
      const alone = await chart(BARS);
      const both = await chart(BARS + line('axis="right"', [540, 880, 1000]));
      expect(texts(tickLabels(both, 'primary'))).toEqual(texts(tickLabels(alone, 'primary')));
    });

    it('leaves the bars where they were', async () => {
      const heights = (c: Chart) =>
        [...c.shadowRoot!.querySelectorAll('rect[data-shape-kind="bar"]')].map(r => num(r, 'height'));
      const alone = await chart(BARS + '<dc-axis position="right"></dc-axis>');
      const both = await chart(BARS + line('axis="right"', [540, 880, 1000]));
      // Plot height is the same in both - neither has anything above or below
      // that the other lacks - so the bars must be too.
      expect(heights(both)).toEqual(heights(alone));
    });

    it('is not widened by the bars either', async () => {
      const c = await chart(BARS + line());
      expect(c['getValueRange']('secondary').max).toBe(1);
    });
  });

  describe('the axis itself', () => {
    it('labels its ticks on the right of the plot, reading outward', async () => {
      const c = await chart(BARS + line());
      const { plotRight } = geometry(c);
      const labels = tickLabels(c, 'secondary');
      expect(labels.length).toBeGreaterThan(1);
      for (const label of labels) {
        expect(num(label, 'x')).toBeGreaterThan(plotRight);
        expect(label.getAttribute('text-anchor')).toBe('start');
      }
    });

    it('puts every tick on a grid line of the left axis', async () => {
      const c = await chart(BARS + line());
      const ys = (els: Element[]) => els.map(t => num(t, 'y')).sort((a, b) => a - b);
      expect(ys(tickLabels(c, 'secondary'))).toEqual(ys(tickLabels(c, 'primary')));
    });

    it('chooses round numbers for those ticks when left to itself', async () => {
      // Left axis: 0-50 in five steps. A right-hand maximum of 0.87 has to land
      // on a range that five steps divide evenly.
      const c = await chart(BARS + line('axis="right"', [0.3, 0.6, 0.87]));
      expect(c['getValueRange']('secondary')).toMatchObject({ min: 0, max: 1 });
      expect(tickLabels(c, 'secondary')).toHaveLength(tickLabels(c, 'primary').length);
    });

    it('reserves room for its labels', async () => {
      const without = await chart(BARS + line(''));
      const withAxis = await chart(BARS + line());
      expect(geometry(withAxis).padding.right).toBeGreaterThan(geometry(without).padding.right);
    });

    it('draws its own axis line down the right edge of the plot', async () => {
      const c = await chart(BARS + line());
      const { plotRight } = geometry(c);
      const axisLines = [...c.shadowRoot!.querySelectorAll('line[part="axis-line"]')];
      expect(axisLines.some(l => num(l, 'x1') === plotRight && num(l, 'x2') === plotRight)).toBe(true);
    });

    it('takes its range and format from <dc-axis position="right">', async () => {
      const c = await chart(
        '<dc-axis position="right" min-value="0" max-value="2" value-format="percent 0"></dc-axis>' +
        BARS + line()
      );
      expect(c['getValueRange']('secondary')).toMatchObject({ min: 0, max: 2 });
      const labels = texts(tickLabels(c, 'secondary'));
      expect(labels[0]).toContain('%');
      expect(labels).toContain('200%');
      // And the line is drawn against that range: 1 of 2 is halfway up.
      const { plotTop, plotBottom } = geometry(c);
      expect(lineVertices(c)[2][1]).toBeCloseTo((plotTop + plotBottom) / 2, 6);
    });

    it('uses its own ticks when the author states them, rather than aligning', async () => {
      const c = await chart(
        '<dc-axis position="right" min-value="0" max-value="1" tick-values="0, 0.8, 1"></dc-axis>' +
        BARS + line()
      );
      expect(tickLabels(c, 'secondary')).toHaveLength(3);
    });

    it('is drawn for a declared <dc-axis position="right"> with nothing bound to it only as a title', async () => {
      const c = await chart('<dc-axis position="right"><dc-title>Share</dc-title></dc-axis>' + BARS);
      expect(tickLabels(c, 'secondary')).toHaveLength(0);
    });
  });

  describe('other series types', () => {
    it('areas: drawn against the right axis', async () => {
      const c = await chart(
        BARS +
        '<dc-area label="Share" axis="right">' +
        '<dc-point value="0.5" label="A"></dc-point><dc-point value="1" label="B"></dc-point>' +
        '<dc-point value="0.5" label="C"></dc-point></dc-area>'
      );
      const { plotTop } = geometry(c);
      const cys = [...c.shadowRoot!.querySelectorAll('circle[data-shape-kind="area"]')].map(p => num(p, 'cy'));
      expect(Math.min(...cys)).toBeCloseTo(plotTop, 6);
    });

    it('areas on different axes do not stack on each other', async () => {
      const points = (v: number) =>
        `<dc-point value="${v}" label="A"></dc-point><dc-point value="${v}" label="B"></dc-point>`;
      const c = await chart(
        `<dc-area label="Count">${points(40)}</dc-area>` +
        `<dc-area label="Share" axis="right">${points(1)}</dc-area>`
      );
      const { plotTop } = geometry(c);
      const cy = (i: number) =>
        num(c.shadowRoot!.querySelector(`circle[data-shape-kind="area"][data-shape-index="${i}"]`), 'cy');
      // Each is the maximum of its own axis. Stacked, the second would sit on
      // top of the first and leave the plot entirely.
      expect(cy(1)).toBeCloseTo(plotTop, 6);
      expect(c['getValueRange']('primary').max).toBeLessThan(100);
    });

    it('scatter: drawn against the right axis, and focused where it is drawn', async () => {
      const c = await chart(
        '<dc-scatter label="Left"><dc-point x="1" value="500"></dc-point></dc-scatter>' +
        '<dc-scatter label="Right" axis="right"><dc-point x="2" value="1"></dc-point></dc-scatter>'
      );
      const { plotTop } = geometry(c);
      const bounds = c['getScatterMarkerBounds'](1, 0)!;
      expect(bounds.y + bounds.height / 2).toBeCloseTo(plotTop, 6);
      // The ring is computed, the marker is drawn; they are separate code and
      // have to agree.
      const marker = c.shadowRoot!.querySelector('g.scatter-marker[data-shape-index="1"] circle');
      expect(num(marker, 'cy')).toBeCloseTo(plotTop, 6);
      expect(c['getValueRange']('primary').max).toBe(500);
    });

    it('references: a line on the right axis sits at that axis\'s value', async () => {
      const c = await chart(BARS + line() + '<dc-reference value="0.8" axis="right" label="80%"></dc-reference>');
      const { plotTop, plotBottom } = geometry(c);
      const ref = c.shadowRoot!.querySelector('line.reference-line');
      expect(num(ref, 'y1')).toBeCloseTo(plotBottom - 0.8 * (plotBottom - plotTop), 6);
      expect(codes(c)).not.toContain('DC114');
    });

    it('references: each widens only the axis it is on', async () => {
      const far = await chart(BARS + line() + '<dc-reference value="2000" axis="right"></dc-reference>');
      expect(far['getValueRange']('primary').max).toBe(50);
      expect(far['getValueRange']('secondary').max).toBeGreaterThanOrEqual(2000);

      const near = await chart(BARS + line() + '<dc-reference value="2000"></dc-reference>');
      expect(near['getValueRange']('primary').max).toBeGreaterThanOrEqual(2000);
      expect(near['getValueRange']('secondary').max).toBe(1);
    });

    it('references: one on the right axis widens that axis, not the left', async () => {
      const c = await chart(BARS + line() + '<dc-reference value="2" axis="right"></dc-reference>');
      // Grown to reach 2, then out to the next range five intervals divide evenly.
      expect(c['getValueRange']('secondary')).toMatchObject({ min: 0, max: 2.5 });
      expect(c['getValueRange']('primary').max).toBe(50);
      expect(c.shadowRoot!.querySelectorAll('line.reference-line')).toHaveLength(1);
    });
  });

  describe('naming the axis', () => {
    it('accepts the left axis by name, which changes nothing', async () => {
      const plain = await chart(BARS + line(''));
      const named = await chart(BARS + line('axis="left"'));
      expect(lineVertices(named)).toEqual(lineVertices(plain));
      expect(tickLabels(named, 'secondary')).toHaveLength(0);
      expect(codes(named)).not.toContain('DC119');
    });

    it('reports a name that is not a value axis, and draws the series on the left', async () => {
      const c = await chart(BARS + line('axis="secondary"'));
      expect(codes(c)).toContain('DC119');
      expect(tickLabels(c, 'secondary')).toHaveLength(0);
    });

    it('reports axis on a bar, which cannot move', async () => {
      const c = await chart('<dc-bar value="5" label="A" axis="right"></dc-bar>' + line());
      expect(codes(c)).toContain('DC119');
      // And does not leak the attribute onto the <rect>.
      expect(c.shadowRoot!.querySelector('rect[data-shape-kind="bar"]')!.hasAttribute('axis')).toBe(false);
    });

    it('reports axis on a bubble too', async () => {
      const c = await chart('<dc-bubble value="5" size-value="3" label="A" axis="right"></dc-bubble>');
      expect(codes(c)).toContain('DC119');
      expect(c.shadowRoot!.querySelector('circle.bubble-shape')!.hasAttribute('axis')).toBe(false);
    });

    it('reports each bad binding once per render, however often the data is derived', async () => {
      const c = await chart(BARS + line('axis="secondary"'));
      expect(codes(c).filter(code => code === 'DC119')).toHaveLength(1);
    });

    it('on a horizontal chart the second value axis is the top one', async () => {
      const c = await chart(BARS + line('axis="top"'), { orientation: 'horizontal' });
      const { plotTop, plotRight } = geometry(c);
      const labels = tickLabels(c, 'secondary');
      expect(labels.length).toBeGreaterThan(1);
      for (const label of labels) expect(num(label, 'y')).toBeLessThan(plotTop);
      // The largest value reaches the right-hand end of the plot.
      expect(Math.max(...lineVertices(c).map(v => v[0]))).toBeCloseTo(plotRight, 6);
    });

    it('on a horizontal chart, "right" is not a value axis', async () => {
      const c = await chart(BARS + line('axis="right"'), { orientation: 'horizontal' });
      expect(codes(c)).toContain('DC119');
    });
  });

  describe('number formats', () => {
    const AXIS = '<dc-axis position="right" min-value="0" max-value="1" value-format="percent 0"></dc-axis>';
    const valueLabels = (c: Chart) =>
      [...c.shadowRoot!.querySelectorAll('text[part="label"]')].map(t => t.textContent!.trim());

    it('a point on the right axis is labelled in that axis\'s format, not the chart\'s', async () => {
      const c = await chart(AXIS + BARS + line());
      expect(valueLabels(c)).toEqual(expect.arrayContaining(['54%', '88%', '100%']));
      // The bars keep the chart's.
      expect(valueLabels(c)).toContain('42.00');
    });

    it('the line\'s own value-format wins over the axis\'s', async () => {
      const c = await chart(AXIS + BARS + line('axis="right" value-format="number 1"'));
      expect(valueLabels(c)).toEqual(expect.arrayContaining(['0.5', '0.9', '1.0']));
    });

    it('a point\'s own value-format wins over both', async () => {
      const c = await chart(
        AXIS + BARS +
        '<dc-line axis="right" value-format="number 1">' +
        '<dc-point value="0.5" label="A" value-format="percent 1"></dc-point>' +
        '<dc-point value="1" label="B"></dc-point></dc-line>'
      );
      expect(valueLabels(c)).toEqual(expect.arrayContaining(['50.0%', '1.0']));
    });

    it('a line on the left axis does not pick up the right axis\'s format', async () => {
      const c = await chart(AXIS + BARS + line('', [10, 20, 30]));
      expect(valueLabels(c)).toEqual(expect.arrayContaining(['10.00', '20.00', '30.00']));
    });
  });

  describe('what a screen reader is told', () => {
    const AXIS = '<dc-axis position="right" min-value="0" max-value="1" value-format="percent 0"></dc-axis>';
    const description = (c: Chart) => c.shadowRoot!.querySelector('desc')!.textContent!;

    it('says there is a second axis, its range, and who uses it', async () => {
      const c = await chart(AXIS + BARS + line());
      expect(description(c)).toContain('a second value axis from 0% to 100%, used by Cumulative');
    });

    it('says nothing of the kind when there is one axis', async () => {
      const c = await chart(BARS + line(''));
      expect(description(c)).not.toContain('second value axis');
    });

    it('reads a right-axis line in the right axis\'s format', async () => {
      const c = await chart(AXIS + BARS + line());
      expect(description(c)).toContain('100%');
      expect(description(c)).not.toContain('1.00');
    });

    it('does not measure the bars against a reference on the other axis', async () => {
      const withRef = await chart(
        AXIS + BARS + line() + '<dc-reference value="0.8" axis="right"></dc-reference>'
      );
      const without = await chart(AXIS + BARS + line());
      // Every bar is "above" 0.8. Saying so would be true and meaningless.
      expect(withRef['getReferenceLineValue']()).toBeUndefined();
      expect(description(withRef)).toBe(description(without));
    });
  });

  describe('reactivity', () => {
    it('moving a series to the right axis re-renders both axes', async () => {
      const c = await chart(BARS + line(''));
      c.querySelector('dc-line')!.setAttribute('axis', 'right');
      await elementUpdated(c);
      expect(tickLabels(c, 'secondary').length).toBeGreaterThan(1);
      expect(lineVertices(c)[2][1]).toBeCloseTo(geometry(c).plotTop, 6);
    });
  });
});
