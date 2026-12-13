import { JsonTreeViewer } from './components/JsonTreeViewer.tsx';
import { sampleData } from './data/sampleData.ts';
import './App.css';
export default function App() {
  return <main className="app-shell"><nav className="topbar"><div className="brand-mark">{`{ }`}</div><span>DEVTOOLS <b>/</b> JSON VIEWER</span><span className="topbar-right">STANDALONE DEMO <i /></span></nav><section className="intro"><p className="eyebrow">FRONTEND DEVELOPMENT · ASSESSMENT FE-060</p><h1>Understand your data<span>.</span></h1><p>A lightweight, reusable JSON tree viewer. Expand nested structures, search object keys, and inspect synthetic data.</p></section><JsonTreeViewer data={sampleData} title="Sample data explorer" initialExpandedDepth={1} /><p className="page-note">Built with React + TypeScript · Fictional data only · No external service integration</p></main>;
}
