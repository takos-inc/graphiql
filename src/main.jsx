import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { GraphiQL } from "graphiql";
import "graphiql/style.css";
import "./styles.css";
import { normalizeOperationName } from "./operationName.js";
import {
  DEFAULT_DEMO_QUERY,
  DEFAULT_DEMO_VARIABLES,
  executeOfflineDemo,
} from "./demoSchema.js";

const ENDPOINT_STORAGE_KEY = "graphiql-endpoint-config-v1";

function loadEndpointConfig() {
  const defaults = {
    mode: "sandbox", // "sandbox" | "remote"
    url: "",
    includeCredentials: false,
  };
  try {
    const raw = localStorage.getItem(ENDPOINT_STORAGE_KEY);
    if (!raw) return defaults;
    return { ...defaults, ...JSON.parse(raw) };
  } catch {
    return defaults;
  }
}

function App() {
  const initial = useMemo(() => loadEndpointConfig(), []);
  const [mode, setMode] = useState(initial.mode);
  const [urlInput, setUrlInput] = useState(initial.url);
  const [activeUrl, setActiveUrl] = useState(initial.url);
  const [includeCredentials, setIncludeCredentials] = useState(initial.includeCredentials);
  const [sessionKey, setSessionKey] = useState(0);

  const persist = (next) => {
    try {
      localStorage.setItem(ENDPOINT_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const switchToSandbox = () => {
    if (mode === "sandbox") return;
    setMode("sandbox");
    persist({ mode: "sandbox", url: activeUrl, includeCredentials });
    setSessionKey((k) => k + 1);
  };

  const switchToRemote = () => {
    if (mode === "remote") return;
    setMode("remote");
    persist({ mode: "remote", url: activeUrl, includeCredentials });
    setSessionKey((k) => k + 1);
  };

  const handleConnect = (e) => {
    e.preventDefault();
    const cleaned = urlInput.trim();
    if (!cleaned) return;
    setActiveUrl(cleaned);
    setMode("remote");
    persist({ mode: "remote", url: cleaned, includeCredentials });
    setSessionKey((k) => k + 1);
  };

  const fetcher = useMemo(() => {
    if (mode === "sandbox") {
      return async (graphQLParams) =>
        executeOfflineDemo(normalizeOperationName(graphQLParams));
    }
    return async (graphQLParams, opts) => {
      if (!activeUrl) {
        return {
          errors: [
            {
              message:
                "Enter a GraphQL endpoint URL in the bar above and click Connect, or switch to Offline Sandbox.",
            },
          ],
        };
      }
      const headers = {
        Accept: "application/graphql-response+json, application/json",
        "Content-Type": "application/json",
        ...(opts?.headers || {}),
      };
      const response = await fetch(activeUrl, {
        method: "POST",
        headers,
        body: JSON.stringify(normalizeOperationName(graphQLParams)),
        credentials: includeCredentials ? "include" : "omit",
      });
      const text = await response.text();
      try {
        return JSON.parse(text);
      } catch {
        return {
          errors: [
            {
              message: `Endpoint returned HTTP ${response.status} (non-JSON): ${text.slice(0, 300)}`,
            },
          ],
        };
      }
    };
  }, [mode, activeUrl, includeCredentials]);

  return (
    <div className="ide-shell">
      <header className="endpoint-bar">
        <div className="brand">
          <img src="./icon.svg" alt="GraphiQL" />
          <span>GraphiQL</span>
        </div>

        <div className="mode-switch" role="group" aria-label="Target mode">
          <button
            id="btn-mode-sandbox"
            type="button"
            className={mode === "sandbox" ? "active" : ""}
            aria-pressed={mode === "sandbox"}
            onClick={switchToSandbox}
          >
            Offline Sandbox
          </button>
          <button
            id="btn-mode-remote"
            type="button"
            className={mode === "remote" ? "active" : ""}
            aria-pressed={mode === "remote"}
            onClick={switchToRemote}
          >
            Remote Endpoint
          </button>
        </div>

        {mode === "remote" && (
          <form className="endpoint-form" onSubmit={handleConnect}>
            <input
              id="endpoint-url"
              className="url-input"
              type="url"
              placeholder="https://api.example.com/graphql"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              aria-label="GraphQL endpoint URL"
            />
            <label style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, color: "#9ca3af" }}>
              <input
                type="checkbox"
                checked={includeCredentials}
                onChange={(e) => {
                  const next = e.target.checked;
                  setIncludeCredentials(next);
                  persist({ mode, url: activeUrl, includeCredentials: next });
                }}
              />
              Cookies
            </label>
            <button id="btn-connect" className="bar-btn primary" type="submit">
              Connect
            </button>
          </form>
        )}

        <span id="connection-status" className={`status-pill ${mode === "remote" ? "remote" : ""}`}>
          {mode === "sandbox"
            ? "Offline Demo Schema"
            : activeUrl
              ? "Live Endpoint"
              : "Awaiting URL"}
        </span>
      </header>

      <main className="graphiql-host">
        <GraphiQL
          key={`${mode}:${activeUrl}:${sessionKey}`}
          fetcher={fetcher}
          defaultQuery={DEFAULT_DEMO_QUERY}
          initialVariables={DEFAULT_DEMO_VARIABLES}
          defaultHeaders={'{\n  "X-Client": "GraphiQL-Edge"\n}'}
          isHeadersEditorEnabled={true}
          forcedTheme="dark"
        />
      </main>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
