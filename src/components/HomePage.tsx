// HYDN_TAGS: ["component","homepage","hydn"]
import React from 'react';
import ToolGrid from '@/components/ToolGrid';
import FloatingChatWidget from '@/components/FloatingChatWidget';

const HomePage: React.FC = () => {
  return (
    <div className="relative">
      {/* Professional Tool Grid with 16+ boxes */}
      <ToolGrid />
      
      {/* Floating Chat Widget */}
      <FloatingChatWidget />
    </div>
  );
};

export default HomePage;