import React from "react";

interface TooltipInfoProps {
  text: string;
}

export function TooltipInfo({ text }: TooltipInfoProps) {
  return <span className="tooltip-help">{text}</span>;
}