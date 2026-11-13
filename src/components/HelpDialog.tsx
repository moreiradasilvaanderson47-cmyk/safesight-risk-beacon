import { Camera, Bell, Gauge, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const STEPS = [
  { icon: Camera, title: "Monitoramento por câmera", text: "As câmeras cadastradas registram as áreas de trabalho. Cada alerta recebido informa a câmera de origem e o horário. A análise de imagens por IA ainda é um recurso futuro: nenhum risco é detectado automaticamente pelo painel." },
  { icon: Bell, title: "Alertas", text: "Os alertas pendentes aparecem no Dashboard. Após entrar com o login corporativo, sua equipe pode vincular o funcionário envolvido e a Área de Risco exata. Quando o problema é tratado, o alerta passa para resolvido." },
  { icon: Gauge, title: "Níveis de risco", text: "Baixa: observar e orientar. Média: corrigir no turno. Alta: agir imediatamente e avisar o supervisor. Crítica: interromper a atividade até a área estar segura." },
];

export function HelpDialog() {
  return <Dialog>
    <DialogTrigger asChild><Button variant="outline"><HelpCircle className="h-4 w-4" />Ajuda</Button></DialogTrigger>
    <DialogContent className="max-h-[90vh] overflow-y-auto">
      <DialogHeader><DialogTitle>Guia rápido</DialogTitle><DialogDescription>Como o Safety Vision funciona.</DialogDescription></DialogHeader>
      <div className="space-y-4">
        {STEPS.map(({ icon: Icon, title, text }) => <div key={title} className="flex gap-3">
          <Icon className="mt-0.5 h-5 w-5 shrink-0 text-alert" />
          <div><p className="font-medium">{title}</p><p className="text-sm text-muted-foreground">{text}</p></div>
        </div>)}
      </div>
    </DialogContent>
  </Dialog>;
}
