import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import type { Lancamento } from '@/types';

interface Props {
  readonly lancamento: Lancamento | null;
  readonly onFechar: () => void;
  readonly onConfirmar: () => void;
}

function ExcluirDialog({ lancamento, onFechar, onConfirmar }: Props) {
  return (
    <AlertDialog open={lancamento !== null} onOpenChange={(open) => !open && onFechar()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir lançamento?</AlertDialogTitle>
          <AlertDialogDescription>
            O lançamento "{lancamento?.descricao}" será excluído. Essa ação não pode ser desfeita.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onConfirmar}>
            Excluir
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default ExcluirDialog;
