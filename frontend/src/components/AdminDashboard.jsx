import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import {
  LogOut, Image as ImageIcon, Loader2, Sparkles,
  Download, LayoutTemplate, Upload, RefreshCw, X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import html2canvas from "html2canvas";

const BRAND = {
  phones: "7987152260 | 9753277771",
  website: "www.happyjourney4u.co.in",
};

// Position helper → Tailwind classes for logo patch
const logoPosClass = (pos) => {
  switch (pos) {
    case "top-left":     return "top-2 left-2";
    case "top-center":   return "top-2 left-1/2 -translate-x-1/2";
    case "bottom-left":  return "bottom-2 left-2";
    case "bottom-right": return "bottom-2 right-2";
    default:             return "top-2 right-2"; // top-right
  }
};

// ── RebrandCanvas: original image + HJ4U overlay ────────────────────────────
const RebrandCanvas = ({ rebrandData }) => {
  const { original_image, logo_position } = rebrandData;

  // Logo placement — absolute corner, matching where competitor logo was
  const logoStyle = (() => {
    switch (logo_position) {
      case "top-left":     return { top: 8, left: 8 };
      case "top-center":   return { top: 8, left: "50%", transform: "translateX(-50%)" };
      case "bottom-left":  return { bottom: 36, left: 8 };  // above contact strip
      case "bottom-right": return { bottom: 36, right: 8 };
      default:             return { top: 8, right: 8 };     // top-right (most common)
    }
  })();

  return (
    <div
      id="flyer-container"
      className="relative shadow-2xl overflow-hidden"
      style={{ display: "inline-block", maxWidth: "100%" }}
    >
      {/* Original image — full size, no crop */}
      <img
        src={original_image}
        alt="Original Flyer"
        style={{ display: "block", width: "100%", maxWidth: 420 }}
        crossOrigin="anonymous"
      />

      {/* ── Logo patch: white mask first to fully cover competitor logo, then our logo on top ── */}
      <div style={{ position: "absolute", zIndex: 20, ...logoStyle }}>
        {/* Outer white mask — larger than logo to bleed over competitor branding */}
        <div style={{
          background: "#ffffff",
          borderRadius: 12,
          padding: "6px 8px",
          boxShadow: "0 6px 24px rgba(0,0,0,0.30)",
          border: "2px solid #f0f0f0",
          /* Extra whitespace ensures competitor text/logo fully hidden */
          minWidth: 80,
          minHeight: 56,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          overflow: "hidden",
        }}>
          {/* White paint-over layer behind logo image */}
          <div style={{
            position: "absolute", inset: 0,
            background: "white",
            zIndex: 0,
          }} />
          <img
            src="/logo.jpg"
            alt="Happy Journey 4U"
            style={{
              height: 52,
              width: "auto",
              display: "block",
              position: "relative",
              zIndex: 1,
              /* No mix-blend-multiply — keep fully opaque so nothing shows through */
            }}
          />
        </div>
      </div>

      {/* ── Bottom strip: THIN — only covers competitor website line ── */}
      <div style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 20,
        background: "linear-gradient(135deg, #0f1729 0%, #1a2744 100%)",
        padding: "5px 12px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 14,
      }}>
        <span style={{
          color: "#f59e0b",
          fontSize: 12,
          fontFamily: "Georgia, serif",
          fontWeight: "bold",
          letterSpacing: "0.08em",
          whiteSpace: "nowrap",
        }}>
          {BRAND.phones}
        </span>
        <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 11 }}>|</span>
        <span style={{
          color: "rgba(255,255,255,0.8)",
          fontSize: 10,
          fontFamily: "sans-serif",
          letterSpacing: "0.04em",
          whiteSpace: "nowrap",
        }}>
          🌐 {BRAND.website}
        </span>
      </div>
    </div>
  );
};

// ── Generate Flyer Canvas (unchanged) ────────────────────────────────────────
const FlyerCanvas = ({ generatedImage, flyerData, format }) => {
  const isMany = flyerData.highlights.length > 6;
  return (
    <div
      id="flyer-container"
      className={`relative shadow-2xl overflow-hidden bg-white ${
        format === "whatsapp" ? "aspect-[9/16] w-[300px]" : "aspect-square w-[400px]"
      }`}
    >
      <img src={generatedImage} alt="Background" className="absolute inset-0 w-full h-full object-cover" crossOrigin="anonymous" />
      <div className="absolute inset-0 bg-black/30" />

      {!isMany && (
        <>
          <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-black/75 to-transparent flex items-start justify-center pt-5 z-20">
            <div className="bg-white/95 p-1.5 rounded-xl shadow-2xl border border-white/20">
              <img src="/logo.jpg" alt="Logo" className="h-10 object-contain mix-blend-multiply" />
            </div>
          </div>
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-end pb-5 px-4">
            <div className="w-full bg-black/50 backdrop-blur-md border border-white/20 rounded-2xl p-4 shadow-2xl">
              {flyerData.title && (
                <h2 className="text-white font-serif font-bold text-xl leading-tight drop-shadow-md mb-3 border-b border-white/20 pb-2 w-full text-center">
                  {flyerData.title}
                </h2>
              )}
              {flyerData.highlights.length > 0 && (
                <ul className="text-white/95 w-full text-left space-y-2 mb-3 text-[12px]">
                  {flyerData.highlights.map((item, i) => (
                    <li key={i} className="font-sans font-medium flex items-start gap-1.5 leading-snug">
                      <span className="text-yellow-400 text-[10px] mt-[2px] flex-shrink-0">✦</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="w-full bg-black/50 rounded-xl p-2.5 border border-white/10 text-center">
                <span className="font-serif font-bold text-[11px] tracking-widest text-yellow-400 block">{BRAND.phones}</span>
                <span className="font-sans text-[9px] tracking-wide text-white/70 lowercase">{BRAND.website}</span>
              </div>
            </div>
          </div>
        </>
      )}

      {isMany && (
        <div className="absolute inset-0 z-20 flex flex-col">
          <div className="flex items-center gap-3 bg-gradient-to-r from-black/80 to-black/50 px-4 py-3 flex-shrink-0">
            <div className="bg-white/95 p-1 rounded-lg shadow-xl border border-white/20 flex-shrink-0">
              <img src="/logo.jpg" alt="Logo" className="h-9 w-auto object-contain mix-blend-multiply" />
            </div>
            {flyerData.title && (
              <h2 className="text-white font-serif font-bold text-base leading-tight drop-shadow-md flex-1">
                {flyerData.title}
              </h2>
            )}
          </div>
          <div className="flex-1 flex flex-col justify-between px-3 py-3">
            <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5 w-full">
              {flyerData.highlights.map((item, i) => (
                <li key={i} className="bg-black/45 backdrop-blur-sm rounded-lg px-2 py-1.5 flex items-start gap-1.5">
                  <span className="text-yellow-400 text-[9px] mt-[2px] flex-shrink-0">✦</span>
                  <span className="text-white font-sans font-medium text-[10px] leading-snug">{item}</span>
                </li>
              ))}
            </ul>
            <div className="w-full bg-black/60 backdrop-blur-md rounded-xl p-2.5 mt-2 border border-white/10 text-center">
              <span className="font-serif font-bold text-[11px] tracking-widest text-yellow-400 block">{BRAND.phones}</span>
              <span className="font-sans text-[9px] tracking-wide text-white/70 lowercase">{BRAND.website}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ── Main Dashboard ────────────────────────────────────────────────────────────
const AdminDashboard = () => {
  const navigate = useNavigate();

  useEffect(() => {
    if (sessionStorage.getItem("isAuthenticated") !== "true") {
      navigate("/admin");
    }
  }, [navigate]);

  const [activeTab, setActiveTab] = useState("generate");
  const [format, setFormat] = useState("instagram");

  // Generate tab
  const [prompt, setPrompt] = useState("");
  const [generatedImage, setGeneratedImage] = useState(null);
  const [flyerData, setFlyerData] = useState({ title: "", highlights: [] });

  // Rebrand tab
  const [uploadedFile, setUploadedFile] = useState(null);
  const [uploadedPreview, setUploadedPreview] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [rebrandData, setRebrandData] = useState(null); // { original_image, logo_position, ... }
  const fileInputRef = useRef(null);

  // Shared
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    const element = document.getElementById("flyer-container");
    if (!element) return;
    setDownloading(true);
    try {
      const canvas = await html2canvas(element, { useCORS: true, scale: 2, allowTaint: true });
      const image = canvas.toDataURL("image/jpeg", 0.95);
      const link = document.createElement("a");
      link.href = image;
      link.download = `happy-journey-flyer-${Date.now()}.jpg`;
      link.click();
    } catch (err) {
      console.error("Download failed:", err);
    } finally {
      setDownloading(false);
    }
  };

  // ── Generate from text ──────────────────────────────────────────────────────
  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!prompt) return;
    setLoading(true); setError(null); setGeneratedImage(null);
    try {
      const res = await fetch(`${process.env.REACT_APP_API_URL}/api/generate-flyer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, format }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Generation failed");
      setGeneratedImage(data.image_url);
      setFlyerData({ title: data.flyer_title, highlights: data.flyer_highlights });
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  // ── Rebrand uploaded flyer ──────────────────────────────────────────────────
  const handleFileChange = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    setUploadedFile(file);
    setUploadedPreview(URL.createObjectURL(file));
    setRebrandData(null); setError(null);
  };

  const handleDrop = (e) => {
    e.preventDefault(); setIsDragging(false);
    handleFileChange(e.dataTransfer.files[0]);
  };

  const handleRebrand = async (e) => {
    e.preventDefault();
    if (!uploadedFile) return;
    setLoading(true); setError(null); setRebrandData(null);
    try {
      const formData = new FormData();
      formData.append("image", uploadedFile);
      formData.append("format", format);
      const res = await fetch(`${process.env.REACT_APP_API_URL}/api/rebrand-flyer`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Rebranding failed");
      setRebrandData(data);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  const clearUpload = () => {
    setUploadedFile(null); setUploadedPreview(null);
    setRebrandData(null); setError(null);
  };

  const switchTab = (tab) => {
    setActiveTab(tab);
    setGeneratedImage(null); setFlyerData({ title: "", highlights: [] });
    setRebrandData(null); setError(null);
  };

  const hasResult = activeTab === "generate" ? !!generatedImage : !!rebrandData;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-primary font-bold text-xl font-serif">
            <LayoutTemplate className="w-6 h-6" /><span>AI Studio</span>
          </div>
          <button onClick={() => {
            sessionStorage.removeItem("isAuthenticated");
            navigate("/admin");
          }} className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors text-sm font-medium">
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-5xl mx-auto">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-slate-900 font-serif mb-2">Create Marketing Assets</h1>
            <p className="text-slate-500">Generate new flyers or rebrand competitor flyers with your branding — powered by Gemini AI.</p>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-6 bg-white border border-slate-100 rounded-2xl p-1.5 shadow-sm w-fit">
            <button onClick={() => switchTab("generate")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${activeTab === "generate" ? "bg-slate-900 text-white shadow" : "text-slate-500 hover:text-slate-800"}`}>
              <Sparkles className="w-4 h-4" /> Generate Flyer
            </button>
            <button onClick={() => switchTab("rebrand")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${activeTab === "rebrand" ? "bg-amber-500 text-white shadow" : "text-slate-500 hover:text-slate-800"}`}>
              <RefreshCw className="w-4 h-4" /> Rebrand Flyer
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Panel */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">

                {/* Format Selector */}
                <div className="mb-5">
                  <label className="block text-sm font-medium text-slate-700 mb-2">Platform Format</label>
                  <div className="grid grid-cols-2 gap-3">
                    {["instagram", "whatsapp"].map((f) => (
                      <button key={f} type="button" onClick={() => setFormat(f)}
                        className={`py-3 rounded-xl border text-sm font-medium transition-all ${
                          format === f
                            ? f === "instagram" ? "bg-primary/10 border-primary text-primary" : "bg-emerald-500/10 border-emerald-500 text-emerald-600"
                            : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                        }`}>
                        {f === "instagram" ? "Instagram Post (1:1)" : "WhatsApp Status (9:16)"}
                      </button>
                    ))}
                  </div>
                </div>

                {/* GENERATE TAB */}
                {activeTab === "generate" && (
                  <form onSubmit={handleGenerate} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Flyer Details (paste your raw message)</label>
                      <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)}
                        placeholder={"e.g., Somnath Dwarka group Tour\nTrain ticket 3AC\n19500/- par person"}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/50 min-h-[140px] resize-none" />
                    </div>
                    {error && <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm">{error}</div>}
                    <button type="submit" disabled={loading || !prompt}
                      className="w-full bg-slate-900 text-white font-medium py-3.5 rounded-xl hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                      {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Generating...</> : <><Sparkles className="w-5 h-5 text-primary" /> Generate with AI</>}
                    </button>
                  </form>
                )}

                {/* REBRAND TAB */}
                {activeTab === "rebrand" && (
                  <form onSubmit={handleRebrand} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Upload Competitor Flyer</label>
                      {!uploadedPreview ? (
                        <div
                          onClick={() => fileInputRef.current?.click()}
                          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                          onDragLeave={() => setIsDragging(false)}
                          onDrop={handleDrop}
                          className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                            isDragging ? "border-amber-400 bg-amber-50" : "border-slate-200 hover:border-amber-400 hover:bg-amber-50/50"
                          }`}
                        >
                          <Upload className="w-10 h-10 mx-auto mb-3 text-slate-300" />
                          <p className="text-sm font-medium text-slate-600">Drop competitor flyer here</p>
                          <p className="text-xs text-slate-400 mt-1">or click to browse · JPG, PNG, WEBP</p>
                          <input ref={fileInputRef} type="file" accept="image/*" className="hidden"
                            onChange={(e) => handleFileChange(e.target.files[0])} />
                        </div>
                      ) : (
                        <div className="relative rounded-xl overflow-hidden border border-slate-200">
                          <img src={uploadedPreview} alt="Uploaded" className="w-full h-48 object-cover" />
                          <button type="button" onClick={clearUpload}
                            className="absolute top-2 right-2 bg-black/60 text-white rounded-full p-1 hover:bg-black/80 transition">
                            <X className="w-4 h-4" />
                          </button>
                          <div className="absolute bottom-0 inset-x-0 bg-black/50 py-2 px-3">
                            <p className="text-white text-xs font-medium truncate">{uploadedFile?.name}</p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Info box */}
                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800 space-y-1">
                      <p className="font-semibold">✨ How Rebrand works:</p>
                      <p>→ Your original flyer image stays <strong>exactly the same</strong></p>
                      <p>→ Competitor logo gets replaced with <strong>Happy Journey 4U</strong> logo</p>
                      <p>→ Bottom contact strip replaced with <strong>your number & website</strong></p>
                    </div>

                    {error && <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm">{error}</div>}

                    <button type="submit" disabled={loading || !uploadedFile}
                      className="w-full bg-amber-500 text-white font-medium py-3.5 rounded-xl hover:bg-amber-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                      {loading
                        ? <><Loader2 className="w-5 h-5 animate-spin" /> Rebranding Flyer...</>
                        : <><RefreshCw className="w-5 h-5" /> Rebrand with AI</>}
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Right Panel: Preview */}
            <div className="lg:col-span-7">
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 h-full min-h-[500px] flex flex-col">
                <h3 className="text-sm font-medium text-slate-700 mb-4 flex items-center justify-between">
                  <span>Asset Preview</span>
                  {hasResult && (
                    <button onClick={handleDownload} disabled={downloading}
                      className="flex items-center gap-1.5 text-primary hover:underline text-xs disabled:opacity-50">
                      {downloading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                      {downloading ? "Saving..." : "Download Flyer"}
                    </button>
                  )}
                </h3>

                <div className="flex-1 bg-slate-50 rounded-xl border border-dashed border-slate-300 flex items-center justify-center relative overflow-hidden">
                  {loading ? (
                    <div className="flex flex-col items-center text-slate-400">
                      <div className="w-16 h-16 mb-4 rounded-full border-4 border-slate-200 border-t-primary animate-spin" />
                      <p className="text-sm font-medium animate-pulse">
                        {activeTab === "rebrand" ? "AI is detecting branding positions..." : "Designing your flyer..."}
                      </p>
                    </div>
                  ) : activeTab === "generate" && generatedImage ? (
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                      className="flex items-center justify-center p-4 w-full h-full">
                      <FlyerCanvas generatedImage={generatedImage} flyerData={flyerData} format={format} />
                    </motion.div>
                  ) : activeTab === "rebrand" && rebrandData ? (
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                      className="flex items-center justify-center p-4 w-full h-full">
                      <RebrandCanvas rebrandData={rebrandData} />
                    </motion.div>
                  ) : (
                    <div className="flex flex-col items-center text-slate-400">
                      {activeTab === "rebrand"
                        ? <RefreshCw className="w-12 h-12 mb-3 opacity-20" />
                        : <ImageIcon className="w-12 h-12 mb-3 opacity-20" />}
                      <p className="text-sm font-medium text-center px-4">
                        {activeTab === "rebrand"
                          ? "Upload a competitor flyer → AI replaces their branding with yours"
                          : "Your generated asset will appear here"}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
