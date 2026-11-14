import { useState } from "react";
import { Maximize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { getAlertEvidenceUrl } from "@/lib/external-alerts";

export function AlertEvidence({ evidence, description }: { evidence: string | null | undefined; description: string }) {
  const url = getAlertEvidenceUrl(evidence);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  if (!url) return null;
  const failed = failedUrl === url;
  return <div className="mt-3 w-full max-w-md space-y-2">
    {failed ? <p role="status" className="text-sm text-muted-foreground">Não foi possível carregar a foto capturada pela câmera.</p> : <>
      <img src={url} alt={`Captura da câmera: ${description}`} loading="lazy" referrerPolicy="no-referrer" onError={() => setFailedUrl(url)} className="aspect-video w-full rounded-md border border-border bg-muted object-contain" />
      <Button variant="outline" size="sm" onClick={() => setExpanded(true)}><Maximize2 className="h-4 w-4" />Ampliar imagem</Button>
    </>}
    <Dialog open={expanded && !failed} onOpenChange={setExpanded}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-5xl p-4 sm:p-6">
        <DialogTitle className="pr-8">Foto capturada pela câmera</DialogTitle>
        <DialogDescription className="break-words">{description}</DialogDescription>
        <img src={url} alt={`Captura ampliada: ${description}`} referrerPolicy="no-referrer" onError={() => setFailedUrl(url)} className="max-h-[70dvh] w-full object-contain" />
      </DialogContent>
    </Dialog>
  </div>;
}