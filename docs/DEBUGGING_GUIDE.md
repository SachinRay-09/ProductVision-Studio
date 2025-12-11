# Professional Mode Pipeline Debugging Guide

## 🔍 Comprehensive Debugging System Implemented

### **1. Ollama Schema Generation Debugging**

**Location**: `lib/ollama.ts`

**Debug Points Added**:
- ✅ **Input validation**: Product data, settings, reference image presence
- ✅ **Prompt generation**: Full system prompt sent to Gemma3:4b
- ✅ **Response validation**: Raw JSON response from Ollama
- ✅ **Schema parsing**: JSON parsing success/failure with error details
- ✅ **Schema structure validation**: Checking all required fields
- ✅ **Product name validation**: Ensuring product name is in generated prompt

**Console Output Examples**:
```
🔍 [DEBUG] Building professional prompt for Ollama
📝 [DEBUG] Product: {name: "Car", description: "A black BMW car..."}
⚙️ [DEBUG] Settings: {lighting: "dramatic_backlighting"...}
🖼️ [DEBUG] Has reference image: true
📤 [DEBUG] Generated prompt for Ollama: [FULL PROMPT]
🔍 [DEBUG] Ollama Response received (1247 chars)
📝 [DEBUG] Full Ollama Response: [RAW JSON]
✅ [DEBUG] JSON parsing successful
📋 [DEBUG] Parsed schema: [FORMATTED JSON]
🔍 [DEBUG] Validating schema structure...
📝 [DEBUG] Schema has prompt: true
📝 [DEBUG] Schema has camera: true
✅ [DEBUG] Final validated prompt: [FINAL PROMPT]
```

### **2. ComfyUI Workflow Debugging**

**Location**: `lib/comfyui.ts`

**Debug Points Added**:
- ✅ **Reference image processing**: Base64 to file conversion
- ✅ **File system operations**: Temp file creation and validation
- ✅ **Workflow generation**: Complete workflow structure logging
- ✅ **Node connections**: Validation of image input connections
- ✅ **BRIA node parameters**: All input parameters to Text2ImageBaseNode

**Console Output Examples**:
```
🔍 [DEBUG] Professional Image Generation Started
📋 [DEBUG] Schema received: [FULL SCHEMA]
🖼️ [DEBUG] Reference image provided: true
📏 [DEBUG] Reference image size: 15847 characters
🏗️ [DEBUG] Building professional workflow
💾 [DEBUG] Saving base64 image to temp file
📁 [DEBUG] Saving to path: D:\AI\ComfyUI_windows_portable\ComfyUI\input\reference_1734567890_abc123.png
📦 [DEBUG] Buffer size: 11235 bytes
✅ [DEBUG] File saved successfully: {path: "...", size: 11235, filename: "reference_..."}
🔍 [DEBUG] Professional workflow with reference image: [FULL WORKFLOW JSON]
📊 [DEBUG] Workflow validation:
- LoadImage node (0): true
- Text2ImageBaseNode (1): true  
- SaveImage node (2): true
- Image connection: ["0", 0]
- Image prompt scale: 0.75
- Image prompt mode: "regular"
⚙️ [DEBUG] Generated workflow: [COMPLETE WORKFLOW]
🎯 [DEBUG] ComfyUI prompt ID: prompt_12345
✅ [DEBUG] Professional generation completed: http://localhost:8188/view?filename=...
```

### **3. Pipeline Testing Script**

**Location**: `debug-professional-pipeline.js`

**Features**:
- ✅ **End-to-end testing**: From user input to final image
- ✅ **Schema validation**: Comprehensive schema structure checking
- ✅ **Job monitoring**: Real-time progress tracking
- ✅ **Error detection**: Identifies failure points in pipeline

**Usage**:
```bash
cd productvision-studio
node debug-professional-pipeline.js
```

## 🔧 **Debugging Checklist**

### **Step 1: Check Ollama Schema Generation**
1. Look for `🔍 [DEBUG] Building professional prompt for Ollama`
2. Verify product name and settings are correct
3. Check if reference image is detected: `🖼️ [DEBUG] Has reference image: true`
4. Examine the full prompt sent to Ollama
5. Verify JSON response is valid and complete
6. Ensure all schema fields are present

### **Step 2: Check Reference Image Processing**
1. Look for `💾 [DEBUG] Saving base64 image to temp file`
2. Verify file is saved successfully with correct size
3. Check temp file path is accessible to ComfyUI
4. Ensure LoadImage node is created in workflow

### **Step 3: Check ComfyUI Workflow**
1. Look for `🔍 [DEBUG] Professional workflow with reference image`
2. Verify all three nodes are present (LoadImage, Text2ImageBaseNode, SaveImage)
3. Check image connection: `["0", 0]` should connect LoadImage to Text2ImageBaseNode
4. Verify `image_prompt_scale` matches structure influence setting
5. Ensure `image_prompt_mode` is set to "regular"

### **Step 4: Check BRIA Node Parameters**
1. Verify `api_key` is present
2. Check `prompt` contains product name
3. Verify `image_prompt_image` connection: `["0", 0]`
4. Check `image_prompt_scale`: should be 0.75 by default
5. Verify `guidance_method_1` and `guidance_method_1_scale` for lighting

## 🚨 **Common Issues & Solutions**

### **Issue 1: Reference Image Not Influencing Generation**
**Symptoms**: Generated image ignores reference composition/style
**Debug Steps**:
1. Check if temp file is created: Look for `✅ [DEBUG] File saved successfully`
2. Verify workflow has LoadImage node: `- LoadImage node (0): true`
3. Check image connection: `- Image connection: ["0", 0]`
4. Verify image_prompt_scale > 0: `- Image prompt scale: 0.75`

### **Issue 2: Incomplete JSON Schema**
**Symptoms**: Missing fields in generated schema
**Debug Steps**:
1. Check Ollama response: `📝 [DEBUG] Full Ollama Response`
2. Look for parsing errors: `❌ [DEBUG] JSON parse error`
3. Verify schema validation: `📝 [DEBUG] Schema has [field]: true/false`
4. Check if fallback schema is used

### **Issue 3: Product Name Missing**
**Symptoms**: Generated images don't match requested product
**Debug Steps**:
1. Check prompt validation: `✅ [DEBUG] Final validated prompt`
2. Look for warning: `⚠️ [DEBUG] Product name missing from prompt`
3. Verify product name in schema: `- Product name in prompt: true/false`

## 📊 **Performance Monitoring**

The debugging system also tracks:
- ⏱️ **Response times**: Ollama and ComfyUI processing duration
- 📦 **File sizes**: Reference image and temp file sizes
- 🔄 **Retry attempts**: Ollama retry logic execution
- 🧹 **Cleanup operations**: Temp file management

## 🎯 **Next Steps**

1. **Run the application** with debugging enabled
2. **Test professional mode** with a reference image
3. **Check browser console** and **terminal logs** for debug output
4. **Use the test script** for automated pipeline validation
5. **Compare simple vs professional mode** results

The comprehensive debugging system will help identify exactly where the reference image processing might be failing and ensure the BRIA API receives the correct parameters for optimal image generation.