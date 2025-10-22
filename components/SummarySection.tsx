
import React from 'react';

interface SummarySectionProps {
  label: string;
  content: string | string[];
}

const SummarySection: React.FC<SummarySectionProps> = ({ label, content }) => {
  return (
    <div className="mb-4">
      <p className="text-green-400 select-none">
        <span className="text-cyan-400">$</span> {label}
      </p>
      {Array.isArray(content) ? (
        <ul className="mt-1 list-disc list-inside pl-4 text-gray-200">
          {content.map((item, index) => (
            <li key={index} className="leading-relaxed">{item}</li>
          ))}
        </ul>
      ) : (
        <p className="text-gray-200 leading-relaxed whitespace-pre-wrap">{content}</p>
      )}
    </div>
  );
};

export default SummarySection;
