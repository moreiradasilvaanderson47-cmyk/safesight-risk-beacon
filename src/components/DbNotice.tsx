import { DatabaseZap } from "lucide-react";

export function DbNotice() {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-alert/40 bg-alert/10 p-3 text-sm text-foreground">
      <DatabaseZap className="mt-0.5 h-4 w-4 shrink-0 text-alert" />
      <p>
        <strong>Banco de dados não conectado.</strong> Os registros feitos aqui ficam apenas nesta
        sessão do navegador e são apagados ao recarregar. Nenhuma detecção de risco por IA está
        ativa.
      </p>
    </div>
  );
}
