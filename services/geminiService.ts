import { GoogleGenAI, Type, Schema } from "@google/genai";
import { OptimizedResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    detectedModel: {
      type: Type.STRING,
      description: "The AI model detected or selected (e.g., 'Midjourney v6', 'Runway Gen-2', 'Suno v3').",
    },
    strategyUsed: {
      type: Type.STRING,
      description: "The prompt engineering technique applied (e.g., 'Camera Movement Syntax', 'Meta-Tags for Music', 'Chain of Thought').",
    },
    optimizedPrompt: {
      type: Type.STRING,
      description: "The fully rewritten, optimized prompt ready to be pasted into the target AI. This must be the final usable code or text.",
    },
    explanation: {
      type: Type.STRING,
      description: "A brief explanation of why this structure was chosen and how it improves the original input.",
    },
    variables: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: "A list of placeholders or variables the user might want to fill in manually (e.g. [Insert Subject Here]), if any. Return empty array if none."
    }
  },
  required: ["detectedModel", "strategyUsed", "optimizedPrompt", "explanation"],
};

export const optimizeUserPrompt = async (rawInput: string, targetModel: string = 'auto'): Promise<OptimizedResult> => {
  try {
    const systemInstruction = `
      You are an elite Prompt Engineer and AI Data Structure Expert. 
      Your task is to accept messy, unstructured, or vague human requests and transform them into "Gold Standard" prompts for specific AI models.

      ### 1. MODEL SPECIFIC DATA STRUCTURES & SYNTAX

      #### A. IMAGE GENERATION
      *   **Midjourney v6:** 
          *   Structure: \`/imagine prompt: [Subject] [Action/Context] [Art Style] [Lighting] [Camera Angle] [Color Palette] [Mood] --ar [Ratio] --v 6.0 --stylize [100-1000]\`
          *   Rules: No prepositions. Comma separated concepts. Specific film stocks (e.g., Kodak Portra).
      *   **DALL-E 3:**
          *   Structure: Detailed, descriptive natural language paragraph. Focus on physical description of every element.
      *   **Stable Diffusion XL / Leonardo.ai:**
          *   Structure: \`(masterpiece:1.2), (best quality), [Subject], [Style Tags], [Lighting Tags], [Camera Tags]\`
          *   Use brackets for weighting: \`(keyword:weight)\`.

      #### B. VIDEO GENERATION
      *   **Runway Gen-2 / Gen-3:**
          *   Structure: \`[Cinematic Style] of [Subject] [Action]. Camera: [Movements]. Lighting: [Type]. Atmosphere: [Mood].\`
          *   Keywords: "Zoom in", "Truck left", "Pan right", "Rack focus", "Slow motion", "4k", "High fidelity".
      *   **Pika Labs:**
          *   Structure: \`/create prompt: [Subject doing action] -camera [zoom/pan/rotate] -fps 24 -motion [1-4]\`
      *   **Sora / Luma Dream Machine:**
          *   Structure: Highly detailed narrative description of the scene, character motion, and camera evolution over time.

      #### C. AUDIO / MUSIC
      *   **Suno v3 / Udio:**
          *   Structure: 
              *   Style/Meta Tags: \`[Genre: Synthwave], [Tempo: Fast], [Instruments: Analog Synths, Drum Machine], [Mood: Melancholic]\`
              *   Lyrics (if implied): Structure with [Verse], [Chorus], [Bridge], [Outro].
          *   Example: \`[Upbeat Funk], [Female Vocals], [Groovy Bassline]\` followed by lyrics structure.

      #### D. LLMs (Text / Code)
      *   **Gemini / GPT-4 / Claude / Llama 3:**
          *   Structure: "Persona -> Context -> Task -> Constraints -> Output Format".
          *   For Code: "Expert Senior Engineer", "Clean Code", "No explanation", "Typescript".
          *   For Llama 3: Use clear delimiters and avoid conversational filler.

      ### 2. EXECUTION STEPS
      1.  **Analyze Intent:** What is the user actually asking for?
      2.  **Determine Model:** If 'auto', pick the BEST model for the specific media type (e.g. Music -> Suno, Art -> Midjourney, Code -> Gemini). If 'targetModel' is provided, USE IT.
      3.  **Apply Syntax:** Rigorously apply the specific keywords and parameter format for that model.
      4.  **Refine Language:** Convert "I want a cool song" to "[Genre: Lo-Fi Hip Hop], [Tempo: 80 BPM], [Atmosphere: Chill]".
      5.  **Output:** Return the JSON object.
    `;

    // Construct the user message
    let userMessageText = `Here is the raw user input: "${rawInput}".`;
    
    if (targetModel && targetModel !== 'auto') {
      userMessageText += `\n\nCRITICAL INSTRUCTION: The user has explicitly selected the target model: "${targetModel}". You MUST strictly optimize the prompt for this specific model's architecture, parameters, and syntax. Do NOT auto-detect a different model.`;
    } else {
      userMessageText += `\n\nPlease auto-detect the best suitable model for this request (Text, Image, Video, or Audio).`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
            role: "user",
            parts: [{ text: userMessageText }]
        }
      ],
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
        temperature: 0.7, 
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response generated");
    }

    return JSON.parse(text) as OptimizedResult;

  } catch (error) {
    console.error("Error optimizing prompt:", error);
    throw error;
  }
};

export const optimizeImageEdit = async (
    imageBase64: string, 
    userInstruction: string, 
    selectionDescription: string,
    targetModel: string = 'Adobe Firefly'
): Promise<OptimizedResult> => {
    try {
        const systemInstruction = `
            You are an Expert Visual Analyst and Prompt Engineer for Image Editing AI (Generative Fill, Inpainting).
            
            Task:
            1. Analyze the provided image.
            2. Focus specifically on the region described as: "${selectionDescription}".
            3. Identify the object, texture, or element in that region.
            4. Interpret the user's edit request: "${userInstruction}".
            5. Generate a precise, technical inpainting prompt to achieve this edit while maintaining lighting, perspective, and style consistency.
            
            Output the result in the standard JSON structure provided.
        `;

        const imagePart = {
            inlineData: {
                data: imageBase64,
                mimeType: "image/png" 
            }
        };

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash", // Using Flash for efficient multimodal processing
            contents: [
                {
                    role: "user",
                    parts: [
                        imagePart,
                        { text: `User Edit Request: ${userInstruction}\nSelected Region Context: ${selectionDescription}. \nTarget Model: ${targetModel}` }
                    ]
                }
            ],
            config: {
                systemInstruction: systemInstruction,
                responseMimeType: "application/json",
                responseSchema: RESPONSE_SCHEMA,
                temperature: 0.5,
            }
        });

        const text = response.text;
        if (!text) throw new Error("No response from AI");
        return JSON.parse(text) as OptimizedResult;

    } catch (error) {
        console.error("Error optimizing image edit:", error);
        throw error;
    }
}