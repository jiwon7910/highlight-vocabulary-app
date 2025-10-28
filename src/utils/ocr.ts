import Tesseract from 'tesseract.js';

export interface HighlightedWord {
  text: string;
  confidence: number;
  boundingBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export const extractTextFromImage = async (imageFile: File): Promise<string> => {
  try {
    const { data: { text } } = await Tesseract.recognize(imageFile, 'eng+kor', {
      logger: m => console.log(m)
    });
    return text;
  } catch (error) {
    console.error('OCR failed:', error);
    throw new Error('텍스트 인식에 실패했습니다.');
  }
};

export const detectHighlightedWords = async (imageFile: File): Promise<HighlightedWord[]> => {
  try {
    // OCR로 텍스트와 위치 정보 추출
    const { data } = await Tesseract.recognize(imageFile, 'eng+kor', {
      logger: m => console.log(m)
    });

    const words: HighlightedWord[] = [];
    
    // 단어별로 처리
    data.words.forEach((word: any) => {
      if (word.confidence > 30 && word.text.trim().length > 0) {
        words.push({
          text: word.text.trim(),
          confidence: word.confidence,
          boundingBox: {
            x: word.bbox.x0,
            y: word.bbox.y0,
            width: word.bbox.x1 - word.bbox.x0,
            height: word.bbox.y1 - word.bbox.y0,
          }
        });
      }
    });

    return words;
  } catch (error) {
    console.error('Highlight detection failed:', error);
    throw new Error('하이라이트 단어 감지에 실패했습니다.');
  }
};

export const detectHighlightedRegions = async (imageFile: File): Promise<HighlightedWord[]> => {
  try {
    // 이미지를 Canvas에 로드
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    return new Promise((resolve, reject) => {
      img.onload = async () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx?.drawImage(img, 0, 0);
        
        // 이미지 데이터 가져오기
        const imageData = ctx?.getImageData(0, 0, canvas.width, canvas.height);
        if (!imageData) {
          reject(new Error('이미지 데이터를 가져올 수 없습니다.'));
          return;
        }
        
        // 하이라이트 영역 감지 (노란색 계열 색상 찾기)
        const highlightedRegions = detectYellowHighlights(imageData);
        
        // 각 하이라이트 영역에 대해 OCR 수행
        const words: HighlightedWord[] = [];
        
        for (const region of highlightedRegions) {
          try {
            const croppedCanvas = document.createElement('canvas');
            const croppedCtx = croppedCanvas.getContext('2d');
            
            croppedCanvas.width = region.width;
            croppedCanvas.height = region.height;
            
            croppedCtx?.drawImage(
              canvas,
              region.x, region.y, region.width, region.height,
              0, 0, region.width, region.height
            );
            
            // Canvas를 Blob으로 변환
            const blob = await new Promise<Blob>((resolve) => {
              croppedCanvas.toBlob((blob) => {
                if (blob) resolve(blob);
              }, 'image/png');
            });
            
            // OCR 수행
            const { data } = await Tesseract.recognize(blob, 'eng+kor');
            
            if (data.text.trim().length > 0) {
              words.push({
                text: data.text.trim(),
                confidence: data.confidence,
                boundingBox: region
              });
            }
          } catch (error) {
            console.warn('Region OCR failed:', error);
          }
        }
        
        resolve(words);
      };
      
      img.onerror = () => reject(new Error('이미지 로드에 실패했습니다.'));
      img.src = URL.createObjectURL(imageFile);
    });
  } catch (error) {
    console.error('Highlight region detection failed:', error);
    throw new Error('하이라이트 영역 감지에 실패했습니다.');
  }
};

const detectYellowHighlights = (imageData: ImageData): Array<{x: number, y: number, width: number, height: number}> => {
  const { data, width, height } = imageData;
  const regions: Array<{x: number, y: number, width: number, height: number}> = [];
  
  // 노란색 계열 색상 감지 (RGB 값 기준)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = (y * width + x) * 4;
      const r = data[index];
      const g = data[index + 1];
      const b = data[index + 2];
      
      // 노란색 계열 색상 감지 (R과 G가 높고 B가 낮은 경우)
      if (r > 200 && g > 200 && b < 100) {
        // 연속된 하이라이트 영역 찾기
        const region = findConnectedRegion(imageData, x, y, width, height);
        if (region.width > 10 && region.height > 5) { // 최소 크기 필터
          regions.push(region);
        }
      }
    }
  }
  
  return regions;
};

const findConnectedRegion = (
  imageData: ImageData, 
  startX: number, 
  startY: number, 
  width: number, 
  height: number
): {x: number, y: number, width: number, height: number} => {
  const { data } = imageData;
  const visited = new Set<string>();
  const stack = [{x: startX, y: startY}];
  let minX = startX, maxX = startX, minY = startY, maxY = startY;
  
  while (stack.length > 0) {
    const {x, y} = stack.pop()!;
    const key = `${x},${y}`;
    
    if (visited.has(key) || x < 0 || x >= width || y < 0 || y >= height) {
      continue;
    }
    
    const index = (y * width + x) * 4;
    const r = data[index];
    const g = data[index + 1];
    const b = data[index + 2];
    
    // 노란색 계열 색상인지 확인
    if (r > 200 && g > 200 && b < 100) {
      visited.add(key);
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
      
      // 4방향 탐색
      stack.push(
        {x: x + 1, y},
        {x: x - 1, y},
        {x, y: y + 1},
        {x, y: y - 1}
      );
    }
  }
  
  return {
    x: minX,
    y: minY,
    width: maxX - minX + 1,
    height: maxY - minY + 1
  };
};
