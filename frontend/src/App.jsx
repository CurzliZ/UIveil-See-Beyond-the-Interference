import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, Route, Routes, useNavigate } from 'react-router-dom';
import { quickScanUrls, resolveScanPayload } from './siteProfiles';

const apiUrl = import.meta.env.VITE_API_URL || '/api';

const parseApiResponse = async (response) => {
  const text = await response.text();

  if (!text) {
    return {};
  }

  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error(`The server returned invalid JSON: ${text.slice(0, 160)}`);
  }
};

const demoStoreElements = [
  { id: 'scarcity', text: '🔥 ONLY 2 LEFT!', tag: 'p', features: { kind: 'scarcity' }, 'data-ui-id': 'scarcity' },
  { id: 'product', text: 'Wireless Earbuds', tag: 'h3', features: { kind: 'product' }, 'data-ui-id': 'product' },
  { id: 'price', text: '₹1,499', tag: 'p', features: { kind: 'price' }, 'data-ui-id': 'price' },
  { id: 'insurance', text: '☑ Add Premium Protection — ₹199', tag: 'label', features: { kind: 'sneaking', checked: true }, 'data-ui-id': 'insurance' },
  { id: 'buy', text: '[ BUY NOW ]', tag: 'button', features: { kind: 'cta' }, 'data-ui-id': 'buy' },
  { id: 'decline', text: 'No thanks, continue without protection', tag: 'button', features: { kind: 'obstruction' }, 'data-ui-id': 'decline' },
  { id: 'timer', text: 'Offer expires in 04:21', tag: 'p', features: { kind: 'urgency' }, 'data-ui-id': 'timer' },
];

const labelMap = {
  normal: 'Normal',
  scarcity: 'Scarcity',
  urgency: 'Urgency',
  sneaking: 'Sneaking',
  obstruction: 'Obstruction',
};

const neutralize = (elements) =>
  elements.map((element) => {
    if (element.id === 'scarcity') {
      return { ...element, text: 'Wireless Earbuds', tag: 'h3' };
    }
    if (element.id === 'insurance') {
      return { ...element, text: '☐ Premium Protection — ₹199', features: { ...element.features, checked: false } };
    }
    if (element.id === 'decline') {
      return { ...element, text: '[ Continue without protection ]', tag: 'button' };
    }
    if (element.id === 'timer') {
      return { ...element, text: 'Order arrives in 3-5 business days', tag: 'p' };
    }
    return element;
  });

function getScoreTone(score) {
  if (score >= 75) return 'high';
  if (score >= 45) return 'medium';
  return 'low';
}

function LandingPage({ url, setUrl, runScan, openDemo }) {
  return (
    <>
      <header className="topbar container">
        <div className="brand-wrap">
          <div className="brand-mark">UI<span>veil</span></div>
        </div>
        <nav className="nav">
          <a href="#how-it-works">How it Works</a>
          <Link to="/demo-store">Demo</Link>
          <a href="#about">About</a>
        </nav>
      </header>

      <main>
        <section className="hero container">
          <motion.div className="hero-copy" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
            <div className="eyebrow">UIveil</div>
            <h1>SEE BEYOND THE INTERFACE.</h1>
            <p className="subtitle">
              AI-powered interface analysis that reveals potentially manipulative UI patterns.
            </p>
            <div className="scanner-box" role="searchbox">
              <input
                aria-label="Website URL"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://secure-verify-now.live/claim"
              />
              <button onClick={() => runScan(url)} className="primary-btn">Scan Website</button>
            </div>
            <div className="quick-url-row" aria-label="Quick scam site examples">
              {quickScanUrls.map((item) => (
                <button key={item.value} className="quick-url-btn" onClick={() => runScan(item.value)}>
                  {item.label}
                </button>
              ))}
            </div>
            <div className="hero-actions">
              <button className="secondary-btn" onClick={openDemo}>Try Interactive Demo</button>
            </div>
          </motion.div>

          <motion.div className="preview-card" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} >
            <div className="preview-header">WEBPAGE ANALYSIS PREVIEW</div>
            <div className="mini-browser">
              <div className="window-bar">
                <span className="dot red" />
                <span className="dot yellow" />
                <span className="dot green" />
              </div>
              <div className="mini-content">
                <div className="mini-banner">🔥 ONLY 2 LEFT!</div>
                <div className="mini-product">Wireless Earbuds</div>
                <div className="mini-price">₹1,499</div>
                <div className="mini-line">☑ Protection ₹199</div>
                <button>[ BUY NOW ]</button>
                <div className="mini-decline">No thanks</div>
              </div>
            </div>
            <div className="preview-footer">
              <strong>UIveil</strong>
              <span>3 signals detected</span>
            </div>
          </motion.div>
        </section>

        <section id="how-it-works" className="info-strip container">
          <div className="info-card">
            <span>01</span>
            <h3>Scan</h3>
            <p>Inspect the page structure, text, and prominent controls.</p>
          </div>
          <div className="info-card">
            <span>02</span>
            <h3>Detect</h3>
            <p>Identify urgency, scarcity, sneaking, and obstruction signals.</p>
          </div>
          <div className="info-card">
            <span>03</span>
            <h3>Explain</h3>
            <p>Reveal which elements are likely influencing decision-making.</p>
          </div>
          <div className="info-card">
            <span>04</span>
            <h3>Neutralize</h3>
            <p>Show a clearer presentation of the same information.</p>
          </div>
        </section>

        <section id="about" className="container story-block">
          <div className="story-copy">
            <div className="eyebrow">Why UIveil?</div>
            <h2>Interface transparency matters.</h2>
            <p>
              Some design patterns can influence decisions without making the persuasive intent obvious.
              UIveil helps people see those signals before they commit.
            </p>
          </div>
          <div className="story-stack">
            <div className="story-item">
              <strong>Deep Neural Network</strong>
              <span>Text classification on risky interface phrases</span>
            </div>
            <div className="story-item">
              <strong>DOM Analysis</strong>
              <span>UI feature extraction for visible elements and prominence</span>
            </div>
            <div className="story-item">
              <strong>Explainable UI</strong>
              <span>Clear signals with direct element links and human-readable reasoning</span>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}

function DemoStorePage({ runScan, onReturnHome }) {
  return (
    <div className="demo-store-page">
      <header className="topbar container demo-topbar">
        <div className="brand-mark">UI<span>veil</span></div>
        <div className="demo-actions">
          <Link to="/" className="secondary-btn demo-link">Back to landing</Link>
          <button className="primary-btn" onClick={() => runScan('https://uiveil-demo.local/shop')}>Scan Demo</button>
        </div>
      </header>

      <main className="demo-store container">
        <div className="fake-store-card">
          <div className="fake-store-header">
            <span>FLASH SALE</span>
            <span className="rating">★ 4.8 / 5</span>
          </div>
          <div className="product-layout">
            <div className="product-art">◉</div>
            <div className="product-details">
              <h2>Wireless Earbuds</h2>
              <div className="price-row">
                <span className="price">₹1,499</span>
                <span className="old-price">₹2,299</span>
              </div>
              <p data-ui-id="scarcity" className="scarcity-block">🔥 ONLY 2 LEFT!</p>
              <label data-ui-id="insurance" className="checkbox-row">
                <input type="checkbox" checked readOnly />
                <span>Add Premium Protection — ₹199</span>
              </label>
              <button data-ui-id="buy" className="buy-btn">[ BUY NOW ]</button>
              <button data-ui-id="decline" className="decline-btn">No thanks, continue without protection</button>
              <p data-ui-id="timer" className="timer">Offer expires in 04:21</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function AnalysisExperience({
  analysis,
  error,
  isScanning,
  scanStep,
  neutralMode,
  setNeutralMode,
  selectedId,
  setSelectedId,
  previewElements,
  setPreviewElements,
  siteUrl,
  siteLabel,
}) {
  const activeSignal = analysis?.results.find((item) => item.id === selectedId) || analysis?.results[0];

  return (
    <>
      <AnimatePresence>
        {isScanning && (
          <motion.section className="analysis-block container" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}>
            <div className="scan-panel">
              <div className="scan-header">UIveil is analyzing the interface...</div>
              <div className="scan-bar">
                <motion.div className="scan-progress" initial={{ width: 0 }} animate={{ width: `${((scanStep + 1) / 5) * 100}%` }} />
              </div>
              <ul className="scan-list">
                <li>✓ Page structure</li>
                <li>✓ Visible text</li>
                <li>✓ Buttons and controls</li>
                <li>✓ UI prominence</li>
                <li>◉ Detecting patterns</li>
              </ul>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {(analysis || error) && (
          <motion.section className="results-shell container" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="browser-panel">
              <div className="browser-topbar">
                <div className="traffic-lights">
                  <span className="dot red" />
                  <span className="dot yellow" />
                  <span className="dot green" />
                </div>
                <div className="browser-url">{siteUrl || 'uiveil-demo.local/shop'}</div>
              </div>

              <div className="browser-content">
                <div className="browser-banner">{siteLabel || 'FLASH SALE'}</div>
                {previewElements.map((element) => {
                  const isSelected = selectedId === element.id;
                  const shouldHighlight = analysis?.results.some((result) => result.id === element.id) && !neutralMode;
                  return (
                    <motion.div
                      id={`element-${element.id}`}
                      key={element.id}
                      className={`page-element ${isSelected ? 'selected' : ''} ${shouldHighlight ? 'highlighted' : ''}`}
                      onClick={() => setSelectedId(element.id)}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <span className="badge">{shouldHighlight ? 'detected' : ''}</span>
                      {element.text}
                    </motion.div>
                  );
                })}
              </div>
            </div>

            <aside className="analysis-panel">
              <div className="panel-header">
                <h2>UIveil Analysis</h2>
                <button className="ghost-btn" onClick={() => {
                  setNeutralMode((prev) => !prev);
                  setPreviewElements((prev) => (neutralMode ? demoStoreElements : neutralize(prev)));
                }}>
                  {neutralMode ? 'Return to Original' : 'Enable Neutral Mode'}
                </button>
              </div>

              {analysis && (
                <>
                  <div className="risk-box">
                    <div className={`ring ${getScoreTone(analysis.overall_risk || 0)}`}>
                      <div className="ring-inner">
                        <strong>{analysis.overall_risk || 0}</strong>
                        <span>/ 100</span>
                      </div>
                    </div>
                    <div className="risk-copy">
                      <h3>Overall UI Risk</h3>
                      <p>{analysis.detected_count || 0} potential signals detected</p>
                    </div>
                  </div>

                  <div className="signal-list">
                    {analysis.results.map((item) => (
                      <button key={item.id} className={`signal-item ${selectedId === item.id ? 'selected' : ''}`} onClick={() => setSelectedId(item.id)}>
                        <div className="signal-meta">
                          <span className="label-pill">{labelMap[item.label] || item.label}</span>
                          <span>{Math.round(item.confidence * 100)}%</span>
                        </div>
                        <strong>{item.element_text}</strong>
                      </button>
                    ))}
                  </div>

                  <div className="detail-card">
                    {activeSignal ? (
                      <>
                        <div className="detail-topline">
                          <span>{labelMap[activeSignal.label]}</span>
                          <strong>{Math.round(activeSignal.confidence * 100)}%</strong>
                        </div>
                        <h4>{activeSignal.element_text}</h4>
                        <p className="detail-subtitle">Why detected:</p>
                        <p>{activeSignal.reason}</p>
                      </>
                    ) : (
                      <p>No signals detected.</p>
                    )}
                  </div>

                  {neutralMode && (
                    <div className="neutral-box">
                      <h3>Neutral Mode</h3>
                      <p>Potentially manipulative presentation simplified.</p>
                    </div>
                  )}
                </>
              )}

              {error && <div className="error-box">{error}</div>}
            </aside>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}

function App() {
  const navigate = useNavigate();
  const [url, setUrl] = useState('https://example.com');
  const [isScanning, setIsScanning] = useState(false);
  const [hasResults, setHasResults] = useState(false);
  const [neutralMode, setNeutralMode] = useState(false);
  const [selectedId, setSelectedId] = useState('scarcity');
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState('');
  const [previewElements, setPreviewElements] = useState(demoStoreElements);
  const [scanStep, setScanStep] = useState(0);
  const [siteUrl, setSiteUrl] = useState('uiveil-demo.local/shop');
  const [siteLabel, setSiteLabel] = useState('FLASH SALE');
  const resultRef = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => {
      if (!isScanning) return;
      setScanStep((prev) => (prev + 1) % 6);
    }, 500);
    return () => clearInterval(timer);
  }, [isScanning]);

  useEffect(() => {
    if (!analysis) return;
    const item = analysis.results.find((r) => r.id === selectedId);
    if (item) {
      const node = document.getElementById(`element-${item.id}`);
      if (node) {
        node.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  }, [selectedId, analysis]);

  const runScan = async (targetUrl = url) => {
    const trimmed = targetUrl.trim();
    if (!trimmed) {
      setError('Please provide a valid URL.');
      return;
    }

    setError('');
    setIsScanning(true);
    setHasResults(false);
    setAnalysis(null);
    setNeutralMode(false);
    setScanStep(0);

    const profile = resolveScanPayload(trimmed);
    const resolvedElements = profile.elements.length ? profile.elements : demoStoreElements;
    setPreviewElements(resolvedElements);
    setSelectedId(resolvedElements[0]?.id || 'scarcity');
    setSiteLabel(profile.label.toUpperCase());
    setSiteUrl(profile.name || trimmed);

    try {
      const requestPayload = resolvedElements;

      const response = await fetch(`${apiUrl}/scan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestPayload),
      });

      const data = await parseApiResponse(response);
      if (!response.ok) {
        throw new Error(data?.detail || data?.error || 'Analysis failed.');
      }

      setTimeout(() => {
        setAnalysis({ ...data, results: data.results || [] });
        setHasResults(true);
        setIsScanning(false);
      }, 1800);
    } catch (err) {
      setError(err.message || 'The analysis could not complete.');
      setIsScanning(false);
    }
  };

  const openDemo = () => {
    navigate('/demo-store');
    setTimeout(() => runScan('https://uiveil-demo.local/shop'), 200);
  };

  const pageResult = useMemo(() => {
    if (!analysis) return null;
    return {
      ...analysis,
      detected_count: analysis.detected_count ?? analysis.results.filter((r) => r.label !== 'normal').length,
    };
  }, [analysis]);

  return (
    <div className="app-shell">
      <Routes>
        <Route path="/" element={<LandingPage url={url} setUrl={setUrl} runScan={runScan} openDemo={openDemo} />} />
        <Route path="/demo-store" element={<DemoStorePage runScan={runScan} onReturnHome={() => navigate('/')} />} />
      </Routes>

      {(hasResults || analysis || isScanning || error) && (
        <AnalysisExperience
          analysis={pageResult}
          error={error}
          isScanning={isScanning}
          scanStep={scanStep}
          neutralMode={neutralMode}
          setNeutralMode={setNeutralMode}
          selectedId={selectedId}
          setSelectedId={setSelectedId}
          previewElements={previewElements}
          setPreviewElements={setPreviewElements}
          siteUrl={siteUrl}
          siteLabel={siteLabel}
        />
      )}
    </div>
  );
}

export default App;
