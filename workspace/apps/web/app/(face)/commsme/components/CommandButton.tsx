"use client";

import { useState } from "react";

interface CommandButtonProps {
  commandName: string;
  actorRole: string;
  onInvoke?: () => void;
}

export function CommandButton({ commandName, actorRole, onInvoke }: CommandButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const handleInvoke = async () => {
    setIsLoading(true);
    setResult(null);

    try {
      const response = await fetch("/api/face/invoke", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ commandName, actorRole }),
      });

      const data = await response.json();
      setResult(data.ok ? "SUCCESS" : "FAILED");
      onInvoke?.();
    } catch (error) {
      setResult("ERROR");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <button
        onClick={handleInvoke}
        disabled={isLoading}
        className={`px-4 py-2 rounded font-medium ${
          isLoading ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"
        } text-white`}
      >
        {isLoading ? "Invoking..." : commandName}
      </button>
      {result && (
        <span className={`text-sm ${result === "SUCCESS" ? "text-green-600" : "text-red-600"}`}>
          {result}
        </span>
      )}
    </div>
  );
}