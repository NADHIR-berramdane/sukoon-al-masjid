import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { Mosque } from '../types';

interface RadarViewProps {
  mosques: Mosque[];
  radius: number; // Geofence radius setting
  className?: string;
}

const RadarView: React.FC<RadarViewProps> = ({ mosques, radius, className }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const width = 300;
    const height = 300;
    const center = { x: width / 2, y: height / 2 };
    const maxViewDistance = 500; // View up to 500m

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove(); // Clear previous

    // Draw background circle (The world)
    svg.append("circle")
      .attr("cx", center.x)
      .attr("cy", center.y)
      .attr("r", width / 2 - 5)
      .attr("fill", "#f1f5f9")
      .attr("stroke", "#cbd5e1")
      .attr("stroke-width", 1);

    // Draw Geofence Radius (The detection zone)
    const pxPerMeter = (width / 2) / maxViewDistance;
    const rPixels = radius * pxPerMeter;

    svg.append("circle")
      .attr("cx", center.x)
      .attr("cy", center.y)
      .attr("r", rPixels)
      .attr("fill", "rgba(16, 185, 129, 0.1)") // Emerald-500 with opacity
      .attr("stroke", "#10b981")
      .attr("stroke-width", 2)
      .attr("stroke-dasharray", "4 2");
    
    svg.append("text")
        .attr("x", center.x)
        .attr("y", center.y - rPixels - 5)
        .attr("text-anchor", "middle")
        .attr("font-size", "10px")
        .attr("fill", "#059669")
        .text(`نطاق ${radius}م`);

    // Draw User (Center)
    svg.append("circle")
      .attr("cx", center.x)
      .attr("cy", center.y)
      .attr("r", 6)
      .attr("fill", "#3b82f6") // Blue-500
      .attr("stroke", "#fff")
      .attr("stroke-width", 2);

    // Ripple effect for user
    svg.append("circle")
      .attr("cx", center.x)
      .attr("cy", center.y)
      .attr("r", 6)
      .attr("fill", "none")
      .attr("stroke", "#3b82f6")
      .attr("stroke-opacity", 0.5)
      .transition()
      .duration(2000)
      .ease(d3.easeLinear)
      .attr("r", 20)
      .attr("stroke-opacity", 0)
      .on("end", function repeat() {
         d3.select(this)
            .attr("r", 6)
            .attr("stroke-opacity", 0.5)
            .transition()
            .duration(2000)
            .ease(d3.easeLinear)
            .attr("r", 20)
            .attr("stroke-opacity", 0)
            .on("end", repeat);
      });

    // Draw Mosques
    mosques.forEach((mosque, i) => {
        // Create a pseudo-random angle for visualization since we only have distance
        // Use the index to distribute them around the circle
        const angle = (i * (360 / Math.max(mosques.length, 1))) * (Math.PI / 180);
        
        // Ensure the visual distance doesn't exceed the SVG bounds
        const displayDistance = Math.min(mosque.distance, maxViewDistance);
        const distPx = displayDistance * pxPerMeter;

        const mx = center.x + Math.cos(angle) * distPx;
        const my = center.y + Math.sin(angle) * distPx;

        const isInside = mosque.distance <= radius;

        // Mosque Dot
        svg.append("circle")
            .attr("cx", mx)
            .attr("cy", my)
            .attr("r", isInside ? 8 : 5)
            .attr("fill", isInside ? "#10b981" : "#64748b") // Emerald if inside, Slate if outside
            .attr("stroke", "#fff")
            .attr("stroke-width", 1);
        
        // Mosque Label (Distance)
        svg.append("text")
            .attr("x", mx)
            .attr("y", my + 15)
            .attr("text-anchor", "middle")
            .attr("font-size", "9px")
            .attr("fill", "#475569")
            .text(`${Math.round(mosque.distance)}م`);
    });

  }, [mosques, radius]);

  return (
    <div className={`flex justify-center items-center ${className}`}>
      <svg ref={svgRef} width="300" height="300" className="overflow-visible" />
    </div>
  );
};

export default RadarView;
