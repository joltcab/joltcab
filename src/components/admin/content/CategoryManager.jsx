import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, FolderOpen, Loader2, Save, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion, AnimatePresence } from "framer-motion";

export default function CategoryManager() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    type: 'blog',
    color: '#15B46A',
    icon: '📁',
  });
  const queryClient = useQueryClient();

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => base44.entities.Category.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Category.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      setIsDialogOpen(false);
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Category.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      setIsDialogOpen(false);
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Category.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });

  const resetForm = () => {
    setFormData({
      name: '',
      slug: '',
      description: '',
      type: 'blog',
      color: '#15B46A',
      icon: '📁',
    });
    setEditingCategory(null);
  };

  const generateSlug = (name) => {
    return name.toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .trim();
  };

  const handleEdit = (category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      slug: category.slug,
      description: category.description || '',
      type: category.type,
      color: category.color || '#15B46A',
      icon: category.icon || '📁',
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const dataToSave = {
      ...formData,
      slug: formData.slug || generateSlug(formData.name),
    };

    if (editingCategory) {
      updateMutation.mutate({ id: editingCategory.id, data: dataToSave });
    } else {
      createMutation.mutate(dataToSave);
    }
  };

  const handleDelete = (category) => {
    if (confirm(`¿Eliminar la categoría "${category.name}"? Esta acción no se puede deshacer.`)) {
      deleteMutation.mutate(category.id);
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'blog': return 'bg-blue-100 dark:bg-blue-500/15 text-blue-800';
      case 'event': return 'bg-purple-100 dark:bg-purple-500/15 text-purple-800';
      case 'both': return 'bg-green-100 dark:bg-green-500/15 text-green-800';
      default: return 'bg-muted text-gray-800';
    }
  };

  const getTypeLabel = (type) => {
    switch (type) {
      case 'blog': return 'Blog';
      case 'event': return 'Events';
      case 'both': return 'Blog & Events';
      default: return type;
    }
  };

  // Common emojis for category icons
  const commonIcons = ['📁', '📝', '📰', '🎉', '🎯', '🚀', '💼', '🏆', '🎨', '💡', '🔧', '📱', '🌟', '🔥', '✨'];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-brand" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-muted-foreground">Organiza tu contenido con categorías</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button className="bg-brand hover:bg-brand-dark">
              <Plus className="w-4 h-4 mr-2" />
              Nueva Categoría
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingCategory ? 'Editar Categoría' : 'Nueva Categoría'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6 pt-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>Nombre *</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => {
                      const name = e.target.value;
                      setFormData(prev => ({
                        ...prev,
                        name,
                        slug: prev.slug || generateSlug(name)
                      }));
                    }}
                    placeholder="Tecnología, Eventos, Noticias..."
                    required
                  />
                </div>

                <div>
                  <Label>Slug (URL)</Label>
                  <Input
                    value={formData.slug}
                    onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                    placeholder="tecnologia (auto-generado)"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Se usa en la URL: /blog/categoria/{formData.slug || 'slug'}
                  </p>
                </div>

                <div>
                  <Label>Tipo *</Label>
                  <Select 
                    value={formData.type} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, type: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="blog">Solo Blog</SelectItem>
                      <SelectItem value="event">Solo Eventos</SelectItem>
                      <SelectItem value="both">Blog y Eventos</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Color</Label>
                  <div className="flex gap-3 items-center mt-1">
                    <input
                      type="color"
                      value={formData.color}
                      onChange={(e) => setFormData(prev => ({ ...prev, color: e.target.value }))}
                      className="w-12 h-10 rounded border cursor-pointer"
                    />
                    <Input
                      value={formData.color}
                      onChange={(e) => setFormData(prev => ({ ...prev, color: e.target.value }))}
                      placeholder="#15B46A"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <Label>Descripción</Label>
                  <Input
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Breve descripción de la categoría..."
                  />
                </div>

                <div className="md:col-span-2">
                  <Label>Icono (Emoji)</Label>
                  <div className="flex flex-wrap gap-2 mt-2 mb-3">
                    {commonIcons.map(emoji => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, icon: emoji }))}
                        className={`w-12 h-12 text-2xl rounded-lg border-2 transition-all hover:scale-110 ${
                          formData.icon === emoji 
                            ? 'border-brand bg-brand/10' 
                            : 'border-border hover:border-brand'
                        }`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                  <Input
                    value={formData.icon}
                    onChange={(e) => setFormData(prev => ({ ...prev, icon: e.target.value }))}
                    placeholder="📁"
                    maxLength={2}
                    className="w-20"
                  />
                </div>
              </div>

              {/* Preview */}
              <div className="bg-muted/50 rounded-lg p-4">
                <Label className="text-xs text-muted-foreground mb-2 block">Vista Previa</Label>
                <div className="flex items-center gap-3">
                  <div 
                    className="w-16 h-16 rounded-xl flex items-center justify-center text-3xl"
                    style={{ backgroundColor: `${formData.color}20` }}
                  >
                    {formData.icon}
                  </div>
                  <div>
                    <div className="font-bold text-lg text-foreground">{formData.name || 'Nombre de categoría'}</div>
                    <Badge className={getTypeColor(formData.type)}>
                      {getTypeLabel(formData.type)}
                    </Badge>
                    {formData.description && (
                      <p className="text-sm text-muted-foreground mt-1">{formData.description}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => {
                    setIsDialogOpen(false);
                    resetForm();
                  }}
                >
                  <X className="w-4 h-4 mr-2" />
                  Cancelar
                </Button>
                <Button 
                  type="submit" 
                  className="bg-brand hover:bg-brand-dark"
                  disabled={createMutation.isPending || updateMutation.isPending}
                >
                  {createMutation.isPending || updateMutation.isPending ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4 mr-2" />
                  )}
                  {editingCategory ? 'Actualizar' : 'Crear'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {categories.length === 0 ? (
        <Card>
          <CardContent className="p-16 text-center">
            <FolderOpen className="w-20 h-20 mx-auto mb-6 text-gray-300" />
            <h3 className="text-2xl font-bold text-foreground mb-3">No hay categorías</h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Las categorías te ayudan a organizar tu contenido. Crea tu primera categoría para comenzar.
            </p>
            <Button 
              onClick={() => setIsDialogOpen(true)} 
              className="bg-brand hover:bg-brand-dark"
            >
              <Plus className="w-4 h-4 mr-2" />
              Crear Primera Categoría
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {categories.map((category) => (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="hover:shadow-xl transition-all duration-300 border-2 hover:border-brand/20">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3 flex-1">
                        <div 
                          className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 shadow-sm"
                          style={{ backgroundColor: `${category.color}20` }}
                        >
                          {category.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-foreground text-lg truncate">
                            {category.name}
                          </h3>
                          <Badge className={`${getTypeColor(category.type)} mt-1`}>
                            {getTypeLabel(category.type)}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    {category.description && (
                      <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                        {category.description}
                      </p>
                    )}

                    <div className="text-xs text-muted-foreground mb-4">
                      <span className="font-mono bg-muted px-2 py-1 rounded">
                        /{category.slug}
                      </span>
                    </div>

                    <div className="flex gap-2 pt-4 border-t">
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1 hover:bg-brand/10 hover:text-brand hover:border-brand"
                        onClick={() => handleEdit(category)}
                      >
                        <Edit className="w-3 h-3 mr-1" />
                        Editar
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="hover:bg-red-50 hover:text-red-600 dark:text-red-400 hover:border-red-600"
                        onClick={() => handleDelete(category)}
                        disabled={deleteMutation.isPending}
                      >
                        {deleteMutation.isPending ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Trash2 className="w-3 h-3" />
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}