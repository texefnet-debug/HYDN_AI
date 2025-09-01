// HYDN_TAGS: ["component","languageselector","hydn"]
import React from 'react';
import { Button } from './ui/button';
import Languages from 'lucide-react/dist/esm/icons/languages.js';

interface LanguageSelectorProps {
  language: 'en' | 'es';
  onLanguageChange: (lang: 'en' | 'es') => void;
}

const LanguageSelector: React.FC<LanguageSelectorProps> = ({ language, onLanguageChange }) => {
  return (
    <div className="flex gap-2">
      <Button
        variant={language === 'en' ? 'default' : 'outline'}
        onClick={() => onLanguageChange('en')}
        className="flex items-center gap-2"
        size="sm"
      >
        <Languages className="w-4 h-4" />
        English
      </Button>
      <Button
        variant={language === 'es' ? 'default' : 'outline'}
        onClick={() => onLanguageChange('es')}
        className="flex items-center gap-2"
        size="sm"
      >
        <Languages className="w-4 h-4" />
        Español
      </Button>
    </div>
  );
};

export default LanguageSelector;