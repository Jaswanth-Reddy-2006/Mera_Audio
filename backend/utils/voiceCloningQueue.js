import { spawn } from 'child_process';
import { promisify } from 'util';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { writeFile } from 'fs/promises';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const UPLOADS_DIR = join(__dirname, '../uploads');
const VOICE_CLONING_SERVICE = join(__dirname, '../tts_cloning_service.py');

// Queue to manage background voice cloning jobs
export class VoiceCloningQueue {
  constructor() {
    this.jobs = new Map(); // Track all jobs
    this.activeJobs = 0;
    this.maxConcurrent = 1; // Limit to 1 concurrent job (Coqui TTS is resource-intensive)
    this.jobQueue = []; // Pending jobs
  }

  /**
   * Submit a voice cloning job
   * Returns immediately with jobId, processes in background
   */
  async submitJob(text, referenceAudioPath, outputFile, customVoiceId) {
    const jobId = `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const job = {
      jobId,
      status: 'queued', // queued, processing, completed, failed
      text,
      referenceAudioPath,
      outputFile,
      customVoiceId,
      createdAt: new Date(),
      startedAt: null,
      completedAt: null,
      error: null,
      result: null,
    };

    this.jobs.set(jobId, job);
    this.jobQueue.push(jobId);
    
    console.log(`📋 Voice cloning job queued: ${jobId}`);
    
    // Process queue asynchronously (non-blocking)
    setImmediate(() => this.processQueue());
    
    return {
      jobId,
      status: 'queued',
      message: 'Voice cloning submitted to background queue',
      estimatedTime: '2-5 minutes on first run'
    };
  }

  /**
   * Process pending jobs from queue
   */
  async processQueue() {
    while (this.jobQueue.length > 0 && this.activeJobs < this.maxConcurrent) {
      const jobId = this.jobQueue.shift();
      const job = this.jobs.get(jobId);
      
      if (job && job.status === 'queued') {
        this.activeJobs++;
        job.status = 'processing';
        job.startedAt = new Date();
        
        console.log(`▶️ Processing voice cloning job: ${jobId}`);
        
        try {
          await this.processVoiceCloning(job);
        } catch (error) {
          job.status = 'failed';
          job.error = error.message;
          console.error(`❌ Job ${jobId} failed:`, error.message);
        } finally {
          job.completedAt = new Date();
          this.activeJobs--;
          
          // Continue processing queue
          setImmediate(() => this.processQueue());
        }
      }
    }
  }

  /**
   * Execute voice cloning for a job
   */
  async processVoiceCloning(job) {
    return new Promise((resolve, reject) => {
      console.log(`🎤 Starting voice cloning: ${job.customVoiceId}`);
      
      const pythonProcess = spawn('python', [
        VOICE_CLONING_SERVICE,
        job.text,
        job.referenceAudioPath,
        job.outputFile,
      ]);

      let stdout = '';
      let stderr = '';

      pythonProcess.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      pythonProcess.stderr.on('data', (data) => {
        stderr += data.toString();
        console.log(`[Cloning Log] ${data.toString()}`);
      });

      pythonProcess.on('close', (code) => {
        if (code === 0) {
          try {
            const result = JSON.parse(stdout);
            
            if (result.success) {
              // Verify output file exists and has content
              if (!fs.existsSync(job.outputFile)) {
                throw new Error(`Output file not created: ${job.outputFile}`);
              }
              
              const fileSize = fs.statSync(job.outputFile).size;
              if (fileSize === 0) {
                throw new Error(`Output file is empty: ${job.outputFile}`);
              }
              
              job.status = 'completed';
              job.result = { ...result, fileSize };
              console.log(`✅ Voice cloning completed: ${job.jobId}`);
              console.log(`📁 Output file: ${job.outputFile} (${fileSize} bytes)`);
              resolve(result);
            } else {
              throw new Error(result.error || 'Unknown error from voice cloning service');
            }
          } catch (error) {
            reject(error);
          }
        } else {
          reject(new Error(`Voice cloning process exited with code ${code}: ${stderr}`));
        }
      });

      pythonProcess.on('error', (error) => {
        reject(error);
      });
    });
  }

  /**
   * Get job status
   */
  getJobStatus(jobId) {
    const job = this.jobs.get(jobId);
    
    if (!job) {
      return { status: 'not_found', error: `Job ${jobId} not found` };
    }

    return {
      jobId: job.jobId,
      status: job.status,
      customVoiceId: job.customVoiceId,
      createdAt: job.createdAt,
      startedAt: job.startedAt,
      completedAt: job.completedAt,
      error: job.error,
      result: job.result,
      estimatedTime: job.status === 'queued' ? '2-5 minutes' : null,
    };
  }

  /**
   * Get queue status
   */
  getQueueStatus() {
    return {
      totalJobs: this.jobs.size,
      activeJobs: this.activeJobs,
      queuedJobs: this.jobQueue.length,
      completedJobs: Array.from(this.jobs.values()).filter(j => j.status === 'completed').length,
      failedJobs: Array.from(this.jobs.values()).filter(j => j.status === 'failed').length,
    };
  }
}

// Global queue instance
export const voiceCloningQueue = new VoiceCloningQueue();
