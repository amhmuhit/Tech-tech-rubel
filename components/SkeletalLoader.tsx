
import React from 'react';
import { Image } from 'lucide-react';

const SkeletalLoader: React.FC = () => {
    return (
        <div className="relative aspect-square w-full bg-gray-700 rounded-lg animate-pulse overflow-hidden">
            <div className="absolute inset-0 flex items-center justify-center">
                <Image className="w-16 h-16 text-gray-500" />
            </div>
        </div>
    );
};

export default SkeletalLoader;
