
import AsyncStorage from '@react-native-async-storage/async-storage';

export type WorkerJobStatus =
  | 'accepted'
  | 'ongoing'
  | 'completed'
  | 'declined';

export type WorkerJob = {
  id: string;
  serviceName: string;
  customerName: string;
  location: string;
  scheduledTime: string;
  estimatedPayment: number;
  status: WorkerJobStatus;
};

const WORKER_JOBS_KEY = '@quickfix_worker_jobs';

export async function getWorkerJobs(): Promise<WorkerJob[]> {
  try {
    const data = await AsyncStorage.getItem(WORKER_JOBS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to load worker jobs:', error);
    return [];
  }
}

export async function saveWorkerJob(job: WorkerJob): Promise<void> {
  try {
    const jobs = await getWorkerJobs();

    const updatedJobs = [
      ...jobs.filter((item) => item.id !== job.id),
      job,
    ];

    await AsyncStorage.setItem(
      WORKER_JOBS_KEY,
      JSON.stringify(updatedJobs)
    );
  } catch (error) {
    console.error('Failed to save worker job:', error);
    throw error;
  }
}