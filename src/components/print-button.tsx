"use client";
import { Printer } from "lucide-react";

export function PrintButton({ label = "Print / save as PDF" }: { label?: string }) {
  return <button onClick={() => window.print()} className="btn btn-primary btn-sm"><Printer size={15} /> {label}</button>;
}
