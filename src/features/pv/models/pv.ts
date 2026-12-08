export type PvQrVerification = {
  valide: boolean;
  motif: "QR_INCONNU" | "PV_INCONNU" | null;
  message: string;
  installation?: {
    id: number;
    reference: string;
    etape: string;
  };
};

export type PvInstallation = {
  id: number;
  reference: string;
  etape: string;
  pvAVerifier: boolean;
  pvFichierId?: number | null;
  pvSigneLe?: string | null;
};

export type SelectedPvPdf = {
  name: string;
  uri: string;
  size?: number;
  mimeType?: string | null;
};

export type PvUploadResponse = {
  id: number;
  reference: string;
  etape: string;
  pvAVerifier: boolean;
  pvFichierId?: number | null;
  pvSigneLe?: string | null;
};
