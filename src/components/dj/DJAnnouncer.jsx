import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Radio, Volume2, VolumeX, Loader2, Sparkles, Music, Mic, Zap, Trophy, Megaphone, Cloud, Tag, Clock, Save, Trash2, Play, Copy } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * 🎙️ DJ ANNOUNCER COMPONENT - PROFESSIONAL VERSION
 * 
 * Sistema profesional de locución con IA:
 * - Anuncios completos (long-form)
 * - Jingles cortos y pegajosos
 * - Swipers (transiciones rápidas)
 * - Categorías: Sport, Promos, Traffic, Weather
 * - Biblioteca de anuncios guardados
 */
export default function DJAnnouncer() {
  const [announcement, setAnnouncement] = useState("");
  const [announcementTitle, setAnnouncementTitle] = useState("");
  const [selectedVoice, setSelectedVoice] = useState("dj_energetic");
  const [selectedCategory, setSelectedCategory] = useState("general");
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [savedAnnouncements, setSavedAnnouncements] = useState([]);
  const [activeTab, setActiveTab] = useState("announcements");
  const audioRef = useRef(null);

  // Voces disponibles para DJ
  const djVoices = [
    { id: "dj_energetic", name: "DJ Energético 🔥", description: "Voz energética y entusiasta", style: "high_energy" },
    { id: "dj_smooth", name: "DJ Smooth 😎", description: "Voz suave y relajada", style: "smooth" },
    { id: "dj_hype", name: "DJ Hype 🚀", description: "Voz intensa y motivadora", style: "hype" },
    { id: "rachel", name: "Rachel 🎵", description: "Voz femenina clara", style: "professional" },
    { id: "adam", name: "Adam 🎤", description: "Voz masculina versátil", style: "versatile" },
    { id: "clyde", name: "Robot 🤖", description: "Voz robótica futurista", style: "robotic" },
  ];

  // Categorías de contenido
  const categories = [
    { id: "general", name: "General", icon: Mic, color: "bg-blue-500" },
    { id: "sport", name: "Sport", icon: Trophy, color: "bg-green-500" },
    { id: "promo", name: "Promos", icon: Tag, color: "bg-purple-500" },
    { id: "traffic", name: "Tráfico", icon: Cloud, color: "bg-orange-500" },
    { id: "weather", name: "Clima", icon: Cloud, color: "bg-cyan-500" },
    { id: "news", name: "Noticias", icon: Megaphone, color: "bg-red-500" },
  ];

  // 🎯 PLANTILLAS POR TIPO Y CATEGORÍA
  const templates = {
    announcements: {
      general: [
        "¡Atención pasajeros de SubeUp! Recuerda que con nosotros TÚ decides el precio. ¡Negocia y ahorra! 💚",
        "¡Bienvenidos a SubeUp, la revolución del transporte! Donde el precio justo es para todos. 🚖✨",
        "¿Cansado de precios abusivos? Con SubeUp propones TU precio y los conductores responden. ¡Es así de simple!",
      ],
      sport: [
        "¡GOL GOL GOL! ¡Y SubeUp te lleva al estadio! Reserva tu viaje y negocia el mejor precio. ⚽🔥",
        "¡Aficionados! No te pierdas el partido. SubeUp te lleva y te trae. ¡Propón tu precio ahora! 🏆",
        "¡El partido está por comenzar! Usa SubeUp y negocia tu tarifa para llegar a tiempo. 🎯",
      ],
      promo: [
        "¡MEGA PROMO! Usa el código JOLT20 y obtén 20% de descuento en tu próximo viaje. ¡Válido hoy! 🎁",
        "¡Oferta exclusiva! Invita amigos y ambos ganan $50 en créditos. ¡Empieza a referir YA! 💰",
        "¡BLACK FRIDAY EN JOLTCAB! Todos los viajes con 30% de descuento. ¡No lo dejes pasar! 🛍️",
      ],
      traffic: [
        "⚠️ Atención conductores: Tráfico pesado en la autopista norte. Considera rutas alternas. 🚗",
        "🚧 Reportan congestión en el centro. Tiempo estimado de retraso: 20 minutos. Planifica tu ruta.",
        "✅ Buenas noticias: Tráfico fluido en todas las vías principales. ¡Viaja tranquilo! 🛣️",
      ],
      weather: [
        "☀️ El clima está perfecto hoy. Temperatura de 24°C y cielo despejado. ¡Día ideal para viajar!",
        "🌧️ Se pronostican lluvias esta tarde. Recuerda llevar paraguas y manejar con precaución.",
        "❄️ Temperaturas bajas esta noche. Abrígate bien y viaja seguro con SubeUp.",
      ],
      news: [
        "📰 SubeUp alcanza 100,000 viajes completados este mes. ¡Gracias por confiar en nosotros!",
        "🎉 Nueva ciudad disponible: SubeUp llega a Miami. ¡Descarga la app y viaja ya!",
        "🏅 SubeUp gana premio a Mejor App de Transporte 2024. ¡Seguimos mejorando para ti!",
      ],
    },
    jingles: {
      general: [
        "SubeUp, tu precio, tu viaje, tu decisión. ¡SubeUp!",
        "Negocia, ahorra, viaja. SubeUp, la forma inteligente de moverte.",
        "SubeUp: Donde tú mandas. Tu precio, tu elección.",
      ],
      sport: [
        "¡A la cancha con SubeUp! Tu equipo, tu pasión, tu precio.",
        "SubeUp te lleva al partido. ¡Gol de ahorro garantizado!",
        "Fanático del deporte, fanático de SubeUp. ¡Vamos juntos!",
      ],
      promo: [
        "¡SubeUp tiene promos! Descuentos que te van a encantar.",
        "Más viajes, menos gastos. Promos SubeUp todos los días.",
        "¿Quieres ahorrar? SubeUp tiene el código perfecto para ti.",
      ],
    },
    swipers: {
      general: [
        "SubeUp: Tu precio, tu viaje.",
        "Negocia y ahorra con SubeUp.",
        "SubeUp, la app que escucha.",
        "Tu decides, SubeUp conecta.",
        "Viaja inteligente, viaja SubeUp.",
      ],
      sport: [
        "¡Al estadio con SubeUp!",
        "SubeUp, pasión por el deporte.",
        "Tu equipo, tu viaje, SubeUp.",
      ],
      promo: [
        "¡Promos SubeUp hoy!",
        "Descuentos que molan.",
        "Ahorra más con SubeUp.",
      ],
    },
  };

  // Cargar anuncios guardados
  useEffect(() => {
    loadSavedAnnouncements();
  }, []);

  const loadSavedAnnouncements = () => {
    const saved = localStorage.getItem('dj_saved_announcements');
    if (saved) {
      setSavedAnnouncements(JSON.parse(saved));
    }
  };

  const saveAnnouncement = (audioData) => {
    const newAnnouncement = {
      id: Date.now(),
      title: announcementTitle || "Sin título",
      text: announcement,
      voice: selectedVoice,
      category: selectedCategory,
      type: activeTab,
      audio_url: audioData.audio_url,
      timestamp: new Date().toISOString(),
    };

    const updated = [newAnnouncement, ...savedAnnouncements.slice(0, 19)]; // Mantener últimos 20
    setSavedAnnouncements(updated);
    localStorage.setItem('dj_saved_announcements', JSON.stringify(updated));
  };

  const deleteSavedAnnouncement = (id) => {
    const updated = savedAnnouncements.filter(a => a.id !== id);
    setSavedAnnouncements(updated);
    localStorage.setItem('dj_saved_announcements', JSON.stringify(updated));
  };

  const handleGenerate = async () => {
    if (!announcement.trim()) {
      alert("Por favor escribe el contenido del anuncio");
      return;
    }

    setLoading(true);

    try {
      const useCase = activeTab === "swipers" ? "dj_announcement" : 
                      activeTab === "jingles" ? "dj_announcement" : 
                      "dj_announcement";

      const { data } = await base44.functions.invoke('textToSpeech', {
        text: announcement,
        voice: selectedVoice,
        use_case: useCase
      });

      if (data?.success && data?.audio_url) {
        setAudioUrl(data.audio_url);
        
        // Guardar automáticamente
        saveAnnouncement(data);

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

  const applyTemplate = (template) => {
    setAnnouncement(template);
  };

  const CategoryIcon = categories.find(c => c.id === selectedCategory)?.icon || Mic;

  return (
    <div className="space-y-6">
      {/* Header Moderno */}
      <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-orange-600 rounded-2xl p-8 text-white">
        <div className="flex items-center gap-4 mb-3">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
            <Radio className="w-9 h-9" />
          </div>
          <div>
            <h2 className="text-4xl font-bold">DJ IA Studio Pro</h2>
            <p className="text-white/90 text-lg">Sistema profesional de locución automática</p>
          </div>
        </div>
        <div className="flex gap-3 mt-4">
          <Badge className="bg-white/20 text-white text-sm px-3 py-1">
            <Sparkles className="w-4 h-4 mr-1" />
            11+ Voces IA
          </Badge>
          <Badge className="bg-white/20 text-white text-sm px-3 py-1">
            <Music className="w-4 h-4 mr-1" />
            Multilingüe
          </Badge>
          <Badge className="bg-white/20 text-white text-sm px-3 py-1">
            <Zap className="w-4 h-4 mr-1" />
            Generación Instantánea
          </Badge>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3 h-14">
          <TabsTrigger value="announcements" className="text-base">
            <Megaphone className="w-5 h-5 mr-2" />
            Anuncios
          </TabsTrigger>
          <TabsTrigger value="jingles" className="text-base">
            <Music className="w-5 h-5 mr-2" />
            Jingles
          </TabsTrigger>
          <TabsTrigger value="swipers" className="text-base">
            <Zap className="w-5 h-5 mr-2" />
            Swipers
          </TabsTrigger>
        </TabsList>

        {/* ANUNCIOS COMPLETOS */}
        <TabsContent value="announcements" className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Editor */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Megaphone className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  Crear Anuncio Completo
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-semibold text-muted-foreground mb-2 block">
                    📝 Título del Anuncio
                  </label>
                  <Input
                    placeholder="Ej: Promo Black Friday"
                    value={announcementTitle}
                    onChange={(e) => setAnnouncementTitle(e.target.value)}
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-muted-foreground mb-2 block">
                    🎯 Categoría
                  </label>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => {
                        const Icon = cat.icon;
                        return (
                          <SelectItem key={cat.id} value={cat.id}>
                            <div className="flex items-center gap-2">
                              <Icon className="w-4 h-4" />
                              {cat.name}
                            </div>
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-semibold text-muted-foreground mb-2 block">
                    🎙️ Voz del Locutor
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
                            <p className="text-xs text-muted-foreground">{voice.description}</p>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-semibold text-muted-foreground mb-2 block">
                    📢 Contenido del Anuncio
                  </label>
                  <Textarea
                    placeholder="Escribe el anuncio completo aquí..."
                    value={announcement}
                    onChange={(e) => setAnnouncement(e.target.value)}
                    className="min-h-40 text-base"
                  />
                  <div className="flex justify-between items-center mt-2">
                    <p className="text-xs text-muted-foreground">
                      {announcement.length} caracteres • ~{Math.ceil(announcement.length / 15)}s de audio
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button
                    onClick={handleGenerate}
                    disabled={loading || !announcement.trim()}
                    className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 h-12 text-base"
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
                      className="w-16 h-12"
                    >
                      {playing ? (
                        <VolumeX className="w-5 h-5 text-red-600 dark:text-red-400" />
                      ) : (
                        <Volume2 className="w-5 h-5 text-green-600 dark:text-green-400" />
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
                      {[...Array(30)].map((_, i) => (
                        <motion.div
                          key={i}
                          className="w-1 bg-purple-600 rounded-full"
                          animate={{
                            height: [10, Math.random() * 40 + 20, 10],
                          }}
                          transition={{
                            duration: 0.5,
                            repeat: Infinity,
                            delay: i * 0.03,
                          }}
                        />
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>

            {/* Plantillas */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CategoryIcon className="w-5 h-5" />
                  Plantillas - {categories.find(c => c.id === selectedCategory)?.name}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 max-h-[600px] overflow-y-auto">
                {templates.announcements[selectedCategory]?.map((template, idx) => (
                  <button
                    key={idx}
                    onClick={() => applyTemplate(template)}
                    className="w-full text-left p-4 bg-gradient-to-r from-purple-50 to-pink-50 hover:from-purple-100 hover:to-pink-100 rounded-xl transition-all border-2 border-purple-200 hover:border-purple-400 group"
                  >
                    <div className="flex items-start justify-between">
                      <p className="text-sm text-gray-800 flex-1">{template}</p>
                      <Copy className="w-4 h-4 text-muted-foreground group-hover:text-purple-600 dark:text-purple-400 transition-colors ml-2" />
                    </div>
                  </button>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* JINGLES */}
        <TabsContent value="jingles" className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Music className="w-5 h-5 text-green-600 dark:text-green-400" />
                  Crear Jingle Corto
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-semibold text-muted-foreground mb-2 block">
                    📝 Título del Jingle
                  </label>
                  <Input
                    placeholder="Ej: Jingle Deportivo"
                    value={announcementTitle}
                    onChange={(e) => setAnnouncementTitle(e.target.value)}
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-muted-foreground mb-2 block">
                    🎯 Categoría
                  </label>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => {
                        const Icon = cat.icon;
                        return (
                          <SelectItem key={cat.id} value={cat.id}>
                            <div className="flex items-center gap-2">
                              <Icon className="w-4 h-4" />
                              {cat.name}
                            </div>
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-semibold text-muted-foreground mb-2 block">
                    🎤 Voz
                  </label>
                  <Select value={selectedVoice} onValueChange={setSelectedVoice}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {djVoices.map((voice) => (
                        <SelectItem key={voice.id} value={voice.id}>
                          {voice.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-semibold text-muted-foreground mb-2 block">
                    🎵 Texto del Jingle (corto y pegajoso)
                  </label>
                  <Textarea
                    placeholder="Escribe un jingle corto..."
                    value={announcement}
                    onChange={(e) => setAnnouncement(e.target.value)}
                    className="min-h-32 text-base"
                    maxLength={200}
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    {announcement.length}/200 caracteres
                  </p>
                </div>

                <div className="flex gap-3">
                  <Button
                    onClick={handleGenerate}
                    disabled={loading || !announcement.trim()}
                    className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 h-12"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Generando...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5 mr-2" />
                        Generar Jingle
                      </>
                    )}
                  </Button>

                  {audioUrl && (
                    <Button
                      onClick={() => (playing ? stopAudio() : playAudio(audioUrl))}
                      variant="outline"
                      className="w-16 h-12"
                    >
                      {playing ? (
                        <VolumeX className="w-5 h-5 text-red-600 dark:text-red-400" />
                      ) : (
                        <Volume2 className="w-5 h-5 text-green-600 dark:text-green-400" />
                      )}
                    </Button>
                  )}
                </div>

                <AnimatePresence>
                  {playing && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="bg-gradient-to-r from-green-100 to-emerald-100 rounded-xl p-4 flex items-center justify-center gap-1"
                    >
                      {[...Array(20)].map((_, i) => (
                        <motion.div
                          key={i}
                          className="w-1.5 bg-green-600 rounded-full"
                          animate={{
                            height: [10, Math.random() * 40 + 20, 10],
                          }}
                          transition={{
                            duration: 0.4,
                            repeat: Infinity,
                            delay: i * 0.04,
                          }}
                        />
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Plantillas de Jingles</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 max-h-[600px] overflow-y-auto">
                {templates.jingles[selectedCategory]?.map((template, idx) => (
                  <button
                    key={idx}
                    onClick={() => applyTemplate(template)}
                    className="w-full text-left p-3 bg-gradient-to-r from-green-50 to-emerald-50 hover:from-green-100 hover:to-emerald-100 rounded-lg transition-all border-2 border-green-200 hover:border-green-400"
                  >
                    <p className="text-sm text-gray-800">{template}</p>
                  </button>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* SWIPERS */}
        <TabsContent value="swipers" className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                  Crear Swiper (Transición Rápida)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-semibold text-muted-foreground mb-2 block">
                    📝 Título
                  </label>
                  <Input
                    placeholder="Ej: Swiper Deportivo"
                    value={announcementTitle}
                    onChange={(e) => setAnnouncementTitle(e.target.value)}
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-muted-foreground mb-2 block">
                    🎯 Categoría
                  </label>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => {
                        const Icon = cat.icon;
                        return (
                          <SelectItem key={cat.id} value={cat.id}>
                            <div className="flex items-center gap-2">
                              <Icon className="w-4 h-4" />
                              {cat.name}
                            </div>
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-semibold text-muted-foreground mb-2 block">
                    🎤 Voz
                  </label>
                  <Select value={selectedVoice} onValueChange={setSelectedVoice}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {djVoices.map((voice) => (
                        <SelectItem key={voice.id} value={voice.id}>
                          {voice.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-semibold text-muted-foreground mb-2 block">
                    ⚡ Frase Corta (Máx 50 caracteres)
                  </label>
                  <Input
                    placeholder="Ej: SubeUp: Tu precio, tu viaje"
                    value={announcement}
                    onChange={(e) => setAnnouncement(e.target.value)}
                    maxLength={50}
                    className="text-base"
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    {announcement.length}/50 caracteres
                  </p>
                </div>

                <div className="flex gap-3">
                  <Button
                    onClick={handleGenerate}
                    disabled={loading || !announcement.trim()}
                    className="flex-1 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 h-12"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Generando...
                      </>
                    ) : (
                      <>
                        <Zap className="w-5 h-5 mr-2" />
                        Generar Swiper
                      </>
                    )}
                  </Button>

                  {audioUrl && (
                    <Button
                      onClick={() => (playing ? stopAudio() : playAudio(audioUrl))}
                      variant="outline"
                      className="w-16 h-12"
                    >
                      {playing ? (
                        <VolumeX className="w-5 h-5 text-red-600 dark:text-red-400" />
                      ) : (
                        <Volume2 className="w-5 h-5 text-green-600 dark:text-green-400" />
                      )}
                    </Button>
                  )}
                </div>

                <AnimatePresence>
                  {playing && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="bg-gradient-to-r from-orange-100 to-red-100 rounded-xl p-4 flex items-center justify-center gap-1"
                    >
                      {[...Array(15)].map((_, i) => (
                        <motion.div
                          key={i}
                          className="w-2 bg-orange-600 rounded-full"
                          animate={{
                            height: [10, Math.random() * 30 + 15, 10],
                          }}
                          transition={{
                            duration: 0.3,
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

            <Card>
              <CardHeader>
                <CardTitle>Plantillas de Swipers</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 max-h-[600px] overflow-y-auto">
                {templates.swipers[selectedCategory]?.map((template, idx) => (
                  <button
                    key={idx}
                    onClick={() => applyTemplate(template)}
                    className="w-full text-left p-3 bg-gradient-to-r from-orange-50 to-red-50 hover:from-orange-100 hover:to-red-100 rounded-lg transition-all border-2 border-orange-200 hover:border-orange-400"
                  >
                    <p className="text-sm font-semibold text-gray-800">{template}</p>
                  </button>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Biblioteca de Anuncios Guardados */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Save className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            Biblioteca ({savedAnnouncements.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {savedAnnouncements.length === 0 ? (
            <div className="text-center py-12">
              <Mic className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-muted-foreground">No hay anuncios guardados aún</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {savedAnnouncements.map((saved) => {
                const cat = categories.find(c => c.id === saved.category);
                const CatIcon = cat?.icon || Mic;
                return (
                  <div
                    key={saved.id}
                    className="p-4 bg-muted/50 rounded-xl hover:bg-muted transition-colors border-2 border-border"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className={`w-10 h-10 ${cat?.color || 'bg-muted/500'} rounded-lg flex items-center justify-center`}>
                          <CatIcon className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <p className="font-semibold text-foreground text-sm">{saved.title}</p>
                          <Badge variant="outline" className="text-xs mt-1">
                            {saved.type}
                          </Badge>
                        </div>
                      </div>
                      <button
                        onClick={() => deleteSavedAnnouncement(saved.id)}
                        className="text-red-400 hover:text-red-600 dark:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    
                    <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                      {saved.text}
                    </p>

                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1"
                        onClick={() => playAudio(saved.audio_url)}
                      >
                        <Play className="w-3 h-3 mr-1" />
                        Reproducir
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setAnnouncement(saved.text);
                          setAnnouncementTitle(saved.title);
                          setSelectedVoice(saved.voice);
                          setSelectedCategory(saved.category);
                          setActiveTab(saved.type);
                        }}
                      >
                        <Copy className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}