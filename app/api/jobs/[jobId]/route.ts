import { NextRequest, NextResponse } from "next/server";
import { jobStorage } from "@/lib/storage";
import fs from "fs";
import path from "path";

export async function GET(
  request: NextRequest,
  { params }: { params: { jobId: string } }
) {
  try {
    const jobId = params.jobId;
    console.log(`[JOB API] Looking for job: ${jobId}`);

    const job = jobStorage.getJob(jobId);
    console.log(
      `[JOB API] Job found:`,
      job ? `${job.status} - ${job.currentPhase}` : "NOT FOUND"
    );

    if (!job) {
      // Try to get all jobs for debugging
      const allJobs = jobStorage.getAllJobs();
      console.log(
        `[JOB API] Available jobs:`,
        allJobs.map((j) => j.id)
      );

      return NextResponse.json(
        { error: "Job not found", availableJobs: allJobs.map((j) => j.id) },
        { status: 404 }
      );
    }

    // Always scan ComfyUI output folder for new images (fixes race condition)
    // This prevents the issue where ComfyUI generates images but they're not yet
    // added to job.images when the frontend polls for job status
    const possiblePaths = [
      "D:\\AI\\ComfyUI_windows_portable\\ComfyUI\\output",
      path.join(process.cwd(), "..", "ComfyUI", "output"),
      path.join(process.cwd(), "..", "..", "ComfyUI", "output"),
    ];

    let comfyuiOutputDir: string | null = null;
    for (const p of possiblePaths) {
      if (fs.existsSync(p)) {
        comfyuiOutputDir = p;
        console.log(`[JOB API] Found ComfyUI output directory: ${p}`);
        break;
      }
    }

    if (comfyuiOutputDir) {
      try {
        const files = fs.readdirSync(comfyuiOutputDir);
        // Look for files that contain the job ID
        const jobImages = files
          .filter((f) => {
            const isImage =
              f.endsWith(".png") || f.endsWith(".jpg") || f.endsWith(".jpeg");
            const containsJobId =
              f.includes(jobId) || f.includes(jobId.slice(-8));
            return isImage && containsJobId;
          })
          .sort((a, b) => {
            // Sort by filename to ensure consistent ordering
            return a.localeCompare(b);
          });

        console.log(
          `[JOB API] Found ${jobImages.length} images for job ${jobId} in ComfyUI output folder`
        );
        console.log(`[JOB API] Current job.images count: ${job.images.length}`);

        // Only update if we found more images than currently in job data (fixes race condition)
        if (jobImages.length > job.images.length) {
          console.log(
            `[JOB API] Updating job with ${jobImages.length} images (was ${job.images.length})`
          );

          // Preserve existing image data and add new ones
          const updatedImages = jobImages.map((filename, index) => {
            // Keep existing image data if available, otherwise create new
            const existingImage = job.images[index];
            if (existingImage) {
              // Update URL if it's different (in case filename changed)
              return {
                ...existingImage,
                imageUrl: `/api/images/${filename}`,
                hdrUrl: `/api/images/${filename}`,
              };
            } else {
              // Create new image entry
              return {
                id: `img_${index}`,
                productName: "Generated Product",
                cameraAngle: "custom",
                lighting: "custom",
                imageUrl: `/api/images/${filename}`,
                hdrUrl: `/api/images/${filename}`,
                fiboSchema: {
                  prompt: "Generated image",
                  camera: { angle: "custom", lens: "50mm", distance: 1.5 },
                  lighting: { key: 0.8, fill: 0.4, rim: 0.6 },
                  composition: { background: "studio", palette: ["#ffffff"] },
                  output: { resolution: "1024x1024", hdr: true },
                },
              };
            }
          });

          job.images = updatedImages;

          // Update status and progress based on job mode and found images
          if (job.mode === "admin-demo" && jobImages.length > 0) {
            // For admin demo, we expect exactly 3 images
            const expectedImages = 3;
            job.progress = Math.floor(
              (jobImages.length / expectedImages) * 100
            );

            if (jobImages.length >= expectedImages) {
              job.status = "complete";
              job.progress = 100;
              job.currentPhase = `Complete! ${jobImages.length} admin demo images generated`;
            } else if (job.status === "queued") {
              // If still queued but images found, update to generating
              job.status = "generating";
              job.currentPhase = `Generated ${jobImages.length}/${expectedImages} admin demo images...`;
            }
          } else if (job.mode === "professional" && jobImages.length > 0) {
            // For professional mode, determine expected images from job data or default to 1
            const expectedImages =
              job.images.length > 0 ? job.images.length : 1;
            job.progress = Math.floor(
              (jobImages.length / expectedImages) * 100
            );

            if (
              jobImages.length >= expectedImages &&
              job.status !== "complete"
            ) {
              job.status = "complete";
              job.progress = 100;
              job.currentPhase = `Complete! ${jobImages.length} professional images generated`;
              console.log(
                `[JOB API] Professional job ${jobId} marked as complete`
              );
            } else if (job.status === "queued") {
              job.status = "generating";
              job.currentPhase = `Generated ${jobImages.length}/${expectedImages} professional images...`;
            }
          } else if (job.status === "generating" && jobImages.length > 0) {
            // For other job types, just update the current phase
            job.currentPhase = `Generated ${jobImages.length} images...`;
          } else if (job.status === "queued" && jobImages.length > 0) {
            // If job is still queued but images are found, something went wrong with the generation process
            // Update status to show progress
            job.status = "generating";
            job.currentPhase = `Found ${jobImages.length} generated images...`;
            job.progress = Math.min(90, jobImages.length * 30); // Estimate progress
          }

          jobStorage.setJob(jobId, job);
          console.log(
            `[JOB API] Updated job ${jobId} with ${jobImages.length} images`
          );
        }
      } catch (error) {
        console.error(
          "[JOB API] Error scanning ComfyUI output directory:",
          error
        );
      }
    } else {
      console.log(
        "[JOB API] ComfyUI output directory not found in any of the possible paths"
      );
    }

    return NextResponse.json(job);
  } catch (error) {
    console.error("Job API error:", error);
    return NextResponse.json({ error: "Failed to fetch job" }, { status: 500 });
  }
}
