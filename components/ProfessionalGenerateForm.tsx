"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ReferenceImageUpload } from "./ReferenceImageUpload";
import { PresetSelector } from "./PresetSelector";
import { ColorPaletteSelector } from "./ColorPaletteSelector";
import { AdvancedSettings } from "./AdvancedSettings";
import { SchemaPreview } from "./SchemaPreview";
import { LightingPreset, StylePreset } from "@/lib/presets";
import { FIBOSchema } from "@/lib/types";
import { Sparkles, Wand2, Save, Eye } from "lucide-react";
import axios from "axios";

interface ProfessionalGenerateFormProps {
  onGenerate: (data: any) => void;
  isGenerating: boolean;
}

export function ProfessionalGenerateForm({
  onGenerate,
  isGenerating,
}: ProfessionalGenerateFormProps) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    style: "luxury",
    referenceImage: null as string | null,
    selectedLighting: "studio_3point",
    selectedStyle: "luxury",
    selectedColors: ["#ffffff", "#f5f5f5", "#e0e0e0"],
    advancedSettings: {
      aspectRatio: "1024x1024",
      numImages: 4,
      cameraAngle: "hero",
      lens: "50mm",
      background: "white_studio",
      structureInfluence: 0.75,
      styleConsistency: 0.8,
      negativePrompt: "blurry, low quality, distorted, watermark, text, logo",
    },
  });

  // Schema preview state
  const [showPreview, setShowPreview] = useState(false);
  const [previewSchema, setPreviewSchema] = useState<FIBOSchema | null>(null);
  const [systemPrompt, setSystemPrompt] = useState<string>("");
  const [ollamaResponse, setOllamaResponse] = useState<string>("");
  const [isGeneratingPreview, setIsGeneratingPreview] = useState(false);

  const updateFormData = (key: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleLightingChange = (preset: string, data: LightingPreset) => {
    updateFormData("selectedLighting", preset);
  };

  const handleStyleChange = (preset: string, data: StylePreset) => {
    updateFormData("selectedStyle", preset);
    updateFormData("selectedColors", data.colors);
  };

  const handlePreviewSchema = async () => {
    if (!formData.name.trim() || !formData.description.trim()) {
      alert("Please fill in product name and description");
      return;
    }

    setIsGeneratingPreview(true);

    try {
      const previewData = {
        product: {
          name: formData.name,
          description: formData.description,
          category: formData.category || "Product",
          style: formData.style,
        },
        referenceImage: formData.referenceImage,
        lighting: formData.selectedLighting,
        stylePreset: formData.selectedStyle,
        colorPalette: formData.selectedColors,
        settings: formData.advancedSettings,
      };

      const response = await axios.post(
        "/api/generate/preview-schema",
        previewData
      );

      if (response.data.success) {
        setPreviewSchema(response.data.schema);
        setSystemPrompt(response.data.systemPrompt || "");
        setOllamaResponse(response.data.ollamaResponse || "");
        setShowPreview(true);
      } else {
        alert("Failed to generate schema preview: " + response.data.error);
      }
    } catch (error: any) {
      console.error("Schema preview failed:", error);
      alert(
        "Failed to generate schema preview: " +
          (error.response?.data?.error || error.message)
      );
    } finally {
      setIsGeneratingPreview(false);
    }
  };

  const handleApproveSchema = (approvedSchema: FIBOSchema) => {
    const generationData = {
      product: {
        name: formData.name,
        description: formData.description,
        category: formData.category || "Product",
        style: formData.style,
      },
      referenceImage: formData.referenceImage,
      lighting: formData.selectedLighting,
      stylePreset: formData.selectedStyle,
      colorPalette: formData.selectedColors,
      settings: formData.advancedSettings,
      mode: "professional",
      approvedSchema: approvedSchema,
    };

    setShowPreview(false);
    onGenerate(generationData);
  };

  const handleEditSettings = () => {
    setShowPreview(false);
  };

  const handleCancelPreview = () => {
    setShowPreview(false);
    setPreviewSchema(null);
    setSystemPrompt("");
    setOllamaResponse("");
  };

  const handleRegenerateSchema = async (data: any): Promise<void> => {
    try {
      const regenerateData = {
        product: {
          name: formData.name,
          description: formData.description,
          category: formData.category || "Product",
          style: formData.style,
        },
        referenceImage: formData.referenceImage,
        lighting: formData.selectedLighting,
        stylePreset: formData.selectedStyle,
        colorPalette: formData.selectedColors,
        settings: formData.advancedSettings,
      };

      const response = await axios.post(
        "/api/generate/regenerate-schema",
        regenerateData
      );

      if (response.data.success) {
        setPreviewSchema(response.data.schema);
        setSystemPrompt(response.data.systemPrompt || "");
        setOllamaResponse(response.data.ollamaResponse || "");
      } else {
        throw new Error(response.data.error || "Failed to regenerate schema");
      }
    } catch (error: any) {
      console.error("Schema regeneration failed:", error);
      alert(
        "Failed to regenerate schema: " +
          (error.response?.data?.error || error.message)
      );
      throw error; // Re-throw to ensure the SchemaPreview component handles the error state
    }
  };

  const saveTemplate = () => {
    const template = {
      name: `${formData.name} Template`,
      data: formData,
      timestamp: Date.now(),
    };

    const savedTemplates = JSON.parse(
      localStorage.getItem("professionalTemplates") || "[]"
    );
    savedTemplates.push(template);
    localStorage.setItem(
      "professionalTemplates",
      JSON.stringify(savedTemplates)
    );

    alert("Template saved successfully!");
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-center gap-3 mb-4"
        >
          <div className="p-3 bg-purple-500/20 rounded-lg">
            <Wand2 className="w-8 h-8 text-purple-400" />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-white">Professional Mode</h2>
            <p className="text-gray-300">
              Advanced controls for professional product photography
            </p>
          </div>
        </motion.div>

        <div className="flex justify-center gap-2 mb-6">
          <Badge className="bg-purple-500/20 text-purple-200 border-purple-400/30">
            Reference Images
          </Badge>
          <Badge className="bg-blue-500/20 text-blue-200 border-blue-400/30">
            Advanced Lighting
          </Badge>
          <Badge className="bg-green-500/20 text-green-200 border-green-400/30">
            Style Library
          </Badge>
          <Badge className="bg-yellow-500/20 text-yellow-200 border-yellow-400/30">
            Color Control
          </Badge>
        </div>
      </div>

      {/* Basic Product Information */}
      <Card className="bg-white/10 border-white/20">
        <div className="p-6">
          <h3 className="text-xl font-semibold text-white mb-4">
            Product Information
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-white">
                Product Name *
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => updateFormData("name", e.target.value)}
                placeholder="e.g., Premium Leather Watch"
                className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category" className="text-white">
                Category
              </Label>
              <Input
                id="category"
                value={formData.category}
                onChange={(e) => updateFormData("category", e.target.value)}
                placeholder="e.g., Luxury, Electronics, Fashion"
                className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="text-white">
              Product Description *
            </Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => updateFormData("description", e.target.value)}
              placeholder="Detailed description of your product, including key features, materials, and unique selling points..."
              className="bg-white/10 border-white/20 text-white placeholder:text-gray-400 resize-none"
              rows={4}
            />
            <p className="text-xs text-gray-400">
              Be specific about materials, colors, textures, and key features
              for better AI understanding
            </p>
          </div>
        </div>
      </Card>

      {/* Reference Image Upload */}
      <ReferenceImageUpload
        onImageUpload={(image) => updateFormData("referenceImage", image)}
        currentImage={formData.referenceImage}
      />

      {/* Preset Selector */}
      <PresetSelector
        selectedLighting={formData.selectedLighting}
        selectedStyle={formData.selectedStyle}
        onLightingChange={handleLightingChange}
        onStyleChange={handleStyleChange}
      />

      {/* Color Palette Selector */}
      <ColorPaletteSelector
        selectedColors={formData.selectedColors}
        onColorsChange={(colors) => updateFormData("selectedColors", colors)}
      />

      {/* Advanced Settings */}
      <AdvancedSettings
        settings={formData.advancedSettings}
        onSettingsChange={(settings) =>
          updateFormData("advancedSettings", settings)
        }
      />

      {/* Generation Summary */}
      <Card className="bg-gradient-to-r from-purple-500/20 to-blue-500/20 border-purple-400/30">
        <div className="p-6">
          <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-yellow-400" />
            Generation Summary
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-white mb-1">
                {formData.advancedSettings.numImages}
              </div>
              <div className="text-sm text-gray-300">Images to Generate</div>
              <div className="mt-2">
                <input
                  type="range"
                  min="1"
                  max="12"
                  value={formData.advancedSettings.numImages}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      advancedSettings: {
                        ...prev.advancedSettings,
                        numImages: parseInt(e.target.value),
                      },
                    }))
                  }
                  className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer 
                           [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 
                           [&::-webkit-slider-thumb]:bg-blue-500 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer
                           [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:bg-blue-500 
                           [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:cursor-pointer"
                />
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>1</span>
                  <span>12</span>
                </div>
              </div>
            </div>

            <div className="text-center">
              <div className="text-3xl font-bold text-white mb-1">
                {formData.advancedSettings.aspectRatio}
              </div>
              <div className="text-sm text-gray-300">Resolution</div>
            </div>

            <div className="text-center">
              <div className="text-3xl font-bold text-white mb-1">
                ~{Math.ceil(formData.advancedSettings.numImages * 0.5)}m
              </div>
              <div className="text-sm text-gray-300">Estimated Time</div>
            </div>
          </div>

          <div className="space-y-2 text-sm text-white mb-6">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
              <span className="text-white">
                Product: {formData.name || "Unnamed Product"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
              <span className="text-white">
                Lighting: {formData.selectedLighting.replace(/_/g, " ")}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
              <span className="text-white">
                Style: {formData.selectedStyle}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
              <span className="text-white">
                Colors: {formData.selectedColors.length} palette colors
              </span>
            </div>
            {formData.referenceImage && (
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-pink-400 rounded-full"></div>
                <span className="text-white">
                  Reference image will guide generation
                </span>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <motion.div
              className="flex-1"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Button
                onClick={handlePreviewSchema}
                disabled={
                  isGeneratingPreview ||
                  isGenerating ||
                  !formData.name.trim() ||
                  !formData.description.trim()
                }
                className="w-full bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold py-4 text-lg shadow-lg hover:shadow-xl transition-all relative overflow-hidden group"
              >
                {/* Shimmer effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 group-hover:translate-x-full transition-transform duration-500" />

                {isGeneratingPreview ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity }}
                      className="w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-2"
                    />
                    Generating Schema Preview...
                  </>
                ) : (
                  <>
                    <Eye className="w-5 h-5 mr-2" />
                    Preview & Generate
                    <motion.div
                      className="ml-2"
                      animate={{ x: [0, 5, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      ✨
                    </motion.div>
                  </>
                )}
              </Button>
            </motion.div>

            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button
                onClick={saveTemplate}
                variant="outline"
                className="bg-white/10 border-white/20 text-white hover:bg-white/20 py-4 px-6 shadow-lg hover:shadow-xl transition-all"
                disabled={isGeneratingPreview || isGenerating}
              >
                <Save className="w-4 h-4 mr-2" />
                Save Template
              </Button>
            </motion.div>
          </div>
        </div>
      </Card>

      {/* Professional Tips */}
      <Card className="bg-white/5 border-white/20">
        <div className="p-4">
          <h4 className="font-medium text-white mb-3">Professional Tips</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-white">
            <div className="space-y-2">
              <div className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-purple-400 rounded-full mt-2 flex-shrink-0"></div>
                <span className="text-white">
                  Upload high-quality reference images for best results
                </span>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-2 flex-shrink-0"></div>
                <span className="text-white">
                  Use specific product descriptions with materials and features
                </span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-green-400 rounded-full mt-2 flex-shrink-0"></div>
                <span className="text-white">
                  Adjust structure influence based on how closely you want to
                  match reference
                </span>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-yellow-400 rounded-full mt-2 flex-shrink-0"></div>
                <span className="text-white">
                  Use negative prompts to avoid unwanted elements
                </span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Schema Preview Modal */}
      {showPreview && previewSchema && (
        <SchemaPreview
          schema={previewSchema}
          systemPrompt={systemPrompt}
          ollamaResponse={ollamaResponse}
          settings={formData.advancedSettings}
          product={{
            name: formData.name,
            description: formData.description,
            category: formData.category || "Product",
          }}
          onApprove={handleApproveSchema}
          onEdit={handleEditSettings}
          onCancel={handleCancelPreview}
          onRegenerate={handleRegenerateSchema}
          isGenerating={isGenerating}
        />
      )}
    </div>
  );
}
