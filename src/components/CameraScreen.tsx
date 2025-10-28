import React, { useState, useRef, useCallback } from 'react';
import { ArrowLeft, Camera, Upload, X, Check, Plus, BookOpen } from 'lucide-react';
import { detectHighlightedRegions } from '../utils/ocr';

interface CameraScreenProps {
  onNavigate: (screen: string, deck?: any) => void;
  onAddWords: (words: any[]) => void;
}

interface DetectedWord {
  text: string;
  confidence: number;
  boundingBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

const CameraScreen: React.FC<CameraScreenProps> = ({ onNavigate, onAddWords }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [detectedWords, setDetectedWords] = useState<DetectedWord[]>([]);
  const [selectedWords, setSelectedWords] = useState<Set<number>>(new Set());
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFileUpload = useCallback(async (file: File) => {
    if (!file) return;

    setIsProcessing(true);
    setError(null);

    try {
      // 이미지 미리보기 설정
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);

      // 하이라이트된 단어 감지
      const words = await detectHighlightedRegions(file);
      setDetectedWords(words);
      setSelectedWords(new Set(words.map((_, index) => index))); // 모든 단어 선택
    } catch (err) {
      setError(err instanceof Error ? err.message : '단어 인식에 실패했습니다.');
    } finally {
      setIsProcessing(false);
    }
  }, []);

  const handleCameraCapture = useCallback(async () => {
    if (!cameraRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const video = cameraRef.current;
    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);

    canvas.toBlob(async (blob) => {
      if (blob) {
        const file = new File([blob], 'camera-capture.jpg', { type: 'image/jpeg' });
        await handleFileUpload(file);
      }
    }, 'image/jpeg');
  }, [handleFileUpload]);

  const toggleWordSelection = (index: number) => {
    setSelectedWords(prev => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  const handleAddWords = () => {
    const wordsToAdd = Array.from(selectedWords).map(index => ({
      id: `word_${Date.now()}_${index}`,
      text: detectedWords[index].text,
      meaning: '', // 사용자가 나중에 입력
      context: '',
      difficulty: 'medium' as const,
      status: 'new' as const,
      createdAt: new Date(),
      reviewCount: 0,
      correctCount: 0,
    }));

    onAddWords(wordsToAdd);
    onNavigate('home');
  };

  const resetScreen = () => {
    setDetectedWords([]);
    setSelectedWords(new Set());
    setPreviewImage(null);
    setError(null);
  };

  if (previewImage && detectedWords.length > 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <button 
              className="p-2 hover:bg-gray-100 rounded-lg"
              onClick={resetScreen}
            >
              <ArrowLeft size={24} />
            </button>
            <h1 className="text-lg font-semibold text-gray-900">인식된 단어</h1>
            <button 
              className="p-2 hover:bg-gray-100 rounded-lg"
              onClick={() => onNavigate('home')}
            >
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Image Preview */}
        <div className="p-6">
          <div className="relative bg-white rounded-2xl overflow-hidden shadow-sm mb-6">
            <img 
              src={previewImage} 
              alt="Preview" 
              className="w-full h-auto max-h-96 object-contain"
            />
            {/* 하이라이트 영역 표시 */}
            <div className="absolute inset-0">
              {detectedWords.map((word, index) => (
                <div
                  key={index}
                  className={`absolute border-2 ${
                    selectedWords.has(index) 
                      ? 'border-blue-500 bg-blue-500 bg-opacity-20' 
                      : 'border-yellow-400 bg-yellow-400 bg-opacity-20'
                  }`}
                  style={{
                    left: `${(word.boundingBox.x / 800) * 100}%`,
                    top: `${(word.boundingBox.y / 600) * 100}%`,
                    width: `${(word.boundingBox.width / 800) * 100}%`,
                    height: `${(word.boundingBox.height / 600) * 100}%`,
                  }}
                />
              ))}
            </div>
          </div>

          {/* Detected Words List */}
          <div className="space-y-3 mb-6">
            <h2 className="text-lg font-semibold text-gray-900">
              감지된 단어 ({selectedWords.size}/{detectedWords.length})
            </h2>
            {detectedWords.map((word, index) => (
              <div
                key={index}
                className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  selectedWords.has(index)
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
                onClick={() => toggleWordSelection(index)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="font-medium text-gray-900">{word.text}</div>
                    <div className="text-sm text-gray-500">
                      신뢰도: {Math.round(word.confidence)}%
                    </div>
                  </div>
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                    selectedWords.has(index)
                      ? 'border-blue-500 bg-blue-500'
                      : 'border-gray-300'
                  }`}>
                    {selectedWords.has(index) && (
                      <Check size={16} className="text-white" />
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              className="btn btn-secondary flex-1"
              onClick={resetScreen}
            >
              다시 촬영
            </button>
            <button
              className="btn btn-primary flex-1"
              onClick={handleAddWords}
              disabled={selectedWords.size === 0}
            >
              <Plus size={20} className="mr-2" />
              단어 추가 ({selectedWords.size})
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <button 
            className="p-2 hover:bg-gray-100 rounded-lg"
            onClick={() => onNavigate('home')}
          >
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-lg font-semibold text-gray-900">단어 인식</h1>
          <div className="w-10" /> {/* Spacer */}
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        {isProcessing ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
            <p className="text-gray-600 mb-2">단어를 인식하고 있습니다...</p>
            <p className="text-sm text-gray-500">잠시만 기다려주세요</p>
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <X size={32} className="text-red-500" />
            </div>
            <p className="text-red-600 mb-4">{error}</p>
            <button
              className="btn btn-primary"
              onClick={() => {
                setError(null);
                fileInputRef.current?.click();
              }}
            >
              다시 시도
            </button>
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <BookOpen size={48} className="text-blue-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              하이라이트된 단어를 인식해보세요
            </h2>
            <p className="text-gray-600 mb-8">
              책의 하이라이트된 부분을 촬영하거나<br />
              이미지를 업로드하면 단어를 자동으로 인식합니다
            </p>

            <div className="space-y-4">
              <button
                className="btn btn-primary w-full"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={20} className="mr-2" />
                이미지 업로드
              </button>
              
              <button
                className="btn btn-secondary w-full"
                onClick={() => {
                  // 카메라 접근 시도
                  navigator.mediaDevices.getUserMedia({ video: true })
                    .then(stream => {
                      if (cameraRef.current) {
                        cameraRef.current.srcObject = stream;
                        // 카메라 화면 표시 로직 추가
                      }
                    })
                    .catch(err => {
                      console.error('Camera access denied:', err);
                      alert('카메라 접근이 거부되었습니다. 이미지 업로드를 사용해주세요.');
                    });
                }}
              >
                <Camera size={20} className="mr-2" />
                카메라로 촬영
              </button>
            </div>
          </div>
        )}

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFileUpload(file);
          }}
        />

        {/* Hidden camera and canvas */}
        <video
          ref={cameraRef}
          className="hidden"
          autoPlay
          playsInline
        />
        <canvas
          ref={canvasRef}
          className="hidden"
        />
      </div>
    </div>
  );
};

export default CameraScreen;
