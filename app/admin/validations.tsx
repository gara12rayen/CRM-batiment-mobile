import { useAccess } from "@/features/access/AccessProvider";
import { permissions } from "@/features/auth/utils/permissions";
import { ValidationsView } from "@/features/validations/views/ValidationsView";
import { RouteProtegee } from "@/shared/components/RouteProtegee";

export default function ValidationsRoute() {
  const { user } = useAccess();
  return (
    <RouteProtegee
      titre="Validations"
      autorise={permissions.canValidateDocuments}
      refus="Validations réservées au bureau."
    >
      <ValidationsView
        avecSignatures={!!user && permissions.canValidatePaperSignature(user.role)}
      />
    </RouteProtegee>
  );
}
