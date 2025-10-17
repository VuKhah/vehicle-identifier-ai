import type { VehicleImages } from '../types';

// Google Custom Search API configuration
const GOOGLE_API_KEY = import.meta.env.VITE_GOOGLE_API_KEY || process.env.GOOGLE_API_KEY;
const GOOGLE_SEARCH_ENGINE_ID = import.meta.env.VITE_GOOGLE_SEARCH_ENGINE_ID || process.env.GOOGLE_SEARCH_ENGINE_ID;

if (!GOOGLE_API_KEY || !GOOGLE_SEARCH_ENGINE_ID) {
    console.warn("Google Search API keys not found. Image search will be disabled.");
}

interface GoogleSearchResult {
    items?: Array<{
        title: string;
        link: string;
        image: {
            contextLink: string;
            thumbnailLink: string;
        };
    }>;
}

export const searchVehicleImages = async (make: string, model: string, color: string | null): Promise<VehicleImages> => {
    if (!GOOGLE_API_KEY || !GOOGLE_SEARCH_ENGINE_ID) {
        throw new Error('Google Search API không được cấu hình. Vui lòng thêm GOOGLE_API_KEY và GOOGLE_SEARCH_ENGINE_ID vào file .env');
    }

    const colorText = color ? `${color} ` : '';

    // Tạo search queries cho front và rear view
    const frontQuery = `${colorText}${make} ${model} front view car`;
    const rearQuery = `${colorText}${make} ${model} rear view car`;

    try {
        // Tìm kiếm ảnh phía trước
        const frontImageUrl = await searchImage(frontQuery);

        // Tìm kiếm ảnh phía sau
        const rearImageUrl = await searchImage(rearQuery);

        return {
            front: frontImageUrl,
            rear: rearImageUrl
        };
    } catch (error) {
        console.error("Error searching vehicle images:", error);
        throw new Error("Không thể tìm kiếm hình ảnh xe trên Google.");
    }
};

const searchImage = async (query: string): Promise<string> => {
    const searchUrl = `https://www.googleapis.com/customsearch/v1?key=${GOOGLE_API_KEY}&cx=${GOOGLE_SEARCH_ENGINE_ID}&q=${encodeURIComponent(query)}&searchType=image&num=5&safe=medium`;

    try {
        const response = await fetch(searchUrl);

        if (!response.ok) {
            throw new Error(`Google Search API error: ${response.status} ${response.statusText}`);
        }

        const data: GoogleSearchResult = await response.json();

        if (!data.items || data.items.length === 0) {
            throw new Error(`Không tìm thấy ảnh cho: ${query}`);
        }

        // Lấy ảnh đầu tiên từ kết quả tìm kiếm
        const firstResult = data.items[0];
        return firstResult.image.contextLink || firstResult.link;

    } catch (error) {
        console.error(`Error searching for image: ${query}`, error);
        throw error;
    }
};

// Fallback function để tạo placeholder ảnh nếu không tìm thấy
export const createPlaceholderImage = (make: string, model: string, view: 'front' | 'rear'): string => {
    const color = view === 'front' ? 'blue' : 'green';
    const viewText = view === 'front' ? 'Phía trước' : 'Phía sau';

    // Tạo SVG placeholder
    const svg = `
    <svg width="400" height="225" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="#f3f4f6"/>
      <rect x="50" y="50" width="300" height="125" fill="#${color}20" stroke="#${color}" stroke-width="2" rx="10"/>
      <text x="200" y="100" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" fill="#374151">
        ${make} ${model}
      </text>
      <text x="200" y="125" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" fill="#6b7280">
        ${viewText} - Không tìm thấy ảnh
      </text>
      <text x="200" y="145" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" fill="#9ca3af">
        Hình ảnh từ Google Search
      </text>
    </svg>
  `;

    return `data:image/svg+xml;base64,${btoa(svg)}`;
};
