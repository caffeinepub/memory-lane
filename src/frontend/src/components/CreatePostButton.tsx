import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import CreatePostModal from './CreatePostModal';

export default function CreatePostButton() {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <Button
        onClick={() => setShowModal(true)}
        className="w-full bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white rounded-full py-6 text-lg font-semibold shadow-lg"
      >
        <Plus className="h-5 w-5 mr-2" />
        Share a Memory
      </Button>

      {showModal && <CreatePostModal onClose={() => setShowModal(false)} />}
    </>
  );
}
