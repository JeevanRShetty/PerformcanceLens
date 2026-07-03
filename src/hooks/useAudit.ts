import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import type { Device, Report } from "@/types/report";

type AuditInput = { url: string; device: Device };

async function postAudit(input: AuditInput): Promise<Report> {
  const { data } = await axios.post<{ report: Report }>("/api/audit", input);
  return data.report;
}

export function useAudit() {
  return useMutation({
    mutationFn: postAudit,
  });
}
