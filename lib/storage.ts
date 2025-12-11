import { Job } from './types';
import fs from 'fs';
import path from 'path';

const JOBS_DIR = path.join(process.cwd(), '.jobs');
const JOBS_FILE = path.join(JOBS_DIR, 'jobs.json');

// Initialize storage
function initializeStorage() {
  try {
    // Ensure jobs directory exists
    if (!fs.existsSync(JOBS_DIR)) {
      fs.mkdirSync(JOBS_DIR, { recursive: true });
      console.log('Created jobs directory:', JOBS_DIR);
    }

    // Ensure jobs file exists
    if (!fs.existsSync(JOBS_FILE)) {
      fs.writeFileSync(JOBS_FILE, JSON.stringify({}));
      console.log('Created jobs file:', JOBS_FILE);
    }
  } catch (error) {
    console.error('Failed to initialize storage:', error);
  }
}

// Initialize on module load
initializeStorage();

class JobStorage {
  private jobs: Record<string, Job> = {};
  private loaded = false;

  private loadJobs() {
    if (this.loaded) return;
    
    try {
      // Ensure storage is initialized
      initializeStorage();
      
      if (fs.existsSync(JOBS_FILE)) {
        const data = fs.readFileSync(JOBS_FILE, 'utf-8');
        const parsed = JSON.parse(data);
        
        // Handle both array and object formats for backward compatibility
        if (Array.isArray(parsed)) {
          // Convert array to object with job IDs as keys
          this.jobs = {};
          parsed.forEach(job => {
            if (job && job.id) {
              this.jobs[job.id] = job;
            }
          });
          console.log(`Converted ${parsed.length} jobs from array to object format`);
          // Save in correct format
          this.saveJobs();
        } else {
          this.jobs = parsed || {};
          console.log(`Loaded ${Object.keys(this.jobs).length} jobs from storage`);
        }
      } else {
        this.jobs = {};
        console.log('No jobs file found, starting with empty jobs');
      }
      this.loaded = true;
    } catch (error) {
      console.error('Failed to load jobs:', error);
      this.jobs = {};
      this.loaded = true;
    }
  }

  private saveJobs() {
    try {
      // Ensure storage is initialized
      initializeStorage();
      
      fs.writeFileSync(JOBS_FILE, JSON.stringify(this.jobs, null, 2));
      console.log(`Saved ${Object.keys(this.jobs).length} jobs to storage`);
    } catch (error) {
      console.error('Failed to save jobs:', error);
      // Try to create the directory again if it doesn't exist
      try {
        if (!fs.existsSync(JOBS_DIR)) {
          fs.mkdirSync(JOBS_DIR, { recursive: true });
          fs.writeFileSync(JOBS_FILE, JSON.stringify(this.jobs, null, 2));
          console.log('Recovered and saved jobs after directory recreation');
        }
      } catch (recoveryError) {
        console.error('Failed to recover jobs storage:', recoveryError);
      }
    }
  }

  setJob(jobId: string, job: Job) {
    this.loadJobs();
    this.jobs[jobId] = job;
    this.saveJobs();
  }

  getJob(jobId: string): Job | undefined {
    this.loadJobs();
    return this.jobs[jobId];
  }

  getAllJobs(): Job[] {
    this.loadJobs();
    return Object.values(this.jobs).sort((a, b) => {
      // Extract timestamp from job ID (format: job_timestamp_randomstring)
      const timestampA = parseInt(a.id.split('_')[1]) || 0;
      const timestampB = parseInt(b.id.split('_')[1]) || 0;
      return timestampB - timestampA; // Most recent first
    });
  }

  deleteJob(jobId: string) {
    this.loadJobs();
    delete this.jobs[jobId];
    this.saveJobs();
  }
}

export const jobStorage = new JobStorage();