import { AccessGate } from "@/features/access/AccessGate";
import { MesPhotosView } from "@/features/photos-rapports/views/MesPhotosView";

export default function PhotosTabRoute() {
  return (
    <AccessGate permission="photos">
      <MesPhotosView />
    </AccessGate>
  );
}
