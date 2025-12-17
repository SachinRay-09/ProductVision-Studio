"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProgressTracker } from "@/components/ProgressTracker";
import { GenerationModeToggle } from "@/components/GenerationModeToggle";
import { ProfessionalGenerateForm } from "@/components/ProfessionalGenerateForm";
import { SchemaPreview } from "@/components/SchemaPreview";
import { Job, HealthStatus } from "@/lib/types";
import {
  Camera,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  History,
  ExternalLink,
  ArrowLeft,
  Plus,
  Minus,
  Eye,
} from "lucide-react";
import Link from "next/link";
import axios from "axios";
import { useRouter } from "next/navigation";

const ASPECT_RATIOS = ["1:1", "4:3", "16:9", "3:4", "9:16"];
const STYLES = [
  "Luxury",
  "Minimalist",
  "Food & Beverage",
  "Casual",
  "Professional",
  "Artistic",
  "Modern",
  "Vintage",
];

export default function CustomGeneratePage() {
  const router = useRouter();
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [jobId, setJobId] = useState<string | null>(null);
  const [job, setJob] = useState<Job | null>(null);
  const [generationMode, setGenerationMode] = useState<
    "simple" | "professional"
  >("simple");

  // Simple mode form state
  const [prompt, setPrompt] = useState("");
  const [numImages, setNumImages] = useState(4);
  const [aspectRatio, setAspectRatio] = useState("1:1");
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);

  // Professional mode state
  const [professionalNumImages, setProfessionalNumImages] = useState(4);

  useEffect(() => {
    checkHealth();
  }, []);

  // Poll job status
  useEffect(() => {
    if (!jobId || !isGenerating) return;

    const interval = setInterval(async () => {
      try {
        const response = await axios.get(`/api/jobs/${jobId}`);
        const jobData: Job = response.data;
        setJob(jobData);

        if (jobData.status === "complete" || jobData.status === "error") {
          setIsGenerating(false);
          clearInterval(interval);
        }
      } catch (error) {
        console.error("Failed to fetch job:", error);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [jobId, isGenerating]);

  const checkHealth = async () => {
    try {
      const response = await axios.get("/api/health");
      setHealth(response.data);
    } catch (error) {
      console.error("Health check failed:", error);
      setHealth({ ollama: false, comfyui: false, timestamp: Date.now() });
    }
  };

  const manualCheckHealth = async () => {
    setHealth(null); // Show loading state
    await checkHealth();
  };

  const toggleStyle = (style: string) => {
    setSelectedStyles((prev) =>
      prev.includes(style) ? prev.filter((s) => s !== style) : [...prev, style]
    );
  };

  // Simple mode schema preview state
  const [showSimplePreview, setShowSimplePreview] = useState(false);
  const [simplePreviewSchema, setSimplePreviewSchema] = useState<any>(null);
  const [simpleSystemPrompt, setSimpleSystemPrompt] = useState<string>("");
  const [simpleOllamaResponse, setSimpleOllamaResponse] = useState<string>("");
  const [isGeneratingSimplePreview, setIsGeneratingSimplePreview] =
    useState(false);

  const handleSimplePreviewSchema = async () => {
    if (!prompt.trim()) {
      alert("Please enter a prompt");
      return;
    }

    setIsGeneratingSimplePreview(true);

    try {
      const previewData = {
        prompt: prompt.trim(),
        numImages,
        aspectRatio,
        styles: selectedStyles,
      };

      const response = await axios.post(
        "/api/custom-generate/preview-schema",
        previewData
      );

      if (response.data.success) {
        setSimplePreviewSchema(response.data.schema);
        setSimpleSystemPrompt(response.data.systemPrompt || "");
        setSimpleOllamaResponse(response.data.ollamaResponse || "");
        setShowSimplePreview(true);
      } else {
        alert("Failed to generate schema preview: " + response.data.error);
      }
    } catch (error: any) {
      console.error("Simple schema preview failed:", error);
      alert(
        "Failed to generate schema preview: " +
          (error.response?.data?.error || error.message)
      );
    } finally {
      setIsGeneratingSimplePreview(false);
    }
  };

  const handleApproveSimpleSchema = (approvedSchema: any) => {
    setShowSimplePreview(false);
    startCustomGeneration(approvedSchema);
  };

  const handleRegenerateSimpleSchema = async (): Promise<void> => {
    try {
      const regenerateData = {
        prompt: prompt.trim(),
        numImages,
        aspectRatio,
        styles: selectedStyles,
      };

      const response = await axios.post(
        "/api/custom-generate/regenerate-schema",
        regenerateData
      );

      if (response.data.success) {
        setSimplePreviewSchema(response.data.schema);
        setSimpleSystemPrompt(response.data.systemPrompt || "");
        setSimpleOllamaResponse(response.data.ollamaResponse || "");
      } else {
        throw new Error(response.data.error || "Failed to regenerate schema");
      }
    } catch (error: any) {
      console.error("Simple schema regeneration failed:", error);
      alert(
        "Failed to regenerate schema: " +
          (error.response?.data?.error || error.message)
      );
      throw error; // Re-throw to ensure proper error handling
    }
  };

  const startCustomGeneration = async (approvedSchema?: any) => {
    if (!prompt.trim()) {
      alert("Please enter a prompt");
      return;
    }

    setIsGenerating(true);

    try {
      const response = await axios.post("/api/custom-generate", {
        prompt: prompt.trim(),
        numImages,
        aspectRatio,
        styles: selectedStyles,
        approvedSchema: approvedSchema,
      });

      setJobId(response.data.jobId);
    } catch (error) {
      console.error("Generation failed:", error);
      setIsGenerating(false);
      alert("Generation failed. Please try again.");
    }
  };

  const startProfessionalGeneration = async (data: any) => {
    setIsGenerating(true);

    // Extract numImages from professional data for progress tracking
    const professionalImages = data.settings?.numImages || 4;
    setProfessionalNumImages(professionalImages);

    try {
      const response = await axios.post("/api/generate/professional", data);
      setJobId(response.data.jobId);
    } catch (error) {
      console.error("Professional generation failed:", error);
      setIsGenerating(false);
      alert("Professional generation failed. Please try again.");
    }
  };

  const isSystemReady = health?.ollama && health?.comfyui;
  const canGenerate =
    isSystemReady && prompt.trim().length > 0 && !isGenerating;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-between items-center mb-8"
        >
          <Link href="/generate" className="flex items-center gap-2">
            <Camera className="w-8 h-8 text-white" />
            <h1 className="text-2xl font-bold text-white">
              ProductVision Studio
            </h1>
          </Link>

          <div className="flex items-center gap-4">
            <Link href="/generate">
              <Button
                variant="outline"
                className="gap-2 bg-white/10 border-white/20 text-white hover:bg-white/20"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </Button>
            </Link>
            <Link href="/history">
              <Button
                variant="outline"
                className="gap-2 bg-white/10 border-white/20 text-white hover:bg-white/20"
              >
                <History className="w-4 h-4" />
                History
              </Button>
            </Link>
            <div className="flex items-center gap-2 backdrop-blur-md bg-white/10 border border-white/20 rounded-lg px-4 py-2">
              {isSystemReady ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-green-400" />
                  <span className="text-white text-sm">System Ready</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-5 h-5 text-yellow-400" />
                  <span className="text-white text-sm">System Offline</span>
                </>
              )}
            </div>
          </div>
        </motion.header>

        {/* Generation Mode Toggle */}
        <GenerationModeToggle
          mode={generationMode}
          onModeChange={setGenerationMode}
        />

        {/* Generation Forms */}
        {generationMode === "simple" ? (
          <motion.div
            key="simple"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="backdrop-blur-md bg-white/10 border-white/20 mb-8">
              <CardHeader>
                <CardTitle className="text-white text-2xl flex items-center gap-2">
                  <Sparkles className="w-6 h-6 text-yellow-400" />
                  Simple Generation
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Prompt Input */}
                <div>
                  <label className="text-white font-semibold mb-2 block">
                    Product Description *
                  </label>
                  <Input
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="e.g., Premium leather watch with silver case and brown strap"
                    className="bg-white/10 border-white/20 text-white placeholder:text-gray-400 text-lg p-6"
                    disabled={isGenerating}
                  />
                  <p className="text-gray-300 text-sm mt-2">
                    Describe your product in detail. Be specific about
                    materials, colors, and style.
                  </p>
                </div>

                {/* Number of Images */}
                <div>
                  <label className="text-white font-semibold mb-2 block">
                    Number of Images: {numImages}
                  </label>
                  <div className="flex items-center gap-4">
                    <Button
                      onClick={() => setNumImages(Math.max(1, numImages - 1))}
                      disabled={numImages <= 1 || isGenerating}
                      size="icon"
                      className="bg-white/10 hover:bg-white/20"
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <div className="flex-1 bg-white/10 rounded-lg p-4 text-center">
                      <span className="text-white text-2xl font-bold">
                        {numImages}
                      </span>
                    </div>
                    <Button
                      onClick={() => setNumImages(Math.min(12, numImages + 1))}
                      disabled={numImages >= 12 || isGenerating}
                      size="icon"
                      className="bg-white/10 hover:bg-white/20"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  <p className="text-gray-300 text-sm mt-2">
                    Generate between 1-12 images (each takes ~20-30 seconds)
                  </p>
                </div>

                {/* Aspect Ratio */}
                <div>
                  <label className="text-white font-semibold mb-2 block">
                    Aspect Ratio
                  </label>
                  <div className="grid grid-cols-5 gap-2">
                    {ASPECT_RATIOS.map((ratio) => (
                      <Button
                        key={ratio}
                        onClick={() => setAspectRatio(ratio)}
                        disabled={isGenerating}
                        className={`${
                          aspectRatio === ratio
                            ? "bg-blue-500 hover:bg-blue-600"
                            : "bg-white/10 hover:bg-white/20"
                        }`}
                      >
                        {ratio}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Style Tags */}
                <div>
                  <label className="text-white font-semibold mb-2 block">
                    Style Tags (Optional)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {STYLES.map((style) => (
                      <Badge
                        key={style}
                        onClick={() => !isGenerating && toggleStyle(style)}
                        className={`cursor-pointer text-sm py-2 px-4 ${
                          selectedStyles.includes(style)
                            ? "bg-blue-500 hover:bg-blue-600"
                            : "bg-white/10 hover:bg-white/20"
                        }`}
                      >
                        {style}
                      </Badge>
                    ))}
                  </div>
                  <p className="text-gray-300 text-sm mt-2">
                    Select styles to enhance your generation
                  </p>
                </div>

                {/* Generate Button */}
                <Button
                  onClick={handleSimplePreviewSchema}
                  disabled={!canGenerate || isGeneratingSimplePreview}
                  size="lg"
                  className="w-full text-xl py-6 bg-gradient-to-r from-blue-400 to-cyan-500 hover:from-blue-500 hover:to-cyan-600 text-white font-bold shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isGeneratingSimplePreview ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      Generating Preview...
                    </>
                  ) : isGenerating ? (
                    "🎨 Generating..."
                  ) : (
                    <>
                      <Eye className="w-5 h-5 mr-2" />
                      Preview & Generate
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            key="professional"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <ProfessionalGenerateForm
              onGenerate={startProfessionalGeneration}
              isGenerating={isGenerating}
            />
          </motion.div>
        )}

        {/* Progress Tracker */}
        {isGenerating && job && (
          <div className="mb-12">
            <ProgressTracker
              progress={job.progress}
              status={job.currentPhase || "Processing..."}
              eta={job.eta}
              imagesGenerated={job.images.length}
              totalImages={
                generationMode === "professional"
                  ? professionalNumImages
                  : numImages
              }
            />
          </div>
        )}

        {/* View Results Button */}
        {job && job.status === "complete" && job.images.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-center mb-8"
          >
            <Link href={`/results/${jobId}`}>
              <Button
                size="lg"
                className="text-xl px-12 py-6 bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-500 hover:to-emerald-600 text-white font-bold shadow-2xl gap-3"
              >
                <ExternalLink className="w-6 h-6" />
                View Results
              </Button>
            </Link>
          </motion.div>
        )}

        {/* System Status Bar - Always Visible */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={`backdrop-blur-md border rounded-lg p-6 text-white ${
            isSystemReady
              ? "bg-green-500/20 border-green-400/30"
              : "bg-red-500/20 border-red-400/30"
          }`}
        >
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            {isSystemReady ? (
              <>
                <CheckCircle2 className="w-6 h-6 text-green-400" />
                System Ready
              </>
            ) : (
              <>
                <AlertCircle className="w-6 h-6 text-yellow-400" />
                System Status
              </>
            )}
          </h3>

          <div className="space-y-4">
            {/* Ollama Status */}
            <div className="flex items-start justify-between gap-4 p-4 rounded-lg bg-black/20">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-semibold">Ollama (Gemma 3 AI)</span>
                  {health?.ollama ? (
                    <Badge className="bg-green-500 text-white border-0">
                      ✅ Connected
                    </Badge>
                  ) : (
                    <Badge className="bg-red-500 text-white border-0">
                      ❌ Offline
                    </Badge>
                  )}
                </div>
                {!health?.ollama && (
                  <div className="text-sm text-gray-300">
                    <p className="mb-1">Start Ollama with:</p>
                    <code className="bg-black/40 px-3 py-1.5 rounded block">
                      ollama serve
                    </code>
                  </div>
                )}
                {health?.ollama && (
                  <p className="text-sm text-green-300">
                    Running at http://localhost:11434
                  </p>
                )}
              </div>
            </div>

            {/* ComfyUI Status */}
            <div className="flex items-start justify-between gap-4 p-4 rounded-lg bg-black/20">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-semibold">
                    ComfyUI (FIBO Image Generation)
                  </span>
                  {health?.comfyui ? (
                    <Badge className="bg-green-500 text-white border-0">
                      ✅ Connected
                    </Badge>
                  ) : (
                    <Badge className="bg-red-500 text-white border-0">
                      ❌ Offline
                    </Badge>
                  )}
                </div>
                {!health?.comfyui && (
                  <div className="text-sm text-gray-300">
                    <p className="mb-1">Start ComfyUI with:</p>
                    <code className="bg-black/40 px-3 py-1.5 rounded block mb-1">
                      cd D:\AI\ComfyUI_windows_portable\ComfyUI
                    </code>
                    <code className="bg-black/40 px-3 py-1.5 rounded block">
                      python main.py
                    </code>
                  </div>
                )}
                {health?.comfyui && (
                  <p className="text-sm text-green-300">
                    Running at http://localhost:8188
                  </p>
                )}
              </div>
            </div>
          </div>

          {isSystemReady && (
            <div className="mt-4 p-3 bg-green-500/20 rounded-lg">
              <p className="text-green-200 text-sm">
                ✨ All systems operational! Ready to generate images.
              </p>
            </div>
          )}

          {/* Check Status Button */}
          <div className="mt-4 flex justify-center">
            <Button
              onClick={manualCheckHealth}
              disabled={health === null}
              variant="outline"
              className="gap-2 bg-white/10 border-white/20 text-white hover:bg-white/20"
            >
              {health === null ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Checking...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Check Status
                </>
              )}
            </Button>
          </div>
        </motion.div>

        {/* Simple Mode Schema Preview Modal */}
        {showSimplePreview && simplePreviewSchema && (
          <SchemaPreview
            schema={simplePreviewSchema}
            systemPrompt={simpleSystemPrompt}
            ollamaResponse={simpleOllamaResponse}
            settings={{
              numImages,
              aspectRatio,
              styles: selectedStyles,
            }}
            product={{
              name: prompt.split(" ").slice(0, 3).join(" "),
              description: prompt,
              category: "Custom",
            }}
            onApprove={handleApproveSimpleSchema}
            onEdit={() => setShowSimplePreview(false)}
            onCancel={() => {
              setShowSimplePreview(false);
              setSimplePreviewSchema(null);
              setSimpleSystemPrompt("");
              setSimpleOllamaResponse("");
            }}
            onRegenerate={handleRegenerateSimpleSchema}
            isGenerating={isGenerating}
          />
        )}
      </div>
    </div>
  );
}
