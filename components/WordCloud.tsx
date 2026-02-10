
import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

interface WordCloudProps {
  data: { text: string; value: number; type: 'praise' | 'complaint' }[];
}

const WordCloud: React.FC<WordCloudProps> = ({ data }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !data.length) return;

    const width = 600;
    const height = 400;

    const svg = d3.select(svgRef.current)
      .attr('viewBox', `0 0 ${width} ${height}`)
      .html('');

    const color = (type: string) => type === 'praise' ? '#10b981' : '#ef4444';

    const words = data.map(d => ({
      ...d,
      size: 10 + (d.value * 10), // Simple scaling
      x: Math.random() * width,
      y: Math.random() * height
    }));

    // Simple Force Layout to avoid overlap
    const simulation = d3.forceSimulation(words as any)
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('charge', d3.forceManyBody().strength(50))
      .force('collide', d3.forceCollide().radius((d: any) => d.size * 2))
      .stop();

    for (let i = 0; i < 120; i++) simulation.tick();

    svg.selectAll('text')
      .data(words)
      .enter()
      .append('text')
      .attr('x', (d: any) => d.x)
      .attr('y', (d: any) => d.y)
      .attr('text-anchor', 'middle')
      .style('font-size', (d: any) => `${d.size}px`)
      .style('font-weight', 'bold')
      .style('fill', (d: any) => color(d.type))
      .style('opacity', 0.8)
      .text((d: any) => d.text)
      .style('cursor', 'default')
      .append('title')
      .text((d: any) => `${d.type}: ${d.value} mentions`);

  }, [data]);

  return (
    <div className="w-full bg-white rounded-xl shadow-sm border border-slate-200 p-4">
      <h3 className="text-lg font-semibold text-slate-800 mb-4">Sentiment Word Map</h3>
      <div className="flex justify-center">
        <svg ref={svgRef} className="max-w-full h-auto"></svg>
      </div>
      <div className="flex gap-4 mt-2 justify-center text-sm font-medium">
        <div className="flex items-center gap-1.5 text-emerald-600">
          <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
          Praise
        </div>
        <div className="flex items-center gap-1.5 text-red-600">
          <span className="w-3 h-3 rounded-full bg-red-500"></span>
          Complaint
        </div>
      </div>
    </div>
  );
};

export default WordCloud;
