import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export default function WorkbookDownload({ part }: { part: number }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const download = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: requestError } = await supabase.functions.invoke("download-workbook", { body: { part } });
      if (requestError) {
        const status = requestError.context?.status;
        throw new Error(status === 401 ? "Please sign in again to download." :
          status === 403 ? "A verified premium purchase is required to download." :
          "Download unavailable. Please try again.");
      }
      if (!(data instanceof Blob) || data.type !== "application/pdf") {
        throw new Error("Download unavailable. Please try again.");
      }
      const url = URL.createObjectURL(data);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Most_Perfect_Workbook_Part_${part}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Download unavailable. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Button onClick={download} disabled={loading} className="gap-2" aria-label={`Download Part ${part} PDF`}>
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
        {loading ? "Downloading…" : "Download PDF"}
      </Button>
      {error && <p role="alert" className="mt-2 max-w-xs text-sm text-destructive">{error}</p>}
    </div>
  );
}