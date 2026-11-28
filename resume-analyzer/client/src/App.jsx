import { useCallback, useEffect, useState } from 'react';
import Navbar from './components/Navbar.jsx';
import Sidebar from './components/Sidebar.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Analysis from './pages/Analysis.jsx';
import Assistant from './pages/Assistant.jsx';
import { getHealth, analyzeResume, matchJob } from './services/api.js';
import { DEMO_RESUME, DEMO_ANALYSIS, DEMO_MATCH, DEMO_JOB_DESCRIPTION } from './data/demo.js';

export default function App() {
  const [page, setPage] = useState('dashboard');
  const [menuOpen, setMenuOpen] = useState(false);
  const [health, setHealth] = useState(null);

  const [resume, setResume] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [match, setMatch] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [isDemo, setIsDemo] = useState(false);

  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState('');
  const [matching, setMatching] = useState(false);
  const [matchError, setMatchError] = useState('');
  const [history, setHistory] = useState([]); // in-memory only, never persisted

  useEffect(() => {
    getHealth().then(setHealth).catch(() => setHealth({ aiConfigured: false, provider: null, offline: true }));
  }, []);

  const navigate = useCallback((p) => {
    setPage(p);
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
  }, []);

  const resetResults = () => {
    setAnalysis(null);
    setMatch(null);
    setAnalyzeError('');
    setMatchError('');
  };

  const handleParsed = (parsed) => {
    resetResults();
    setIsDemo(false);
    setResume(parsed);
  };

  const clearResume = () => {
    resetResults();
    setResume(null);
    setIsDemo(false);
    setJobDescription('');
  };

  const loadDemo = () => {
    setResume(DEMO_RESUME);
    setAnalysis(DEMO_ANALYSIS);
    setMatch(DEMO_MATCH);
    setJobDescription(DEMO_JOB_DESCRIPTION);
    setIsDemo(true);
  };

  const handleAnalyze = async () => {
    if (!resume || isDemo) return;
    setAnalyzing(true);
    setAnalyzeError('');
    try {
      const result = await analyzeResume(resume.text);
      setAnalysis(result);
      setHistory((h) => [{ id: Date.now(), time: Date.now(), resume, analysis: result, match: null }, ...h].slice(0, 5));
      navigate('analysis');
    } catch (err) {
      setAnalyzeError(err.message || 'The analysis failed. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleMatch = async () => {
    if (!resume || isDemo) return;
    setMatching(true);
    setMatchError('');
    try {
      setMatch(await matchJob(resume.text, jobDescription));
    } catch (err) {
      setMatchError(err.message || 'The job match failed. Please try again.');
    } finally {
      setMatching(false);
    }
  };

  const openHistory = (item) => {
    setResume(item.resume);
    setAnalysis(item.analysis);
    setMatch(item.match);
    setIsDemo(false);
    navigate('analysis');
  };

  const app = {
    health, resume, analysis, match, jobDescription, setJobDescription, isDemo,
    analyzing, analyzeError, matching, matchError, history,
    navigate, handleParsed, clearResume, loadDemo, handleAnalyze, handleMatch, openHistory,
  };

  return (
    <div className="app">
      <Sidebar page={page} onNavigate={navigate} open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="main">
        <Navbar onMenu={() => setMenuOpen(true)} aiConfigured={Boolean(health?.aiConfigured)} healthKnown={Boolean(health)} />
        <main className="content">
          {health?.offline && (
            <div className="notice error" role="alert">Cannot reach the server. Start the backend with <code>npm run dev</code> from the project root.</div>
          )}
          {page === 'dashboard' && <Dashboard app={app} />}
          {page === 'analysis' && <Analysis app={app} />}
          {page === 'assistant' && <Assistant app={app} />}
        </main>
      </div>
    </div>
  );
}
