import React from "react";

interface INexusWaitingIndicatorCompProps {
  is_visible: boolean;
  timestamp: string;
}

export function NexusWaitingIndicatorComp({
  is_visible,
  timestamp,
}: INexusWaitingIndicatorCompProps): JSX.Element | null {
  if (!is_visible) {
    return null;
  }

  return (
    <div className="nx-typing-row" role="status" aria-live="polite">
      <div className="nx-ts">{timestamp}</div>
      <div className="nx-osc-wrap">
        <span className="sr-only">Nexus is generating a response</span>
        <svg className="nx-osc" viewBox="0 0 140 28" aria-hidden="true">
          <line className="nx-osc-grid" x1="0" y1="14" x2="140" y2="14" />
          <line className="nx-osc-grid" x1="46" y1="2" x2="46" y2="26" />
          <line className="nx-osc-grid" x1="93" y1="2" x2="93" y2="26" />
          <polyline
            className="nx-osc-line-2"
            points="0,14 18,14 22,16 26,10 30,18 34,14 50,14 54,17 58,4 62,24 66,9 70,17 74,14 140,14"
          />
          <polyline
            className="nx-osc-line"
            points="0,14 18,14 22,16 26,10 30,18 34,14 50,14 54,17 58,4 62,24 66,9 70,17 74,14 140,14"
          />
          <line className="nx-osc-cursor" x1="2" y1="2" x2="2" y2="26" />
          <circle className="nx-osc-peak" cx="58" cy="4" r="3.5" />
          <circle className="nx-osc-peak-inner" cx="58" cy="4" r="1.5" />
        </svg>
        <span className="nx-osc-label">processing</span>
      </div>
    </div>
  );
}
