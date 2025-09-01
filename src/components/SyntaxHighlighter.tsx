// HYDN_TAGS: ["component","syntaxhighlighter","hydn"]
import React from 'react';

interface SyntaxHighlighterProps {
  code: string;
  language?: string;
  className?: string;
}

const SyntaxHighlighter: React.FC<SyntaxHighlighterProps> = ({ 
  code, 
  language = 'typescript',
  className = '' 
}) => {
  const highlightCode = (text: string) => {
    // Simple syntax highlighting for TypeScript/JavaScript
    let highlighted = text;
    
    // Keywords
    const keywords = [
      'import', 'export', 'default', 'const', 'let', 'var', 'function', 'return',
      'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'break', 'continue',
      'class', 'interface', 'type', 'extends', 'implements', 'public', 'private',
      'protected', 'static', 'async', 'await', 'try', 'catch', 'finally', 'throw'
    ];
    
    keywords.forEach(keyword => {
      const regex = new RegExp(`\\b${keyword}\\b`, 'g');
      highlighted = highlighted.replace(regex, `<span class="text-purple-400 font-semibold">${keyword}</span>`);
    });
    
    // Strings
    highlighted = highlighted.replace(
      /(["'`])((?:\\.|(?!\1)[^\\])*?)\1/g,
      '<span class="text-green-400">$1$2$1</span>'
    );
    
    // Comments
    highlighted = highlighted.replace(
      /\/\/.*$/gm,
      '<span class="text-gray-500 italic">$&</span>'
    );
    
    highlighted = highlighted.replace(
      /\/\*[\s\S]*?\*\//g,
      '<span class="text-gray-500 italic">$&</span>'
    );
    
    // Numbers
    highlighted = highlighted.replace(
      /\b\d+\.?\d*\b/g,
      '<span class="text-yellow-400">$&</span>'
    );
    
    // JSX/HTML tags
    highlighted = highlighted.replace(
      /<\/?[a-zA-Z][^>]*>/g,
      '<span class="text-blue-400">$&</span>'
    );
    
    return highlighted;
  };

  return (
    <pre 
      className={`bg-gray-900 text-white p-4 rounded-lg overflow-auto font-mono text-sm ${className}`}
      dangerouslySetInnerHTML={{ __html: highlightCode(code) }}
    />
  );
};

export default SyntaxHighlighter;