import React, { useEffect, useState } from "react";
import { useMotionPreference } from "../../app/providers/SmoothScrollProvider";

type OdometerProps = {
  value: number;
  digits?: number;
  className?: string;
  duration?: number; // duration in seconds
};

export const Odometer: React.FC<OdometerProps> = ({
  value,
  digits = 0,
  className = "",
  duration = 0.8,
}) => {
  const { reducedMotion } = useMotionPreference();
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    // If reduced motion, just set the value instantly
    if (reducedMotion) {
      setDisplayValue(value);
      return;
    }

    // If the value is already what we want, do nothing
    if (displayValue === value) return;

    const startValue = displayValue;
    const difference = value - startValue;
    const startTime = performance.now();
    const durationMs = duration * 1000;
    
    let animationFrameId: number;

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      
      // Easing function (ease-out-expo)
      const easeOut = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      
      // Calculate current number
      const current = startValue + difference * easeOut;
      setDisplayValue(current);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(animate);
      } else {
        setDisplayValue(value); // Ensure it lands exactly on the target
      }
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationFrameId);
  }, [value, duration, reducedMotion]); // Note: intentionally leaving out displayValue to avoid infinite loops

  // Format the number (pad with zeros)
  const formatted = digits > 0 
    ? String(Math.round(displayValue)).padStart(digits, "0") 
    : String(Math.round(displayValue));

  return (
    <span
      className={className}
      aria-live="polite"
      style={{ fontVariantNumeric: "tabular-nums", display: "inline-block" }}
    >
      {formatted}
    </span>
  );
};