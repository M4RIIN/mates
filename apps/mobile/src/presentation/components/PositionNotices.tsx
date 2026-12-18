import { InlineNotice } from "@/presentation/components/InlineNotice";

type PositionNoticesProps = {
  isFetching: boolean;
  isError: boolean;
  onRetry: () => void;
};

export function PositionNotices({ isFetching, isError, onRetry }: PositionNoticesProps) {
  return (
    <>
      {isFetching ? <InlineNotice text="Recherche de ta position…" /> : null}
      {isError ? (
        <InlineNotice text="Ta position est indisponible. Vérifie l’autorisation de localisation ; tu peux toujours choisir un lieu." actionLabel="Réessayer ma position" onAction={onRetry} />
      ) : null}
    </>
  );
}
