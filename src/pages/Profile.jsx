
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { User, Mail, Phone, MapPin, Globe, Camera, Save, ArrowLeft, Gift } from "lucide-react"; // Added Gift icon
import { motion } from "framer-motion";
import { createPageUrl } from "@/utils";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    full_name: "",
    phone: "",
    city: "",
    country: "",
    profile_image: "",
  });

  // NEW: Change password state
  const [passwordData, setPasswordData] = useState({
    old_password: "",
    new_password: "",
    confirm_password: "",
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [showPasswordSuccess, setShowPasswordSuccess] = useState(false); // NEW
  const [passwordError, setPasswordError] = useState(""); // NEW
  const queryClient = useQueryClient();

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
      setFormData({
        full_name: userData.full_name || "",
        phone: userData.phone || "",
        city: userData.city || "",
        country: userData.country || "",
        profile_image: userData.profile_image || "",
      });
      setImagePreview(userData.profile_image || "");
    } catch (error) {
      console.error("Error loading user:", error);
    }
  };

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);

      // Upload image
      try {
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        setFormData({ ...formData, profile_image: file_url });
      } catch (error) {
        console.error("Error uploading image:", error);
        // Optionally revert image preview or show error
        setImageFile(null);
        setImagePreview(user?.profile_image || ""); // Revert to old image or empty
      }
    }
  };

  const updateMutation = useMutation({
    mutationFn: async (data) => {
      return await base44.auth.updateMe(data);
    },
    onSuccess: () => {
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
      queryClient.invalidateQueries(); // Invalidate queries to refetch user data if needed elsewhere
      loadUser(); // Reload user data to update the UI with fresh info
    },
    onError: (error) => {
      console.error("Error updating profile:", error);
      // Optionally show an error message to the user
    },
  });

  // NEW: Change password mutation
  const changePasswordMutation = useMutation({
    mutationFn: async (data) => {
      // Assuming 'changePassword' is an authenticated function
      return await base44.functions.invoke('changePassword', data);
    },
    onSuccess: (response) => {
      if (response.data.success) {
        setShowPasswordSuccess(true);
        setPasswordData({
          old_password: "",
          new_password: "",
          confirm_password: "",
        });
        setTimeout(() => setShowPasswordSuccess(false), 3000);
      } else {
        setPasswordError(response.data.error || "Failed to change password");
      }
    },
    onError: (error) => {
      console.error("Error changing password:", error);
      setPasswordError(error.message || "An error occurred while changing password");
    },
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    updateMutation.mutate(formData);
  };

  // NEW: handlePasswordSubmit
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError(""); // Clear previous errors

    if (!user?.email) {
      setPasswordError("User email not found.");
      return;
    }

    if (passwordData.new_password !== passwordData.confirm_password) {
      setPasswordError("New passwords do not match.");
      return;
    }

    if (passwordData.new_password.length < 6) {
      setPasswordError("New password must be at least 6 characters.");
      return;
    }

    changePasswordMutation.mutate({
      user_email: user.email,
      old_password: passwordData.old_password,
      new_password: passwordData.new_password,
    });
  };

  const getDashboardUrl = () => {
    const dashboards = {
      user: "UserDashboard",
      driver: "DriverDashboard",
      corporate: "CorporateDashboard",
      hotel: "HotelDashboard",
      dispatcher: "DispatcherDashboard",
      admin: "AdminPanel"
    };
    return createPageUrl(dashboards[user?.role] || "UserDashboard");
  };

  return (
    <div className="space-y-8">
      {/* Header with Back Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-[#15B46A] to-[#0F9456] rounded-3xl p-8 text-white shadow-xl"
      >
        <div className="flex items-center gap-4 mb-4">
          <Button
            variant="ghost"
            className="text-white hover:bg-white/20"
            onClick={() => window.location.href = getDashboardUrl()}
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Volver al Dashboard
          </Button>
        </div>
        <h1 className="text-3xl font-bold mb-2">Configuración del Perfil</h1>
        <p className="text-white/90">Administra la información de tu cuenta</p>
      </motion.div>

      {/* Success Toast */}
      {showSuccess && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-xl shadow-lg z-50"
        >
          ✓ Perfil guardado exitosamente!
        </motion.div>
      )}

      {/* Changed main grid to lg:grid-cols-2 */}
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Profile Image Card */}
        <Card className="lg:col-span-1"> {/* Explicitly setting col-span to 1 for new layout */}
          <CardContent className="p-6 text-center">
            <div className="relative inline-block mb-4">
              <div className="w-32 h-32 rounded-full overflow-hidden bg-gray-200 mx-auto">
                {imagePreview ? (
                  <img src={imagePreview} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-[#15B46A]">
                    <User className="w-16 h-16 text-white" />
                  </div>
                )}
              </div>
              <label className="absolute bottom-0 right-0 w-10 h-10 bg-[#15B46A] rounded-full flex items-center justify-center cursor-pointer hover:bg-[#0F9456] transition-colors shadow-lg">
                <Camera className="w-5 h-5 text-white" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-1">{user?.full_name}</h3>
            <p className="text-sm text-gray-500 capitalize">{user?.role}</p>
            {user?.email && (
              <p className="text-sm text-gray-500 mt-2">{user.email}</p>
            )}
          </CardContent>
        </Card>

        {/* Form Card (now lg:col-span-1) */}
        <Card className="lg:col-span-1"> {/* Changed from lg:col-span-2 to lg:col-span-1 */}
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5 text-[#15B46A]" />
              Información Personal
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Full Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre Completo *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <Input
                    placeholder="Juan Pérez"
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              {/* Email (Read-only) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Correo Electrónico
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <Input
                    value={user?.email || ""}
                    className="pl-10 bg-gray-100"
                    disabled
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">El correo no se puede cambiar</p>
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Teléfono *
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <Input
                    type="tel"
                    placeholder="+1 (555) 123-4567"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {/* City */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ciudad
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <Input
                      placeholder="Nueva York"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="pl-10"
                    />
                  </div>
                </div>

                {/* Country */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    País
                  </label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <Input
                      placeholder="Estados Unidos"
                      value={formData.country}
                      onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                      className="pl-10"
                    />
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => window.location.href = getDashboardUrl()}
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-[#15B46A] hover:bg-[#0F9456] text-white shadow-lg"
                  disabled={updateMutation.isPending}
                >
                  {updateMutation.isPending ? (
                    <span className="flex items-center gap-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Guardando...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Save className="w-5 h-5" />
                      Guardar Cambios
                    </span>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* NEW: Change Password Card */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5 text-[#15B46A]" />
              Cambiar Contraseña
            </CardTitle>
          </CardHeader>
          <CardContent>
            {showPasswordSuccess && (
              <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm text-green-800">✓ Contraseña cambiada exitosamente!</p>
              </div>
            )}
            {passwordError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-800">{passwordError}</p>
              </div>
            )}
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Contraseña Actual *
                </label>
                <Input
                  type="password"
                  value={passwordData.old_password}
                  onChange={(e) => setPasswordData({ ...passwordData, old_password: e.target.value })}
                  placeholder="Introduce tu contraseña actual"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nueva Contraseña *
                </label>
                <Input
                  type="password"
                  value={passwordData.new_password}
                  onChange={(e) => setPasswordData({ ...passwordData, new_password: e.target.value })}
                  placeholder="Introduce nueva contraseña (mín. 6 caracteres)"
                  required
                  minLength={6}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Confirmar Nueva Contraseña *
                </label>
                <Input
                  type="password"
                  value={passwordData.confirm_password}
                  onChange={(e) => setPasswordData({ ...passwordData, confirm_password: e.target.value })}
                  placeholder="Vuelve a introducir la nueva contraseña"
                  required
                  minLength={6}
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-[#15B46A] hover:bg-[#0F9456] text-white shadow-lg"
                disabled={changePasswordMutation.isPending}
              >
                {changePasswordMutation.isPending ? (
                  <span className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Cambiando Contraseña...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Save className="w-5 h-5" />
                    Cambiar Contraseña
                  </span>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* NEW: Referral Card */}
        <Card className="lg:col-span-2"> {/* This card spans both columns */}
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gift className="w-5 h-5 text-[#15B46A]" />
              Programa de Referidos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="p-6 bg-gradient-to-br from-[#15B46A] to-[#0F9456] rounded-xl text-white">
                <p className="text-sm opacity-90 mb-2">Tu Código de Referido</p>
                <div className="flex items-center gap-3">
                  <p className="text-3xl font-bold tracking-wider">
                    {user?.referral_code || "N/A"}
                  </p>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-white hover:bg-white/20"
                    onClick={() => {
                      navigator.clipboard.writeText(user?.referral_code || "");
                      alert("Código de referido copiado!");
                    }}
                  >
                    Copiar
                  </Button>
                </div>
                <p className="text-xs opacity-75 mt-2">
                  ¡Comparte con amigos para ganar recompensas!
                </p>
              </div>

              <div className="p-6 bg-yellow-50 rounded-xl border border-yellow-200">
                <p className="text-sm text-gray-600 mb-2">Crédito de Referido</p>
                <p className="text-4xl font-bold text-yellow-600">
                  ${user?.refferal_credit || 0}
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  Ganado por {user?.referral_count || 0} referidos exitosos
                </p>
              </div>
            </div>

            <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm text-blue-900 font-medium mb-2">
                Cómo funciona:
              </p>
              <ul className="text-xs text-blue-800 space-y-1 list-disc list-inside">
                <li>Comparte tu código de referido con tus amigos</li>
                <li>Ellos se registran usando tu código</li>
                <li>Ambos obtienen $5 de crédito cuando completan su primer viaje</li>
                <li>¡Sin límite de referidos!</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
