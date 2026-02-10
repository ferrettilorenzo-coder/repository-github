
import React, { useState } from 'react';
import { analyzeCustomerReviews } from './services/geminiService';
import { AnalysisResult } from './types';
import SentimentChart from './components/SentimentChart';
import WordCloud from './components/WordCloud';
import ChatBot from './components/ChatBot';

function App() {
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!inputText.trim()) return;
    setIsLoading(true);
    setError(null);
    try {
      const result = await analyzeCustomerReviews(inputText);
      setData(result);
    } catch (err) {
      console.error(err);
      setError("Analysis failed. Please try again with valid text data.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      {/* Navigation */}
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">S</div>
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">Sentix</span>
        </div>
        <div className="text-sm font-medium text-slate-500">
          AI-Powered Sentiment Analysis
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 pt-8">
        {!data && (
          <div className="max-w-2xl mx-auto mt-12 text-center">
            <h1 className="text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">
              Unlock Deep Customer Insights
            </h1>
            <p className="text-lg text-slate-600 mb-8 leading-relaxed">
              Paste your raw customer reviews below. Our AI will analyze trends, identify frequent complaints, and provide an actionable executive summary.
            </p>
            
            <div className="relative group">
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Paste your raw text reviews here (e.g., from surveys, social media, or support tickets)..."
                className="w-full h-64 p-6 bg-white border-2 border-slate-200 rounded-2xl shadow-sm focus:border-indigo-500 focus:ring-0 transition-all resize-none text-slate-700 leading-relaxed"
              />
              <div className="absolute inset-0 rounded-2xl border-2 border-indigo-500 opacity-0 group-focus-within:opacity-100 pointer-events-none transition-opacity"></div>
            </div>

            <button
              onClick={handleAnalyze}
              disabled={isLoading || !inputText.trim()}
              className="mt-6 w-full py-4 bg-indigo-600 text-white font-bold rounded-2xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:translate-y-0 flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Processing Insights...
                </>
              ) : (
                <>
                  Analyze Sentiment
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
                </>
              )}
            </button>
            {error && <p className="mt-4 text-red-500 text-sm">{error}</p>}
          </div>
        )}

        {data && (
          <div className="space-y-8 animate-in fade-in duration-700">
            <div className="flex justify-between items-end">
              <div>
                <button 
                  onClick={() => setData(null)}
                  className="text-indigo-600 font-medium hover:text-indigo-700 flex items-center gap-1 mb-2 text-sm"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                  New Analysis
                </button>
                <h2 className="text-3xl font-bold text-slate-900">Analysis Dashboard</h2>
              </div>
              <div className="flex gap-4">
                <div className="bg-emerald-50 border border-emerald-100 px-4 py-2 rounded-xl text-center">
                  <span className="block text-[10px] text-emerald-600 uppercase font-bold tracking-wider">Total Reviews</span>
                  <span className="text-xl font-bold text-emerald-700">{data.reviews.length}</span>
                </div>
              </div>
            </div>

            {/* Top Cards Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Executive Summary */}
              <div className="lg:col-span-2 bg-white rounded-2xl p-8 border border-slate-200 shadow-sm">
                <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <svg className="w-6 h-6 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                  Executive Summary
                </h3>
                <p className="text-slate-600 leading-relaxed mb-6">
                  {data.executiveSummary}
                </p>
                
                <h4 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
                  <svg className="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                  Top 3 Actionable Improvements
                </h4>
                <ul className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {data.actionableItems.map((item, idx) => (
                    <li key={idx} className="bg-slate-50 border border-slate-100 p-4 rounded-xl">
                      <div className="w-6 h-6 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-xs font-bold mb-2">
                        {idx + 1}
                      </div>
                      <p className="text-sm font-medium text-slate-700 leading-tight">
                        {item}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Word Cloud */}
              <WordCloud data={data.wordCloudData} />
            </div>

            {/* Trend Chart Row */}
            <div className="grid grid-cols-1 gap-6">
              <SentimentChart data={data.reviews} />
            </div>

            {/* Individual Reviews Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h3 className="font-bold text-slate-800">Review Breakdown</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-medium">
                      <th className="px-6 py-4">Date</th>
                      <th className="px-6 py-4">Sentiment</th>
                      <th className="px-6 py-4">Key Phrases</th>
                      <th className="px-6 py-4">Summary</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.reviews.map((review, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-slate-500">{review.date}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                            review.sentiment > 0.3 ? 'bg-emerald-100 text-emerald-700' :
                            review.sentiment < -0.3 ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-700'
                          }`}>
                            {(review.sentiment * 100).toFixed(0)}%
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-wrap gap-1">
                            {review.keyPhrases.slice(0, 3).map((p, i) => (
                              <span key={i} className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded text-[10px]">{p}</span>
                            ))}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-slate-600 line-clamp-1 max-w-xs">{review.summary}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            
            <ChatBot context={data} />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
