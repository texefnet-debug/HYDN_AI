// HYDN_TAGS: ["page","generatorspage","hydn"]
import React from 'react';
import Generators from '../components/Generators';

const GeneratorsPage: React.FC = () => (
  <div className="p-6">
    <h1 className="text-2xl font-bold text-white mb-4">Generators</h1>
    <Generators />
  </div>
);

export default GeneratorsPage;
