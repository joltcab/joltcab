import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * TEXT TO SPEECH - Convierte texto a audio usando ElevenLabs
 * Genera audio natural y realista para chatbot, DJ IA, anuncios, etc.
 */

const ELEVENLABS_API_KEY = Deno.env.get("ELEVENLABS_API_KEY");

// ========================================
// 🎙️ VOCES DISPONIBLES DE ELEVENLABS
// ========================================
const VOICES = {
  // Voz multilingüe predeterminada
  default: "JBFqnCBsd6RMkjVDRZzb",
  
  // Voces masculinas
  adam: "pNInz6obpgDQGcFmaJgB",
  josh: "TxGEqnHWrfWFTfGW9XjX",
  antoni: "ErXwobaYiN019PkySvjV",
  arnold: "VR6AewLTigWG4xSOukaG",
  
  // Voces femeninas
  rachel: "21m00Tcm4TlvDq8ikWAM",
  domi: "AZnzlk1XvdvUeBnXmlld",
  bella: "EXAVITQu4vr4xnSDxMaL",
  elli: "MF3mGyEYCl7XYWbV9V6O",
  
  // Voces especiales
  clyde: "2EiwWnXFnvU5JabPnv8n", // Voz robótica
  sam: "yoZ06aMxZJJ28mfd3POQ", // Voz dinámica
  
  // DJ VOICES (energéticas, con personalidad)
  dj_energetic: "pNInz6obpgDQGcFmaJgB", // Adam - energético
  dj_smooth: "TxGEqnHWrfWFTfGW9XjX", // Josh - suave
  dj_hype: "VR6AewLTigWG4xSOukaG", // Arnold - hype
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Verificar usuario autenticado (opcional para algunos usos públicos)
    let user;
    try {
      user = await base44.auth.me();
    } catch (authError) {
      console.log('⚠️ Usuario no autenticado, continuando como público');
    }

    // Parse request body
    let requestBody;
    try {
      requestBody = await req.json();
    } catch (parseError) {
      console.error('❌ Error parsing request:', parseError);
      return Response.json({ 
        error: 'Invalid request body',
        details: 'Request must be valid JSON'
      }, { status: 400 });
    }

    const { text, voice = "default", use_case = "general" } = requestBody;

    // Validaciones
    if (!text || text.trim().length === 0) {
      return Response.json({ 
        error: 'Text is required',
        details: 'The text parameter cannot be empty'
      }, { status: 400 });
    }

    if (!ELEVENLABS_API_KEY) {
      console.error('❌ ELEVENLABS_API_KEY not configured');
      return Response.json({ 
        error: 'ElevenLabs API key not configured',
        details: 'Please set ELEVENLABS_API_KEY in environment variables'
      }, { status: 500 });
    }

    // Seleccionar voice_id basado en el parámetro
    const voice_id = VOICES[voice] || VOICES.default;

    console.log(`🎙️ Generating speech:`);
    console.log(`   Text: "${text.substring(0, 50)}${text.length > 50 ? '...' : ''}"`);
    console.log(`   Voice: ${voice} (${voice_id})`);
    console.log(`   Use case: ${use_case}`);
    console.log(`   API Key: ${ELEVENLABS_API_KEY.substring(0, 10)}...`);

    // ========================================
    // CONFIGURACIÓN DE VOZ SEGÚN EL USO
    // ========================================
    let voiceSettings = {
      stability: 0.5,
      similarity_boost: 0.75,
      style: 0.0,
      use_speaker_boost: true
    };

    // Ajustar settings según el caso de uso
    if (use_case === "dj_announcement") {
      voiceSettings = {
        stability: 0.3, // Más variabilidad (energético)
        similarity_boost: 0.8,
        style: 0.5, // Más expresivo
        use_speaker_boost: true
      };
    } else if (use_case === "system_announcement") {
      voiceSettings = {
        stability: 0.7, // Más estable (profesional)
        similarity_boost: 0.6,
        style: 0.0,
        use_speaker_boost: true
      };
    } else if (use_case === "chatbot") {
      voiceSettings = {
        stability: 0.5,
        similarity_boost: 0.75,
        style: 0.0,
        use_speaker_boost: true
      };
    }

    // Llamar a ElevenLabs API
    const elevenLabsUrl = `https://api.elevenlabs.io/v1/text-to-speech/${voice_id}`;
    
    console.log(`🔗 Calling ElevenLabs API: ${elevenLabsUrl}`);

    const elevenLabsResponse = await fetch(elevenLabsUrl, {
      method: 'POST',
      headers: {
        'Accept': 'audio/mpeg',
        'Content-Type': 'application/json',
        'xi-api-key': ELEVENLABS_API_KEY
      },
      body: JSON.stringify({
        text: text,
        model_id: 'eleven_multilingual_v2',
        voice_settings: voiceSettings
      })
    });

    console.log(`📡 ElevenLabs Response Status: ${elevenLabsResponse.status}`);

    if (!elevenLabsResponse.ok) {
      const errorText = await elevenLabsResponse.text();
      console.error('❌ ElevenLabs API error:', errorText);
      
      // Parsear el error si es JSON
      let errorDetails = errorText;
      try {
        const errorJson = JSON.parse(errorText);
        errorDetails = errorJson.detail?.message || errorJson.message || errorText;
      } catch (e) {
        // Si no es JSON, usar el texto tal cual
      }

      return Response.json({ 
        error: 'Failed to generate speech',
        details: errorDetails,
        status: elevenLabsResponse.status,
        voice_id: voice_id,
        api_key_preview: `${ELEVENLABS_API_KEY.substring(0, 10)}...`
      }, { status: elevenLabsResponse.status });
    }

    // Obtener el audio como ArrayBuffer
    const audioBuffer = await elevenLabsResponse.arrayBuffer();
    console.log(`✅ Audio generated: ${audioBuffer.byteLength} bytes`);
    
    // Subir el audio a storage (R2)
    const audioBlob = new Blob([audioBuffer], { type: 'audio/mpeg' });
    const fileName = `tts-${use_case}-${Date.now()}-${Math.random().toString(36).substring(7)}.mp3`;
    
    console.log(`📤 Uploading to R2: ${fileName}`);

    // Convertir Blob a File para subirlo
    const audioFile = new File([audioBlob], fileName, { type: 'audio/mpeg' });
    
    const uploadResult = await base44.integrations.Core.UploadFile({
      file: audioFile
    });

    console.log('✅ Audio uploaded successfully:', uploadResult.file_url);

    return Response.json({
      success: true,
      audio_url: uploadResult.file_url,
      duration_estimate: Math.ceil(text.length / 15), // Aproximadamente 15 caracteres por segundo
      voice_id: voice_id,
      voice_name: voice,
      use_case: use_case,
      text_length: text.length,
      file_size_bytes: audioBuffer.byteLength,
      user_email: user?.email || "anonymous"
    });

  } catch (error) {
    console.error('❌ Text-to-speech fatal error:', error);
    console.error('Stack trace:', error.stack);
    return Response.json({ 
      error: error.message || 'Failed to generate speech',
      details: error.stack,
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
});