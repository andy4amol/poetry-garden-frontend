"use client";

import { HTMLAttributes, forwardRef } from "react";
import { motion } from "framer-motion";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
  variant?: "default" | "bordered" | "elevated";
}

const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      className = "",
      hoverable = false,
      variant = "default",
      children,
      ...props
    },
    ref
  ) => {
    const baseStyles = "bg-white rounded-xl transition-all duration-200";

    const variants = {
      default: "border border-[#e8e4de]",
      bordered: "border-2 border-[#e8e4de]",
      elevated: "shadow-md",
    };

    const hoverStyles = hoverable
      ? "hover:border-[#8b4513] hover:shadow-lg cursor-pointer"
      : "";

    return (
      <div
        ref={ref}
        className={`${baseStyles} ${variants[variant]} ${hoverStyles} ${className}`}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = "Card";

export default Card;

// Animated Card with Framer Motion
interface AnimatedCardProps {
  className?: string;
  delay?: number;
  children?: React.ReactNode;
}

export function AnimatedCard({
  className = "",
  delay = 0,
  children,
}: AnimatedCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
