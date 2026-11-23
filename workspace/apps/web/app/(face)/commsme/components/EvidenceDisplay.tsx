"use client";

interface EvidenceEntry {
  timestamp: string;
  actor: string;
  action: string;
  result: string;
  verificationStatus: "PASS" | "FAIL" | "PENDING";
}

interface EvidenceDisplayProps {
  evidenceChain: EvidenceEntry[];
}

export function EvidenceDisplay({ evidenceChain }: EvidenceDisplayProps) {
  return (
    <div className="border rounded p-4 bg-gray-50">
      <h3 className="font-semibold mb-3">Evidence Chain</h3>
      <div className="space-y-2">
        {evidenceChain.map((entry, index) => (
          <div key={index} className="flex items-center gap-3 p-2 bg-white rounded">
            <span className={`w-3 h-3 rounded-full ${
              entry.verificationStatus === "PASS" ? "bg-green-500" :
              entry.verificationStatus === "FAIL" ? "bg-red-500" : "bg-yellow-500"
            }`} />
            <div className="flex-1">
              <div className="text-sm font-medium">{entry.action}</div>
              <div className="text-xs text-gray-500">
                {entry.timestamp} · {entry.actor} · {entry.result}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}