declare global {
  namespace Express {
    interface Request {
      correlationId?: string;
      clinicianId?: string;
    }
  }
}

export {};
