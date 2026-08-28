import React, { useState } from 'react';
import { FLASK_ENDPOINTS, FLASK_ARCHITECTURE_CODE, FlaskEndpointDoc } from '../../data/sampleApiDocs';
import {
  Code2,
  Play,
  Copy,
  Check,
  Server,
  Layers,
  Terminal,
  FileCode,
  Sparkles,
  Zap,
  Globe,
} from 'lucide-react';

export const FlaskApiExplorer: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'console' | 'python_code'>('console');
  const [selectedEndpointId, setSelectedEndpointId] = useState<string>(FLASK_ENDPOINTS[0].id);
  const [customPayload, setCustomPayload] = useState<string>(
    JSON.stringify(FLASK_ENDPOINTS[0].defaultPayload || {}, null, 2)
  );
  const [responseOutput, setResponseOutput] = useState<Record<string, any> | null>(
    FLASK_ENDPOINTS[0].sampleResponse
  );
  const [isExecuting, setIsExecuting] = useState<boolean>(false);
  const [latency, setLatency] = useState<number>(38.4);
  const [copiedCurl, setCopiedCurl] = useState<boolean>(false);
  const [copiedJson, setCopiedJson] = useState<boolean>(false);

  const selectedEndpoint =
    FLASK_ENDPOINTS.find(ep => ep.id === selectedEndpointId) || FLASK_ENDPOINTS[0];

  const handleSelectEndpoint = (endpoint: FlaskEndpointDoc) => {
    setSelectedEndpointId(endpoint.id);
    if (endpoint.defaultPayload) {
      setCustomPayload(JSON.stringify(endpoint.defaultPayload, null, 2));
    } else {
      setCustomPayload('{}');
    }
    setResponseOutput(endpoint.sampleResponse);
    setLatency(Number((25 + Math.random() * 25).toFixed(1)));
  };

  const handleExecuteRequest = () => {
    setIsExecuting(true);
    setTimeout(() => {
      let parsed = selectedEndpoint.sampleResponse;
      try {
        if (selectedEndpoint.method === 'POST') {
          const body = JSON.parse(customPayload);
          parsed = {
            ...selectedEndpoint.sampleResponse,
            symbol: body.symbol || 'NVDA',
            horizon_days: body.horizon_days || 30,
            executed_at: new Date().toISOString(),
          };
        }
      } catch (err) {
        // use default
      }
      setResponseOutput(parsed);
      setLatency(Number((20 + Math.random() * 30).toFixed(1)));
      setIsExecuting(false);
    }, 350);
  };

  const getCurlCommand = () => {
    if (selectedEndpoint.method === 'POST') {
      return `curl -X POST https://api.trendlens.ai${selectedEndpoint.path} \\
  -H "Content-Type: application/json" \\
  -d '${customPayload.replace(/\n/g, '')}'`;
    } else {
      return `curl -X GET "https://api.trendlens.ai${selectedEndpoint.path}?symbol=NVDA"`;
    }
  };

  const handleCopyCurl = () => {
    navigator.clipboard.writeText(getCurlCommand());
    setCopiedCurl(true);
    setTimeout(() => setCopiedCurl(false), 2000);
  };

  const handleCopyJson = () => {
    if (responseOutput) {
      navigator.clipboard.writeText(JSON.stringify(responseOutput, null, 2));
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 2000);
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Banner & Mode Toggle */}
      <div className="rounded-xl border border-slate-800 bg-[#121217] p-5 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-400">
              <Server className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">
                RESTful Flask API Architecture & Predictive Analytics Hub
              </h2>
              <p className="text-xs text-slate-400">
                Designed RESTful APIs using Flask for data processing and predictive analytics delivery
              </p>
            </div>
          </div>

          {/* Tab Switcher */}
          <div className="flex items-center rounded bg-[#0F0F12] p-0.5 border border-slate-800">
            <button
              onClick={() => setActiveTab('console')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-medium rounded transition-colors ${
                activeTab === 'console'
                  ? 'bg-slate-800/60 text-emerald-400 border border-emerald-500/30 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              <span>Interactive Console</span>
            </button>

            <button
              onClick={() => setActiveTab('python_code')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-medium rounded transition-colors ${
                activeTab === 'python_code'
                  ? 'bg-slate-800/60 text-emerald-400 border border-emerald-500/30 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileCode className="h-3.5 w-3.5" />
              <span>Python Backend Architecture</span>
            </button>
          </div>
        </div>

        {/* Info stats */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400">
          <div className="flex items-center gap-4">
            <span>Base URL: <code className="text-emerald-400">https://api.trendlens.ai</code></span>
            <span>Auth: <code className="text-cyan-400">Bearer &lt;TOKEN&gt; / API Key</code></span>
            <span>Protocol: <code className="text-indigo-400">HTTP/2 REST + JSON</code></span>
          </div>
          <div className="flex items-center gap-1.5 text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 rounded">
            <span className="h-2 w-2 rounded-full bg-emerald-400"></span>
            <span>Flask Production Workers (Gunicorn WSGI)</span>
          </div>
        </div>
      </div>

      {activeTab === 'console' ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Left Column: Endpoints Catalog (4 Cols) */}
          <div className="lg:col-span-4 rounded-xl border border-slate-800 bg-[#121217] p-5 shadow-lg">
            <div className="text-xs font-mono text-slate-500 uppercase mb-3 font-semibold">
              RESTful Endpoints ({FLASK_ENDPOINTS.length})
            </div>
            <div className="space-y-2">
              {FLASK_ENDPOINTS.map(ep => {
                const isSelected = ep.id === selectedEndpointId;
                const isPost = ep.method === 'POST';

                return (
                  <button
                    key={ep.id}
                    onClick={() => handleSelectEndpoint(ep)}
                    className={`w-full text-left rounded p-2.5 transition-all border ${
                      isSelected
                        ? 'border-emerald-500/60 bg-emerald-500/10 shadow-sm'
                        : 'border-slate-800 bg-[#0F0F12] hover:border-slate-700 hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-mono font-bold ${
                          isPost ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40'
                        }`}
                      >
                        {ep.method}
                      </span>
                      <span className="font-mono text-xs font-semibold text-white">
                        {ep.path}
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] text-slate-400 truncate">{ep.summary}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Interactive Runner & JSON Inspector (8 Cols) */}
          <div className="lg:col-span-8 space-y-4">
            {/* Request Builder Card */}
            <div className="rounded-xl border border-slate-800 bg-[#121217] p-5 shadow-lg">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded px-2 py-0.5 text-xs font-mono font-bold ${
                        selectedEndpoint.method === 'POST'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                          : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40'
                      }`}
                    >
                      {selectedEndpoint.method}
                    </span>
                    <h3 className="font-mono text-sm font-bold text-white">
                      {selectedEndpoint.path}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{selectedEndpoint.description}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopyCurl}
                    className="flex items-center gap-1 rounded border border-slate-800 bg-[#0F0F12] px-2.5 py-1 text-xs font-mono text-slate-300 hover:border-slate-700"
                  >
                    {copiedCurl ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedCurl ? 'Copied' : 'Copy cURL'}</span>
                  </button>

                  <button
                    disabled={isExecuting}
                    onClick={handleExecuteRequest}
                    className="flex items-center gap-1.5 rounded bg-emerald-600 px-3.5 py-1.5 text-xs font-mono font-bold text-white shadow-md hover:bg-emerald-500 active:scale-95 disabled:opacity-50"
                  >
                    <Play className="h-3 w-3 fill-current" />
                    <span>{isExecuting ? 'PROCESSING...' : 'SEND REQUEST'}</span>
                  </button>
                </div>
              </div>

              {/* Request Payload Area */}
              {selectedEndpoint.method === 'POST' ? (
                <div className="mt-3">
                  <div className="text-[11px] font-mono text-slate-500 uppercase mb-1">
                    JSON Request Body (application/json)
                  </div>
                  <textarea
                    rows={4}
                    value={customPayload}
                    onChange={e => setCustomPayload(e.target.value)}
                    className="w-full rounded border border-slate-800 bg-[#0A0A0B] p-2.5 font-mono text-xs text-emerald-400 focus:border-emerald-500 focus:outline-none"
                  ></textarea>
                </div>
              ) : (
                <div className="mt-3">
                  <div className="text-[11px] font-mono text-slate-500 uppercase mb-1">Query Parameters</div>
                  <div className="rounded bg-[#0A0A0B] border border-slate-800 p-2.5 text-xs font-mono space-y-1">
                    {selectedEndpoint.queryParams?.map((q, i) => (
                      <div key={i} className="flex items-center justify-between text-slate-300">
                        <span>
                          <strong className="text-cyan-400">{q.name}</strong> ({q.type})
                        </span>
                        <span className="text-slate-500">default: {q.default}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Response Output Inspector */}
            <div className="rounded-xl border border-slate-800 bg-[#121217] p-5 shadow-lg">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <div className="flex items-center gap-3 text-xs font-mono">
                  <span className="font-semibold text-white">Response Payload</span>
                  <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[11px] font-bold text-emerald-400 border border-emerald-500/40">
                    200 OK
                  </span>
                  <span className="text-slate-400">Latency: <strong className="text-cyan-400">{latency} ms</strong></span>
                </div>

                <button
                  onClick={handleCopyJson}
                  className="flex items-center gap-1 text-xs font-mono text-slate-400 hover:text-slate-200"
                >
                  {copiedJson ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                  <span>{copiedJson ? 'Copied JSON' : 'Copy JSON'}</span>
                </button>
              </div>

              <div className="mt-3 max-h-72 overflow-y-auto rounded bg-[#0A0A0B] p-3 font-mono text-xs text-slate-300 border border-slate-800 scrollbar-none">
                <pre className="text-emerald-400/90 whitespace-pre-wrap">
                  {JSON.stringify(responseOutput, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Python Flask Backend Architecture Tab */
        <div className="rounded-xl border border-slate-800 bg-[#121217] p-5 shadow-lg">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-400">
                <FileCode className="h-3.5 w-3.5" />
              </div>
              <h3 className="text-sm font-semibold text-white">
                app.py – Flask RESTful Machine Learning Microservice
              </h3>
            </div>
            <span className="text-xs font-mono text-slate-500">Python 3.11 | Flask 3.0 | PyTorch | XGBoost</span>
          </div>

          <div className="mt-3 max-h-[500px] overflow-y-auto rounded bg-[#0A0A0B] p-4 font-mono text-xs text-slate-300 border border-slate-800">
            <pre className="whitespace-pre text-emerald-300/90 font-mono leading-relaxed">
              {FLASK_ARCHITECTURE_CODE}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
