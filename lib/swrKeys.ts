export const SWR_KEYS = {
  notifications: (params?: string) => `/api/notifications${params ? `?${params}` : ""}`,
  jobs: (params: string) => `/api/jobs?${params}`,
  employerApplications: (params: string) => `/api/employer/applications?${params}`,
  jobApplications: (jobId: string) => `/api/employer/jobs/${jobId}/applications`,
};
