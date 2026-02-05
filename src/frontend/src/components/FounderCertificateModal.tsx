import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useGetFounderCertificate, useInitializeFounderCertificate, useIsCallerAdmin } from '../hooks/useQueries';
import { Download, Award, Loader2, Lock } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { toast } from 'sonner';

interface FounderCertificateModalProps {
  onClose: () => void;
}

export default function FounderCertificateModal({ onClose }: FounderCertificateModalProps) {
  const { data: certificate, isLoading: certificateLoading } = useGetFounderCertificate();
  const { data: isAdmin, isLoading: adminLoading } = useIsCallerAdmin();
  const initializeMutation = useInitializeFounderCertificate();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (certificate && canvasRef.current) {
      drawCertificate(canvasRef.current, certificate);
    }
  }, [certificate]);

  const handleInitialize = async () => {
    try {
      await initializeMutation.mutateAsync();
      toast.success('Certificate initialized successfully!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to initialize certificate');
    }
  };

  const drawCertificate = (canvas: HTMLCanvasElement, cert: any) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = 1200;
    canvas.height = 900;

    // Background gradient
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#fef2f2');
    gradient.addColorStop(0.5, '#fce7f3');
    gradient.addColorStop(1, '#faf5ff');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Border
    ctx.strokeStyle = '#ec4899';
    ctx.lineWidth = 8;
    ctx.strokeRect(40, 40, canvas.width - 80, canvas.height - 80);

    // Inner border
    ctx.strokeStyle = '#f9a8d4';
    ctx.lineWidth = 2;
    ctx.strokeRect(60, 60, canvas.width - 120, canvas.height - 120);

    // Title
    ctx.font = 'bold 56px serif';
    ctx.fillStyle = '#be185d';
    ctx.textAlign = 'center';
    ctx.fillText('Certificate of Recognition', canvas.width / 2, 160);

    // Certificate Title from backend
    ctx.font = '32px serif';
    ctx.fillStyle = '#831843';
    ctx.fillText(cert.certificateTitle, canvas.width / 2, 220);

    // Decorative line
    ctx.strokeStyle = '#ec4899';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(300, 260);
    ctx.lineTo(900, 260);
    ctx.stroke();

    // Main text
    ctx.font = '28px serif';
    ctx.fillStyle = '#4a5568';
    ctx.fillText('This certifies that', canvas.width / 2, 320);

    // Name
    ctx.font = 'bold 48px serif';
    ctx.fillStyle = '#be185d';
    ctx.fillText(cert.name, canvas.width / 2, 380);

    // Role
    ctx.font = '32px serif';
    ctx.fillStyle = '#4a5568';
    ctx.fillText(cert.role, canvas.width / 2, 430);

    // Description (wrapped text)
    ctx.font = '20px serif';
    ctx.fillStyle = '#4a5568';
    const descriptionLines = wrapText(ctx, cert.description, 900);
    let yPos = 490;
    const maxDescriptionLines = 5; // Limit to prevent overflow
    descriptionLines.slice(0, maxDescriptionLines).forEach((line) => {
      ctx.fillText(line, canvas.width / 2, yPos);
      yPos += 28;
    });

    // Add spacing before mission
    yPos += 20;

    // Mission statement (wrapped text)
    ctx.font = 'italic 20px serif';
    ctx.fillStyle = '#6b7280';
    const missionLines = wrapText(ctx, cert.mission, 900);
    const maxMissionLines = 3; // Limit to prevent overflow
    missionLines.slice(0, maxMissionLines).forEach((line) => {
      ctx.fillText(line, canvas.width / 2, yPos);
      yPos += 28;
    });

    // Date
    ctx.font = '20px serif';
    ctx.fillStyle = '#6b7280';
    ctx.textAlign = 'left';
    ctx.fillText(`Date Issued: ${cert.dateIssued}`, 150, 800);

    // Signature
    ctx.font = 'italic 28px cursive';
    ctx.fillStyle = '#be185d';
    ctx.textAlign = 'right';
    ctx.fillText(cert.signature, canvas.width - 150, 800);

    // Signature label
    ctx.font = '18px serif';
    ctx.fillStyle = '#6b7280';
    ctx.fillText(cert.role, canvas.width - 150, 830);
  };

  const wrapText = (ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] => {
    const words = text.split(' ');
    const lines: string[] = [];
    let currentLine = '';

    words.forEach((word) => {
      const testLine = currentLine + (currentLine ? ' ' : '') + word;
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    });
    if (currentLine) {
      lines.push(currentLine);
    }
    return lines;
  };

  const sanitizeFilename = (text: string): string => {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  const handleDownload = () => {
    if (!canvasRef.current || !certificate) return;

    // Generate filename from certificate data
    const namePart = sanitizeFilename(certificate.name);
    const datePart = certificate.dateIssued.replace(/\//g, '-');
    const filename = `founder-certificate-${namePart}-${datePart}.png`;

    canvasRef.current.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success('Certificate downloaded successfully!');
    });
  };

  const isLoading = certificateLoading || adminLoading;

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Award className="h-6 w-6 text-rose-600" />
            {certificate ? certificate.certificateTitle : "Founder's Certificate"}
          </DialogTitle>
          <DialogDescription>
            {certificate 
              ? `Official recognition certificate for ${certificate.name}`
              : "Official recognition certificate for the founder"
            }
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {isLoading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-rose-600" />
            </div>
          )}

          {!isLoading && !certificate && !isAdmin && (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <Lock className="h-16 w-16 text-muted-foreground" />
              <p className="text-center text-muted-foreground text-lg">
                The founder's certificate is not available yet.
              </p>
            </div>
          )}

          {!isLoading && !certificate && isAdmin && (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <Award className="h-16 w-16 text-rose-600" />
              <p className="text-center text-muted-foreground text-lg mb-4">
                The founder's certificate has not been initialized yet.
              </p>
              <Button
                onClick={handleInitialize}
                disabled={initializeMutation.isPending}
                className="bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white"
              >
                {initializeMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Initializing...
                  </>
                ) : (
                  'Initialize Certificate'
                )}
              </Button>
            </div>
          )}

          {certificate && (
            <>
              <div className="rounded-lg border border-border overflow-hidden bg-white">
                <canvas
                  ref={canvasRef}
                  className="w-full h-auto"
                  style={{ display: 'block' }}
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={onClose}>
                  Close
                </Button>
                <Button
                  onClick={handleDownload}
                  className="bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download Certificate
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
