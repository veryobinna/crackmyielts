"use client";

import React, { useEffect, useState, useRef } from "react";

interface Ball {
  x: number;
  y: number;
  dx: number;
  dy: number;
  color: string;
}

const BouncingBalls = () => {
  const [balls, setBalls] = useState<Ball[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const radius = 300;
  const damping = 0.8;

  useEffect(() => {
    // Initialize balls with random positions and varied speeds
    const initialBalls = Array.from({ length: 100 }).map(() => {
      const angle = Math.random() * 2 * Math.PI;
      const distance = Math.random() * (radius - 25); // Keep within bounds
      const speed = 0.5 + Math.random() * 3.5; // Speed between 0.5 and 4
      const direction = (Math.random() - 0.5) * 2 * Math.PI;

      return {
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance,
        dx: Math.cos(direction) * speed,
        dy: Math.sin(direction) * speed,
        color: `hsl(${Math.random() * 360}, 70%, 60%)`,
      };
    });
    setBalls(initialBalls);
  }, []);

  useEffect(() => {
    let animationFrameId: number;

    const updatePositions = () => {
      setBalls((prevBalls) =>
        prevBalls.map((ball) => {
          let { x, y, dx, dy } = ball;

          // Update position
          x += dx;
          y += dy;

          // Calculate distance from center
          const distance = Math.sqrt(x * x + y * y);
          const maxDistance = radius - 20;

          if (distance > maxDistance) {
            const overlap = distance - maxDistance;
            const normalX = x / distance;
            const normalY = y / distance;

            // Reposition ball to stay within bounds
            x -= normalX * overlap;
            y -= normalY * overlap;

            // Calculate reflection with damping
            const dotProduct = dx * normalX + dy * normalY;
            dx = (dx - 2 * dotProduct * normalX) * damping;
            dy = (dy - 2 * dotProduct * normalY) * damping;
          }

          return { ...ball, x, y, dx, dy };
        })
      );
      animationFrameId = requestAnimationFrame(updatePositions);
    };

    animationFrameId = requestAnimationFrame(updatePositions);
    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  return (
    <div className="w-full h-screen flex items-center justify-center bg-gray-900 overflow-hidden">
      <div
        ref={containerRef}
        className="relative rounded-full border-2 border-white/20"
        style={{
          width: radius * 2,
          height: radius * 2,
        }}
      >
        {balls.map((ball, index) => (
          <div
            key={index}
            className="w-5 h-5 rounded-full absolute shadow-lg"
            style={{
              left: "50%",
              top: "50%",
              transform: `translate(${ball.x}px, ${ball.y}px) scale(1)`,
              background: `radial-gradient(
                circle at 30% 30%,
                ${ball.color} 0%,
                ${ball.color} 20%,
                ${ball.color}00 100%
              )`,
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default BouncingBalls;
