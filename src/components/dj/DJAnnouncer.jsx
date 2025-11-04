import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Radio, Volume2, VolumeX, Loader2, Sparkles, Music, Mic } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * 🎙️ DJ ANNOUNCER COMPONENT
 * 
 * Sistema de anuncios con voz de IA
 * - Anuncios automáticos del DJ
 * - Selección de voces
 * - Reproducción de audio
 * - Visualización de ondas de audio
 */
export default function DJAnnouncer() {
  const [announcement, setAnnouncement] = useState("");
  const [selectedVoice, setSelectedVoice] = useState("dj_energetic");
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [history, setHistory] = useState([]);
  const audioRef = useRef(null);

  // Voces disponibles para DJ
  const djVoices = [
    { id: "dj_energetic", name: "DJ Energético 🔥", description: "Voz energética y entusiasta" },
    { id: "dj_smooth", name: "DJ Smooth 😎", description: "Voz suave y relajada" },
    { id: "dj_hype", name: "DJ Hype 🚀", description: "Voz intensa y motivadora" },
    { id: "rachel", name: "Rachel 🎵", description: "Voz femenina clara" },
    { id: "adam", name: "Adam 🎤", description: "Voz masculina versátil" },
  ];

  // Ejemplos de anuncios
  const announcementTemplates = [
    "¡Atención pasajeros! El viaje acaba de comenzar. ¡Disfruta el trayecto! 🚖✨",
    "¡Hey! Tu conductor está a solo 2 minutos de distancia. Prepárate para partir 🎯",
    "¡Felicidades! Has completado tu viaje #50 con JoltCab. ¡Eres increíble! 🎉",
    "¡Bienvenido a JoltCab! Donde tú decides el precio y nosotros te llevamos. 💚",
    "¡Atención drivers! Hay alta demanda en el centro. ¡Es tu momento de brillar! ⭐",
    "¡Nueva promoción! Usa el código JOLT20 y obtén 20% de descuento en tu próximo viaje 🎁",
  ];

  const handleGenerate = async () => {
    if (!announcement.trim()) {
      alert("Por favor escribe un anuncio");
      return;
    }

    setLoading(true);

    try {
      const { data } = await base44.functions.invoke('textToSpeech', {
        text: announcement,
        voice: selectedVoice,
        use_case: "dj_announcement"
      });

      if (data?.success && data?.audio_url) {
        setAudioUrl(data.audio_url);
        
        // Agregar al historial
        const newEntry = {
          id: Date.now(),
          text: announcement,
          voice: selectedVoice,
          audio_url: data.audio_url,
          timestamp: new Date().toLocaleString()
        };
        setHistory([newEntry, ...history.slice(0, 4)]);

        // Reproducir automáticamente
        setTimeout(() => playAudio(data.audio_url), 500);
      } else {
        alert("Error al generar audio");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("Error al generar audio");
    } finally {
      setLoading(false);
    }
  };

  const playAudio = (url) => {
    if (audioRef.current) {
      audioRef.current.pause();
    }

    const audio = new Audio(url);
    audioRef.current = audio;
    setPlaying(true);

    audio.play().catch(err => {
      console.error('Audio playback error:', err);
      setPlaying(false);
    });

    audio.onended = () => {
      setPlaying(false);
      audioRef.current = null;
    };

    audio.onerror = () => {
      console.error('Audio loading error');
      setPlaying(false);
      audioRef.current = null;
    };
  };

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setPlaying(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-3 mb-2">
          <Radio className="w-8 h-8" />
          <h2 className="text-3xl font-bold">DJ IA Announcer</h2>
        </div>
        <p className="text-white/90">Crea anuncios profesionales con voz de IA</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Generator */}
        <Card>
          <CardContent className="p-6 space-y-4">
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-2 block">
                📝 Mensaje del Anuncio
              </label>
              <Textarea
                placeholder="Escribe tu anuncio aquí..."
                value={announcement}
                onChange={(e) => setAnnouncement(e.target.value)}
                className="min-h-32 text-base"
              />
              
              {/* Quick Templates */}
              <div className="mt-3">
                <p className="text-xs text-gray-600 mb-2">Plantillas rápidas:</p>
                <div className="flex flex-wrap gap-2">
                  {announcementTemplates.slice(0, 3).map((template, idx) => (
                    <button
                      key={idx}
                      onClick={() => setAnnouncement(template)}
                      className="text-xs px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors"
                    >
                      Plantilla {idx + 1}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 mb-2 block">
                🎤 Voz del DJ
              </label>
              <Select value={selectedVoice} onValueChange={setSelectedVoice}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {djVoices.map((voice) => (
                    <SelectItem key={voice.id} value={voice.id}>
                      <div>
                        <p className="font-semibold">{voice.name}</p>
                        <p className="text-xs text-gray-500">{voice.description}</p>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-3">
              <Button
                onClick={handleGenerate}
                disabled={loading || !announcement.trim()}
                className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Generando...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    Generar Audio
                  </>
                )}
              </Button>

              {audioUrl && (
                <Button
                  onClick={() => (playing ? stopAudio() : playAudio(audioUrl))}
                  variant="outline"
                  className="w-16"
                >
                  {playing ? (
                    <VolumeX className="w-5 h-5 text-red-600" />
                  ) : (
                    <Volume2 className="w-5 h-5 text-green-600" />
                  )}
                </Button>
              )}
            </div>

            {/* Audio Visualizer */}
            <AnimatePresence>
              {playing && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-gradient-to-r from-purple-100 to-pink-100 rounded-xl p-4 flex items-center justify-center gap-1"
                >
                  {[...Array(20)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="w-1 bg-purple-600 rounded-full"
                      animate={{
                        height: [10, Math.random() * 40 + 20, 10],
                      }}
                      transition={{
                        duration: 0.5,
                        repeat: Infinity,
                        delay: i * 0.05,
                      }}
                    />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>

        {/* History */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Music className="w-5 h-5 text-purple-600" />
              <h3 className="text-lg font-bold">Historial Reciente</h3>
            </div>

            <div className="space-y-3">
              {history.length === 0 ? (
                <div className="text-center py-8">
                  <Mic className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-sm text-gray-500">
                    Aún no has generado anuncios
                  </p>
                </div>
              ) : (
                history.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <p className="text-sm text-gray-800 mb-2 line-clamp-2">
                      {item.text}
                    </p>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span className="capitalize">{item.voice.replace('_', ' ')}</span>
                      <button
                        onClick={() => playAudio(item.audio_url)}
                        className="text-purple-600 hover:text-purple-700 flex items-center gap-1"
                      >
                        <Volume2 className="w-3 h-3" />
                        Reproducir
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Templates Completas */}
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-bold mb-4">📋 Plantillas de Anuncios</h3>
          <div className="grid md:grid-cols-2 gap-3">
            {announcementTemplates.map((template, idx) => (
              <button
                key={idx}
                onClick={() => setAnnouncement(template)}
                className="text-left p-3 bg-gradient-to-r from-purple-50 to-pink-50 hover:from-purple-100 hover:to-pink-100 rounded-lg transition-colors border border-purple-200"
              >
                <p className="text-sm text-gray-800">{template}</p>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}