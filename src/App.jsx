import React, { useState } from "react";
import "./App.css";
import { generateProposalApi } from "./services/api";

export default function App() {
  const [step, setStep] = useState(1);

  // Collected data
  const [clientType, setClientType] = useState(""); // "hospital" | "doctor"
  const [clientName, setClientName] = useState("");
  const [city, setCity] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [basePackage, setBasePackage] = useState(""); // "hospital", "doctor", "custom"
  const [platforms, setPlatforms] = useState({
    instagram: true,
    facebook: true,
    youtube: false,
    gmb: false,
  });
  const [addons, setAddons] = useState({
    metaAds: false,
    googleAds: false,
    leadGen: false,
    advancedSeo: false,
    premiumShoot: false,
  });
  const [pricingOverride, setPricingOverride] = useState("");
  const [notes, setNotes] = useState("");

  // UI state
  const [loading, setLoading] = useState(false);
  const [proposalHtml, setProposalHtml] = useState("");
  const [error, setError] = useState("");

  // Reference pricing (example / editable)
  const basePrices = {
    hospital: 60000,
    doctor: 35000,
    custom: 75000,
  };
  const addonPrices = {
    metaAds: 6000,
    googleAds: 12000,
    leadGen: 15000,
    advancedSeo: 20000,
    premiumShoot: 10000,
  };

  function togglePlatform(key) {
    setPlatforms((p) => ({ ...p, [key]: !p[key] }));
  }
  function toggleAddon(key) {
    setAddons((a) => ({ ...a, [key]: !a[key] }));
  }

  function computePrice() {
    const base = basePrices[basePackage] || 0;
    const addonsTotal = Object.entries(addons).reduce(
      (sum, [k, v]) => sum + (v ? addonPrices[k] || 0 : 0),
      0
    );
    const total = base + addonsTotal;
    if (pricingOverride && !Number.isNaN(Number(pricingOverride))) {
      return Number(pricingOverride);
    }
    return total;
  }

  function validateStep() {
    switch (step) {
      case 1:
        return clientType === "hospital" || clientType === "doctor";
      case 2:
        if (!clientName || !city) return false;
        if (clientType === "doctor" && !specialty) return false;
        return true;
      case 3:
        return basePackage !== "";
      case 4:
        // at least one platform or allow none for lead-gen-only
        return true;
      case 5:
        return true;
      case 6:
        // pricing must be positive
        return computePrice() > 0;
      case 7:
        return true;
      default:
        return false;
    }
  }

  async function handleGenerate() {
    setError("");
    if (!validateStep()) {
      setError("Please finish all required steps.");
      return;
    }
    const sessionData = {
      clientType,
      clientName,
      city,
      specialty,
      basePackage,
      platforms: Object.keys(platforms).filter((k) => platforms[k]),
      addons: Object.keys(addons).filter((k) => addons[k]),
      pricing: computePrice(),
      pricingOverride: pricingOverride || null,
      notes,
      createdAt: new Date().toISOString(),
    };

    setLoading(true);
    try {
      const { proposalHtml: html } = await generateProposalApi(sessionData);
      setProposalHtml(html || "<p>(No output from generation API)</p>");
    } catch (err) {
      console.error(err);
      setError(err.message || "Generation failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-root">
      <header className="app-header">
        <h1>Proposal Generator — Collector</h1>
      </header>

      <main className="app-main">
        <div className="card">
          <h2>Step {step} / 7</h2>

          {step === 1 && (
            <div className="step">
              <label>Is this for a hospital or a doctor?</label>
              <div className="btn-row">
                <button
                  className={clientType === "hospital" ? "selected" : ""}
                  onClick={() => setClientType("hospital")}
                >
                  Hospital
                </button>
                <button
                  className={clientType === "doctor" ? "selected" : ""}
                  onClick={() => setClientType("doctor")}
                >
                  Doctor
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="step">
              <label>Client name</label>
              <input
                placeholder="Client / Hospital name"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
              />
              <label>City</label>
              <input placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} />
              {clientType === "doctor" && (
                <>
                  <label>Specialty</label>
                  <input
                    placeholder="Specialty (e.g., Gynaecology)"
                    value={specialty}
                    onChange={(e) => setSpecialty(e.target.value)}
                  />
                </>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="step">
              <label>Choose base package</label>
              <div className="btn-row">
                <button
                  className={basePackage === "hospital" ? "selected" : ""}
                  onClick={() => setBasePackage("hospital")}
                >
                  Hospital Growth (₹60,000)
                </button>
                <button
                  className={basePackage === "doctor" ? "selected" : ""}
                  onClick={() => setBasePackage("doctor")}
                >
                  Doctor Personal Branding (₹35,000)
                </button>
                <button
                  className={basePackage === "custom" ? "selected" : ""}
                  onClick={() => setBasePackage("custom")}
                >
                  Custom (Sales override)
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="step">
              <label>Select platforms</label>
              <div className="checkbox-grid">
                {Object.keys(platforms).map((k) => (
                  <label key={k}>
                    <input
                      type="checkbox"
                      checked={platforms[k]}
                      onChange={() => togglePlatform(k)}
                    />
                    {k.charAt(0).toUpperCase() + k.slice(1)}
                  </label>
                ))}
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="step">
              <label>Select add-ons</label>
              <div className="checkbox-grid">
                {Object.keys(addons).map((k) => (
                  <label key={k}>
                    <input type="checkbox" checked={addons[k]} onChange={() => toggleAddon(k)} />
                    {k}
                  </label>
                ))}
              </div>
            </div>
          )}

          {step === 6 && (
            <div className="step">
              <label>Pricing review & override</label>
              <div className="price-summary">
                <div>Calculated price: ₹{computePrice()}</div>
                <label>
                  Override price (optional)
                  <input
                    placeholder="Enter a final confirmed price in ₹"
                    value={pricingOverride}
                    onChange={(e) => setPricingOverride(e.target.value)}
                  />
                </label>
              </div>
              <label>Notes</label>
              <textarea
                placeholder="Any additional notes or sales comments"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          )}

          {step === 7 && (
            <div className="step">
              <h3>Summary</h3>
              <ul className="summary-list">
                <li>
                  <strong>Client:</strong> {clientName} ({clientType}) — {city} {specialty && `(${specialty})`}
                </li>
                <li>
                  <strong>Package:</strong> {basePackage} — ₹{basePrices[basePackage] || "—"}
                </li>
                <li>
                  <strong>Platforms:</strong> {Object.keys(platforms).filter((k) => platforms[k]).join(", ")}
                </li>
                <li>
                  <strong>Add-ons:</strong> {Object.keys(addons).filter((k) => addons[k]).join(", ")}
                </li>
                <li>
                  <strong>Final price:</strong> ₹{computePrice()}
                </li>
                <li>
                  <strong>Notes:</strong> {notes || "—"}
                </li>
              </ul>

              <div className="generate-row">
                <button onClick={handleGenerate} disabled={loading}>
                  {loading ? "Generating…" : "Generate Proposal"}
                </button>
              </div>
            </div>
          )}

          <div className="nav-row">
            <button
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={step === 1}
            >
              Back
            </button>
            <button
              onClick={() => {
                if (validateStep()) setStep((s) => Math.min(7, s + 1));
                else setError("Please complete the required fields for this step.");
              }}
              disabled={step === 7}
            >
              Next
            </button>
          </div>

          {error && <div className="error">{error}</div>}
        </div>

        <aside className="preview">
          <h3>Proposal Preview</h3>
          {proposalHtml ? (
            <div
              className="proposal-output"
              dangerouslySetInnerHTML={{ __html: proposalHtml }}
            />
          ) : (
            <div className="placeholder">Generated proposal HTML will appear here after generation.</div>
          )}
        </aside>
      </main>

      <footer className="app-footer">
        <small>Proposal Generator — internal tool</small>
      </footer>
    </div>
  );
}
