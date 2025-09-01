// HYDN_TAGS: ["component","spiderwebconnector","hydn"]
import React from 'react';

interface SpiderWebConnectorProps {
  centerX: number;
  centerY: number;
  connections: Array<{ x: number; y: number; id: string }>;
  outputX: number;
  outputY: number;
}

const SpiderWebConnector: React.FC = () => {
  const centerX = 400;
  const centerY = 300;
  const outputX = 600;
  const outputY = 300;
  const connections = [
    { x: 100, y: 100, id: '1' },
    { x: 200, y: 150, id: '2' },
    { x: 300, y: 100, id: '3' },
    { x: 150, y: 250, id: '4' },
    { x: 250, y: 300, id: '5' },
    { x: 350, y: 250, id: '6' }
  ];

  return (
    <svg 
      className="absolute inset-0 pointer-events-none z-10"
      style={{ width: '100%', height: '100%' }}
    >
      <defs>
        <marker
          id="arrowhead"
          markerWidth="10"
          markerHeight="7"
          refX="9"
          refY="3.5"
          orient="auto"
        >
          <polygon
            points="0 0, 10 3.5, 0 7"
            fill="#3b82f6"
          />
        </marker>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
          <feMerge> 
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      
      {/* Connection lines from boxes to center hub */}
      {connections.map((conn, index) => (
        <line
          key={`input-${index}`}
          x1={conn.x}
          y1={conn.y}
          x2={centerX}
          y2={centerY}
          stroke="#3b82f6"
          strokeWidth="2"
          strokeDasharray="5,5"
          filter="url(#glow)"
          markerEnd="url(#arrowhead)"
        />
      ))}
      
      {/* Center hub circle */}
      <circle
        cx={centerX}
        cy={centerY}
        r="8"
        fill="#1e40af"
        stroke="#3b82f6"
        strokeWidth="3"
        filter="url(#glow)"
      />
      
      {/* Output line from center to endpoint */}
      <line
        x1={centerX}
        y1={centerY}
        x2={outputX}
        y2={outputY}
        stroke="#10b981"
        strokeWidth="4"
        markerEnd="url(#arrowhead)"
        filter="url(#glow)"
      />
      
      {/* Output endpoint */}
      <circle
        cx={outputX}
        cy={outputY}
        r="6"
        fill="#059669"
        stroke="#10b981"
        strokeWidth="2"
      />
    </svg>
  );
};

export { SpiderWebConnector };
export default SpiderWebConnector;