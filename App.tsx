
import React, { useState, useCallback, useRef } from 'react';
import type { InputType, SummaryResult } from './types';
import { summarizeContent } from './services/geminiService';
import { extractTextFromPdf } from './services/contentExtractor';
import Loader from './components/Loader';
import SummarySection from './components/SummarySection';
import { TextIcon, PdfIcon, UrlIcon } from './components/Icons';

const App: React.FC = () => {
  const [inputType, setInputType] = useState<InputType>('text');
  const [textContent, setTextContent] = useState('');
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState('');

  const [summary, setSummary] = useState<SummaryResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setPdfFile(file);
      setFileName(file.name);
      setError(null);
      setSummary(null);
    }
  };

  const handleSubmit = useCallback(async () => {
    setError(null);
    setSummary(null);
    setIsLoading(true);

    try {
      let content = '';
      if (inputType === 'text') {
        if (!textContent.trim()) {
            throw new Error("Text content cannot be empty.");
        }
        content = textContent;
        setLoadingMessage('Analyzing text...');
      } else if (inputType === 'pdf') {
        if (!pdfFile) {
          throw new Error('Please select a PDF file.');
        }
        setLoadingMessage('Parsing PDF...');
        content = await extractTextFromPdf(pdfFile);
        setLoadingMessage('Analyzing content...');
      }

      const result = await summarizeContent(content);
      setSummary(result);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred.');
      }
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  }, [inputType, textContent, pdfFile]);

  const renderInput = () => {
    switch (inputType) {
      case 'text':
        return (
          <textarea
            className="w-full h-48 p-3 bg-gray-800 border border-gray-600 rounded-md text-gray-200 font-mono focus:ring-2 focus:ring-cyan-500 focus:outline-none transition-shadow"
            placeholder="Paste your research text here..."
            value={textContent}
            onChange={(e) => setTextContent(e.target.value)}
            disabled={isLoading}
          />
        );
      case 'pdf':
        return (
          <div>
            <input
              type="file"
              accept=".pdf"
              onChange={handleFileChange}
              className="hidden"
              ref={fileInputRef}
              disabled={isLoading}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center justify-center p-3 bg-gray-700 hover:bg-gray-600 border border-dashed border-gray-500 rounded-md text-gray-300 font-mono transition-colors disabled:opacity-50"
              disabled={isLoading}
            >
              <PdfIcon />
              {fileName ? `Selected: ${fileName}` : 'Select PDF File'}
            </button>
            {fileName && (
              <p className="text-xs text-center mt-2 text-gray-400">Click button again to choose a different file.</p>
            )}
          </div>
        );
      default:
        return null;
    }
  };
  
  const renderTab = (type: InputType, label: string, icon: React.ReactNode) => {
    const isActive = inputType === type;
    const isDisabled = type === 'url';
    return (
        <button
            onClick={() => !isDisabled && setInputType(type)}
            disabled={isDisabled}
            className={`flex items-center justify-center px-4 py-2 text-sm font-medium rounded-t-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                isActive
                ? 'bg-gray-800 text-cyan-400 border-b-2 border-cyan-400'
                : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
            } ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
            {icon}
            {label}
        </button>
    );
  };


  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 sm:p-6 md:p-8 font-sans">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-cyan-400 font-mono tracking-wider">
            Research Assistant CLI
          </h1>
          <p className="text-gray-400 mt-2">
            Your AI-powered partner for summarizing research content.
          </p>
        </header>

        <main className="bg-black/20 p-6 rounded-lg shadow-2xl border border-gray-700">
          <div className="border-b border-gray-700 mb-4">
              <div className="flex -mb-px space-x-2">
                  {renderTab('text', 'Text Input', <TextIcon />)}
                  {renderTab('pdf', 'PDF File', <PdfIcon />)}
                  {renderTab('url', 'URL', <UrlIcon />)}
              </div>
          </div>

          <div className="mb-4">
            {renderInput()}
            {inputType === 'url' && (
              <div className="mt-2 text-sm text-yellow-400 bg-yellow-900/50 p-3 rounded-md font-mono">
                <p><strong>NOTE:</strong> URL summarization is currently disabled. This feature requires a server-side component to bypass browser security restrictions (CORS) which is not available in this client-only application.</p>
              </div>
            )}
          </div>

          <button
            onClick={handleSubmit}
            disabled={isLoading || (inputType === 'text' && !textContent.trim()) || (inputType === 'pdf' && !pdfFile)}
            className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 px-4 rounded-md transition-all duration-300 transform active:scale-95 disabled:bg-gray-600 disabled:cursor-not-allowed disabled:scale-100 flex items-center justify-center"
          >
            {isLoading ? 'ANALYZING...' : 'SUMMARIZE'}
            {!isLoading && 
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            }
          </button>
          
          <div className="mt-6 min-h-[100px]">
            {isLoading && <Loader message={loadingMessage} />}
            {error && (
              <div className="bg-red-900/50 border border-red-500 text-red-300 p-4 rounded-md font-mono">
                <p className="font-bold">Error:</p>
                <p>{error}</p>
              </div>
            )}
            {summary && (
              <div className="space-y-4 p-4 bg-gray-900 border border-gray-700 rounded-lg animate-fade-in font-mono text-sm">
                <SummarySection label="Title & Topic" content={`${summary.title} / ${summary.topic}`} />
                <SummarySection label="Research Question" content={summary.research_question} />
                <SummarySection label="Methods" content={summary.methods} />
                <SummarySection label="Results" content={summary.results} />
                <SummarySection label="Key Takeaways" content={summary.key_takeaways} />
              </div>
            )}
             {!summary && !isLoading && !error && (
                <div className="text-center text-gray-500 font-mono py-8">
                    <p>&gt; Your summary will appear here.</p>
                    <p>&gt; Provide some content and click "SUMMARIZE".</p>
                </div>
            )}
          </div>
        </main>

        <footer className="text-center mt-8 text-gray-600 text-xs font-mono">
          <p>Powered by Gemini 2.5 Pro</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
