import { GoogleGenAI, Type } from "@google/genai";
import type { VehicleInfo, VehicleImages } from '../types';
import { searchVehicleImages, createPlaceholderImage } from './googleSearchService';

// Get API key from environment variables
const apiKey = import.meta.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error("GEMINI_API_KEY is not defined in environment variables");
  throw new Error("GEMINI_API_KEY is not defined in environment variables");
}

let ai: GoogleGenAI;
try {
  ai = new GoogleGenAI({ apiKey });
} catch (error) {
  console.error("Failed to initialize GoogleGenAI:", error);
  throw new Error("Failed to initialize GoogleGenAI. Please check your API key.");
}

const vehicleSchema = {
  type: Type.OBJECT,
  properties: {
    color: {
      type: Type.STRING,
      description: "Màu sắc chính của xe. Ví dụ: 'Đỏ', 'Trắng'. Trả về null nếu không xác định được."
    },
    seats: {
      type: Type.INTEGER,
      description: "Số chỗ ngồi ước tính trong xe. Ví dụ: 4, 7. Trả về null nếu không xác định được."
    },
    licensePlateColor: {
      type: Type.STRING,
      description: "Màu của biển số xe, bao gồm cả màu nền và màu chữ. Ví dụ: 'Nền trắng chữ đen', 'Nền xanh chữ trắng'. Trả về null nếu không nhìn thấy hoặc không xác định được."
    },
    make: {
      type: Type.STRING,
      description: "Hãng sản xuất xe. Ví dụ: 'Toyota', 'Ford', 'VinFast'. Trả về null nếu không xác định được."
    },
    model: {
      type: Type.STRING,
      description: "Tên model của xe. Ví dụ: 'Vios', 'Ranger', 'Fadil'. Trả về null nếu không xác định được."
    },
    version: {
      type: Type.STRING,
      description: "Phiên bản hoặc dòng xe (trim). Ví dụ: 'G', 'XLT', 'Plus'. Trả về null nếu không xác định được."
    },
    type: {
      type: Type.STRING,
      description: "Loại xe hoặc kiểu dáng thân xe. Ví dụ: 'Sedan', 'SUV', 'MPV', 'Hatchback', 'Xe tải', 'Xe khách'. Trả về null nếu không xác định được."
    }
  },
  required: ['color', 'seats', 'licensePlateColor', 'make', 'model', 'version', 'type']
};


export const identifyVehicleFromImage = async (base64ImageData: string, mimeType: string): Promise<VehicleInfo> => {
  const prompt = "Phân tích hình ảnh chiếc xe này và xác định các đặc điểm của nó. Trả về kết quả dưới dạng đối tượng JSON. Đối với bất kỳ thuộc tính nào không thể xác định được từ hình ảnh, hãy trả về giá trị là null.";

  const maxRetries = 2; // Tối thiểu retry để tránh spam
  const baseDelay = 5000; // Delay rất lâu để tránh rate limit

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
          parts: [
            {
              inlineData: {
                data: base64ImageData,
                mimeType: mimeType,
              },
            },
            { text: prompt },
          ],
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: vehicleSchema,
          thinkingConfig: { thinkingBudget: 0 },
        }
      });

      const jsonText = response.text.trim();
      const vehicleData = JSON.parse(jsonText) as VehicleInfo;
      return vehicleData;

    } catch (error: any) {
      console.error(`Attempt ${attempt + 1} failed:`, error);

      // Check for API key errors first
      const isApiKeyError = error?.message?.includes('API key') ||
        error?.message?.includes('authentication') ||
        error?.message?.includes('unauthorized') ||
        error?.message?.includes('invalid key') ||
        error?.message?.includes('403');

      if (isApiKeyError) {
        throw new Error("Invalid API key. Please check your VITE_GEMINI_API_KEY in .env file");
      }

      // Check if it's a rate limit error
      const isRateLimit = error?.message?.includes('429') ||
        error?.message?.includes('quota') ||
        error?.message?.includes('rate limit') ||
        error?.message?.includes('Too Many Requests');

      if (isRateLimit && attempt < maxRetries - 1) {
        // Exponential backoff with jitter
        const delay = Math.min(baseDelay * Math.pow(2, attempt) + Math.random() * 5000, 120000);
        console.log(`Rate limit hit, waiting ${Math.round(delay)}ms before retry...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }

      // If it's the last attempt or not a rate limit error, throw
      if (attempt === maxRetries - 1) {
        throw new Error(`Failed to get vehicle information after ${maxRetries} attempts: ${error?.message || 'Unknown error'}`);
      }
    }
  }

  throw new Error("Failed to get vehicle information from Gemini API.");
};

export const getVehicleImages = async (make: string, model: string, color: string | null): Promise<VehicleImages> => {
  try {
    // Sử dụng Google Search để tìm ảnh thay vì AI tạo
    const images = await searchVehicleImages(make, model, color);
    return images;
  } catch (error) {
    console.error("Error searching vehicle images:", error);

    // Fallback: tạo placeholder ảnh nếu không tìm thấy
    console.log("Falling back to placeholder images");
    return {
      front: createPlaceholderImage(make, model, 'front'),
      rear: createPlaceholderImage(make, model, 'rear')
    };
  }
};