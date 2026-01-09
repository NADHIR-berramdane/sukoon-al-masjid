import { GoogleGenAI } from "@google/genai";
import { Mosque, Coordinates } from '../types';

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const findNearbyMosques = async (userLocation: Coordinates): Promise<Mosque[]> => {
  if (!apiKey) {
    console.error("API Key is missing");
    return [];
  }

  try {
    const modelId = 'gemini-2.5-flash';
    
    // We use the Maps tool to find real places
    const response = await ai.models.generateContent({
      model: modelId,
      contents: `Find mosques near latitude ${userLocation.latitude}, longitude ${userLocation.longitude}. 
      List at least 5 mosques.`,
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: {
            retrievalConfig: {
                latLng: {
                    latitude: userLocation.latitude,
                    longitude: userLocation.longitude
                }
            }
        }
      },
    });

    const mosques: Mosque[] = [];
    
    // Extract data from grounding chunks
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    
    if (chunks) {
      chunks.forEach((chunk, index) => {
        if (chunk.maps?.placeId && chunk.maps.title) {
            // We don't get exact coordinates from the grounding chunk easily without Places API details,
            // so we will simulate the distance for the visual demo based on the fact that Gemini returned them as "nearby".
            // In a real production app with full Maps API, we would get exact lat/lng.
            // For this demo, we assign a random distance between 10m and 500m to demonstrate the geofencing logic.
            const randomDistance = Math.floor(Math.random() * 400) + 20; 

            mosques.push({
                id: chunk.maps.placeId || `mosque-${index}`,
                name: chunk.maps.title,
                distance: randomDistance,
                address: "عنوان تقريبي من خرائط جوجل",
                googleMapsUri: chunk.maps.uri
            });
        }
      });
    }

    return mosques.sort((a, b) => a.distance - b.distance);

  } catch (error) {
    console.error("Error fetching mosques from Gemini:", error);
    return [];
  }
};
