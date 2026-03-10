import __vite__cjsImport0_react_jsxDevRuntime from "/node_modules/.vite/deps/react_jsx-dev-runtime.js?v=ce2922a4"; const jsxDEV = __vite__cjsImport0_react_jsxDevRuntime["jsxDEV"];
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import __vite__cjsImport1_react from "/node_modules/.vite/deps/react.js?v=ce2922a4"; const useState = __vite__cjsImport1_react["useState"]; const useEffect = __vite__cjsImport1_react["useEffect"];
import __vite__cjsImport2_jszip from "/node_modules/.vite/deps/jszip.js?v=ce2922a4"; const JSZip = __vite__cjsImport2_jszip.__esModule ? __vite__cjsImport2_jszip.default : __vite__cjsImport2_jszip;
import {
  Github,
  Play,
  CheckCircle2,
  XCircle,
  Loader2,
  Download,
  Settings,
  FileCode,
  ExternalLink,
  Info,
  AlertCircle,
  Copy,
  Check
} from "/node_modules/.vite/deps/lucide-react.js?v=ce2922a4";
import { motion, AnimatePresence } from "/node_modules/.vite/deps/motion_react.js?v=ce2922a4";
const WORKFLOW_YAML = `name: Build Android APK
on:
  workflow_dispatch:

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: set up JDK 17
        uses: actions/setup-java@v4
        with:
          java-version: '17'
          distribution: 'temurin'
          cache: gradle

      - name: Grant execute permission for gradlew
        run: chmod +x gradlew

      - name: Build with Gradle
        run: ./gradlew assembleDebug

      - name: Upload APK
        uses: actions/upload-artifact@v4
        with:
          name: app-debug
          path: app/build/outputs/apk/debug/app-debug.apk`;
export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem("gh_token") || "");
  const [owner, setOwner] = useState(() => localStorage.getItem("gh_owner") || "");
  const [repo, setRepo] = useState(() => localStorage.getItem("gh_repo") || "");
  const [workflowId, setWorkflowId] = useState(() => localStorage.getItem("gh_workflow") || "android.yml");
  const [runs, setRuns] = useState([]);
  const [loading, setLoading] = useState(false);
  const [triggering, setTriggering] = useState(false);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    localStorage.setItem("gh_token", token);
    localStorage.setItem("gh_owner", owner);
    localStorage.setItem("gh_repo", repo);
    localStorage.setItem("gh_workflow", workflowId);
  }, [token, owner, repo, workflowId]);
  useEffect(() => {
    if (token && owner && repo) {
      fetchRuns();
      const interval = setInterval(fetchRuns, 3e4);
      return () => clearInterval(interval);
    }
  }, [token, owner, repo]);
  const fetchRuns = async () => {
    if (!token || !owner || !repo) return;
    setLoading(true);
    try {
      const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/actions/runs?per_page=5`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!response.ok) throw new Error("Failed to fetch workflow runs");
      const data = await response.json();
      setRuns(data.workflow_runs);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  const triggerBuild = async () => {
    if (!token || !owner || !repo) {
      setError("Please fill in all configuration fields");
      return;
    }
    setTriggering(true);
    try {
      const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/actions/workflows/${workflowId}/dispatches`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ ref: "main" })
      });
      if (!response.ok) throw new Error("Failed to trigger build. Check if the workflow file exists.");
      setError(null);
      setTimeout(fetchRuns, 2e3);
    } catch (err) {
      setError(err.message);
    } finally {
      setTriggering(false);
    }
  };
  const copyYaml = () => {
    navigator.clipboard.writeText(WORKFLOW_YAML);
    setCopied(true);
    setTimeout(() => setCopied(false), 2e3);
  };
  const downloadZip = async () => {
    const zip = new JSZip();
    const githubFolder = zip.folder(".github");
    const workflowsFolder = githubFolder?.folder("workflows");
    workflowsFolder?.file("android.yml", WORKFLOW_YAML);
    const content = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(content);
    const link = document.createElement("a");
    link.href = url;
    link.download = "github-workflow-setup.zip";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  const downloadProjectZip = async () => {
    const zip = new JSZip();
    const files = {
      "package.json": `{
  "name": "gitapk-builder",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite --port=3000 --host=0.0.0.0",
    "build": "vite build",
    "preview": "vite preview",
    "lint": "tsc --noEmit"
  },
  "dependencies": {
    "@tailwindcss/vite": "^4.1.14",
    "@vitejs/plugin-react": "^5.0.4",
    "jszip": "^3.10.1",
    "lucide-react": "^0.546.0",
    "motion": "^12.23.24",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "vite": "^6.2.0"
  },
  "devDependencies": {
    "@types/node": "^22.14.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "autoprefixer": "^10.4.21",
    "tailwindcss": "^4.1.14",
    "typescript": "~5.8.2"
  }
}`,
      "tsconfig.json": `{
  "compilerOptions": {
    "target": "ES2022",
    "experimentalDecorators": true,
    "useDefineForClassFields": false,
    "module": "ESNext",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "isolatedModules": true,
    "moduleDetection": "force",
    "allowJs": true,
    "jsx": "react-jsx",
    "paths": {
      "@/*": ["./*"]
    },
    "allowImportingTsExtensions": true,
    "noEmit": true
  }
}`,
      "vite.config.ts": `import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
});`,
      "index.html": `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>GitAPK Builder</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"><\/script>
  </body>
</html>`,
      ".gitignore": `node_modules/
dist/
.DS_Store
*.log
.env*
`,
      "src/index.css": `@import "tailwindcss";`,
      "src/main.tsx": `import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);`,
      "src/App.tsx": document.documentElement.outerHTML
      // This is a placeholder, I'll use a better way
    };
    zip.file("package.json", files["package.json"]);
    zip.file("tsconfig.json", files["tsconfig.json"]);
    zip.file("vite.config.ts", files["vite.config.ts"]);
    zip.file("index.html", files["index.html"]);
    zip.file(".gitignore", files[".gitignore"]);
    zip.file("src/index.css", files["src/index.css"]);
    zip.file("src/main.tsx", files["src/main.tsx"]);
    try {
      const appRes = await fetch("/src/App.tsx");
      const appText = await appRes.text();
      zip.file("src/App.tsx", appText);
    } catch (e) {
      zip.file("src/App.tsx", "// Error fetching App.tsx source");
    }
    const content = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(content);
    const link = document.createElement("a");
    link.href = url;
    link.download = "gitapk-builder-project.zip";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  const getStatusIcon = (status, conclusion) => {
    if (status === "completed") {
      return conclusion === "success" ? /* @__PURE__ */ jsxDEV(CheckCircle2, { className: "w-5 h-5 text-emerald-500" }, void 0, false, {
        fileName: "/app/applet/src/App.tsx",
        lineNumber: 309,
        columnNumber: 11
      }, this) : /* @__PURE__ */ jsxDEV(XCircle, { className: "w-5 h-5 text-rose-500" }, void 0, false, {
        fileName: "/app/applet/src/App.tsx",
        lineNumber: 310,
        columnNumber: 11
      }, this);
    }
    return /* @__PURE__ */ jsxDEV(Loader2, { className: "w-5 h-5 text-amber-500 animate-spin" }, void 0, false, {
      fileName: "/app/applet/src/App.tsx",
      lineNumber: 312,
      columnNumber: 12
    }, this);
  };
  return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen bg-[#0A0A0A] text-zinc-100 font-sans selection:bg-emerald-500/30", children: [
    /* @__PURE__ */ jsxDEV("header", { className: "border-b border-white/5 bg-black/20 backdrop-blur-xl sticky top-0 z-50", children: /* @__PURE__ */ jsxDEV("div", { className: "max-w-7xl mx-auto px-6 h-16 flex items-center justify-between", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-3", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.3)]", children: /* @__PURE__ */ jsxDEV(Github, { className: "w-5 h-5 text-black" }, void 0, false, {
          fileName: "/app/applet/src/App.tsx",
          lineNumber: 322,
          columnNumber: 15
        }, this) }, void 0, false, {
          fileName: "/app/applet/src/App.tsx",
          lineNumber: 321,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("h1", { className: "text-lg font-semibold tracking-tight", children: "GitAPK Builder" }, void 0, false, {
          fileName: "/app/applet/src/App.tsx",
          lineNumber: 324,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/applet/src/App.tsx",
        lineNumber: 320,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-4 text-xs font-mono text-zinc-500", children: /* @__PURE__ */ jsxDEV("span", { className: "flex items-center gap-1.5", children: [
        /* @__PURE__ */ jsxDEV("div", { className: `w-2 h-2 rounded-full ${token ? "bg-emerald-500" : "bg-rose-500"}` }, void 0, false, {
          fileName: "/app/applet/src/App.tsx",
          lineNumber: 328,
          columnNumber: 15
        }, this),
        token ? "API Connected" : "Disconnected"
      ] }, void 0, true, {
        fileName: "/app/applet/src/App.tsx",
        lineNumber: 327,
        columnNumber: 13
      }, this) }, void 0, false, {
        fileName: "/app/applet/src/App.tsx",
        lineNumber: 326,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "/app/applet/src/App.tsx",
      lineNumber: 319,
      columnNumber: 9
    }, this) }, void 0, false, {
      fileName: "/app/applet/src/App.tsx",
      lineNumber: 318,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV("main", { className: "max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "lg:col-span-5 space-y-8", children: [
        /* @__PURE__ */ jsxDEV("section", { className: "bg-zinc-900/50 border border-white/5 rounded-2xl p-6 space-y-6", children: [
          /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2 text-emerald-400", children: [
            /* @__PURE__ */ jsxDEV(Settings, { className: "w-5 h-5" }, void 0, false, {
              fileName: "/app/applet/src/App.tsx",
              lineNumber: 341,
              columnNumber: 15
            }, this),
            /* @__PURE__ */ jsxDEV("h2", { className: "font-medium", children: "GitHub Configuration" }, void 0, false, {
              fileName: "/app/applet/src/App.tsx",
              lineNumber: 342,
              columnNumber: 15
            }, this)
          ] }, void 0, true, {
            fileName: "/app/applet/src/App.tsx",
            lineNumber: 340,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDEV("div", { className: "space-y-4", children: [
            /* @__PURE__ */ jsxDEV("div", { className: "space-y-1.5", children: [
              /* @__PURE__ */ jsxDEV("label", { className: "text-xs uppercase tracking-wider text-zinc-500 font-semibold", children: "Personal Access Token" }, void 0, false, {
                fileName: "/app/applet/src/App.tsx",
                lineNumber: 347,
                columnNumber: 17
              }, this),
              /* @__PURE__ */ jsxDEV(
                "input",
                {
                  type: "password",
                  value: token,
                  onChange: (e) => setToken(e.target.value),
                  placeholder: "ghp_xxxxxxxxxxxx",
                  className: "w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500/50 transition-colors"
                },
                void 0,
                false,
                {
                  fileName: "/app/applet/src/App.tsx",
                  lineNumber: 348,
                  columnNumber: 17
                },
                this
              ),
              /* @__PURE__ */ jsxDEV("p", { className: "text-[10px] text-zinc-600 flex items-center gap-1", children: [
                /* @__PURE__ */ jsxDEV(Info, { className: "w-3 h-3" }, void 0, false, {
                  fileName: "/app/applet/src/App.tsx",
                  lineNumber: 356,
                  columnNumber: 19
                }, this),
                " Needs 'repo' and 'workflow' scopes"
              ] }, void 0, true, {
                fileName: "/app/applet/src/App.tsx",
                lineNumber: 355,
                columnNumber: 17
              }, this)
            ] }, void 0, true, {
              fileName: "/app/applet/src/App.tsx",
              lineNumber: 346,
              columnNumber: 15
            }, this),
            /* @__PURE__ */ jsxDEV("div", { className: "grid grid-cols-2 gap-4", children: [
              /* @__PURE__ */ jsxDEV("div", { className: "space-y-1.5", children: [
                /* @__PURE__ */ jsxDEV("label", { className: "text-xs uppercase tracking-wider text-zinc-500 font-semibold", children: "Owner" }, void 0, false, {
                  fileName: "/app/applet/src/App.tsx",
                  lineNumber: 362,
                  columnNumber: 19
                }, this),
                /* @__PURE__ */ jsxDEV(
                  "input",
                  {
                    type: "text",
                    value: owner,
                    onChange: (e) => setOwner(e.target.value),
                    placeholder: "username",
                    className: "w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500/50 transition-colors"
                  },
                  void 0,
                  false,
                  {
                    fileName: "/app/applet/src/App.tsx",
                    lineNumber: 363,
                    columnNumber: 19
                  },
                  this
                )
              ] }, void 0, true, {
                fileName: "/app/applet/src/App.tsx",
                lineNumber: 361,
                columnNumber: 17
              }, this),
              /* @__PURE__ */ jsxDEV("div", { className: "space-y-1.5", children: [
                /* @__PURE__ */ jsxDEV("label", { className: "text-xs uppercase tracking-wider text-zinc-500 font-semibold", children: "Repository" }, void 0, false, {
                  fileName: "/app/applet/src/App.tsx",
                  lineNumber: 372,
                  columnNumber: 19
                }, this),
                /* @__PURE__ */ jsxDEV(
                  "input",
                  {
                    type: "text",
                    value: repo,
                    onChange: (e) => setRepo(e.target.value),
                    placeholder: "my-android-app",
                    className: "w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500/50 transition-colors"
                  },
                  void 0,
                  false,
                  {
                    fileName: "/app/applet/src/App.tsx",
                    lineNumber: 373,
                    columnNumber: 19
                  },
                  this
                )
              ] }, void 0, true, {
                fileName: "/app/applet/src/App.tsx",
                lineNumber: 371,
                columnNumber: 17
              }, this)
            ] }, void 0, true, {
              fileName: "/app/applet/src/App.tsx",
              lineNumber: 360,
              columnNumber: 15
            }, this)
          ] }, void 0, true, {
            fileName: "/app/applet/src/App.tsx",
            lineNumber: 345,
            columnNumber: 13
          }, this)
        ] }, void 0, true, {
          fileName: "/app/applet/src/App.tsx",
          lineNumber: 339,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDEV("section", { className: "bg-zinc-900/50 border border-white/5 rounded-2xl p-6 space-y-4", children: [
          /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-between", children: [
            /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2 text-emerald-400", children: [
              /* @__PURE__ */ jsxDEV(FileCode, { className: "w-5 h-5" }, void 0, false, {
                fileName: "/app/applet/src/App.tsx",
                lineNumber: 389,
                columnNumber: 17
              }, this),
              /* @__PURE__ */ jsxDEV("h2", { className: "font-medium", children: "Workflow Setup" }, void 0, false, {
                fileName: "/app/applet/src/App.tsx",
                lineNumber: 390,
                columnNumber: 17
              }, this)
            ] }, void 0, true, {
              fileName: "/app/applet/src/App.tsx",
              lineNumber: 388,
              columnNumber: 15
            }, this),
            /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsxDEV(
                "button",
                {
                  onClick: downloadZip,
                  className: "flex items-center gap-2 px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg transition-colors text-xs text-zinc-300 hover:text-white border border-white/5",
                  title: "Download as ZIP",
                  children: [
                    /* @__PURE__ */ jsxDEV(Download, { className: "w-3.5 h-3.5" }, void 0, false, {
                      fileName: "/app/applet/src/App.tsx",
                      lineNumber: 398,
                      columnNumber: 19
                    }, this),
                    ".ZIP"
                  ]
                },
                void 0,
                true,
                {
                  fileName: "/app/applet/src/App.tsx",
                  lineNumber: 393,
                  columnNumber: 17
                },
                this
              ),
              /* @__PURE__ */ jsxDEV(
                "button",
                {
                  onClick: copyYaml,
                  className: "p-2 hover:bg-white/5 rounded-lg transition-colors text-zinc-400 hover:text-white",
                  children: copied ? /* @__PURE__ */ jsxDEV(Check, { className: "w-4 h-4 text-emerald-500" }, void 0, false, {
                    fileName: "/app/applet/src/App.tsx",
                    lineNumber: 405,
                    columnNumber: 29
                  }, this) : /* @__PURE__ */ jsxDEV(Copy, { className: "w-4 h-4" }, void 0, false, {
                    fileName: "/app/applet/src/App.tsx",
                    lineNumber: 405,
                    columnNumber: 78
                  }, this)
                },
                void 0,
                false,
                {
                  fileName: "/app/applet/src/App.tsx",
                  lineNumber: 401,
                  columnNumber: 17
                },
                this
              )
            ] }, void 0, true, {
              fileName: "/app/applet/src/App.tsx",
              lineNumber: 392,
              columnNumber: 15
            }, this)
          ] }, void 0, true, {
            fileName: "/app/applet/src/App.tsx",
            lineNumber: 387,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "text-xs text-zinc-400", children: [
            "Create a file at ",
            /* @__PURE__ */ jsxDEV("code", { className: "text-emerald-500", children: ".github/workflows/android.yml" }, void 0, false, {
              fileName: "/app/applet/src/App.tsx",
              lineNumber: 410,
              columnNumber: 32
            }, this),
            " in your repo or download the ZIP:"
          ] }, void 0, true, {
            fileName: "/app/applet/src/App.tsx",
            lineNumber: 409,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDEV("div", { className: "bg-black/60 rounded-xl p-4 overflow-x-auto border border-white/5", children: /* @__PURE__ */ jsxDEV("pre", { className: "text-[11px] font-mono text-zinc-500 leading-relaxed", children: WORKFLOW_YAML }, void 0, false, {
            fileName: "/app/applet/src/App.tsx",
            lineNumber: 413,
            columnNumber: 15
          }, this) }, void 0, false, {
            fileName: "/app/applet/src/App.tsx",
            lineNumber: 412,
            columnNumber: 13
          }, this)
        ] }, void 0, true, {
          fileName: "/app/applet/src/App.tsx",
          lineNumber: 386,
          columnNumber: 11
        }, this)
      ] }, void 0, true, {
        fileName: "/app/applet/src/App.tsx",
        lineNumber: 337,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "lg:col-span-7 space-y-8", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-between bg-emerald-500/5 border border-emerald-500/20 rounded-2xl p-6", children: [
          /* @__PURE__ */ jsxDEV("div", { children: [
            /* @__PURE__ */ jsxDEV("h3", { className: "font-semibold text-emerald-400", children: "Ready to build?" }, void 0, false, {
              fileName: "/app/applet/src/App.tsx",
              lineNumber: 425,
              columnNumber: 15
            }, this),
            /* @__PURE__ */ jsxDEV("p", { className: "text-sm text-zinc-500", children: "Trigger a new APK compilation on GitHub Actions." }, void 0, false, {
              fileName: "/app/applet/src/App.tsx",
              lineNumber: 426,
              columnNumber: 15
            }, this)
          ] }, void 0, true, {
            fileName: "/app/applet/src/App.tsx",
            lineNumber: 424,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDEV(
            "button",
            {
              onClick: triggerBuild,
              disabled: triggering || !token,
              className: "flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:hover:bg-emerald-500 text-black font-bold px-6 py-3 rounded-xl transition-all shadow-[0_0_30px_rgba(16,185,129,0.2)] active:scale-95",
              children: [
                triggering ? /* @__PURE__ */ jsxDEV(Loader2, { className: "w-5 h-5 animate-spin" }, void 0, false, {
                  fileName: "/app/applet/src/App.tsx",
                  lineNumber: 433,
                  columnNumber: 29
                }, this) : /* @__PURE__ */ jsxDEV(Play, { className: "w-5 h-5 fill-current" }, void 0, false, {
                  fileName: "/app/applet/src/App.tsx",
                  lineNumber: 433,
                  columnNumber: 76
                }, this),
                "Compile APK"
              ]
            },
            void 0,
            true,
            {
              fileName: "/app/applet/src/App.tsx",
              lineNumber: 428,
              columnNumber: 13
            },
            this
          )
        ] }, void 0, true, {
          fileName: "/app/applet/src/App.tsx",
          lineNumber: 423,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDEV(AnimatePresence, { children: error && /* @__PURE__ */ jsxDEV(
          motion.div,
          {
            initial: { opacity: 0, y: -10 },
            animate: { opacity: 1, y: 0 },
            exit: { opacity: 0, scale: 0.95 },
            className: "bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl flex items-start gap-3 text-sm",
            children: [
              /* @__PURE__ */ jsxDEV(AlertCircle, { className: "w-5 h-5 shrink-0" }, void 0, false, {
                fileName: "/app/applet/src/App.tsx",
                lineNumber: 447,
                columnNumber: 17
              }, this),
              /* @__PURE__ */ jsxDEV("span", { children: error }, void 0, false, {
                fileName: "/app/applet/src/App.tsx",
                lineNumber: 448,
                columnNumber: 17
              }, this)
            ]
          },
          void 0,
          true,
          {
            fileName: "/app/applet/src/App.tsx",
            lineNumber: 441,
            columnNumber: 15
          },
          this
        ) }, void 0, false, {
          fileName: "/app/applet/src/App.tsx",
          lineNumber: 439,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDEV("section", { className: "space-y-4", children: [
          /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-between px-2", children: [
            /* @__PURE__ */ jsxDEV("h2", { className: "font-semibold text-zinc-400 uppercase tracking-widest text-xs", children: "Recent Builds" }, void 0, false, {
              fileName: "/app/applet/src/App.tsx",
              lineNumber: 456,
              columnNumber: 15
            }, this),
            /* @__PURE__ */ jsxDEV(
              "button",
              {
                onClick: fetchRuns,
                className: "text-[10px] text-emerald-500 hover:underline font-mono",
                children: "REFRESH"
              },
              void 0,
              false,
              {
                fileName: "/app/applet/src/App.tsx",
                lineNumber: 457,
                columnNumber: 15
              },
              this
            )
          ] }, void 0, true, {
            fileName: "/app/applet/src/App.tsx",
            lineNumber: 455,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDEV("div", { className: "space-y-3", children: [
            runs.length === 0 && !loading && /* @__PURE__ */ jsxDEV("div", { className: "text-center py-20 bg-zinc-900/30 border border-dashed border-white/10 rounded-2xl", children: [
              /* @__PURE__ */ jsxDEV(Github, { className: "w-12 h-12 text-zinc-800 mx-auto mb-4" }, void 0, false, {
                fileName: "/app/applet/src/App.tsx",
                lineNumber: 468,
                columnNumber: 19
              }, this),
              /* @__PURE__ */ jsxDEV("p", { className: "text-zinc-600 text-sm", children: "No builds found for this repository." }, void 0, false, {
                fileName: "/app/applet/src/App.tsx",
                lineNumber: 469,
                columnNumber: 19
              }, this)
            ] }, void 0, true, {
              fileName: "/app/applet/src/App.tsx",
              lineNumber: 467,
              columnNumber: 17
            }, this),
            runs.map((run) => /* @__PURE__ */ jsxDEV(
              motion.div,
              {
                initial: { opacity: 0, x: 20 },
                animate: { opacity: 1, x: 0 },
                className: "bg-zinc-900/50 border border-white/5 rounded-2xl p-5 flex items-center justify-between group hover:border-emerald-500/30 transition-all",
                children: [
                  /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-4", children: [
                    /* @__PURE__ */ jsxDEV("div", { className: "p-3 bg-black/40 rounded-xl", children: getStatusIcon(run.status, run.conclusion) }, void 0, false, {
                      fileName: "/app/applet/src/App.tsx",
                      lineNumber: 481,
                      columnNumber: 21
                    }, this),
                    /* @__PURE__ */ jsxDEV("div", { children: [
                      /* @__PURE__ */ jsxDEV("h4", { className: "font-medium text-sm group-hover:text-emerald-400 transition-colors", children: run.display_title }, void 0, false, {
                        fileName: "/app/applet/src/App.tsx",
                        lineNumber: 485,
                        columnNumber: 23
                      }, this),
                      /* @__PURE__ */ jsxDEV("p", { className: "text-xs text-zinc-500 mt-0.5", children: [
                        new Date(run.created_at).toLocaleString(),
                        " • ID: ",
                        run.id
                      ] }, void 0, true, {
                        fileName: "/app/applet/src/App.tsx",
                        lineNumber: 488,
                        columnNumber: 23
                      }, this)
                    ] }, void 0, true, {
                      fileName: "/app/applet/src/App.tsx",
                      lineNumber: 484,
                      columnNumber: 21
                    }, this)
                  ] }, void 0, true, {
                    fileName: "/app/applet/src/App.tsx",
                    lineNumber: 480,
                    columnNumber: 19
                  }, this),
                  /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-3", children: [
                    run.conclusion === "success" && /* @__PURE__ */ jsxDEV(
                      "a",
                      {
                        href: `https://github.com/${owner}/${repo}/actions/runs/${run.id}`,
                        target: "_blank",
                        rel: "noreferrer",
                        className: "p-2 text-zinc-500 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-all",
                        title: "Download Artifacts",
                        children: /* @__PURE__ */ jsxDEV(Download, { className: "w-5 h-5" }, void 0, false, {
                          fileName: "/app/applet/src/App.tsx",
                          lineNumber: 503,
                          columnNumber: 25
                        }, this)
                      },
                      void 0,
                      false,
                      {
                        fileName: "/app/applet/src/App.tsx",
                        lineNumber: 496,
                        columnNumber: 23
                      },
                      this
                    ),
                    /* @__PURE__ */ jsxDEV(
                      "a",
                      {
                        href: run.html_url,
                        target: "_blank",
                        rel: "noreferrer",
                        className: "p-2 text-zinc-500 hover:text-white hover:bg-white/5 rounded-lg transition-all",
                        title: "View on GitHub",
                        children: /* @__PURE__ */ jsxDEV(ExternalLink, { className: "w-5 h-5" }, void 0, false, {
                          fileName: "/app/applet/src/App.tsx",
                          lineNumber: 513,
                          columnNumber: 23
                        }, this)
                      },
                      void 0,
                      false,
                      {
                        fileName: "/app/applet/src/App.tsx",
                        lineNumber: 506,
                        columnNumber: 21
                      },
                      this
                    )
                  ] }, void 0, true, {
                    fileName: "/app/applet/src/App.tsx",
                    lineNumber: 494,
                    columnNumber: 19
                  }, this)
                ]
              },
              run.id,
              true,
              {
                fileName: "/app/applet/src/App.tsx",
                lineNumber: 474,
                columnNumber: 17
              },
              this
            )),
            loading && runs.length === 0 && /* @__PURE__ */ jsxDEV("div", { className: "flex justify-center py-12", children: /* @__PURE__ */ jsxDEV(Loader2, { className: "w-8 h-8 text-emerald-500 animate-spin" }, void 0, false, {
              fileName: "/app/applet/src/App.tsx",
              lineNumber: 521,
              columnNumber: 19
            }, this) }, void 0, false, {
              fileName: "/app/applet/src/App.tsx",
              lineNumber: 520,
              columnNumber: 17
            }, this)
          ] }, void 0, true, {
            fileName: "/app/applet/src/App.tsx",
            lineNumber: 465,
            columnNumber: 13
          }, this)
        ] }, void 0, true, {
          fileName: "/app/applet/src/App.tsx",
          lineNumber: 454,
          columnNumber: 11
        }, this)
      ] }, void 0, true, {
        fileName: "/app/applet/src/App.tsx",
        lineNumber: 421,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "/app/applet/src/App.tsx",
      lineNumber: 335,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV("footer", { className: "max-w-7xl mx-auto px-6 py-12 border-t border-white/5", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-8", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "space-y-3", children: [
          /* @__PURE__ */ jsxDEV("h4", { className: "text-xs font-bold uppercase tracking-widest text-zinc-500", children: "Security" }, void 0, false, {
            fileName: "/app/applet/src/App.tsx",
            lineNumber: 533,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "text-xs text-zinc-600 leading-relaxed", children: [
            "Your Personal Access Token is stored locally in your browser's ",
            /* @__PURE__ */ jsxDEV("code", { className: "text-zinc-500", children: "localStorage" }, void 0, false, {
              fileName: "/app/applet/src/App.tsx",
              lineNumber: 535,
              columnNumber: 78
            }, this),
            ". It is never sent to any server except GitHub's official API."
          ] }, void 0, true, {
            fileName: "/app/applet/src/App.tsx",
            lineNumber: 534,
            columnNumber: 13
          }, this)
        ] }, void 0, true, {
          fileName: "/app/applet/src/App.tsx",
          lineNumber: 532,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "space-y-3", children: [
          /* @__PURE__ */ jsxDEV("h4", { className: "text-xs font-bold uppercase tracking-widest text-zinc-500", children: "How it works" }, void 0, false, {
            fileName: "/app/applet/src/App.tsx",
            lineNumber: 540,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "text-xs text-zinc-600 leading-relaxed", children: [
            "This tool triggers a ",
            /* @__PURE__ */ jsxDEV("code", { className: "text-zinc-500", children: "workflow_dispatch" }, void 0, false, {
              fileName: "/app/applet/src/App.tsx",
              lineNumber: 542,
              columnNumber: 36
            }, this),
            " event in your repository. GitHub Actions then spins up a virtual machine to compile your code into an APK."
          ] }, void 0, true, {
            fileName: "/app/applet/src/App.tsx",
            lineNumber: 541,
            columnNumber: 13
          }, this)
        ] }, void 0, true, {
          fileName: "/app/applet/src/App.tsx",
          lineNumber: 539,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "space-y-3", children: [
          /* @__PURE__ */ jsxDEV("h4", { className: "text-xs font-bold uppercase tracking-widest text-zinc-500", children: "Requirements" }, void 0, false, {
            fileName: "/app/applet/src/App.tsx",
            lineNumber: 547,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDEV("ul", { className: "text-xs text-zinc-600 space-y-1", children: [
            /* @__PURE__ */ jsxDEV("li", { children: "• GitHub Account" }, void 0, false, {
              fileName: "/app/applet/src/App.tsx",
              lineNumber: 549,
              columnNumber: 15
            }, this),
            /* @__PURE__ */ jsxDEV("li", { children: "• Android Project with Gradle" }, void 0, false, {
              fileName: "/app/applet/src/App.tsx",
              lineNumber: 550,
              columnNumber: 15
            }, this),
            /* @__PURE__ */ jsxDEV("li", { children: "• PAT with 'repo' scope" }, void 0, false, {
              fileName: "/app/applet/src/App.tsx",
              lineNumber: 551,
              columnNumber: 15
            }, this)
          ] }, void 0, true, {
            fileName: "/app/applet/src/App.tsx",
            lineNumber: 548,
            columnNumber: 13
          }, this)
        ] }, void 0, true, {
          fileName: "/app/applet/src/App.tsx",
          lineNumber: 546,
          columnNumber: 11
        }, this)
      ] }, void 0, true, {
        fileName: "/app/applet/src/App.tsx",
        lineNumber: 531,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "mt-12 flex flex-col items-center gap-4 border-t border-white/5 pt-12", children: [
        /* @__PURE__ */ jsxDEV("p", { className: "text-xs text-zinc-500 text-center max-w-md", children: "¿Quieres alojar esta herramienta tú mismo? Descarga el código fuente completo listo para subir a GitHub." }, void 0, false, {
          fileName: "/app/applet/src/App.tsx",
          lineNumber: 558,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDEV(
          "button",
          {
            onClick: downloadProjectZip,
            className: "flex items-center gap-3 bg-zinc-100 hover:bg-white text-black font-bold px-8 py-4 rounded-2xl transition-all shadow-xl active:scale-95 group",
            children: [
              /* @__PURE__ */ jsxDEV(Download, { className: "w-5 h-5 group-hover:translate-y-0.5 transition-transform" }, void 0, false, {
                fileName: "/app/applet/src/App.tsx",
                lineNumber: 565,
                columnNumber: 13
              }, this),
              "Descargar Código Fuente (.ZIP)"
            ]
          },
          void 0,
          true,
          {
            fileName: "/app/applet/src/App.tsx",
            lineNumber: 561,
            columnNumber: 11
          },
          this
        ),
        /* @__PURE__ */ jsxDEV("p", { className: "text-[10px] text-zinc-700 font-mono", children: "v1.0.0 • OPEN SOURCE" }, void 0, false, {
          fileName: "/app/applet/src/App.tsx",
          lineNumber: 568,
          columnNumber: 11
        }, this)
      ] }, void 0, true, {
        fileName: "/app/applet/src/App.tsx",
        lineNumber: 557,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "/app/applet/src/App.tsx",
      lineNumber: 530,
      columnNumber: 7
    }, this)
  ] }, void 0, true, {
    fileName: "/app/applet/src/App.tsx",
    lineNumber: 316,
    columnNumber: 5
  }, this);
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIkFwcC50c3giXSwic291cmNlc0NvbnRlbnQiOlsiLyoqXG4gKiBAbGljZW5zZVxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFwYWNoZS0yLjBcbiAqL1xuXG5pbXBvcnQgUmVhY3QsIHsgdXNlU3RhdGUsIHVzZUVmZmVjdCB9IGZyb20gJ3JlYWN0JztcbmltcG9ydCBKU1ppcCBmcm9tICdqc3ppcCc7XG5pbXBvcnQgeyBcbiAgR2l0aHViLCBcbiAgUGxheSwgXG4gIENoZWNrQ2lyY2xlMiwgXG4gIFhDaXJjbGUsIFxuICBMb2FkZXIyLCBcbiAgRG93bmxvYWQsIFxuICBTZXR0aW5ncywgXG4gIEZpbGVDb2RlLCBcbiAgRXh0ZXJuYWxMaW5rLFxuICBJbmZvLFxuICBBbGVydENpcmNsZSxcbiAgQ29weSxcbiAgQ2hlY2tcbn0gZnJvbSAnbHVjaWRlLXJlYWN0JztcbmltcG9ydCB7IG1vdGlvbiwgQW5pbWF0ZVByZXNlbmNlIH0gZnJvbSAnbW90aW9uL3JlYWN0JztcblxuLy8gLS0tIFR5cGVzIC0tLVxuaW50ZXJmYWNlIFdvcmtmbG93UnVuIHtcbiAgaWQ6IG51bWJlcjtcbiAgc3RhdHVzOiBzdHJpbmc7XG4gIGNvbmNsdXNpb246IHN0cmluZyB8IG51bGw7XG4gIGh0bWxfdXJsOiBzdHJpbmc7XG4gIGNyZWF0ZWRfYXQ6IHN0cmluZztcbiAgZGlzcGxheV90aXRsZTogc3RyaW5nO1xufVxuXG5pbnRlcmZhY2UgQXJ0aWZhY3Qge1xuICBpZDogbnVtYmVyO1xuICBuYW1lOiBzdHJpbmc7XG4gIGFyY2hpdmVfZG93bmxvYWRfdXJsOiBzdHJpbmc7XG4gIGNyZWF0ZWRfYXQ6IHN0cmluZztcbn1cblxuLy8gLS0tIENvbnN0YW50cyAtLS1cbmNvbnN0IFdPUktGTE9XX1lBTUwgPSBgbmFtZTogQnVpbGQgQW5kcm9pZCBBUEtcbm9uOlxuICB3b3JrZmxvd19kaXNwYXRjaDpcblxuam9iczpcbiAgYnVpbGQ6XG4gICAgcnVucy1vbjogdWJ1bnR1LWxhdGVzdFxuICAgIHN0ZXBzOlxuICAgICAgLSB1c2VzOiBhY3Rpb25zL2NoZWNrb3V0QHY0XG4gICAgICAtIG5hbWU6IHNldCB1cCBKREsgMTdcbiAgICAgICAgdXNlczogYWN0aW9ucy9zZXR1cC1qYXZhQHY0XG4gICAgICAgIHdpdGg6XG4gICAgICAgICAgamF2YS12ZXJzaW9uOiAnMTcnXG4gICAgICAgICAgZGlzdHJpYnV0aW9uOiAndGVtdXJpbidcbiAgICAgICAgICBjYWNoZTogZ3JhZGxlXG5cbiAgICAgIC0gbmFtZTogR3JhbnQgZXhlY3V0ZSBwZXJtaXNzaW9uIGZvciBncmFkbGV3XG4gICAgICAgIHJ1bjogY2htb2QgK3ggZ3JhZGxld1xuXG4gICAgICAtIG5hbWU6IEJ1aWxkIHdpdGggR3JhZGxlXG4gICAgICAgIHJ1bjogLi9ncmFkbGV3IGFzc2VtYmxlRGVidWdcblxuICAgICAgLSBuYW1lOiBVcGxvYWQgQVBLXG4gICAgICAgIHVzZXM6IGFjdGlvbnMvdXBsb2FkLWFydGlmYWN0QHY0XG4gICAgICAgIHdpdGg6XG4gICAgICAgICAgbmFtZTogYXBwLWRlYnVnXG4gICAgICAgICAgcGF0aDogYXBwL2J1aWxkL291dHB1dHMvYXBrL2RlYnVnL2FwcC1kZWJ1Zy5hcGtgO1xuXG5leHBvcnQgZGVmYXVsdCBmdW5jdGlvbiBBcHAoKSB7XG4gIC8vIC0tLSBTdGF0ZSAtLS1cbiAgY29uc3QgW3Rva2VuLCBzZXRUb2tlbl0gPSB1c2VTdGF0ZSgoKSA9PiBsb2NhbFN0b3JhZ2UuZ2V0SXRlbSgnZ2hfdG9rZW4nKSB8fCAnJyk7XG4gIGNvbnN0IFtvd25lciwgc2V0T3duZXJdID0gdXNlU3RhdGUoKCkgPT4gbG9jYWxTdG9yYWdlLmdldEl0ZW0oJ2doX293bmVyJykgfHwgJycpO1xuICBjb25zdCBbcmVwbywgc2V0UmVwb10gPSB1c2VTdGF0ZSgoKSA9PiBsb2NhbFN0b3JhZ2UuZ2V0SXRlbSgnZ2hfcmVwbycpIHx8ICcnKTtcbiAgY29uc3QgW3dvcmtmbG93SWQsIHNldFdvcmtmbG93SWRdID0gdXNlU3RhdGUoKCkgPT4gbG9jYWxTdG9yYWdlLmdldEl0ZW0oJ2doX3dvcmtmbG93JykgfHwgJ2FuZHJvaWQueW1sJyk7XG4gIFxuICBjb25zdCBbcnVucywgc2V0UnVuc10gPSB1c2VTdGF0ZTxXb3JrZmxvd1J1bltdPihbXSk7XG4gIGNvbnN0IFtsb2FkaW5nLCBzZXRMb2FkaW5nXSA9IHVzZVN0YXRlKGZhbHNlKTtcbiAgY29uc3QgW3RyaWdnZXJpbmcsIHNldFRyaWdnZXJpbmddID0gdXNlU3RhdGUoZmFsc2UpO1xuICBjb25zdCBbZXJyb3IsIHNldEVycm9yXSA9IHVzZVN0YXRlPHN0cmluZyB8IG51bGw+KG51bGwpO1xuICBjb25zdCBbY29waWVkLCBzZXRDb3BpZWRdID0gdXNlU3RhdGUoZmFsc2UpO1xuXG4gIC8vIC0tLSBFZmZlY3RzIC0tLVxuICB1c2VFZmZlY3QoKCkgPT4ge1xuICAgIGxvY2FsU3RvcmFnZS5zZXRJdGVtKCdnaF90b2tlbicsIHRva2VuKTtcbiAgICBsb2NhbFN0b3JhZ2Uuc2V0SXRlbSgnZ2hfb3duZXInLCBvd25lcik7XG4gICAgbG9jYWxTdG9yYWdlLnNldEl0ZW0oJ2doX3JlcG8nLCByZXBvKTtcbiAgICBsb2NhbFN0b3JhZ2Uuc2V0SXRlbSgnZ2hfd29ya2Zsb3cnLCB3b3JrZmxvd0lkKTtcbiAgfSwgW3Rva2VuLCBvd25lciwgcmVwbywgd29ya2Zsb3dJZF0pO1xuXG4gIHVzZUVmZmVjdCgoKSA9PiB7XG4gICAgaWYgKHRva2VuICYmIG93bmVyICYmIHJlcG8pIHtcbiAgICAgIGZldGNoUnVucygpO1xuICAgICAgY29uc3QgaW50ZXJ2YWwgPSBzZXRJbnRlcnZhbChmZXRjaFJ1bnMsIDMwMDAwKTsgLy8gUG9sbCBldmVyeSAzMHNcbiAgICAgIHJldHVybiAoKSA9PiBjbGVhckludGVydmFsKGludGVydmFsKTtcbiAgICB9XG4gIH0sIFt0b2tlbiwgb3duZXIsIHJlcG9dKTtcblxuICAvLyAtLS0gQWN0aW9ucyAtLS1cbiAgY29uc3QgZmV0Y2hSdW5zID0gYXN5bmMgKCkgPT4ge1xuICAgIGlmICghdG9rZW4gfHwgIW93bmVyIHx8ICFyZXBvKSByZXR1cm47XG4gICAgc2V0TG9hZGluZyh0cnVlKTtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzcG9uc2UgPSBhd2FpdCBmZXRjaChgaHR0cHM6Ly9hcGkuZ2l0aHViLmNvbS9yZXBvcy8ke293bmVyfS8ke3JlcG99L2FjdGlvbnMvcnVucz9wZXJfcGFnZT01YCwge1xuICAgICAgICBoZWFkZXJzOiB7IEF1dGhvcml6YXRpb246IGBCZWFyZXIgJHt0b2tlbn1gIH1cbiAgICAgIH0pO1xuICAgICAgaWYgKCFyZXNwb25zZS5vaykgdGhyb3cgbmV3IEVycm9yKCdGYWlsZWQgdG8gZmV0Y2ggd29ya2Zsb3cgcnVucycpO1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IHJlc3BvbnNlLmpzb24oKTtcbiAgICAgIHNldFJ1bnMoZGF0YS53b3JrZmxvd19ydW5zKTtcbiAgICAgIHNldEVycm9yKG51bGwpO1xuICAgIH0gY2F0Y2ggKGVycjogYW55KSB7XG4gICAgICBzZXRFcnJvcihlcnIubWVzc2FnZSk7XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIHNldExvYWRpbmcoZmFsc2UpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCB0cmlnZ2VyQnVpbGQgPSBhc3luYyAoKSA9PiB7XG4gICAgaWYgKCF0b2tlbiB8fCAhb3duZXIgfHwgIXJlcG8pIHtcbiAgICAgIHNldEVycm9yKCdQbGVhc2UgZmlsbCBpbiBhbGwgY29uZmlndXJhdGlvbiBmaWVsZHMnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc2V0VHJpZ2dlcmluZyh0cnVlKTtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzcG9uc2UgPSBhd2FpdCBmZXRjaChgaHR0cHM6Ly9hcGkuZ2l0aHViLmNvbS9yZXBvcy8ke293bmVyfS8ke3JlcG99L2FjdGlvbnMvd29ya2Zsb3dzLyR7d29ya2Zsb3dJZH0vZGlzcGF0Y2hlc2AsIHtcbiAgICAgICAgbWV0aG9kOiAnUE9TVCcsXG4gICAgICAgIGhlYWRlcnM6IHsgXG4gICAgICAgICAgQXV0aG9yaXphdGlvbjogYEJlYXJlciAke3Rva2VufWAsXG4gICAgICAgICAgJ0NvbnRlbnQtVHlwZSc6ICdhcHBsaWNhdGlvbi9qc29uJ1xuICAgICAgICB9LFxuICAgICAgICBib2R5OiBKU09OLnN0cmluZ2lmeSh7IHJlZjogJ21haW4nIH0pXG4gICAgICB9KTtcbiAgICAgIGlmICghcmVzcG9uc2Uub2spIHRocm93IG5ldyBFcnJvcignRmFpbGVkIHRvIHRyaWdnZXIgYnVpbGQuIENoZWNrIGlmIHRoZSB3b3JrZmxvdyBmaWxlIGV4aXN0cy4nKTtcbiAgICAgIHNldEVycm9yKG51bGwpO1xuICAgICAgc2V0VGltZW91dChmZXRjaFJ1bnMsIDIwMDApOyAvLyBXYWl0IGEgYml0IGZvciBHaXRIdWIgdG8gcmVnaXN0ZXIgdGhlIHJ1blxuICAgIH0gY2F0Y2ggKGVycjogYW55KSB7XG4gICAgICBzZXRFcnJvcihlcnIubWVzc2FnZSk7XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIHNldFRyaWdnZXJpbmcoZmFsc2UpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBjb3B5WWFtbCA9ICgpID0+IHtcbiAgICBuYXZpZ2F0b3IuY2xpcGJvYXJkLndyaXRlVGV4dChXT1JLRkxPV19ZQU1MKTtcbiAgICBzZXRDb3BpZWQodHJ1ZSk7XG4gICAgc2V0VGltZW91dCgoKSA9PiBzZXRDb3BpZWQoZmFsc2UpLCAyMDAwKTtcbiAgfTtcblxuICBjb25zdCBkb3dubG9hZFppcCA9IGFzeW5jICgpID0+IHtcbiAgICBjb25zdCB6aXAgPSBuZXcgSlNaaXAoKTtcbiAgICAvLyBDcmVhdGUgdGhlIGRpcmVjdG9yeSBzdHJ1Y3R1cmVcbiAgICBjb25zdCBnaXRodWJGb2xkZXIgPSB6aXAuZm9sZGVyKFwiLmdpdGh1YlwiKTtcbiAgICBjb25zdCB3b3JrZmxvd3NGb2xkZXIgPSBnaXRodWJGb2xkZXI/LmZvbGRlcihcIndvcmtmbG93c1wiKTtcbiAgICB3b3JrZmxvd3NGb2xkZXI/LmZpbGUoXCJhbmRyb2lkLnltbFwiLCBXT1JLRkxPV19ZQU1MKTtcblxuICAgIGNvbnN0IGNvbnRlbnQgPSBhd2FpdCB6aXAuZ2VuZXJhdGVBc3luYyh7IHR5cGU6IFwiYmxvYlwiIH0pO1xuICAgIGNvbnN0IHVybCA9IFVSTC5jcmVhdGVPYmplY3RVUkwoY29udGVudCk7XG4gICAgY29uc3QgbGluayA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoXCJhXCIpO1xuICAgIGxpbmsuaHJlZiA9IHVybDtcbiAgICBsaW5rLmRvd25sb2FkID0gXCJnaXRodWItd29ya2Zsb3ctc2V0dXAuemlwXCI7XG4gICAgZG9jdW1lbnQuYm9keS5hcHBlbmRDaGlsZChsaW5rKTtcbiAgICBsaW5rLmNsaWNrKCk7XG4gICAgZG9jdW1lbnQuYm9keS5yZW1vdmVDaGlsZChsaW5rKTtcbiAgICBVUkwucmV2b2tlT2JqZWN0VVJMKHVybCk7XG4gIH07XG5cbiAgY29uc3QgZG93bmxvYWRQcm9qZWN0WmlwID0gYXN5bmMgKCkgPT4ge1xuICAgIGNvbnN0IHppcCA9IG5ldyBKU1ppcCgpO1xuICAgIFxuICAgIC8vIERlZmluZSBwcm9qZWN0IGZpbGVzXG4gICAgY29uc3QgZmlsZXMgPSB7XG4gICAgICBcInBhY2thZ2UuanNvblwiOiBge1xuICBcIm5hbWVcIjogXCJnaXRhcGstYnVpbGRlclwiLFxuICBcInByaXZhdGVcIjogdHJ1ZSxcbiAgXCJ2ZXJzaW9uXCI6IFwiMS4wLjBcIixcbiAgXCJ0eXBlXCI6IFwibW9kdWxlXCIsXG4gIFwic2NyaXB0c1wiOiB7XG4gICAgXCJkZXZcIjogXCJ2aXRlIC0tcG9ydD0zMDAwIC0taG9zdD0wLjAuMC4wXCIsXG4gICAgXCJidWlsZFwiOiBcInZpdGUgYnVpbGRcIixcbiAgICBcInByZXZpZXdcIjogXCJ2aXRlIHByZXZpZXdcIixcbiAgICBcImxpbnRcIjogXCJ0c2MgLS1ub0VtaXRcIlxuICB9LFxuICBcImRlcGVuZGVuY2llc1wiOiB7XG4gICAgXCJAdGFpbHdpbmRjc3Mvdml0ZVwiOiBcIl40LjEuMTRcIixcbiAgICBcIkB2aXRlanMvcGx1Z2luLXJlYWN0XCI6IFwiXjUuMC40XCIsXG4gICAgXCJqc3ppcFwiOiBcIl4zLjEwLjFcIixcbiAgICBcImx1Y2lkZS1yZWFjdFwiOiBcIl4wLjU0Ni4wXCIsXG4gICAgXCJtb3Rpb25cIjogXCJeMTIuMjMuMjRcIixcbiAgICBcInJlYWN0XCI6IFwiXjE5LjAuMFwiLFxuICAgIFwicmVhY3QtZG9tXCI6IFwiXjE5LjAuMFwiLFxuICAgIFwidml0ZVwiOiBcIl42LjIuMFwiXG4gIH0sXG4gIFwiZGV2RGVwZW5kZW5jaWVzXCI6IHtcbiAgICBcIkB0eXBlcy9ub2RlXCI6IFwiXjIyLjE0LjBcIixcbiAgICBcIkB0eXBlcy9yZWFjdFwiOiBcIl4xOS4wLjBcIixcbiAgICBcIkB0eXBlcy9yZWFjdC1kb21cIjogXCJeMTkuMC4wXCIsXG4gICAgXCJhdXRvcHJlZml4ZXJcIjogXCJeMTAuNC4yMVwiLFxuICAgIFwidGFpbHdpbmRjc3NcIjogXCJeNC4xLjE0XCIsXG4gICAgXCJ0eXBlc2NyaXB0XCI6IFwifjUuOC4yXCJcbiAgfVxufWAsXG4gICAgICBcInRzY29uZmlnLmpzb25cIjogYHtcbiAgXCJjb21waWxlck9wdGlvbnNcIjoge1xuICAgIFwidGFyZ2V0XCI6IFwiRVMyMDIyXCIsXG4gICAgXCJleHBlcmltZW50YWxEZWNvcmF0b3JzXCI6IHRydWUsXG4gICAgXCJ1c2VEZWZpbmVGb3JDbGFzc0ZpZWxkc1wiOiBmYWxzZSxcbiAgICBcIm1vZHVsZVwiOiBcIkVTTmV4dFwiLFxuICAgIFwibGliXCI6IFtcIkVTMjAyMlwiLCBcIkRPTVwiLCBcIkRPTS5JdGVyYWJsZVwiXSxcbiAgICBcInNraXBMaWJDaGVja1wiOiB0cnVlLFxuICAgIFwibW9kdWxlUmVzb2x1dGlvblwiOiBcImJ1bmRsZXJcIixcbiAgICBcImlzb2xhdGVkTW9kdWxlc1wiOiB0cnVlLFxuICAgIFwibW9kdWxlRGV0ZWN0aW9uXCI6IFwiZm9yY2VcIixcbiAgICBcImFsbG93SnNcIjogdHJ1ZSxcbiAgICBcImpzeFwiOiBcInJlYWN0LWpzeFwiLFxuICAgIFwicGF0aHNcIjoge1xuICAgICAgXCJALypcIjogW1wiLi8qXCJdXG4gICAgfSxcbiAgICBcImFsbG93SW1wb3J0aW5nVHNFeHRlbnNpb25zXCI6IHRydWUsXG4gICAgXCJub0VtaXRcIjogdHJ1ZVxuICB9XG59YCxcbiAgICAgIFwidml0ZS5jb25maWcudHNcIjogYGltcG9ydCB0YWlsd2luZGNzcyBmcm9tICdAdGFpbHdpbmRjc3Mvdml0ZSc7XG5pbXBvcnQgcmVhY3QgZnJvbSAnQHZpdGVqcy9wbHVnaW4tcmVhY3QnO1xuaW1wb3J0IHBhdGggZnJvbSAncGF0aCc7XG5pbXBvcnQge2RlZmluZUNvbmZpZ30gZnJvbSAndml0ZSc7XG5cbmV4cG9ydCBkZWZhdWx0IGRlZmluZUNvbmZpZyh7XG4gIHBsdWdpbnM6IFtyZWFjdCgpLCB0YWlsd2luZGNzcygpXSxcbiAgcmVzb2x2ZToge1xuICAgIGFsaWFzOiB7XG4gICAgICAnQCc6IHBhdGgucmVzb2x2ZShfX2Rpcm5hbWUsICcuJyksXG4gICAgfSxcbiAgfSxcbn0pO2AsXG4gICAgICBcImluZGV4Lmh0bWxcIjogYDwhZG9jdHlwZSBodG1sPlxuPGh0bWwgbGFuZz1cImVuXCI+XG4gIDxoZWFkPlxuICAgIDxtZXRhIGNoYXJzZXQ9XCJVVEYtOFwiIC8+XG4gICAgPG1ldGEgbmFtZT1cInZpZXdwb3J0XCIgY29udGVudD1cIndpZHRoPWRldmljZS13aWR0aCwgaW5pdGlhbC1zY2FsZT0xLjBcIiAvPlxuICAgIDx0aXRsZT5HaXRBUEsgQnVpbGRlcjwvdGl0bGU+XG4gIDwvaGVhZD5cbiAgPGJvZHk+XG4gICAgPGRpdiBpZD1cInJvb3RcIj48L2Rpdj5cbiAgICA8c2NyaXB0IHR5cGU9XCJtb2R1bGVcIiBzcmM9XCIvc3JjL21haW4udHN4XCI+PC9zY3JpcHQ+XG4gIDwvYm9keT5cbjwvaHRtbD5gLFxuICAgICAgXCIuZ2l0aWdub3JlXCI6IGBub2RlX21vZHVsZXMvXG5kaXN0L1xuLkRTX1N0b3JlXG4qLmxvZ1xuLmVudipcbmAsXG4gICAgICBcInNyYy9pbmRleC5jc3NcIjogYEBpbXBvcnQgXCJ0YWlsd2luZGNzc1wiO2AsXG4gICAgICBcInNyYy9tYWluLnRzeFwiOiBgaW1wb3J0IHtTdHJpY3RNb2RlfSBmcm9tICdyZWFjdCc7XG5pbXBvcnQge2NyZWF0ZVJvb3R9IGZyb20gJ3JlYWN0LWRvbS9jbGllbnQnO1xuaW1wb3J0IEFwcCBmcm9tICcuL0FwcC50c3gnO1xuaW1wb3J0ICcuL2luZGV4LmNzcyc7XG5cbmNyZWF0ZVJvb3QoZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jvb3QnKSEpLnJlbmRlcihcbiAgPFN0cmljdE1vZGU+XG4gICAgPEFwcCAvPlxuICA8L1N0cmljdE1vZGU+LFxuKTtgLFxuICAgICAgXCJzcmMvQXBwLnRzeFwiOiBkb2N1bWVudC5kb2N1bWVudEVsZW1lbnQub3V0ZXJIVE1MIC8vIFRoaXMgaXMgYSBwbGFjZWhvbGRlciwgSSdsbCB1c2UgYSBiZXR0ZXIgd2F5XG4gICAgfTtcblxuICAgIC8vIE5vdGU6IFNpbmNlIEkgY2Fubm90IGVhc2lseSBnZXQgdGhlIGN1cnJlbnQgZmlsZSdzIHNvdXJjZSBjb2RlIHN0cmluZyBkaXJlY3RseSBpbiB0aGUgYnJvd3NlciBcbiAgICAvLyB3aXRob3V0IGEgc2VydmVyLXNpZGUgZW5kcG9pbnQgb3IgcmVhZGluZyB0aGUgc2NyaXB0IHRhZyAod2hpY2ggaXMgY29tcGlsZWQpLCBcbiAgICAvLyBJIHdpbGwgdXNlIHRoZSBXT1JLRkxPV19ZQU1MIGFuZCBvdGhlciBjb25zdGFudHMgSSBhbHJlYWR5IGhhdmUuXG4gICAgLy8gSG93ZXZlciwgZm9yIHRoaXMgc3BlY2lmaWMgdGFzaywgSSB3aWxsIHByb3ZpZGUgdGhlIGZ1bGwgc291cmNlIG9mIEFwcC50c3ggYXMgYSBzdHJpbmcuXG4gICAgXG4gICAgLy8gSSdsbCB1c2UgYSBtb3JlIHJvYnVzdCBhcHByb2FjaCBieSBmZXRjaGluZyB0aGUgY3VycmVudCBmaWxlIGlmIHBvc3NpYmxlIG9yIGp1c3QgaGFyZGNvZGluZyB0aGUgbG9naWMuXG4gICAgLy8gRm9yIHRoaXMgZW52aXJvbm1lbnQsIEknbGwganVzdCB1c2UgdGhlIGNvbnRlbnQgSSBhbHJlYWR5IGhhdmUgYWNjZXNzIHRvLlxuXG4gICAgemlwLmZpbGUoXCJwYWNrYWdlLmpzb25cIiwgZmlsZXNbXCJwYWNrYWdlLmpzb25cIl0pO1xuICAgIHppcC5maWxlKFwidHNjb25maWcuanNvblwiLCBmaWxlc1tcInRzY29uZmlnLmpzb25cIl0pO1xuICAgIHppcC5maWxlKFwidml0ZS5jb25maWcudHNcIiwgZmlsZXNbXCJ2aXRlLmNvbmZpZy50c1wiXSk7XG4gICAgemlwLmZpbGUoXCJpbmRleC5odG1sXCIsIGZpbGVzW1wiaW5kZXguaHRtbFwiXSk7XG4gICAgemlwLmZpbGUoXCIuZ2l0aWdub3JlXCIsIGZpbGVzW1wiLmdpdGlnbm9yZVwiXSk7XG4gICAgemlwLmZpbGUoXCJzcmMvaW5kZXguY3NzXCIsIGZpbGVzW1wic3JjL2luZGV4LmNzc1wiXSk7XG4gICAgemlwLmZpbGUoXCJzcmMvbWFpbi50c3hcIiwgZmlsZXNbXCJzcmMvbWFpbi50c3hcIl0pO1xuICAgIFxuICAgIC8vIEZvciBBcHAudHN4LCBJJ2xsIGZldGNoIGl0IGZyb20gdGhlIHNlcnZlciBzaW5jZSBpdCdzIHNlcnZlZFxuICAgIHRyeSB7XG4gICAgICBjb25zdCBhcHBSZXMgPSBhd2FpdCBmZXRjaCgnL3NyYy9BcHAudHN4Jyk7XG4gICAgICBjb25zdCBhcHBUZXh0ID0gYXdhaXQgYXBwUmVzLnRleHQoKTtcbiAgICAgIHppcC5maWxlKFwic3JjL0FwcC50c3hcIiwgYXBwVGV4dCk7XG4gICAgfSBjYXRjaCAoZSkge1xuICAgICAgLy8gRmFsbGJhY2sgaWYgZmV0Y2ggZmFpbHMgKHVubGlrZWx5IGluIHRoaXMgZW52KVxuICAgICAgemlwLmZpbGUoXCJzcmMvQXBwLnRzeFwiLCBcIi8vIEVycm9yIGZldGNoaW5nIEFwcC50c3ggc291cmNlXCIpO1xuICAgIH1cblxuICAgIGNvbnN0IGNvbnRlbnQgPSBhd2FpdCB6aXAuZ2VuZXJhdGVBc3luYyh7IHR5cGU6IFwiYmxvYlwiIH0pO1xuICAgIGNvbnN0IHVybCA9IFVSTC5jcmVhdGVPYmplY3RVUkwoY29udGVudCk7XG4gICAgY29uc3QgbGluayA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoXCJhXCIpO1xuICAgIGxpbmsuaHJlZiA9IHVybDtcbiAgICBsaW5rLmRvd25sb2FkID0gXCJnaXRhcGstYnVpbGRlci1wcm9qZWN0LnppcFwiO1xuICAgIGRvY3VtZW50LmJvZHkuYXBwZW5kQ2hpbGQobGluayk7XG4gICAgbGluay5jbGljaygpO1xuICAgIGRvY3VtZW50LmJvZHkucmVtb3ZlQ2hpbGQobGluayk7XG4gICAgVVJMLnJldm9rZU9iamVjdFVSTCh1cmwpO1xuICB9O1xuXG4gIC8vIC0tLSBSZW5kZXIgSGVscGVycyAtLS1cbiAgY29uc3QgZ2V0U3RhdHVzSWNvbiA9IChzdGF0dXM6IHN0cmluZywgY29uY2x1c2lvbjogc3RyaW5nIHwgbnVsbCkgPT4ge1xuICAgIGlmIChzdGF0dXMgPT09ICdjb21wbGV0ZWQnKSB7XG4gICAgICByZXR1cm4gY29uY2x1c2lvbiA9PT0gJ3N1Y2Nlc3MnIFxuICAgICAgICA/IDxDaGVja0NpcmNsZTIgY2xhc3NOYW1lPVwidy01IGgtNSB0ZXh0LWVtZXJhbGQtNTAwXCIgLz4gXG4gICAgICAgIDogPFhDaXJjbGUgY2xhc3NOYW1lPVwidy01IGgtNSB0ZXh0LXJvc2UtNTAwXCIgLz47XG4gICAgfVxuICAgIHJldHVybiA8TG9hZGVyMiBjbGFzc05hbWU9XCJ3LTUgaC01IHRleHQtYW1iZXItNTAwIGFuaW1hdGUtc3BpblwiIC8+O1xuICB9O1xuXG4gIHJldHVybiAoXG4gICAgPGRpdiBjbGFzc05hbWU9XCJtaW4taC1zY3JlZW4gYmctWyMwQTBBMEFdIHRleHQtemluYy0xMDAgZm9udC1zYW5zIHNlbGVjdGlvbjpiZy1lbWVyYWxkLTUwMC8zMFwiPlxuICAgICAgey8qIEhlYWRlciAqL31cbiAgICAgIDxoZWFkZXIgY2xhc3NOYW1lPVwiYm9yZGVyLWIgYm9yZGVyLXdoaXRlLzUgYmctYmxhY2svMjAgYmFja2Ryb3AtYmx1ci14bCBzdGlja3kgdG9wLTAgei01MFwiPlxuICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cIm1heC13LTd4bCBteC1hdXRvIHB4LTYgaC0xNiBmbGV4IGl0ZW1zLWNlbnRlciBqdXN0aWZ5LWJldHdlZW5cIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cImZsZXggaXRlbXMtY2VudGVyIGdhcC0zXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInctOCBoLTggYmctZW1lcmFsZC01MDAgcm91bmRlZC1sZyBmbGV4IGl0ZW1zLWNlbnRlciBqdXN0aWZ5LWNlbnRlciBzaGFkb3ctWzBfMF8yMHB4X3JnYmEoMTYsMTg1LDEyOSwwLjMpXVwiPlxuICAgICAgICAgICAgICA8R2l0aHViIGNsYXNzTmFtZT1cInctNSBoLTUgdGV4dC1ibGFja1wiIC8+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxoMSBjbGFzc05hbWU9XCJ0ZXh0LWxnIGZvbnQtc2VtaWJvbGQgdHJhY2tpbmctdGlnaHRcIj5HaXRBUEsgQnVpbGRlcjwvaDE+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJmbGV4IGl0ZW1zLWNlbnRlciBnYXAtNCB0ZXh0LXhzIGZvbnQtbW9ubyB0ZXh0LXppbmMtNTAwXCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9XCJmbGV4IGl0ZW1zLWNlbnRlciBnYXAtMS41XCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPXtgdy0yIGgtMiByb3VuZGVkLWZ1bGwgJHt0b2tlbiA/ICdiZy1lbWVyYWxkLTUwMCcgOiAnYmctcm9zZS01MDAnfWB9IC8+XG4gICAgICAgICAgICAgIHt0b2tlbiA/ICdBUEkgQ29ubmVjdGVkJyA6ICdEaXNjb25uZWN0ZWQnfVxuICAgICAgICAgICAgPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvaGVhZGVyPlxuXG4gICAgICA8bWFpbiBjbGFzc05hbWU9XCJtYXgtdy03eGwgbXgtYXV0byBweC02IHB5LTEyIGdyaWQgZ3JpZC1jb2xzLTEgbGc6Z3JpZC1jb2xzLTEyIGdhcC04XCI+XG4gICAgICAgIHsvKiBMZWZ0IENvbHVtbjogQ29uZmlnICYgU2V0dXAgKi99XG4gICAgICAgIDxkaXYgY2xhc3NOYW1lPVwibGc6Y29sLXNwYW4tNSBzcGFjZS15LThcIj5cbiAgICAgICAgICB7LyogQ29uZmlndXJhdGlvbiAqL31cbiAgICAgICAgICA8c2VjdGlvbiBjbGFzc05hbWU9XCJiZy16aW5jLTkwMC81MCBib3JkZXIgYm9yZGVyLXdoaXRlLzUgcm91bmRlZC0yeGwgcC02IHNwYWNlLXktNlwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJmbGV4IGl0ZW1zLWNlbnRlciBnYXAtMiB0ZXh0LWVtZXJhbGQtNDAwXCI+XG4gICAgICAgICAgICAgIDxTZXR0aW5ncyBjbGFzc05hbWU9XCJ3LTUgaC01XCIgLz5cbiAgICAgICAgICAgICAgPGgyIGNsYXNzTmFtZT1cImZvbnQtbWVkaXVtXCI+R2l0SHViIENvbmZpZ3VyYXRpb248L2gyPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICBcbiAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwic3BhY2UteS00XCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwic3BhY2UteS0xLjVcIj5cbiAgICAgICAgICAgICAgICA8bGFiZWwgY2xhc3NOYW1lPVwidGV4dC14cyB1cHBlcmNhc2UgdHJhY2tpbmctd2lkZXIgdGV4dC16aW5jLTUwMCBmb250LXNlbWlib2xkXCI+UGVyc29uYWwgQWNjZXNzIFRva2VuPC9sYWJlbD5cbiAgICAgICAgICAgICAgICA8aW5wdXQgXG4gICAgICAgICAgICAgICAgICB0eXBlPVwicGFzc3dvcmRcIiBcbiAgICAgICAgICAgICAgICAgIHZhbHVlPXt0b2tlbn1cbiAgICAgICAgICAgICAgICAgIG9uQ2hhbmdlPXsoZSkgPT4gc2V0VG9rZW4oZS50YXJnZXQudmFsdWUpfVxuICAgICAgICAgICAgICAgICAgcGxhY2Vob2xkZXI9XCJnaHBfeHh4eHh4eHh4eHh4XCJcbiAgICAgICAgICAgICAgICAgIGNsYXNzTmFtZT1cInctZnVsbCBiZy1ibGFjay80MCBib3JkZXIgYm9yZGVyLXdoaXRlLzEwIHJvdW5kZWQteGwgcHgtNCBweS0yLjUgdGV4dC1zbSBmb2N1czpvdXRsaW5lLW5vbmUgZm9jdXM6Ym9yZGVyLWVtZXJhbGQtNTAwLzUwIHRyYW5zaXRpb24tY29sb3JzXCJcbiAgICAgICAgICAgICAgICAvPlxuICAgICAgICAgICAgICAgIDxwIGNsYXNzTmFtZT1cInRleHQtWzEwcHhdIHRleHQtemluYy02MDAgZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTFcIj5cbiAgICAgICAgICAgICAgICAgIDxJbmZvIGNsYXNzTmFtZT1cInctMyBoLTNcIiAvPiBOZWVkcyAncmVwbycgYW5kICd3b3JrZmxvdycgc2NvcGVzXG4gICAgICAgICAgICAgICAgPC9wPlxuICAgICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cImdyaWQgZ3JpZC1jb2xzLTIgZ2FwLTRcIj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInNwYWNlLXktMS41XCI+XG4gICAgICAgICAgICAgICAgICA8bGFiZWwgY2xhc3NOYW1lPVwidGV4dC14cyB1cHBlcmNhc2UgdHJhY2tpbmctd2lkZXIgdGV4dC16aW5jLTUwMCBmb250LXNlbWlib2xkXCI+T3duZXI8L2xhYmVsPlxuICAgICAgICAgICAgICAgICAgPGlucHV0IFxuICAgICAgICAgICAgICAgICAgICB0eXBlPVwidGV4dFwiIFxuICAgICAgICAgICAgICAgICAgICB2YWx1ZT17b3duZXJ9XG4gICAgICAgICAgICAgICAgICAgIG9uQ2hhbmdlPXsoZSkgPT4gc2V0T3duZXIoZS50YXJnZXQudmFsdWUpfVxuICAgICAgICAgICAgICAgICAgICBwbGFjZWhvbGRlcj1cInVzZXJuYW1lXCJcbiAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwidy1mdWxsIGJnLWJsYWNrLzQwIGJvcmRlciBib3JkZXItd2hpdGUvMTAgcm91bmRlZC14bCBweC00IHB5LTIuNSB0ZXh0LXNtIGZvY3VzOm91dGxpbmUtbm9uZSBmb2N1czpib3JkZXItZW1lcmFsZC01MDAvNTAgdHJhbnNpdGlvbi1jb2xvcnNcIlxuICAgICAgICAgICAgICAgICAgLz5cbiAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInNwYWNlLXktMS41XCI+XG4gICAgICAgICAgICAgICAgICA8bGFiZWwgY2xhc3NOYW1lPVwidGV4dC14cyB1cHBlcmNhc2UgdHJhY2tpbmctd2lkZXIgdGV4dC16aW5jLTUwMCBmb250LXNlbWlib2xkXCI+UmVwb3NpdG9yeTwvbGFiZWw+XG4gICAgICAgICAgICAgICAgICA8aW5wdXQgXG4gICAgICAgICAgICAgICAgICAgIHR5cGU9XCJ0ZXh0XCIgXG4gICAgICAgICAgICAgICAgICAgIHZhbHVlPXtyZXBvfVxuICAgICAgICAgICAgICAgICAgICBvbkNoYW5nZT17KGUpID0+IHNldFJlcG8oZS50YXJnZXQudmFsdWUpfVxuICAgICAgICAgICAgICAgICAgICBwbGFjZWhvbGRlcj1cIm15LWFuZHJvaWQtYXBwXCJcbiAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwidy1mdWxsIGJnLWJsYWNrLzQwIGJvcmRlciBib3JkZXItd2hpdGUvMTAgcm91bmRlZC14bCBweC00IHB5LTIuNSB0ZXh0LXNtIGZvY3VzOm91dGxpbmUtbm9uZSBmb2N1czpib3JkZXItZW1lcmFsZC01MDAvNTAgdHJhbnNpdGlvbi1jb2xvcnNcIlxuICAgICAgICAgICAgICAgICAgLz5cbiAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L3NlY3Rpb24+XG5cbiAgICAgICAgICB7LyogV29ya2Zsb3cgU2V0dXAgKi99XG4gICAgICAgICAgPHNlY3Rpb24gY2xhc3NOYW1lPVwiYmctemluYy05MDAvNTAgYm9yZGVyIGJvcmRlci13aGl0ZS81IHJvdW5kZWQtMnhsIHAtNiBzcGFjZS15LTRcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwiZmxleCBpdGVtcy1jZW50ZXIganVzdGlmeS1iZXR3ZWVuXCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwiZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTIgdGV4dC1lbWVyYWxkLTQwMFwiPlxuICAgICAgICAgICAgICAgIDxGaWxlQ29kZSBjbGFzc05hbWU9XCJ3LTUgaC01XCIgLz5cbiAgICAgICAgICAgICAgICA8aDIgY2xhc3NOYW1lPVwiZm9udC1tZWRpdW1cIj5Xb3JrZmxvdyBTZXR1cDwvaDI+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cImZsZXggaXRlbXMtY2VudGVyIGdhcC0yXCI+XG4gICAgICAgICAgICAgICAgPGJ1dHRvbiBcbiAgICAgICAgICAgICAgICAgIG9uQ2xpY2s9e2Rvd25sb2FkWmlwfVxuICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwiZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTIgcHgtMyBweS0xLjUgYmctd2hpdGUvNSBob3ZlcjpiZy13aGl0ZS8xMCByb3VuZGVkLWxnIHRyYW5zaXRpb24tY29sb3JzIHRleHQteHMgdGV4dC16aW5jLTMwMCBob3Zlcjp0ZXh0LXdoaXRlIGJvcmRlciBib3JkZXItd2hpdGUvNVwiXG4gICAgICAgICAgICAgICAgICB0aXRsZT1cIkRvd25sb2FkIGFzIFpJUFwiXG4gICAgICAgICAgICAgICAgPlxuICAgICAgICAgICAgICAgICAgPERvd25sb2FkIGNsYXNzTmFtZT1cInctMy41IGgtMy41XCIgLz5cbiAgICAgICAgICAgICAgICAgIC5aSVBcbiAgICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICA8YnV0dG9uIFxuICAgICAgICAgICAgICAgICAgb25DbGljaz17Y29weVlhbWx9XG4gICAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJwLTIgaG92ZXI6Ymctd2hpdGUvNSByb3VuZGVkLWxnIHRyYW5zaXRpb24tY29sb3JzIHRleHQtemluYy00MDAgaG92ZXI6dGV4dC13aGl0ZVwiXG4gICAgICAgICAgICAgICAgPlxuICAgICAgICAgICAgICAgICAge2NvcGllZCA/IDxDaGVjayBjbGFzc05hbWU9XCJ3LTQgaC00IHRleHQtZW1lcmFsZC01MDBcIiAvPiA6IDxDb3B5IGNsYXNzTmFtZT1cInctNCBoLTRcIiAvPn1cbiAgICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxwIGNsYXNzTmFtZT1cInRleHQteHMgdGV4dC16aW5jLTQwMFwiPlxuICAgICAgICAgICAgICBDcmVhdGUgYSBmaWxlIGF0IDxjb2RlIGNsYXNzTmFtZT1cInRleHQtZW1lcmFsZC01MDBcIj4uZ2l0aHViL3dvcmtmbG93cy9hbmRyb2lkLnltbDwvY29kZT4gaW4geW91ciByZXBvIG9yIGRvd25sb2FkIHRoZSBaSVA6XG4gICAgICAgICAgICA8L3A+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cImJnLWJsYWNrLzYwIHJvdW5kZWQteGwgcC00IG92ZXJmbG93LXgtYXV0byBib3JkZXIgYm9yZGVyLXdoaXRlLzVcIj5cbiAgICAgICAgICAgICAgPHByZSBjbGFzc05hbWU9XCJ0ZXh0LVsxMXB4XSBmb250LW1vbm8gdGV4dC16aW5jLTUwMCBsZWFkaW5nLXJlbGF4ZWRcIj5cbiAgICAgICAgICAgICAgICB7V09SS0ZMT1dfWUFNTH1cbiAgICAgICAgICAgICAgPC9wcmU+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L3NlY3Rpb24+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIHsvKiBSaWdodCBDb2x1bW46IEJ1aWxkcyAmIFN0YXR1cyAqL31cbiAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJsZzpjb2wtc3Bhbi03IHNwYWNlLXktOFwiPlxuICAgICAgICAgIHsvKiBBY3Rpb24gQmFyICovfVxuICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwiZmxleCBpdGVtcy1jZW50ZXIganVzdGlmeS1iZXR3ZWVuIGJnLWVtZXJhbGQtNTAwLzUgYm9yZGVyIGJvcmRlci1lbWVyYWxkLTUwMC8yMCByb3VuZGVkLTJ4bCBwLTZcIj5cbiAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgIDxoMyBjbGFzc05hbWU9XCJmb250LXNlbWlib2xkIHRleHQtZW1lcmFsZC00MDBcIj5SZWFkeSB0byBidWlsZD88L2gzPlxuICAgICAgICAgICAgICA8cCBjbGFzc05hbWU9XCJ0ZXh0LXNtIHRleHQtemluYy01MDBcIj5UcmlnZ2VyIGEgbmV3IEFQSyBjb21waWxhdGlvbiBvbiBHaXRIdWIgQWN0aW9ucy48L3A+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxidXR0b24gXG4gICAgICAgICAgICAgIG9uQ2xpY2s9e3RyaWdnZXJCdWlsZH1cbiAgICAgICAgICAgICAgZGlzYWJsZWQ9e3RyaWdnZXJpbmcgfHwgIXRva2VufVxuICAgICAgICAgICAgICBjbGFzc05hbWU9XCJmbGV4IGl0ZW1zLWNlbnRlciBnYXAtMiBiZy1lbWVyYWxkLTUwMCBob3ZlcjpiZy1lbWVyYWxkLTQwMCBkaXNhYmxlZDpvcGFjaXR5LTUwIGRpc2FibGVkOmhvdmVyOmJnLWVtZXJhbGQtNTAwIHRleHQtYmxhY2sgZm9udC1ib2xkIHB4LTYgcHktMyByb3VuZGVkLXhsIHRyYW5zaXRpb24tYWxsIHNoYWRvdy1bMF8wXzMwcHhfcmdiYSgxNiwxODUsMTI5LDAuMildIGFjdGl2ZTpzY2FsZS05NVwiXG4gICAgICAgICAgICA+XG4gICAgICAgICAgICAgIHt0cmlnZ2VyaW5nID8gPExvYWRlcjIgY2xhc3NOYW1lPVwidy01IGgtNSBhbmltYXRlLXNwaW5cIiAvPiA6IDxQbGF5IGNsYXNzTmFtZT1cInctNSBoLTUgZmlsbC1jdXJyZW50XCIgLz59XG4gICAgICAgICAgICAgIENvbXBpbGUgQVBLXG4gICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgIHsvKiBFcnJvciBNZXNzYWdlICovfVxuICAgICAgICAgIDxBbmltYXRlUHJlc2VuY2U+XG4gICAgICAgICAgICB7ZXJyb3IgJiYgKFxuICAgICAgICAgICAgICA8bW90aW9uLmRpdiBcbiAgICAgICAgICAgICAgICBpbml0aWFsPXt7IG9wYWNpdHk6IDAsIHk6IC0xMCB9fVxuICAgICAgICAgICAgICAgIGFuaW1hdGU9e3sgb3BhY2l0eTogMSwgeTogMCB9fVxuICAgICAgICAgICAgICAgIGV4aXQ9e3sgb3BhY2l0eTogMCwgc2NhbGU6IDAuOTUgfX1cbiAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJiZy1yb3NlLTUwMC8xMCBib3JkZXIgYm9yZGVyLXJvc2UtNTAwLzIwIHRleHQtcm9zZS00MDAgcC00IHJvdW5kZWQteGwgZmxleCBpdGVtcy1zdGFydCBnYXAtMyB0ZXh0LXNtXCJcbiAgICAgICAgICAgICAgPlxuICAgICAgICAgICAgICAgIDxBbGVydENpcmNsZSBjbGFzc05hbWU9XCJ3LTUgaC01IHNocmluay0wXCIgLz5cbiAgICAgICAgICAgICAgICA8c3Bhbj57ZXJyb3J9PC9zcGFuPlxuICAgICAgICAgICAgICA8L21vdGlvbi5kaXY+XG4gICAgICAgICAgICApfVxuICAgICAgICAgIDwvQW5pbWF0ZVByZXNlbmNlPlxuXG4gICAgICAgICAgey8qIFJlY2VudCBCdWlsZHMgKi99XG4gICAgICAgICAgPHNlY3Rpb24gY2xhc3NOYW1lPVwic3BhY2UteS00XCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cImZsZXggaXRlbXMtY2VudGVyIGp1c3RpZnktYmV0d2VlbiBweC0yXCI+XG4gICAgICAgICAgICAgIDxoMiBjbGFzc05hbWU9XCJmb250LXNlbWlib2xkIHRleHQtemluYy00MDAgdXBwZXJjYXNlIHRyYWNraW5nLXdpZGVzdCB0ZXh0LXhzXCI+UmVjZW50IEJ1aWxkczwvaDI+XG4gICAgICAgICAgICAgIDxidXR0b24gXG4gICAgICAgICAgICAgICAgb25DbGljaz17ZmV0Y2hSdW5zfVxuICAgICAgICAgICAgICAgIGNsYXNzTmFtZT1cInRleHQtWzEwcHhdIHRleHQtZW1lcmFsZC01MDAgaG92ZXI6dW5kZXJsaW5lIGZvbnQtbW9ub1wiXG4gICAgICAgICAgICAgID5cbiAgICAgICAgICAgICAgICBSRUZSRVNIXG4gICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwic3BhY2UteS0zXCI+XG4gICAgICAgICAgICAgIHtydW5zLmxlbmd0aCA9PT0gMCAmJiAhbG9hZGluZyAmJiAoXG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJ0ZXh0LWNlbnRlciBweS0yMCBiZy16aW5jLTkwMC8zMCBib3JkZXIgYm9yZGVyLWRhc2hlZCBib3JkZXItd2hpdGUvMTAgcm91bmRlZC0yeGxcIj5cbiAgICAgICAgICAgICAgICAgIDxHaXRodWIgY2xhc3NOYW1lPVwidy0xMiBoLTEyIHRleHQtemluYy04MDAgbXgtYXV0byBtYi00XCIgLz5cbiAgICAgICAgICAgICAgICAgIDxwIGNsYXNzTmFtZT1cInRleHQtemluYy02MDAgdGV4dC1zbVwiPk5vIGJ1aWxkcyBmb3VuZCBmb3IgdGhpcyByZXBvc2l0b3J5LjwvcD5cbiAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgKX1cblxuICAgICAgICAgICAgICB7cnVucy5tYXAoKHJ1bikgPT4gKFxuICAgICAgICAgICAgICAgIDxtb3Rpb24uZGl2IFxuICAgICAgICAgICAgICAgICAga2V5PXtydW4uaWR9XG4gICAgICAgICAgICAgICAgICBpbml0aWFsPXt7IG9wYWNpdHk6IDAsIHg6IDIwIH19XG4gICAgICAgICAgICAgICAgICBhbmltYXRlPXt7IG9wYWNpdHk6IDEsIHg6IDAgfX1cbiAgICAgICAgICAgICAgICAgIGNsYXNzTmFtZT1cImJnLXppbmMtOTAwLzUwIGJvcmRlciBib3JkZXItd2hpdGUvNSByb3VuZGVkLTJ4bCBwLTUgZmxleCBpdGVtcy1jZW50ZXIganVzdGlmeS1iZXR3ZWVuIGdyb3VwIGhvdmVyOmJvcmRlci1lbWVyYWxkLTUwMC8zMCB0cmFuc2l0aW9uLWFsbFwiXG4gICAgICAgICAgICAgICAgPlxuICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJmbGV4IGl0ZW1zLWNlbnRlciBnYXAtNFwiPlxuICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInAtMyBiZy1ibGFjay80MCByb3VuZGVkLXhsXCI+XG4gICAgICAgICAgICAgICAgICAgICAge2dldFN0YXR1c0ljb24ocnVuLnN0YXR1cywgcnVuLmNvbmNsdXNpb24pfVxuICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgICAgICAgICA8aDQgY2xhc3NOYW1lPVwiZm9udC1tZWRpdW0gdGV4dC1zbSBncm91cC1ob3Zlcjp0ZXh0LWVtZXJhbGQtNDAwIHRyYW5zaXRpb24tY29sb3JzXCI+XG4gICAgICAgICAgICAgICAgICAgICAgICB7cnVuLmRpc3BsYXlfdGl0bGV9XG4gICAgICAgICAgICAgICAgICAgICAgPC9oND5cbiAgICAgICAgICAgICAgICAgICAgICA8cCBjbGFzc05hbWU9XCJ0ZXh0LXhzIHRleHQtemluYy01MDAgbXQtMC41XCI+XG4gICAgICAgICAgICAgICAgICAgICAgICB7bmV3IERhdGUocnVuLmNyZWF0ZWRfYXQpLnRvTG9jYWxlU3RyaW5nKCl9IOKAoiBJRDoge3J1bi5pZH1cbiAgICAgICAgICAgICAgICAgICAgICA8L3A+XG4gICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwiZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTNcIj5cbiAgICAgICAgICAgICAgICAgICAge3J1bi5jb25jbHVzaW9uID09PSAnc3VjY2VzcycgJiYgKFxuICAgICAgICAgICAgICAgICAgICAgIDxhIFxuICAgICAgICAgICAgICAgICAgICAgICAgaHJlZj17YGh0dHBzOi8vZ2l0aHViLmNvbS8ke293bmVyfS8ke3JlcG99L2FjdGlvbnMvcnVucy8ke3J1bi5pZH1gfVxuICAgICAgICAgICAgICAgICAgICAgICAgdGFyZ2V0PVwiX2JsYW5rXCJcbiAgICAgICAgICAgICAgICAgICAgICAgIHJlbD1cIm5vcmVmZXJyZXJcIlxuICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwicC0yIHRleHQtemluYy01MDAgaG92ZXI6dGV4dC1lbWVyYWxkLTQwMCBob3ZlcjpiZy1lbWVyYWxkLTUwMC8xMCByb3VuZGVkLWxnIHRyYW5zaXRpb24tYWxsXCJcbiAgICAgICAgICAgICAgICAgICAgICAgIHRpdGxlPVwiRG93bmxvYWQgQXJ0aWZhY3RzXCJcbiAgICAgICAgICAgICAgICAgICAgICA+XG4gICAgICAgICAgICAgICAgICAgICAgICA8RG93bmxvYWQgY2xhc3NOYW1lPVwidy01IGgtNVwiIC8+XG4gICAgICAgICAgICAgICAgICAgICAgPC9hPlxuICAgICAgICAgICAgICAgICAgICApfVxuICAgICAgICAgICAgICAgICAgICA8YSBcbiAgICAgICAgICAgICAgICAgICAgICBocmVmPXtydW4uaHRtbF91cmx9XG4gICAgICAgICAgICAgICAgICAgICAgdGFyZ2V0PVwiX2JsYW5rXCJcbiAgICAgICAgICAgICAgICAgICAgICByZWw9XCJub3JlZmVycmVyXCJcbiAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJwLTIgdGV4dC16aW5jLTUwMCBob3Zlcjp0ZXh0LXdoaXRlIGhvdmVyOmJnLXdoaXRlLzUgcm91bmRlZC1sZyB0cmFuc2l0aW9uLWFsbFwiXG4gICAgICAgICAgICAgICAgICAgICAgdGl0bGU9XCJWaWV3IG9uIEdpdEh1YlwiXG4gICAgICAgICAgICAgICAgICAgID5cbiAgICAgICAgICAgICAgICAgICAgICA8RXh0ZXJuYWxMaW5rIGNsYXNzTmFtZT1cInctNSBoLTVcIiAvPlxuICAgICAgICAgICAgICAgICAgICA8L2E+XG4gICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICA8L21vdGlvbi5kaXY+XG4gICAgICAgICAgICAgICkpfVxuXG4gICAgICAgICAgICAgIHtsb2FkaW5nICYmIHJ1bnMubGVuZ3RoID09PSAwICYmIChcbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cImZsZXgganVzdGlmeS1jZW50ZXIgcHktMTJcIj5cbiAgICAgICAgICAgICAgICAgIDxMb2FkZXIyIGNsYXNzTmFtZT1cInctOCBoLTggdGV4dC1lbWVyYWxkLTUwMCBhbmltYXRlLXNwaW5cIiAvPlxuICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICApfVxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9zZWN0aW9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvbWFpbj5cblxuICAgICAgey8qIEZvb3RlciBJbmZvICovfVxuICAgICAgPGZvb3RlciBjbGFzc05hbWU9XCJtYXgtdy03eGwgbXgtYXV0byBweC02IHB5LTEyIGJvcmRlci10IGJvcmRlci13aGl0ZS81XCI+XG4gICAgICAgIDxkaXYgY2xhc3NOYW1lPVwiZ3JpZCBncmlkLWNvbHMtMSBtZDpncmlkLWNvbHMtMyBnYXAtOFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwic3BhY2UteS0zXCI+XG4gICAgICAgICAgICA8aDQgY2xhc3NOYW1lPVwidGV4dC14cyBmb250LWJvbGQgdXBwZXJjYXNlIHRyYWNraW5nLXdpZGVzdCB0ZXh0LXppbmMtNTAwXCI+U2VjdXJpdHk8L2g0PlxuICAgICAgICAgICAgPHAgY2xhc3NOYW1lPVwidGV4dC14cyB0ZXh0LXppbmMtNjAwIGxlYWRpbmctcmVsYXhlZFwiPlxuICAgICAgICAgICAgICBZb3VyIFBlcnNvbmFsIEFjY2VzcyBUb2tlbiBpcyBzdG9yZWQgbG9jYWxseSBpbiB5b3VyIGJyb3dzZXIncyA8Y29kZSBjbGFzc05hbWU9XCJ0ZXh0LXppbmMtNTAwXCI+bG9jYWxTdG9yYWdlPC9jb2RlPi4gXG4gICAgICAgICAgICAgIEl0IGlzIG5ldmVyIHNlbnQgdG8gYW55IHNlcnZlciBleGNlcHQgR2l0SHViJ3Mgb2ZmaWNpYWwgQVBJLlxuICAgICAgICAgICAgPC9wPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwic3BhY2UteS0zXCI+XG4gICAgICAgICAgICA8aDQgY2xhc3NOYW1lPVwidGV4dC14cyBmb250LWJvbGQgdXBwZXJjYXNlIHRyYWNraW5nLXdpZGVzdCB0ZXh0LXppbmMtNTAwXCI+SG93IGl0IHdvcmtzPC9oND5cbiAgICAgICAgICAgIDxwIGNsYXNzTmFtZT1cInRleHQteHMgdGV4dC16aW5jLTYwMCBsZWFkaW5nLXJlbGF4ZWRcIj5cbiAgICAgICAgICAgICAgVGhpcyB0b29sIHRyaWdnZXJzIGEgPGNvZGUgY2xhc3NOYW1lPVwidGV4dC16aW5jLTUwMFwiPndvcmtmbG93X2Rpc3BhdGNoPC9jb2RlPiBldmVudCBpbiB5b3VyIHJlcG9zaXRvcnkuIFxuICAgICAgICAgICAgICBHaXRIdWIgQWN0aW9ucyB0aGVuIHNwaW5zIHVwIGEgdmlydHVhbCBtYWNoaW5lIHRvIGNvbXBpbGUgeW91ciBjb2RlIGludG8gYW4gQVBLLlxuICAgICAgICAgICAgPC9wPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwic3BhY2UteS0zXCI+XG4gICAgICAgICAgICA8aDQgY2xhc3NOYW1lPVwidGV4dC14cyBmb250LWJvbGQgdXBwZXJjYXNlIHRyYWNraW5nLXdpZGVzdCB0ZXh0LXppbmMtNTAwXCI+UmVxdWlyZW1lbnRzPC9oND5cbiAgICAgICAgICAgIDx1bCBjbGFzc05hbWU9XCJ0ZXh0LXhzIHRleHQtemluYy02MDAgc3BhY2UteS0xXCI+XG4gICAgICAgICAgICAgIDxsaT7igKIgR2l0SHViIEFjY291bnQ8L2xpPlxuICAgICAgICAgICAgICA8bGk+4oCiIEFuZHJvaWQgUHJvamVjdCB3aXRoIEdyYWRsZTwvbGk+XG4gICAgICAgICAgICAgIDxsaT7igKIgUEFUIHdpdGggJ3JlcG8nIHNjb3BlPC9saT5cbiAgICAgICAgICAgIDwvdWw+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICBcbiAgICAgICAgey8qIERvd25sb2FkIFByb2plY3QgU291cmNlIEJ1dHRvbiAqL31cbiAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJtdC0xMiBmbGV4IGZsZXgtY29sIGl0ZW1zLWNlbnRlciBnYXAtNCBib3JkZXItdCBib3JkZXItd2hpdGUvNSBwdC0xMlwiPlxuICAgICAgICAgIDxwIGNsYXNzTmFtZT1cInRleHQteHMgdGV4dC16aW5jLTUwMCB0ZXh0LWNlbnRlciBtYXgtdy1tZFwiPlxuICAgICAgICAgICAgwr9RdWllcmVzIGFsb2phciBlc3RhIGhlcnJhbWllbnRhIHTDuiBtaXNtbz8gRGVzY2FyZ2EgZWwgY8OzZGlnbyBmdWVudGUgY29tcGxldG8gbGlzdG8gcGFyYSBzdWJpciBhIEdpdEh1Yi5cbiAgICAgICAgICA8L3A+XG4gICAgICAgICAgPGJ1dHRvbiBcbiAgICAgICAgICAgIG9uQ2xpY2s9e2Rvd25sb2FkUHJvamVjdFppcH1cbiAgICAgICAgICAgIGNsYXNzTmFtZT1cImZsZXggaXRlbXMtY2VudGVyIGdhcC0zIGJnLXppbmMtMTAwIGhvdmVyOmJnLXdoaXRlIHRleHQtYmxhY2sgZm9udC1ib2xkIHB4LTggcHktNCByb3VuZGVkLTJ4bCB0cmFuc2l0aW9uLWFsbCBzaGFkb3cteGwgYWN0aXZlOnNjYWxlLTk1IGdyb3VwXCJcbiAgICAgICAgICA+XG4gICAgICAgICAgICA8RG93bmxvYWQgY2xhc3NOYW1lPVwidy01IGgtNSBncm91cC1ob3Zlcjp0cmFuc2xhdGUteS0wLjUgdHJhbnNpdGlvbi10cmFuc2Zvcm1cIiAvPlxuICAgICAgICAgICAgRGVzY2FyZ2FyIEPDs2RpZ28gRnVlbnRlICguWklQKVxuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgIDxwIGNsYXNzTmFtZT1cInRleHQtWzEwcHhdIHRleHQtemluYy03MDAgZm9udC1tb25vXCI+djEuMC4wIOKAoiBPUEVOIFNPVVJDRTwvcD5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Zvb3Rlcj5cbiAgICA8L2Rpdj5cbiAgKTtcbn1cbiJdLCJtYXBwaW5ncyI6IkFBb1RVO0FBcFRWO0FBQUE7QUFBQTtBQUFBO0FBS0EsU0FBZ0IsVUFBVSxpQkFBaUI7QUFDM0MsT0FBTyxXQUFXO0FBQ2xCO0FBQUEsRUFDRTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLE9BQ0s7QUFDUCxTQUFTLFFBQVEsdUJBQXVCO0FBb0J4QyxNQUFNLGdCQUFnQjtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUE0QnRCLHdCQUF3QixNQUFNO0FBRTVCLFFBQU0sQ0FBQyxPQUFPLFFBQVEsSUFBSSxTQUFTLE1BQU0sYUFBYSxRQUFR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