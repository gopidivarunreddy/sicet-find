import { extractSicetRollFromText } from '../utils/privacyMask';

export interface IdCardScanResult {
  rollNumber: string | null;
  studentName: string | null;
  department: string | null;
  source: 'gemini-vision' | 'local-fallback';
  message: string;
}

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;

export function hasGeminiKey(): boolean {
  return Boolean(GEMINI_API_KEY && GEMINI_API_KEY.trim().length > 10);
}

/**
 * Scans an uploaded College ID Card image using Gemini Vision when online and VITE_GEMINI_API_KEY is configured.
 * Gracefully falls back to instant manual entry + filename/text heuristics when offline or without an API key.
 */
export async function scanSicetIdCard(
  photoDataUrl: string,
  isOnline: boolean,
  hintText = ''
): Promise<IdCardScanResult> {
  if (!isOnline) {
    const inferred = extractSicetRollFromText(hintText);
    return {
      rollNumber: inferred,
      studentName: null,
      department: null,
      source: 'local-fallback',
      message: 'Offline jammer mode active — enter the SICET Roll Number manually below.'
    };
  }

  if (!hasGeminiKey()) {
    const inferred = extractSicetRollFromText(hintText);
    return {
      rollNumber: inferred,
      studentName: null,
      department: null,
      source: 'local-fallback',
      message:
        'VITE_GEMINI_API_KEY not configured — privacy blur is active; please enter or confirm the Roll Number manually.'
    };
  }

  try {
    const base64Parts = photoDataUrl.split(',');
    const mimeMatch = base64Parts[0]?.match(/data:(.*?);base64/);
    const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    const base64Data = base64Parts[1];

    if (!base64Data) {
      throw new Error('Invalid image encoding');
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
      GEMINI_API_KEY!.trim()
    )}`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: 'Analyze this Sri Indu College of Engineering & Technology (SICET) ID card image. Return strictly a JSON object with keys: rollNumber (string or null, e.g. 23E41A05A2), studentName (string or null), department (string or null, e.g. CSE, IT, ECE). Do not include phone number or home address.'
              },
              {
                inlineData: {
                  mimeType,
                  data: base64Data
                }
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: 'application/json'
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Gemini API responded with status ${response.status}`);
    }

    const data = await response.json();
    const rawText: string = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}';
    const parsed = JSON.parse(rawText);

    return {
      rollNumber: typeof parsed.rollNumber === 'string' ? parsed.rollNumber.toUpperCase().trim() : null,
      studentName: typeof parsed.studentName === 'string' ? parsed.studentName.trim() : null,
      department: typeof parsed.department === 'string' ? parsed.department.trim() : null,
      source: 'gemini-vision',
      message: parsed.rollNumber
        ? `Gemini Vision extracted Roll No: ${parsed.rollNumber}. Sensitive details auto-blurred.`
        : 'Scanned ID card — please confirm Roll Number manually.'
    };
  } catch (err) {
    console.warn('Gemini ID scan fallback:', err);
    return {
      rollNumber: extractSicetRollFromText(hintText),
      studentName: null,
      department: null,
      source: 'local-fallback',
      message: 'Could not reach Gemini Vision — please enter the Roll Number manually.'
    };
  }
}
