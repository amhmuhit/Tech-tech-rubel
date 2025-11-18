
import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { useGlobalState } from '../../hooks/useGlobalState';
import { generateImage } from '../../services/geminiService';
import { GeneratedImage as GeneratedImageType } from '../../types';
import SkeletalLoader from '../../components/SkeletalLoader';
import { Download, Trash2, Wand2 } from 'lucide-react';

const DashboardPage: React.FC = () => {
    const { deductCredit } = useGlobalState();
    const [prompt, setPrompt] = useState<string>('');
    const [negativePrompt, setNegativePrompt] = useState<string>('');
    const [aspectRatio, setAspectRatio] = useState<"1:1" | "3:4" | "4:3" | "9:16" | "16:9">("1:1");
    const [style, setStyle] = useState<string>('Photorealistic');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [sessionImages, setSessionImages] = useState<GeneratedImageType[]>([]);

    const handleGenerate = async () => {
        if (!prompt.trim()) {
            toast.error("Please enter a prompt.");
            return;
        }

        if (!deductCredit(1)) {
            return; // Not enough credits, toast is shown by the context
        }

        setIsLoading(true);
        try {
            const imageUrl = await generateImage(prompt, aspectRatio, negativePrompt, style);
            const newImage: GeneratedImageType = {
                id: `img-${Date.now()}`,
                url: imageUrl,
                prompt: prompt,
                createdAt: new Date().toISOString()
            };
            setSessionImages(prev => [newImage, ...prev]);
            toast.success("Image generated successfully!");
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
            toast.error(errorMessage);
            // refund credit on failure
            deductCredit(-1);
        } finally {
            setIsLoading(false);
        }
    };

    const deleteImage = (id: string) => {
        setSessionImages(prev => prev.filter(img => img.id !== id));
    };

    const downloadImage = (url: string, prompt: string) => {
        const link = document.createElement('a');
        link.href = url;
        link.download = `${prompt.slice(0, 30).replace(/\s+/g, '_')}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 bg-gray-800 rounded-lg p-6 space-y-6 h-fit sticky top-24">
                <h2 className="text-2xl font-bold text-white">Generate Image</h2>
                
                {/* Prompt */}
                <div>
                    <label htmlFor="prompt" className="block text-sm font-medium text-gray-300 mb-1">Prompt</label>
                    <textarea
                        id="prompt"
                        rows={4}
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        className="w-full bg-gray-700 text-white border border-gray-600 rounded-md p-2 focus:ring-primary-500 focus:border-primary-500"
                        placeholder="A futuristic cat wearing sunglasses..."
                    />
                </div>

                {/* Negative Prompt */}
                <div>
                    <label htmlFor="negative-prompt" className="block text-sm font-medium text-gray-300 mb-1">Negative Prompt</label>
                    <textarea
                        id="negative-prompt"
                        rows={2}
                        value={negativePrompt}
                        onChange={(e) => setNegativePrompt(e.target.value)}
                        className="w-full bg-gray-700 text-white border border-gray-600 rounded-md p-2 focus:ring-primary-500 focus:border-primary-500"
                        placeholder="ugly, blurry, bad anatomy..."
                    />
                </div>

                {/* Aspect Ratio */}
                <div>
                    <label htmlFor="aspect-ratio" className="block text-sm font-medium text-gray-300 mb-1">Aspect Ratio</label>
                    <select
                        id="aspect-ratio"
                        value={aspectRatio}
                        onChange={(e) => setAspectRatio(e.target.value as any)}
                        className="w-full bg-gray-700 text-white border border-gray-600 rounded-md p-2 focus:ring-primary-500 focus:border-primary-500"
                    >
                        <option value="1:1">1:1 (Square)</option>
                        <option value="16:9">16:9 (Landscape)</option>
                        <option value="9:16">9:16 (Portrait)</option>
                        <option value="4:3">4:3</option>
                        <option value="3:4">3:4</option>
                    </select>
                </div>
                
                {/* Style Preset */}
                <div>
                    <label htmlFor="style" className="block text-sm font-medium text-gray-300 mb-1">Style Preset</label>
                     <select
                        id="style"
                        value={style}
                        onChange={(e) => setStyle(e.target.value)}
                        className="w-full bg-gray-700 text-white border border-gray-600 rounded-md p-2 focus:ring-primary-500 focus:border-primary-500"
                    >
                        <option>Photorealistic</option>
                        <option>Anime</option>
                        <option>Digital Art</option>
                        <option>Comic Book</option>
                        <option>Fantasy Art</option>
                        <option>Cinematic</option>
                    </select>
                </div>

                <button
                    onClick={handleGenerate}
                    disabled={isLoading}
                    className="w-full flex items-center justify-center py-3 px-4 bg-primary-600 text-white font-semibold rounded-md hover:bg-primary-700 disabled:bg-gray-500 disabled:cursor-not-allowed transition duration-200"
                >
                    <Wand2 className="mr-2 h-5 w-5" />
                    {isLoading ? 'Generating...' : 'Generate (1 Credit)'}
                </button>
            </div>

            <div className="lg:col-span-2">
                 <h2 className="text-2xl font-bold text-white mb-6">Session Gallery</h2>
                 {sessionImages.length === 0 && !isLoading ? (
                    <div className="text-center py-20 bg-gray-800 rounded-lg">
                        <p className="text-gray-400">Your generated images will appear here.</p>
                    </div>
                 ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {isLoading && <SkeletalLoader />}
                        {sessionImages.map(image => (
                            <div key={image.id} className="group relative aspect-square w-full rounded-lg overflow-hidden">
                                <img src={image.url} alt={image.prompt} className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-60 transition-all duration-300 flex flex-col justify-between p-4">
                                     <p className="text-white text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 line-clamp-3">{image.prompt}</p>
                                     <div className="flex justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                         <button onClick={() => downloadImage(image.url, image.prompt)} className="p-2 bg-black/50 rounded-full text-white hover:bg-primary-600 transition-colors">
                                             <Download size={18} />
                                         </button>
                                         <button onClick={() => deleteImage(image.id)} className="p-2 bg-black/50 rounded-full text-white hover:bg-red-600 transition-colors">
                                             <Trash2 size={18} />
                                         </button>
                                     </div>
                                </div>
                            </div>
                        ))}
                    </div>
                 )}
            </div>
        </div>
    );
};

export default DashboardPage;
