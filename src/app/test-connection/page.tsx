"use client";

import { supabase } from "@/lib/supabase";
import { useEffect, useState } from "react";

export default function TestConnectionPage() {
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");
  const [config, setConfig] = useState<{ url: string; keyPresent: boolean }>({ url: "", keyPresent: false });

  useEffect(() => {
    const checkConnection = async () => {
      // Check config values
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      
      setConfig({
        url: url || "MISSING",
        keyPresent: !!key && key.length > 0
      });

      if (!url || !key) {
        setStatus("error");
        setMessage("Environment variables are missing!");
        return;
      }

      if (url.includes("placeholder")) {
        setStatus("error");
        setMessage("Using placeholder URL. Please set valid environment variables in Vercel.");
        return;
      }

      try {
        const { data, error } = await supabase.from("articles").select("count", { count: "exact", head: true });
        
        if (error) {
          throw error;
        }

        setStatus("success");
        setMessage("Successfully connected to Supabase!");
      } catch (err: any) {
        setStatus("error");
        setMessage(err.message || "Failed to connect");
      }
    };

    checkConnection();
  }, []);

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Supabase Connection Test</h1>
      
      <div className="space-y-6">
        <div className="p-4 bg-gray-50 rounded-lg border">
          <h2 className="font-semibold mb-2">Configuration:</h2>
          <div className="space-y-1 text-sm font-mono">
            <p>
              <span className="text-gray-500">URL:</span>{" "}
              <span className={config.url.includes("placeholder") ? "text-red-600 font-bold" : "text-green-600"}>
                {config.url}
              </span>
            </p>
            <p>
              <span className="text-gray-500">Key:</span>{" "}
              <span className={config.keyPresent ? "text-green-600" : "text-red-600 font-bold"}>
                {config.keyPresent ? "Present (Hidden)" : "MISSING"}
              </span>
            </p>
          </div>
        </div>

        <div className={`p-4 rounded-lg border ${
          status === "loading" ? "bg-blue-50 border-blue-200" :
          status === "success" ? "bg-green-50 border-green-200" :
          "bg-red-50 border-red-200"
        }`}>
          <h2 className="font-semibold mb-2">Status:</h2>
          <div className="flex items-center gap-2">
            {status === "loading" && <span className="animate-spin">⏳</span>}
            {status === "success" && <span>✅</span>}
            {status === "error" && <span>❌</span>}
            <p className="font-medium">{message}</p>
          </div>
        </div>

        {status === "error" && (
          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
            <h3 className="font-bold mb-2">How to fix in Vercel:</h3>
            <ol className="list-decimal list-inside space-y-1">
              <li>Go to your Vercel Project Dashboard</li>
              <li>Click on <strong>Settings</strong></li>
              <li>Click on <strong>Environment Variables</strong></li>
              <li>Add <strong>NEXT_PUBLIC_SUPABASE_URL</strong></li>
              <li>Add <strong>NEXT_PUBLIC_SUPABASE_ANON_KEY</strong></li>
              <li>Copy values from your local <code>.env.local</code> file</li>
              <li>Redeploy your project</li>
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
