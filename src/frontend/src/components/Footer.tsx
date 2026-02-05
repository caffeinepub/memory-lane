import { Heart, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import FounderCertificateModal from './FounderCertificateModal';

export default function Footer() {
  const [showCertificate, setShowCertificate] = useState(false);

  return (
    <>
      <footer className="border-t border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 py-6 mt-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="flex items-center justify-center gap-1 text-sm text-muted-foreground">
              © 2025. Built with <Heart className="h-4 w-4 text-rose-500 fill-rose-500" /> using{' '}
              <a
                href="https://caffeine.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="text-rose-600 dark:text-rose-400 hover:underline font-medium"
              >
                caffeine.ai
              </a>
            </p>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowCertificate(true)}
              className="text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300"
            >
              <Award className="h-4 w-4 mr-2" />
              Founder's Certificate
            </Button>
          </div>
        </div>
      </footer>

      {showCertificate && (
        <FounderCertificateModal onClose={() => setShowCertificate(false)} />
      )}
    </>
  );
}

