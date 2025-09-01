// HYDN_TAGS: ["component","screenshotviewer","hydn"]
import React, { useState } from 'react';
import { Button } from './ui/button';

interface ScreenshotViewerProps {
  screenshots: Array<{
    id: string;
    agentId: string;
    timestamp: string;
    url: string;
    filename: string;
  }>;
}

const ScreenshotViewer: React.FC<ScreenshotViewerProps> = ({ screenshots }) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  return (
    <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
      <h3 className="text-white font-semibold mb-4">Screenshots</h3>
      
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {screenshots.map((screenshot) => (
          <div key={screenshot.id} className="relative group">
            <img
              src={`/screenshots/${screenshot.filename}`}
              alt={`Screenshot from ${screenshot.agentId}`}
              className="w-full h-32 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => setSelectedImage(`/screenshots/${screenshot.filename}`)}
            />
            <div className="absolute bottom-2 left-2 right-2">
              <div className="bg-black bg-opacity-75 rounded px-2 py-1">
                <p className="text-white text-xs truncate">{screenshot.agentId}</p>
                <p className="text-gray-300 text-xs">{screenshot.timestamp}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {screenshots.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-400">No screenshots available</p>
        </div>
      )}

      {/* Modal for full-size image */}
      {selectedImage && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50" onClick={() => setSelectedImage(null)}>
          <div className="max-w-4xl max-h-full p-4">
            <img src={selectedImage} alt="Full size screenshot" className="max-w-full max-h-full rounded-lg" />
            <Button
              onClick={() => setSelectedImage(null)}
              className="absolute top-4 right-4 bg-gray-800 hover:bg-gray-700"
            >
              Close
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export { ScreenshotViewer };
export default ScreenshotViewer;